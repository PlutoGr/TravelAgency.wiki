# Gateway

`TravelAgency.Gateway` (`src/Gateway/`) это единая точка входа в API. Он не хранит данных и не содержит бизнес-логики: принимает запрос, проверяет вход и роль, ограничивает частоту и отправляет запрос в нужный сервис через YARP.

## Простой пример

```text
Браузер:  POST /api/v1/bookings   Cookie: access_token=eyJ…
Gateway:  cookie → Authorization: Bearer eyJ…
          маршрут bookings-route, политика RequireAuthenticated: роль Client, проходит
          убрать /api/v1 → POST http://booking-service:8080/bookings
Booking:  201 Created { "id": "…", "status": 0, … }
```

Без cookie тот же запрос получит 401 прямо на Gateway и до Booking не дойдёт.

## Порядок обработки запроса

Порядок задан в `Program.cs` и важен: каждый шаг опирается на предыдущие.

| № | Шаг | Что делает |
|---|---|---|
| 0 | `MediaUploadBodyLimitMiddleware` | для `POST /api/v1/media/upload` поднимает предел тела Kestrel до значения `MaxRequestBodySize` маршрута `media-upload-route` (26 МиБ); остальные пути остаются на пределе Kestrel по умолчанию. Стоит первым, пока никто не читает тело |
| 1 | Forwarded headers | берёт реальный IP и схему из `X-Forwarded-For`, `X-Forwarded-Proto`, но только от адресов частных сетей (nginx в Docker) |
| 2 | Заголовки безопасности | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Content-Security-Policy: default-src 'self'` и др. |
| 3 | Логирование запроса | Serilog |
| 4 | `CorrelationIdMiddleware` | читает или создаёт `X-Correlation-Id`, кладёт его в логи и в ответ |
| 5 | `GlobalExceptionHandlerMiddleware` | любое необработанное исключение превращается в 500 ProblemDetails |
| 6 | CORS | политика `GatewayPolicy` |
| 7 | Лимиты запросов | 429 при превышении |
| 8 | `CookieToAuthHeaderMiddleware` | cookie `access_token` → заголовок `Authorization: Bearer`; для хаба чата также параметр `access_token` в строке запроса |
| 9 | Authentication | проверка JWT |
| 10 | `SessionRevocationMiddleware` | 401, если Redis сообщает более новую версию сессии, чем claim `sv`, или что пользователь заблокирован. Не проверяются login, register, refresh, logout, `/api/v1/auth/password-resets`, `/api/v1/auth/email-confirmations`, `/api/v1/auth/email-cancellations`. `POST /api/v1/auth/me/email` пропускается и при отозванной, и при заблокированной сессии. Нет Redis или Redis не ответил: запрос проходит |
| 11 | Authorization | политика маршрута |
| 12 | `AuthRequestMiddleware` | для пустого `POST /auth/refresh` и `/auth/logout` подставляет тело `{ refreshToken }` из cookie. Подстановку на подтверждении почты делает преобразователь запроса, не этот middleware |
| 13 | Health checks | `/health/live`, `/health/ready` |
| 14 | Заглушка `presign` и YARP | `/api/v1/media/presign` отвечает 404; остальное проксируется |

Ответы маршрута auth дополнительно проходят через `AuthResponseTransformProvider`. На `login`, `register`, `refresh` и `POST /api/v1/auth/me/password` токены из ответа Identity переносятся в cookie, клиент получает `{ "success": true }`. Если в ответе 200 или 201 на этих путях нет обоих токенов и сроков в будущем, или токен пришёл в 2xx на другом пути маршрута auth, клиент получает 502 без `Set-Cookie`. Подробно: [Вход и сессия](Doc-How-Auth#защита-ответов-identity). `POST /api/v1/auth/email-confirmations` в `TokenResponsePaths` не входит. `AuthRequestTransformProvider` дописывает в его тело `refreshToken` из cookie. Ответ 429 Identity на `POST /api/v1/auth/password-resets/request` заменяется на 200 с фразой `AccountLinkMessages.PasswordResetRequested` и `Cache-Control: no-store`.

## Маршруты

Полная таблица маршрутов, методов и прав: [Публичный API](Doc-Public-API#маршруты-gateway). Коротко:

- 23 маршрута YARP в `appsettings.json` (секция `ReverseProxy:Routes`). Нового маршрута для путей ссылок аккаунта нет: их забирает `auth-route`. Политика доступа задаётся полем `AuthorizationPolicy` у каждого маршрута.
- При пересечении путей решает `Order`: `client-cards-list-route` и `client-cards-route` (-1) раньше `bookings-route`, поэтому `/api/v1/bookings/clients` и `/api/v1/bookings/clients/**` идут с политикой `RequireManagerOrAdmin`, а не `RequireAuthenticated`; `site-settings-admin-route` (-1) раньше публичного GET настроек; `catalog-wizard-route` (-1) раньше публичного GET каталога, поэтому гость на `/catalog/manage/**` получает 401; `chat-hub-route` (0) раньше `chat-route` (1); `media-files-status-route` (-2, только `GET /api/v1/media/files/status`, политика `RequireAuthenticated`) раньше анонимного `media-files-public-route`, иначе статусы вложений чата ушли бы на публичный маршрут; маршруты `media/files` и `media/manage` (0) раньше общего `media-route` (100); `media-upload-route` (-1, только `POST /api/v1/media/upload`, политика `RequireAuthenticated`, `MaxRequestBodySize` 27 262 976 байт = 26 МиБ) раньше `media-route`; среди маршрутов `/api/v1/supply/*` `supply-admin-route` (-2) и `supply-staff-route`, `supply-client-route` (-1) раньше общего `supply-public-route`. На публичном пути больший файл раньше останавливает nginx (413). Если тело больше предела дошло до Gateway или Media, форму Media читает MVC и отвечает 400 «Request body too large».
- Преобразование пути: у большинства маршрутов убирается `/api/v1`; у `client-cards-list-route` и `client-cards-route` убирается `/api/v1` (`GET /api/v1/bookings/clients` → `/bookings/clients`, кластер `booking-cluster`); у `auth-route` убирается `/api/v1/auth` и добавляется `/identity`; у `site-settings-public-route` путь становится `/identity/site-settings`; у `site-settings-admin-route` путь становится `/identity/site-settings/manage…`; у `admin-users-route` путь `/api/v1/admin/users/**` становится `/identity/admin/users/**`; у `manager-card-route` убирается `/api/v1` и добавляется `/identity` (`GET /api/v1/users/{id}/manager-card` → `/identity/users/{id}/manager-card`, политика `RequireAuthenticated`); у `chat-hub-route` убирается `/api/v1/chat`.
- Кластеры: `identity-cluster`, `catalog-cluster`, `booking-cluster`, `chat-cluster`, `media-cluster`, `supplier-cluster`. В Docker адреса `http://<имя>-service:8080`, в Development `http://localhost:5010` ... `5060`.

## Политики доступа

| Политика | Роли |
|---|---|
| `Anonymous` | без входа |
| `RequireAuthenticated` | Client, Manager, Admin |
| `RequireManager` | Manager, Admin |
| `RequireManagerOrAdmin` | Manager, Admin |
| `RequireAdmin` | Admin |
| `RequireSiteSettings` | Admin или Manager с кодом `site-settings` в claim `rights` (`site-settings-admin-route`) |
| `RequireAdminUsers` | Admin или Manager с кодом `manage-manager-rights` или `manage-staff` в claim `rights` (`admin-users-route`) |

Имена политик и ролей общие для всех сервисов (`TravelAgency.Shared.Contracts`). На большинстве маршрутов Gateway проверяет только роль; права на конкретный объект (своя заявка, свой тур) проверяет сервис. На `site-settings-admin-route` и `admin-users-route` Gateway проверяет роль или claim `rights` из токена. Identity затем перечитывает роль и права исполнителя из базы для пользователей, а для настроек сайта решает по политике токена; отозванное право гасит сессию, поэтому старый claim до refresh не доживает.

## JWT

Проверяются подпись (ключ `JwtSettings__SigningKey`, не короче 32 символов), `Issuer = TravelAgency.Identity`, `Audience = TravelAgency` и срок жизни. Без ключа Gateway не запускается.

## Лимиты запросов

Встроенный `RateLimiter` ASP.NET Core с глобальным разбиением по IP клиента:

| Группа | Лимит | Окно |
|---|---|---|
| `login`, `register`, `refresh`, `logout`, а также `password-resets`, `me/password`, `me/email`, `email-confirmations` и `email-cancellations` (`AuthRouteSettings.IsAuthRateLimited`) | 5 запросов (`RateLimiting:Auth:Limit`) | 1 секунда |
| всё остальное | 200 запросов (`RateLimiting:Global:Limit`) | 1 минута |

Если задана строка `ConnectionStrings__Redis` (на dev задана), счётчики хранятся в Redis (`RedisFixedWindowRateLimiter`) и общие для всех экземпляров Gateway. Если Redis недоступен и `RateLimiting:FailOpen = true` (по умолчанию), запросы пропускаются. Без Redis счётчики в памяти процесса.

Лимит на вход задаётся только `RateLimiting:Auth:Limit` (по умолчанию 5) и `RateLimiting:Auth:PeriodSeconds` (по умолчанию 1). В `appsettings.json` явно заданы 5 запросов и окно в 1 секунду, поэтому так же работает dev и локальный Docker. Шестой `POST /api/v1/auth/login` в этом окне получает 429.

Отказ этого предела на `POST /api/v1/auth/password-resets/request` шлюз сам превращает в 200 с той же фразой и `Cache-Control: no-store` (`RateLimitingExtensions`). Фразы «Слишком много попыток входа…» на этом пути нет. На остальных новых путях 429 остаётся 429.

Фронтенд при 429 показывает под формой входа «Слишком много попыток входа. Подождите немного и попробуйте снова.». Введённая почта остаётся, пароль очищается, кнопка «Войти» снова доступна, следующая попытка уходит обычным запросом. Неверный пароль и недоступность сервиса показываются как раньше. Сужение доверенных прокси для `X-Forwarded-For` (сейчас доверены все частные сети): задача #32.

## CORS

Разрешённые origin задаются `Cors:AllowedOrigins`. На сервере это `https://<SITE_DOMAIN>` (через `Cors__AllowedOrigins__0` в compose), в Development `http://localhost:3000` и `http://localhost:5173`. Значение по умолчанию в `appsettings.json` заглушка и на dev переопределяется. Разрешены методы GET, POST, PUT, PATCH, DELETE, OPTIONS, заголовки `Authorization`, `Content-Type`, `Accept`, `X-Correlation-Id`, `X-Request-ID`, `Cache-Control`, и передача cookie.

## Здоровье

- `GET /health/live`: процесс жив, зависимости не проверяются.
- `GET /health/ready`: Gateway запрашивает `/health/live` каждого сервиса (таймаут 5 секунд). Ответ `Healthy`, если все ответили 2xx, иначе `Degraded`. Снаружи этот ответ виден как `/healthz` на nginx.

## Настройки

| Секция | Что задаёт |
|---|---|
| `ReverseProxy` | маршруты и кластеры YARP |
| `AuthRoute` | пути login, register, refresh, logout, `TokenResponsePaths` включая `/api/v1/auth/me/password`, путь подтверждения почты, путь запроса восстановления и префиксы предела `auth` |
| `Cookie` | имена cookie, `Secure`, `SameSite=Lax`, `Path=/`, необязательный `Domain` |
| `JwtSettings` | Issuer, Audience, ключ подписи (ключ только из окружения) |
| `RateLimiting` | лимиты и `FailOpen` |
| `Cors` | разрешённые origin, методы, заголовки |
| `HealthCheckEndpoints` | адреса `/health/live` сервисов |
| `Otel` | адрес OTLP-экспорта трассировки |
| `ConnectionStrings:Redis` | Redis для лимитов (необязательно) |

## Наблюдаемость

Serilog с `{CorrelationId}` в шаблоне строки, OpenTelemetry (инструментация ASP.NET Core и HttpClient), сервис регистрируется как `TravelAgency.Gateway`.

См. также: [Архитектура](Doc-Architecture) · [Публичный API](Doc-Public-API)
