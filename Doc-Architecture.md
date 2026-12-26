# Архитектура

Сайт состоит из фронтенда (SPA на React), API Gateway и шести сервисов на .NET 10. У каждого сервиса своя база данных. Снаружи виден только веб-сервер nginx, всё остальное во внутренней сети Docker.

## Простой пример: путь одного запроса

Пользователь открывает страницу тура.

1. Браузер загружает SPA с nginx и делает запрос `GET /api/v1/catalog/tours/{id}`.
2. nginx передаёт всё, что начинается с `/api/`, в Gateway.
3. Gateway находит маршрут `catalog-public-route` (GET без входа), убирает префикс `/api/v1` и проксирует запрос в Catalog как `GET /catalog/tours/{id}`.
4. Catalog читает тур из своей базы и возвращает JSON. Вместо адресов картинок в ответе только id файлов.
5. Браузер строит адреса картинок вида `/api/v1/media/files/{id}/w800`, и эти запросы тем же путём идут в Media.

## Схема

```mermaid
flowchart LR
    B[Браузер] -->|HTTPS| NG[nginx + SPA]
    NG -->|/api/*| GW[Gateway]
    GW --> ID[Identity]
    GW --> CAT[Catalog]
    GW --> BKG[Booking]
    GW --> CH[Chat]
    GW --> MED[Media]
    GW --> SUP[Supplier]

    BKG -- gRPC --> CAT
    BKG -- gRPC --> ID
    ID -- gRPC --> BKG
    CH -- gRPC --> BKG
    CH -- gRPC --> ID
    CAT -- gRPC --> MED

    ID --> PG[(PostgreSQL)]
    CAT --> PG
    BKG --> PG
    CH --> PG
    MED --> PG
    SUP --> PG
    GW -.-> R[(Redis)]
    ID -.-> R
    CH -.-> R
    MED --> S3[(MinIO)]
```

Сплошные стрелки к хранилищам: обязательная зависимость. Пунктир: Redis используется, если задана строка подключения, иначе сервис работает без него.

## Принципы

1. **Сервис на предметную область.** Пользователи, каталог, заявки, чат, файлы и источники туров живут в разных сервисах.
2. **База на сервис.** Один экземпляр PostgreSQL, шесть баз: `travel_identity`, `travel_catalog`, `travel_booking`, `travel_chat`, `travel_media`, `travel_supplier` (создаются скриптом `docker/init-db.sql` при первом запуске тома PostgreSQL). На уже работающем сервере `init-db.sql` повторно не выполняется, поэтому `travel_supplier` сервис Supplier создаёт сам при старте, если базы ещё нет. Сервис не читает чужую базу, а ссылается на чужие сущности только по id.
3. **Gateway без бизнес-логики.** В нём маршрутизация, проверка JWT и ролей, лимиты запросов, CORS и перевод cookie в заголовок авторизации.
4. **Внешний API через один префикс** `/api/v1`. Внутренние адреса сервисов наружу не публикуются.
5. **Синхронные вызовы между сервисами по gRPC.** Брокера сообщений нет.

## Сервисы

| Сервис | Отвечает за | REST (внутри) | gRPC-сервер |
|---|---|---|---|
| [Gateway](Doc-Gateway) | Единая точка входа | `/api/v1/*`, `/health/*` | нет |
| [Identity](Doc-Identity) | Регистрация, вход, токены, профиль, роли | `/identity/*` | `GetUserSummary`, `GetUsersSummary` |
| [Catalog](Doc-Catalog) | Туры, направления, конструктор, публикация | `/catalog/*` | `GetTourSnapshot`, `GetTourSnapshotForExistingBooking` |
| [Booking](Doc-Booking) | Заявки, предложения, статусы, избранное | `/bookings/*`, `/favorites/*` | `ValidateBookingAccess`, `GetBookingAssignment`, `ListManagerClientIds`, `GetClientBookings`, `CountUnfinishedBookings`, `ReturnManagerBookingsToQueue`, `CountUnfinishedQueueBookings` |
| [Chat](Doc-Chat) | Переписка клиента с агентством: вкладки «Мои» и «Общие», прочтение и непрочитанное; живые события через SignalR (сообщения, прочтение, «печатает», «в сети» и время визита), реестр соединений в памяти одного экземпляра. Карточка заявки показывает диалог клиента с агентством, отфильтрованный по заявке | `/chat/*`, хаб `/hubs/chat` | нет |
| [Media](Doc-Media) | Загрузка файлов, превью, отдача картинок | `/media/*` | `GetMediaFiles`, `MarkMediaFilesPublic` |
| [Supplier](Doc-Supplier) | Источники туров от туроператоров. База, проверки состояния, gRPC-сервер, контракт переходника `ISourceAdapter`, зарегистрированный переходник `demo-aggregator` (на тестовом сервере включается настройкой окружения Staging) и хост источников: очередь и лимит запросов в минуту на источник, суточный бюджет с долями, повторы, размыкатель, расписания и журнал запусков. REST пока только административные методы `/supply/admin/*` (роль Admin) | `/supply/*` (маршруты Gateway) | `GetOfferSnapshot`, `GetHotelSummaries` (пока не реализованы) |
| [Фронтенд](Doc-Frontend) | SPA, раздаётся nginx | нет | нет |

## Как сервисы общаются

| Кто вызывает | Кого | Зачем |
|---|---|---|
| Gateway | все сервисы, HTTP | проксирование внешних запросов |
| Booking | Catalog, gRPC | снимок тура при создании заявки, избранного и предложения |
| Booking | Identity, gRPC | имя, email, роль и признак блокировки пользователя (карточка заявки для менеджера и админа, ответственный менеджер); пакетная сводка `GetUsersSummary` ответственных менеджеров для списка и карточки клиентов |
| Booking | Identity, gRPC | номер клиента (`GetUserPhone`) для карточки и списка клиентов |
| Identity | Booking, gRPC | число незавершённых заявок менеджера, возврат его незавершённых заявок в очередь при снятии роли или блокировке и число незавершённых заявок без менеджера для подсказки администратору (`CountUnfinishedBookings`, `ReturnManagerBookingsToQueue`, `CountUnfinishedQueueBookings`) |
| Chat | Booking, gRPC | клиент заявки при отправке сообщения с `bookingId` (`GetBookingAssignment`); клиенты менеджера для «Моих» (`ListManagerClientIds`) и заявки клиентов для шапки (`GetClientBookings`) |
| Chat | Identity, gRPC | имена менеджеров, клиентов и авторов сообщений (`GetUsersSummary`, пакетом): при сбое чтение работает с пустыми именами, новое сообщение отвечает 503 |
| Catalog | Media, gRPC | проверка владельца и ширины фото, пометка фото публичными при публикации тура |
| Gateway | Supplier, HTTP | проксирование запросов `/api/v1/supply/*` |

Внутри каждого контейнера два порта: **8080** для REST и **8081** для gRPC (HTTP/2). Вызовы gRPC сопровождаются заголовком `x-internal-auth` с общим сервисным токеном; без него сервер отвечает отказом. Подробно: [Межсервисные контракты](Doc-gRPC-Contracts).

## Хранилища

| Хранилище | Кто использует | Для чего |
|---|---|---|
| PostgreSQL | все сервисы, кроме Gateway | основные данные; миграции EF Core применяются при старте (`ASPNETCORE_RUN_MIGRATIONS=true`) |
| Redis | Gateway | общий счётчик лимитов запросов (если Redis недоступен, запросы пропускаются) |
| Redis | Identity | счётчик неудачных входов и блокировка (lockout) |
| Redis | Chat | проверка готовности (`/health/ready`) и отзыв сессии, если задана строка подключения (см. [Chat](Doc-Chat#redis)) |
| MinIO (S3) | Media | файлы и превью; bucket закрыт, наружу файлы отдаёт только Media |
| ClamAV (clamd, порт 3310) | Media: адрес в настройках `ClamAv__Host` и `ClamAv__Port` | антивирус для файлов чата. Контейнер работает только во внутренней сети, порт наружу не публикуется. Media пока не отправляет файлы на проверку: проверка появится вместе с файлами чата |

## Устройство сервиса

Каждый сервис разбит на слои:

```text
src/Services/<Имя>/
├── TravelAgency.<Имя>.Domain/          сущности и правила
├── TravelAgency.<Имя>.Application/     команды и запросы (MediatR), DTO, валидация (FluentValidation)
├── TravelAgency.<Имя>.Infrastructure/  EF Core, репозитории, gRPC-клиенты и серверы, хранилище
├── TravelAgency.<Имя>.API/             контроллеры, middleware, Program.cs
└── тесты (UnitTests, IntegrationTests)
```

Общий код лежит в `src/Shared/`:

| Проект | Что внутри |
|---|---|
| `TravelAgency.Shared.Contracts` | роли (`Client`, `Manager`, `Admin`), имена политик доступа, общие абстракции |
| `TravelAgency.Shared.Infrastructure` | проверка JWT, correlation id, глобальная обработка ошибок в ProblemDetails, логирование, gRPC-перехватчик сервисного токена |
| `TravelAgency.Contracts.Grpc` | файлы `.proto` и сгенерированный код |

## Сквозные механизмы

- **Ошибки** возвращаются в формате ProblemDetails (RFC 7807): `type`, `title`, `status`, `detail`. Как сбой запроса пишется в лог: [Логирование ошибок](#логирование-ошибок).
- **Correlation id**: заголовок `X-Correlation-Id` читается или создаётся, попадает в логи и в ответ.
- **Логи**: Serilog, структурированные, в консоль контейнера. Уровни для ошибок запросов: [Логирование ошибок](#логирование-ошибок).
- **Трассировка**: OpenTelemetry во всех сервисах. Экспорт по OTLP настроен только у Gateway (`Otel:Endpoint`, по умолчанию `http://otel-collector:4317`), но сервиса `otel-collector` в compose нет; остальные сервисы экспортёра не имеют. Куда трейсы попадают на dev, требует проверки, задача [#166](https://github.com/PlutoGr/TravelAgency/issues/166).
- **Здоровье**: у каждого сервиса `/health/live` (жив ли процесс) и `/health/ready` (доступны ли зависимости).

## Логирование ошибок

Простой пример. Клиент вводит неверный пароль: Identity отвечает 401, в лог уходит одна строка Warning без стектрейса: `POST /identity/login 401 UnauthorizedException: Invalid credentials. traceId=...`. Непредвиденное исключение даёт ответ 500 и одну строку Error вместе с исключением и стектрейсом.

Правило общее для всех сервисов. `GlobalExceptionHandlerMiddleware` (`TravelAgency.Shared.Infrastructure`) подключён в Identity, Catalog, Booking, Chat, Media, Supplier и Gateway. Он логирует сбой запроса один раз, уже после того как исключение переведено в код ответа:

| Код ответа | Уровень | Что в записи |
|---|---|---|
| 4xx у своего `AppException` (базовый тип в пространстве имён `TravelAgency.`, включая наследников вроде `UnauthorizedException`) | Warning | метод, путь, код, тип и текст исключения, `traceId`; объект исключения не передаётся, стектрейса нет |
| остальные 4xx (`ArgumentException`, `ValidationException` FluentValidation и прочие без базового `AppException`) | Warning | метод, путь, код, тип исключения, `traceId`; текста исключения в Warning нет; объект исключения не передаётся, стектрейса нет |
| 5xx и исключения без перевода в код | Error | метод, путь, код, тип и текст, `traceId` и объект исключения со стектрейсом |

Пример с неверным паролем выше - случай своего `AppException`: текст в Warning остаётся. В теле ответа ProblemDetails поле `detail` по-прежнему может содержать текст исключения и для `ArgumentException` / `ValidationException`; в Warning у этих типов текста нет.

- Свои исключения сервис переводит в код через `IExceptionMapper`. Без маппера обработчик сам отдаёт 400 на `ValidationException` (FluentValidation) и `ArgumentException`, 401 на `UnauthorizedAccessException`, на всё остальное 500.
- У Gateway своего маппера нет: необработанное исключение, кроме трёх перечисленных типов, даёт 500 и Error.
- Если ответ уже начал отправляться, код не меняется, исключение пишется как Error.
- `LoggingBehavior` и `ValidationBehavior` (MediatR) исключение не логируют, только пробрасывают, поэтому второй записи о том же сбое нет.

Строка access-лога Serilog (`UseTravelAgencyRequestLogging`, уровень выбирает `RequestLoggingExtensions.GetLevel`):

- 5xx: Error.
- 4xx: Information, даже если к запросу прикреплено исключение.
- Прикреплённое исключение при коде ниже 400: Error.
- `/health` и `/healthz` с кодом ниже 500: Debug, остальное Information.

Во всех сервисах `UseTravelAgencyRequestLogging` подключён снаружи `GlobalExceptionHandlerMiddleware`. Обработчик перехватывает исключение и дальше его не пробрасывает, поэтому строка access-лога получает уже готовый код ответа без исключения: для 401 это Information, для 500 Error. Подробности исключения есть только в записи обработчика.

См. также: [Где и как работает](Doc-Infrastructure) · [Публичный API](Doc-Public-API) · [Стек и версии](Doc-Tech-Stack)
