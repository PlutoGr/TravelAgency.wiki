# Публичный API

Всё, что видно снаружи, проходит через Gateway по префиксу `/api/v1`. Таблицы ниже собраны из конфигурации маршрутов Gateway (`src/Gateway/TravelAgency.Gateway/appsettings.json`, секция `ReverseProxy`), `YarpExtensions.cs` и контроллеров сервисов, права сверены с обработчиками команд и запросов.

На dev весь сайт дополнительно закрыт basic auth на nginx, поэтому снаружи API доступен только после ввода пароля стенда. Ниже описаны правила самого приложения.

## Простой пример

Гость открывает каталог:

```http
GET /api/v1/catalog/tours?country=Турция&sortBy=Price&sortDirection=Asc&page=1&pageSize=20
```

```json
{
  "items": [
    {
      "id": "3f2a…",
      "title": "Неделя в Стамбуле",
      "country": "Турция",
      "durationDays": 7,
      "coverMediaFileId": "9b1c…",
      "priceFrom": 52000,
      "currency": "RUB",
      "nearestDate": "2026-11-10",
      "previews": [{ "mediaFileId": "9b1c…", "alt": "Вид на Босфор", "isCover": true, "sortOrder": 0 }]
    }
  ],
  "totalCount": 1,
  "page": 1,
  "pageSize": 20,
  "totalPages": 1,
  "hasNextPage": false,
  "hasPreviousPage": false
}
```

Фото браузер берёт по `GET /api/v1/media/files/9b1c…/w800`. Поля ответа сокращены; точный состав в DTO `TourSummaryDto` и `PagedResult<T>`.

## Общие правила

| Тема | Как устроено |
|---|---|
| Аутентификация | httpOnly cookie `access_token` и `refresh_token`. Их ставит Gateway при входе; на каждом запросе Gateway превращает cookie в заголовок `Authorization: Bearer`. Подробно: [Вход и сессия](Doc-How-Auth) |
| Роли | `Client` (выдаётся при регистрации), `Manager`, `Admin` |
| Формат | JSON, имена полей в camelCase |
| Ошибки | ProblemDetails: `type`, `title`, `status`, `detail`; у некоторых ошибок есть расширения (например, `missing`) |
| Перечисления | статус заявки (`status`, `newStatus`) передаётся числом: `0` New, `1` InProgress, `2` ProposalSent, `3` Confirmed, `4` Closed, `5` Cancelled |
| Лимиты | на IP: вход, регистрация, обновление токена, выход, восстановление пароля, смена пароля, смена почты, подтверждение и отмена адреса делят 5 запросов в секунду (`RateLimiting:Auth`), остальное 200 в минуту. Сверх лимита 429. `POST /api/v1/auth/password-resets/request` при отказе этого предела отвечает 200 с фразой про проверку почты и `Cache-Control: no-store`. Identity добавляет лимит `auth` (скользящее окно 60 секунд) на те же пути. На dev `RateLimit__PermitLimit=10000`. Свой 429 Identity на запросе восстановления тоже становится этим 200 |
| Версии | ломающие изменения только в `/api/v2`; новые необязательные поля добавляются в `/api/v1` |

### Коды ответов

| Код | Когда |
|---|---|
| 400 | ошибка валидации запроса |
| 401 | нет входа или токен истёк (фронтенд сам пробует `refresh` и повторяет запрос) |
| 403 | вход есть, прав нет (не та роль, чужой тур, чужая заявка) |
| 404 | ресурса нет или он скрыт (черновик тура, непубличное фото, закрытый маршрут `presign`) |
| 409 | конфликт: устаревшая версия тура, удаление не черновика, дубль email или избранного |
| 413 | тело запроса больше лимита nginx: 26 МиБ на `POST /api/v1/media/upload`, 12 МБ на остальных путях `/api/` |
| 422 | тур не проходит проверку публикации, фото чужое, тур недоступен для заявки, недопустимый переход статуса заявки |
| 428 | для изменения тура не передан `If-Match` |
| 429 | превышен лимит запросов |
| 503 | сервис не смог обратиться к другому сервису по gRPC (например, Catalog к Media при публикации). Исключение: Chat при недоступном Booking отвечает 403 |

## Маршруты Gateway

Gateway выбирает маршрут по пути и методу; при пересечении побеждает меньший `Order`. Затем он убирает префикс и отправляет запрос в сервис.

| Маршрут | Внешний путь | Методы | Доступ на Gateway | Сервис и путь внутри |
|---|---|---|---|---|
| `auth-route` | `/api/v1/auth/**` | GET, POST, PATCH, DELETE | все | Identity `/identity/**` |
| `site-settings-admin-route` (Order -1) | `/api/v1/site-settings/manage/{**catch-all}` | GET, PUT | Admin или менеджер с claim `site-settings` | Identity `/identity/site-settings/manage…` |
| `site-settings-public-route` | `/api/v1/site-settings` | GET | все | Identity `/identity/site-settings` |
| `admin-users-route` | `/api/v1/admin/users/**` | GET, POST, PUT | Admin или менеджер с claim `manage-manager-rights` или `manage-staff` | Identity `/identity/admin/users/**` |
| `manager-card-route` | `/api/v1/users/{id}/manager-card` | GET | вошедший | Identity `/identity/users/{id}/manager-card` |
| `catalog-wizard-route` (Order -1) | `/api/v1/catalog/manage/**` | все | Manager, Admin | Catalog `/catalog/manage/**` |
| `catalog-public-route` | `/api/v1/catalog/**` | GET | все | Catalog `/catalog/**` |
| `catalog-manage-route` | `/api/v1/catalog/**` | POST, PUT, PATCH, DELETE | Manager, Admin | Catalog (эндпоинтов записи вне `manage` нет, запрос до действия не доходит; ответ 404 или 405) |
| `client-cards-list-route` (Order -1) | `/api/v1/bookings/clients` | GET, POST, PUT, PATCH, DELETE | Manager, Admin | Booking `/bookings/clients` |
| `client-cards-route` (Order -1) | `/api/v1/bookings/clients/**` | GET, POST, PUT, PATCH, DELETE | Manager, Admin | Booking `/bookings/clients/**` |
| `bookings-route` | `/api/v1/bookings/**` | GET, POST, PUT, PATCH, DELETE | вошедший | Booking `/bookings/**` |
| `favorites-route` | `/api/v1/favorites/**` | GET, POST, DELETE | вошедший | Booking `/favorites/**` |
| `chat-hub-route` (Order 0) | `/api/v1/chat/hubs/**` | все | вошедший | Chat `/hubs/**` |
| `chat-route` (Order 1) | `/api/v1/chat/**` | GET, POST | вошедший | Chat `/chat/**` |
| `media-files-status-route` (Order -2) | `/api/v1/media/files/status` | GET | вошедший | Media `/media/files/status` |
| `media-files-public-route` (Order 0) | `/api/v1/media/files/**` | GET | все | Media `/media/files/**` |
| `media-manage-files-route` (Order 0) | `/api/v1/media/manage/**` | GET | Manager, Admin | Media `/media/manage/**` |
| `media-route` (Order 100) | `/api/v1/media/**` | GET, POST, DELETE | вошедший | Media `/media/**` |
| заглушка в `YarpExtensions` | `/api/v1/media/presign` | GET, POST, PUT, DELETE | закрыт | ответ 404, в сервис не идёт |
| `supply-admin-route` (Order -2) | `/api/v1/supply/admin/{**catch-all}` | GET, POST, PUT, PATCH, DELETE | Admin | Supplier `/supply/admin/**` |
| `supply-staff-route` (Order -1) | `/api/v1/supply/staff/{**catch-all}` | GET, POST, PUT, PATCH, DELETE | Manager, Admin | Supplier `/supply/staff/**` |
| `supply-client-route` (Order -1) | `/api/v1/supply/offers/{offerId}/actualize` | POST | вошедший | Supplier `/supply/offers/{offerId}/actualize` |
| `supply-public-route` | `/api/v1/supply/{**catch-all}` | GET, POST | все | Supplier `/supply/**` |

Маршруты `/api/v1/supply/*` ведут в [Supplier](Doc-Supplier) ([#444](https://github.com/PlutoGr/TravelAgency/issues/444), PR [#567](https://github.com/PlutoGr/TravelAgency/pull/567)). Сейчас в Supplier есть только административные методы `/supply/admin/*` ([Supplier](#supplier)); запрос на другой путь `/api/v1/supply/*`, прошедший проверку доступа на Gateway, получает от сервиса 404.

«Вошедший» означает любую из ролей `Client`, `Manager`, `Admin` (политика `RequireAuthenticated`).

## Вход и профиль (Identity)

| Метод | Путь | Доступ | Тело | Ответ |
|---|---|---|---|---|
| POST | `/api/v1/auth/register` | все | `{ email, password, firstName, lastName, phone? }` | 201, cookie + `{ "success": true }`; 409, если email занят |
| POST | `/api/v1/auth/login` | все | `{ email, password }` | 200, cookie + `{ "success": true }` |
| POST | `/api/v1/auth/refresh` | все | пусто (refresh-токен берётся из cookie) или `{ refreshToken }` | 200, новые cookie |
| POST | `/api/v1/auth/logout` | вошедший | пусто или `{ refreshToken }` | 204, cookie удаляются |
| GET | `/api/v1/auth/me` | вошедший | | `UserProfileDto`: `id`, `email`, `firstName`, `lastName`, `phone`, `role` (`Client`, `Manager`, `Admin`), `createdAt`, `avatarUrl`, `rights` — массив кодов из текущего токена. У клиента `[]`, у администратора все девять кодов, у менеджера включённые коды на момент выпуска токена. Пустые `phone` и `avatarUrl` остаются `null`. Ключей `position`, `tourismSince`, `about`, `tags`, `city`, `languages`, `specialization` нет |
| PATCH | `/api/v1/auth/me` | вошедший | необязательные `firstName`, `lastName`, `phone`. Нет ключа или `null` оставляет прежнее значение. `phone` `""` очищает номер. Незнакомое имя, включая `email`, `role`, `position`, `tourismSince`, `about`, `tags`, `city`, `languages`, `specialization`, даёт 400, профиль не меняется | тот же `UserProfileDto` |
| POST | `/api/v1/auth/me/avatar` | вошедший | multipart file | тот же `UserProfileDto` с `avatarUrl` |
| DELETE | `/api/v1/auth/me/avatar` | вошедший | | тот же `UserProfileDto`, `avatarUrl` равен `null` |
| POST | `/api/v1/auth/password-resets/request` | все | `{ email }` | 200 `{ message }`, фраза про проверку почты и папку «Спам». Тот же ответ, если адрес неизвестен, учётка заблокирована или сработал предел `auth` |
| POST | `/api/v1/auth/password-resets/inspect` | все | `{ token }` | 200 `{ outcome }` |
| POST | `/api/v1/auth/password-resets` | все | `{ token, password, passwordConfirm }` | 200 `{ outcome, session? }` или 400 |
| POST | `/api/v1/auth/me/password` | вошедший | `{ currentPassword, newPassword, passwordConfirm }` | 200, новые cookie и `{ "success": true }` |
| POST | `/api/v1/auth/me/email` | вошедший | `{ email, currentPassword }` | 200 `{ message }`, фраза про письмо на новый адрес |
| POST | `/api/v1/auth/email-confirmations` | все | `{ token }`. Шлюз дописывает `refreshToken` из cookie | 200 `{ outcome, session? }`. Поля токенов в ответе нет |
| POST | `/api/v1/auth/email-cancellations` | все | `{ token }` | 200 `{ outcome }` |
| GET | `/api/v1/users/{id}/manager-card` | вошедший | | `id`, `displayName`, `position`, `tourismSince`, `about`, `tags`, `photos`. `avatarUrl` есть только при сохранённом фото, иначе ключа нет. Пустые `position`, `tourismSince` и `about` остаются `null`. `tags` всегда массив: без тегов это `[]`. `photos` всегда массив `{ id, url, fullUrl }` (до 6, в порядке добавления; `url` - превью `w800`, `fullUrl` - `w1600`, оба публичные), без снимков это `[]`. `Cache-Control: no-store`. Гость 401. Неизвестный id и роль Client: 404 `detail` «User not found.» (без 403). Почты, телефона, `city`, `languages`, `specialization` и роли в ответе нет |
| POST | `/api/v1/auth/me/manager-card/photos` | Manager, Admin | multipart, поле `file` (jpeg, png, webp до 5 МБ) | 200 тот же ответ карточки с новым снимком. `Cache-Control: no-store`. Седьмой снимок: 400 «Можно добавить не больше 6 фото.». Пустое тело или тип вне jpeg, png и webp: 400. Client: 403. Гость: 401 |
| DELETE | `/api/v1/auth/me/manager-card/photos/{photoId}` | Manager, Admin | | 200 тот же ответ карточки без снимка. Чужой или неизвестный `photoId`: 404 «Снимок не найден.». Client: 403. Гость: 401 |
| PATCH | `/api/v1/auth/me/manager-card` | Manager, Admin | снимок `position`, `tourismSince`, `about`, `tags` | 200 тот же ответ, что у `GET /api/v1/users/{id}/manager-card` для текущего пользователя; `photos` в запросе нет, галерею PATCH не меняет. `Cache-Control: no-store`. Client: 403. Гость: 401. Чужой ключ, неверный тип и пропуск любого из четырёх полей: 400, строка не меняется |

Сами токены в теле ответа не возвращаются: Gateway забирает их из ответа Identity и кладёт в cookie.

Роли не меняются. Проверки прав 1–9 на маршрутах пользователей и настроек сайта добавлены в #489: настройки сайта открыты администратору и менеджеру с правом `site-settings`, пользователи открыты администратору и менеджеру с правом `manage-manager-rights` или `manage-staff`. Проверки прав на маршрутах чата этот срез (#488) не включает: это соседняя фича эпика #443. Права 1-4 на маршрутах заявок и клиентов проверяет сам Booking с задачи #490 (PR #563).

Нового маршрута YARP нет: эти пути забирает `auth-route`. `PATCH /api/v1/auth/me/manager-card`, `POST` и `DELETE /api/v1/auth/me/manager-card/photos…` идут туда же, внутри `/identity/me/manager-card`. `manager-card-route` остаётся только GET. На `POST /api/v1/auth/me/password` Identity отдаёт `AuthTokensDto`, Gateway переносит пару в cookie. Подтверждение почты и `PATCH /api/v1/auth/me/manager-card` в `TokenResponsePaths` не входят.

## Настройки сайта (Identity)

| Метод | Путь | Доступ | Тело | Ответ |
|---|---|---|---|---|
| GET | `/api/v1/site-settings` | все | | `SiteSettingsPublicDto`; `Cache-Control: public, max-age=60` |
| GET | `/api/v1/site-settings/manage` | Admin или менеджер с правом `site-settings` | | `SiteSettingsAdminDto`; гость 401, менеджер без права `site-settings` и client 403 |
| PUT | `/api/v1/site-settings/manage` | Admin или менеджер с правом `site-settings` | `{ siteName?, supportPhone?, contactEmail?, officeAddress?, workingHours?, socialLinks?, bannerText?, bannerEnabled }` | обновлённые настройки и `message`; 400 при ошибке проверки |
| GET | `/api/v1/site-settings/manage/audit` | Admin или менеджер с правом `site-settings` | | до 50 записей журнала |

Публичный DTO без `updatedByUserId`. Секреты в тело и в таблицу не принимаются. Подпись писем восстановления и смены адреса из этих полей не берётся. Темы и тексты заданы в `AccountMailComposer` (#169, PR #350). Доставки нет, пока порт отвечает отказом.

## Пользователи (Identity)

Список, карточка, смена роли, блокировка и права менеджера. Доступ есть у администратора, а также у менеджера с правом `manage-manager-rights` (право 7) или `manage-staff` (право 8); права исполнителя Identity перечитывает из базы. Создать, пригласить, удалить или выгрузить пользователя здесь нельзя. Срок блокировки не задаётся. Переписка заблокированного пользователя остаётся на месте. Незавершённые заявки менеджера, которого заблокировали или перевели в клиенты, возвращаются в общую очередь, а его завершённые и отменённые заявки остаются за ним (задача [#491](https://github.com/PlutoGr/TravelAgency/issues/491), PR [#564](https://github.com/PlutoGr/TravelAgency/pull/564)).

| Метод | Путь | Доступ | Тело | Ответ |
|---|---|---|---|---|
| GET | `/api/v1/admin/users` | Admin, право 7 или право 8 | query: `q`, `role`, `status`, `page`, `senior` (`true` оставляет главных менеджеров) | страница по 20; пустой поиск даёт пустой список, а не всех; строка содержит `rights`, `rightsCount`, `isSenior` и `hasNoRights`; менеджер только с правом 7 видит лишь менеджеров; гость 401, менеджер без прав 7 и 8 и client 403. У администратора в ответе есть `queueWithoutHandler` («очередь без обработчика»): `true`, если есть незавершённая заявка без менеджера и ни у одного активного менеджера нет `take-queue` (право 3), иначе `false`; у менеджера с правом 7 или 8 и когда Booking недоступен, поле `null`, список открывается |
| GET | `/api/v1/admin/users/{id}/unfinished-bookings` | Admin, право 7 или право 8 | | `{ count }`: число незавершённых заявок менеджера (`New`, `InProgress`, `ProposalSent`, `Confirmed`) для окна подтверждения; карточка, которую исполнитель не вправе видеть, и неизвестный id дают 404; клиент или администратор 400 «Число незавершённых заявок есть только у менеджера»; Booking недоступен 503 «Сервис заявок недоступен. Число заявок получить нельзя.» |
| GET | `/api/v1/admin/users/{id}` | Admin, право 7 или право 8 | | карточка без пароля и токенов с полями прав и до 50 записей журнала; менеджер только с правом 7 получает карточку клиента или администратора как 404; журнал своей карточки, администратора и главного менеджера менеджеру не отдаётся |
| PUT | `/api/v1/admin/users/{id}/role` | Admin или право 8 (клиент в менеджеры и обратно, кроме администратора и главного менеджера) | `{ role: "Client" \| "Manager" \| "Admin" }` | новая роль; та же роль: 200 «Роль не изменилась» без журнала. Перевод менеджера в клиенты возвращает его незавершённые заявки в очередь и пишет в журнал «возвращено в очередь: N заявок»; Booking недоступен: 503 «Сервис заявок недоступен. Роль и блокировка не изменены.», роль прежняя; если заявки не удалось вернуть за три прохода: 409 «Не удалось вернуть заявки в очередь. Роль и блокировка не изменены.» |
| POST | `/api/v1/admin/users/{id}/block` | Admin или право 8 (только обычные менеджеры; клиент, администратор и главный менеджер дают 403) | `{ reason }` | блокировка; пустая причина 400; повтор 409. Блокировка менеджера возвращает его незавершённые заявки в очередь и пишет в журнал «возвращено в очередь: N заявок»; Booking недоступен: 503 «Сервис заявок недоступен. Роль и блокировка не изменены.», блокировки нет; если заявки не удалось вернуть за три прохода: 409 «Не удалось вернуть заявки в очередь. Роль и блокировка не изменены.» |
| POST | `/api/v1/admin/users/{id}/unblock` | Admin или право 8 (только обычные менеджеры) | | снятие блокировки |
| PUT | `/api/v1/admin/users/{id}/rights` | Admin или право 7 | `{ rights: string[] }`, полный набор включённых кодов | 200 с карточкой; запись целиком или отказ без изменения базы: неизвестный код, цель-клиент и цель-администратор дают 400, свои права, чужой главный менеджер, код `manage-manager-rights` и код, которого нет у исполнителя, дают 403. Отзыв хотя бы одного права гасит сессию цели, выдача без отзыва нет. Каждое сохранение пишет одну запись `RightsChanged` |

Собственную роль понизить нельзя («Нельзя понизить собственную роль»). Заблокировать себя нельзя («Нельзя заблокировать собственный аккаунт»). Эти проверки идут раньше правила «Нельзя: в системе должен остаться хотя бы один администратор». Активный администратор: роль Admin и пустой `BlockedAt`. Понижение и блокировка гасят refresh-токены и делают текущий access-токен недействительным на ближайшем запросе. Повышение роли сессию не рвёт. Задача [#170](https://github.com/PlutoGr/TravelAgency/issues/170). Перед снятием роли менеджера и перед блокировкой менеджера его сессия гасится ещё до возврата заявок. Пока возврат не завершён, вход этого менеджера отвечает 401 «Invalid credentials.», обновление токена 401, смена пароля в настройках 401, установка пароля по ссылке `invalid`. Повтор после 503 продолжает ту же операцию возврата и не снимает заявки второй раз.

## Каталог: публичная часть (Catalog)

Отдаются только опубликованные туры (`Published`).

| Метод | Путь | Доступ | Параметры | Ответ |
|---|---|---|---|---|
| GET | `/api/v1/catalog/tours` | все | `country`, `directionId`, `dateFrom`, `dateTo`, `minPrice`, `maxPrice`, `tourType`, `sortBy` (`CreatedAt`, `Title`, `Price`, `DurationDays`), `sortDirection` (`Asc`, `Desc`), `page`, `pageSize` (по умолчанию 20) | `PagedResult<TourSummaryDto>`: цена «от» и `nearestDate` (`yyyy-MM-dd`) по предложениям с днём вылета не раньше сегодня, до 5 превью |
| GET | `/api/v1/catalog/tours/{id}` | все | | `PublicTourDto`: описание, программа по дням, включено и не включено, питание, проживание, предложения с ценами, фото, `components: []`. Черновик и снятый тур: 404 |
| GET | `/api/v1/catalog/tours/cards?ids=…` | все | до 50 id | карточки для избранного. Снятый тур: только `id`, `title`, обложка и `available: false`. Черновики и несуществующие id в ответ не попадают |
| GET | `/api/v1/catalog/directions` | все | | список направлений |

`dateFrom` и `dateTo`: строка `yyyy-MM-dd`, обе границы включительно. День это `DepartureDate`, местный день города вылета. Хвост со временем отбрасывается (`DepartureCalendarDate.TryParse`), пояс клиента день не сдвигает. «Сегодня» считает `TimeProvider` в поясе `Catalog:DefaultTimeZone` (по умолчанию `Europe/Moscow`): `DepartureDate` равный сегодня ещё входит в цену «от», фильтр цены и `nearestDate`.

`nearestDate` в списке, карточке и на странице тура, и `departureDate` у предложения (`TourPriceDto`): строка `yyyy-MM-dd`. Рядом у предложения остаются `validFrom` и `validTo`.

Параметр `isActive` в фильтре остался от старой модели и на выдачу не влияет: черновики и снятые туры он не открывает.

## Каталог: управление турами (Catalog)

Только Manager и Admin. Менеджер работает со своими турами (владелец `OwnerId`), на чужой получает 403. Admin видит и меняет все туры.

| Метод | Путь | Тело | Ответ |
|---|---|---|---|
| GET | `/api/v1/catalog/manage/tours` | | список туров: у менеджера свои, у админа все. Фильтров в запросе нет |
| GET | `/api/v1/catalog/manage/tours/{id}` | | тур с чек-листом готовности к публикации; версия в заголовке `ETag` |
| POST | `/api/v1/catalog/manage/tours` | необязательно: `{ title?, shortDescription?, description?, departureCity?, country?, tourType?, durationDays?, directionId? }` | 201, черновик. `If-Match` не нужен |
| PUT | `…/{id}/basics` | `{ title, shortDescription, departureCity, country, tourType, durationDays, directionId }` | тур с новой версией |
| PUT | `…/{id}/description` | `{ description }` | |
| PUT | `…/{id}/program` | `{ days: [{ dayNumber, title, description }] }` | |
| PUT | `…/{id}/conditions` | `{ inclusions: [{ text, kind, sortOrder }], mealPlan, accommodationText }` | |
| PUT | `…/{id}/prices` | `{ offers: [{ validFrom, validTo, pricePerPerson, currency, availableSeats }] }`. Конструктор отправляет `validFrom` и `validTo` как `yyyy-MM-dd` | тур; у предложения в ответе ещё `departureDate` (`yyyy-MM-dd`) |
| PUT | `…/{id}/images` | `{ images: [{ mediaFileId, sortOrder, isCover, alt }] }` | 422, если фото не принадлежит владельцу тура |
| POST | `…/{id}/publish` | | тур в статусе `Published`; 422 со списком `missing`, если не готов |
| POST | `…/{id}/unpublish` | | тур в статусе `Unpublished`; 409 для черновика |
| DELETE | `…/{id}` | | 204; удалить можно только черновик, иначе 409 |

Все запросы, кроме `GET` и `POST` черновика, требуют заголовок `If-Match` с версией из `ETag`. Без него 428, с устаревшей версией 409. Как это работает: [Конструктор и публикация тура](Doc-How-Tour-Publishing).

День вылета в `PUT …/prices` отдельно не передаётся. Если у `validFrom` время `00:00:00`, `departureDate` равен этому календарному дню, пояс города не применяется. Если время ненулевое, день считается в поясе города вылета. Города нет в списке `DepartureCityTimeZones`: пояс `Catalog:DefaultTimeZone`.

## Заявки и избранное (Booking)

| Метод | Путь | Доступ (Gateway и сервис) | Тело | Ответ |
|---|---|---|---|---|
| POST | `/api/v1/bookings` | вошедший | `{ tourId, comment? }` | 201, заявка в статусе New, с закреплённым менеджером клиента или в общей очереди; 422 `tour-unavailable`, если тур не опубликован; 503, если вызов Identity для проверки роли закреплённого менеджера завершился ошибкой, кроме NotFound (заявка не сохраняется) |
| GET | `/api/v1/bookings?assigned=me\|queue\|all` | Manager, Admin | | `all` (по умолчанию): заявки, которые вызывающий вправе открыть: свои, чужие с `others-clients` (право 1), из очереди с `take-queue` (право 3); `me`: где текущий пользователь ответственный; `queue`: без ответственного, только менеджеру с `take-queue` и Admin, иначе 403 «Очередь заявок доступна только с правом брать заявки из очереди.»; другое значение: 400 |
| GET | `/api/v1/bookings/my` | вошедший | | заявки текущего пользователя |
| GET | `/api/v1/bookings/{id}` | клиент только свою (иначе 403); Manager свою всегда, чужую с `others-clients`, из очереди с `take-queue`, иначе 403 «Недостаточно прав, чтобы открыть эту заявку.»; Admin любую | | заявка с предложениями; менеджер и админ дополнительно получают имя и email клиента и `assignmentHistory` |
| PATCH | `/api/v1/bookings/{id}/status` | клиент только свою и только в `Cancelled`; Manager свою всегда, чужую с `manage-foreign-bookings` (право 4); Admin любую; заявка из очереди сначала берётся; иначе 403 «Недостаточно прав, чтобы вести эту заявку.» | `{ newStatus }` | заявка; 400, если `newStatus` = Confirmed (для этого есть `confirm`); 422 на недопустимый переход |
| POST | `/api/v1/bookings/{id}/proposal` | Manager свою всегда, чужую с `manage-foreign-bookings`; Admin; заявка из очереди сначала берётся; иначе 403 | `{ notes? }` | 201, предложение со снимком тура |
| POST | `/api/v1/bookings/{id}/confirm` | клиент свою заявку; Manager свою всегда, чужую с `manage-foreign-bookings`; Admin; заявка из очереди сначала берётся; иначе 403 | `{ proposalId }` | заявка в статусе Confirmed |
| POST | `/api/v1/bookings/{id}/take` | Manager с `take-queue`, Admin (клиент и менеджер без `take-queue`: 403) | `{ expectedManagerId? }` | 200 `BookingDto`, ответственный: текущий пользователь; 403 «Взять можно только заявку из очереди и только с правом брать заявки из очереди.», если нет права или заявка закреплена за другим менеджером; 404; 409 «Заявку уже взял другой менеджер»; 422, если заявка `Closed` или `Cancelled` |
| PUT | `/api/v1/bookings/{id}/assigned-manager` | Manager свою заявку всегда, чужую с `manage-foreign-bookings`; Admin; заявка из очереди сначала берётся; иначе 403 (клиент: 403) | `{ managerId, expectedManagerId?, comment? }` (`comment` до 500 символов) | 200 `BookingDto`; 400 «Указанный пользователь не менеджер.», если Identity пользователя не нашёл или роль не Manager; 400 «Указанный менеджер заблокирован.», если цель заблокирована; 404; 409; 422; 503 при другой ошибке вызова Identity |
| GET | `/api/v1/bookings/clients` | Manager, Admin (гость 401, Client 403 на Gateway) | | учётки с ролью Client и хотя бы одной заявкой; менеджер без `others-clients` видит только своих и свободных клиентов, клиент другого действующего менеджера в список не входит: `id`, `displayName`, `email`, `bookingCount`; `avatarUrl` и `phone` только при значении; `Cache-Control: no-store`. Неизвестная учётка и другая роль в массив не входят. Сбой Identity, кроме NotFound сводки такой строки: 503 |
| GET | `/api/v1/bookings/clients/{id}` | Manager, Admin (гость 401, Client 403 на Gateway); клиент другого действующего менеджера без `others-clients` отвечает 404 | | `id`, `displayName`, `email`, `bookings` (`id`, `tourId`, `status`, `createdAt`), `notes` (`id`, `text`, `authorName`, `createdAt`); `avatarUrl` и `phone` только при значении; `Cache-Control: no-store`. 404, `detail` равен `Client card was not found.` Сбой Identity, кроме NotFound: 503 |
| POST | `/api/v1/bookings/clients/{id}/notes` | Manager, Admin (гость 401, Client 403 на Gateway); клиент должен быть виден пишущему, иначе 404 | `{ text }` | 201, одна заметка `id`, `text`, `authorName`, `createdAt`; `Cache-Control: no-store`. Пустой `text`: 400, `title` равен `Validation Error`, `errors.text` - «Напишите текст заметки.» Длиннее 500 символов после обрезки: 400, `errors.text` - «Заметка не длиннее 500 символов.» Тот же 404, если карточки нет, строка не пишется |
| GET | `/api/v1/favorites` | вошедший | | избранное текущего пользователя |
| POST | `/api/v1/favorites/{tourId}` | вошедший | | 201; 409, если тур уже в избранном |
| DELETE | `/api/v1/favorites/{tourId}` | вошедший | | 204 |

В `BookingDto` есть `assignedManagerId`, `assignedAt` и `assignedManagerName`. `assignmentHistory` (`id`, `previousManagerId`, `newManagerId`, `changedByUserId`, `changedAt`, `comment`) заполнен только для Manager и Admin. Подробно: [Booking](Doc-Booking#ответственный-менеджер).

В `BookingDto` поле `clientPhone` по-прежнему `null`. `GetUserSummary` телефон не передаёт, `GetUserPhone` в заявку не подставляется. Подробно: [Booking](Doc-Booking#ответственный-менеджер).

Карточка клиента (#105, PR #349). Оба маршрута с `Order` -1 и политикой `RequireManagerOrAdmin` выбираются раньше `bookings-route`. Префикс `/api/v1` снимается. В Booking политика `RequireManager`, админ проходит по иерархии ролей.

`GET /api/v1/bookings/clients` упорядочен по дате создания последней заявки, свежие сверху; при равной дате - по `id` по убыванию. `bookingCount` считает все заявки, включая закрытые и отменённые. Заметок и строк заявок в элементе нет.

`GET /api/v1/bookings/clients/{id}`: заявки и заметки свежие сверху, при равной дате - по `id` по убыванию. `status` - то же число, что у заявки (`0` New … `5` Cancelled). Названия тура в ответе нет. `authorName` - текущий `display_name` из `GetUserSummary`. Пустое имя и NotFound автора дают «Сотрудник».

Ключ `phone` пишется только для непустой строки. Правило считается в Booking до вызова Identity. Админ вызывает `GetUserPhone` всегда. Менеджер вызывает его для своего клиента: пока его id стоит в `AssignedManagerId` хотя бы одной заявки этого клиента, включая закрытую и отменённую. Телефон чужого или свободного клиента менеджер получает только с `foreign-phones` (право 2) и только если клиент ему виден. Иначе вызова нет и ключа `phone` нет.

Видимость клиентов (задача #490, PR #563). Свой клиент: хотя бы одна заявка закреплена за этим менеджером. Свободный клиент: ни одна заявка не закреплена за действующим менеджером (роль Manager и нет блокировки), то есть все заявки в очереди или закреплены за заблокированным менеджером либо за учёткой, которая уже не менеджер. Своих и свободных клиентов менеджер видит без права 1, клиента другого действующего менеджера только с `others-clients`. Для этого Booking пакетно читает сводки ответственных менеджеров через `GetUsersSummary`; сбой этого вызова даёт 503. Подробно: [Booking](Doc-Booking#карточка-клиента).

`NotFound` у `GetUserPhone` даёт 404 с тем же `detail`: и карточка, и весь список. Это не пустой номер.

404 с `detail` `Client card was not found.` также при id не guid, пустом guid, отсутствующей учётке, роли не Client и при нуле заявок. Нуль заявок Identity не вызывает. Любой другой сбой gRPC Identity даёт 503, `detail` равен `Upstream service unavailable`. Список в этом случае не отдаёт часть строк. На `POST` сбой сводки автора даёт 503 до записи.

Проверка `text` идёт раньше проверки клиента. Крайние пробелы снимаются. Пустое поле, `null` и строка из пробелов - одна фраза «Напишите текст заметки.» Назначение для записи не требуется. `GET` заметок, `PUT`, `PATCH` и `DELETE` списка, карточки и заметки, а также `POST` списка и карточки без `/notes` отвечают 405 без тела.

Заметки нет в `BookingDto`, в `GET /api/v1/bookings/my`, в сообщении чата, в `GET` и `PATCH /api/v1/auth/me` и в `GetUserSummary`.

Переходы статусов и снимок тура: [Заявки и чат](Doc-How-Booking-Chat).

## Чат (Chat)

Чат один на клиента с агентством. Методы под `/api/v1/chat`, все требуют входа. Доступ проверяет сам сервис Chat по роли, правам токена и картине клиента (задача #492): клиент читает и пишет только в свой чат, Manager без `others-clients` читает и пишет чаты своих и свободных клиентов, чужой чат даёт 403 «Нет доступа к этому чату.», Manager с `others-clients` и Admin читают и пишут любой чат, остальным 403. «Общие», поиск `q` по списку и `unread` у Manager без `others-clients` считают только свободных клиентов вне «Моих». Если Booking или Identity недоступны и без них нельзя решить доступ, ответ 503. Ответственный за заявку менеджер чат не ограничивает. Список чатов, чат по идентификатору клиента и отправка клиенту первым доступны только Manager и Admin.

| Метод | Путь | Доступ | Ответ |
|---|---|---|---|
| GET | `/api/v1/chat/conversations?tab=mine\|all&q=&limit=&cursor=` | Manager, Admin | список чатов сотрудника, не больше 100 за раз; `q` (до 100 символов) оставляет чаты, где имя клиента или текст сообщения человека содержит подстроку без учёта регистра |
| GET | `/api/v1/chat/conversations/me` | Client | чат клиента и шапка; если чата нет, ответ без чата с шапкой |
| GET | `/api/v1/chat/conversations/{id}` | клиент чата, Manager с доступом к чату, Admin | чат с шапкой, заявками клиента и курсорами прочтения |
| GET | `/api/v1/chat/clients/{clientId}/conversation` | Manager с доступом к чату, Admin | то же по идентификатору клиента |
| GET | `/api/v1/chat/conversations/{id}/search?q=&bookingId=&withoutBooking=` | клиент чата, Manager с доступом к чату, Admin | `{ seqs, total }`: номера сообщений, где текст или имя файла содержит `q` (обязателен, до 100 символов), по возрастанию, не больше 500 последних; переход к сообщению через `aroundSeq` ленты; отбор по заявке как у ленты |
| GET | `/api/v1/chat/conversations/{id}/messages` | клиент чата, Manager с доступом к чату, Admin | лента по возрастанию `seq`: `beforeSeq`, `afterSeq`, `aroundSeq`, `limit` (не больше 100), отбор `bookingId` или `withoutBooking` |
| POST | `/api/v1/chat/conversations/me/messages` | Client | отправка в свой чат: `clientMessageId` обязателен, `bookingId` и `attachmentIds` необязательны; текст обязателен, только если нет вложений |
| POST | `/api/v1/chat/conversations/{id}/messages` | клиент чата, Manager с доступом к чату, Admin | отправка в чат: `clientMessageId` обязателен, `bookingId` необязателен и должен принадлежать клиенту чата, `attachmentIds` необязателен |
| POST | `/api/v1/chat/clients/{clientId}/messages` | Manager с доступом к чату, Admin | сотрудник пишет клиенту первым; чат создаётся, если его не было; `attachmentIds` как при отправке |
| POST | `/api/v1/chat/conversations/{id}/read` | клиент чата, Manager с доступом к чату, Admin | `upToSeq`: курсор своей стороны |
| GET | `/api/v1/chat/unread` | вошедший | у клиента число по его чату; у сотрудника `mine`, `all` и `total` |
| SignalR | `/api/v1/chat/hubs/chat` | вошедший | методы `JoinConversation(conversationId)`, `LeaveConversation(conversationId)`, `Typing(conversationId)`; события `MessageCreated`, `ReadUpTo`, `Typing`, `Presence`, `ConversationUpdated` |

Вложения (задача #432): `attachmentIds` до 100 файлов `chat-attachment`, загруженных отправителем для клиента этого чата; заблокированный, чужой или неизвестный файл даёт 400, недоступный Media 503. В ленте у сообщения `attachments` со снимком и текущим `scanStatus`. Подробно: [Chat](Doc-Chat#чаты-клиента-с-агентством).

Старый путь чата по заявке удалён (задача #436): `GET /api/v1/chat/booking/{bookingId}/messages` отвечает 404, методов хаба `JoinBookingGroup` и `SendMessage` и события `MessageReceived` больше нет. Карточка заявки показывает ленту чата клиента с отбором `bookingId`. Подробно: [Chat](Doc-Chat#чаты-клиента-с-агентством), [Живые события](Doc-Chat#живые-события), [Заявки и чат](Doc-How-Booking-Chat).

## Файлы (Media)

| Метод | Путь | Доступ | Ответ |
|---|---|---|---|
| POST | `/api/v1/media/upload?purpose=chat-attachment&clientId=` | вошедший; клиент только для себя (`clientId` пустой или свой, иначе 403); Manager и Admin обязаны указать клиента (иначе 400); Manager без `others-clients` в чужой чат: 403 | вложение чата: любой тип до 25 МиБ, пустой или больше: 400; необязательный `asFile=true` сохраняет исходные байты и помечает вложение как файл; не больше 30 загрузок в час на пользователя, иначе 429. 201, файл в статусе «Проверяется» |
| GET | `/api/v1/media/files/status?ids=` | вошедший | `{ files: [{ id, scanStatus }] }` только по файлам, которые вызывающий вправе видеть; видимый удалённый файл приходит со статусом `unavailable`; неизвестные и чужие id пропускаются; больше 100 id: 400 |
| GET | `/api/v1/media/{id}/preview` | загрузивший, клиент чата, Manager, Admin; Manager без `others-clients` не получает превью вложения чужого чата (404) | миниатюра ленты проверенной картинки, иначе 404. `nosniff`, `sandbox`, `private, no-store` |
| GET | `/api/v1/media/{id}/preview?size=feed-lg` | как у `/preview` | миниатюра около 800 px; если её нет, миниатюра 200 px. Те же заголовки |
| POST | `/api/v1/media/upload` | вошедший; с `?purpose=tour-image` или `?purpose=trip-photo` только Manager и Admin | multipart, поле `file`. 201: `{ id, fileName, contentType, sizeBytes, thumbnails: [{ id, width, height }], uploadedAt, width?, height?, isPublic? }`. Адресов в ответе нет |
| GET | `/api/v1/media/files/{id}/{w200\|w800\|w1600}` | все | превью фото тура, аватара и фото из поездок; только для публичных файлов, иначе 404. `Cache-Control: public, max-age=31536000, immutable` |
| GET | `/api/v1/media/manage/files/{id}/{size}` | Manager и Admin на Gateway; в сервисе владелец файла или Admin, иначе 403 | превью черновика. `Cache-Control: private, no-store` |
| GET | `/api/v1/media/{id}` | вошедший. Публичный `tour-image`, владелец, Manager или Admin. Публичный файл другого purpose и чужой непубличный файл: 404, как неизвестный id | оригинал потоком. Ответ, кроме публичного фото тура: `Cache-Control: private, no-store`. Аноним: 401. Вложение чата: загрузивший, клиент чата, Manager, Admin; Manager без `others-clients` не получает файл вложения чужого чата (404); только после проверки (иначе 409), всегда `Content-Disposition: attachment`, `nosniff`, `Content-Security-Policy: sandbox`, `application/octet-stream`, кроме проверенной картинки |
| DELETE | `/api/v1/media/{id}` | только владелец файла, иначе 403 | 204, файл и превью удаляются из хранилища. Отправленное вложение чата или файл с `ChatAttached`: 409 «Вложение уже отправлено в сообщении и его нельзя удалить.» Неушедший черновик удаляется. Если Chat недоступен, вложение чата не удаляется: 503 |
| любой | `/api/v1/media/presign` | закрыт на Gateway | 404 |

Тело запроса на загрузку принимается до 26 МиБ (26 × 1024 × 1024 байт), на остальных путях `/api/` до 12 МБ; тело больше предела получает 413 от nginx. Вложение чата (`purpose=chat-attachment`) принимается до 25 МиБ любого типа, см. первую строку таблицы. Ограничения остальных загрузок (фото туров, аватары, фото из поездок): файл до 10 МБ (файл от 10 до 26 МБ доходит до Media и получает 400 «File size must not exceed 10 MB»); общие типы `image/jpeg`, `image/png`, `image/webp`, `image/gif`, `application/pdf`; для фото туров только jpeg, png и webp; для фото из поездок jpeg, png и webp до 5 МБ. Содержимое файла сверяется с заявленным типом. Подробно: [Картинки](Doc-How-Images).

## Supplier

Административные методы источников туров ([#445](https://github.com/PlutoGr/TravelAgency/issues/445), PR [#569](https://github.com/PlutoGr/TravelAgency/pull/569)). Gateway пускает к `/api/v1/supply/admin/**` только роль Admin, и сам Supplier требует политику `RequireAdmin`. Manager и Client получают 403, запрос без входа 401. Устройство хоста описано в [Supplier](Doc-Supplier#хост-источников).

| Метод | Путь | Доступ | Запрос | Ответ |
|---|---|---|---|---|
| GET | `/api/v1/supply/admin/sources` | Admin | | 200, массив источников по приоритету и коду: `id`, `code`, `kind`, `adapterType`, `name`, `enabled`, `priority`, `perMinuteLimit`, `maxConcurrentSearches`, `dailyBudget`, `budgetShares` (`visitors`, `background`, `actualization`), `budgetTimezone`, `disabledUntil`, `circuitOpen`, `budget` (день и расход с лимитами по долям), `schedules` |
| PUT | `/api/v1/supply/admin/sources/{id}` | Admin | любые из полей `enabled`, `priority`, `perMinuteLimit`, `maxConcurrentSearches`, `dailyBudget`, `budgetShares`, `budgetTimezone`, `schedules` (`jobKind`, `intervalMinutes`, `dailyAt`, `enabled`) | 200, обновлённый источник. 400 при лимите, числе одновременных поисков или бюджете меньше 1, долях с суммой не 100 или отрицательных, неизвестном часовом поясе, неизвестном виде задачи или неверном `dailyAt`. Неизвестный `id`: 404 «Источник не найден» |
| POST | `/api/v1/supply/admin/sources/{id}/runs` | Admin | `{ "jobKind": "dictionaries" \| "hotels" \| "price_from" \| "hot_offers" \| "health" }` | 200 `{ "runId": ... }`, запуск идёт в фоне. Неизвестный вид задачи: 400. Неизвестный `id`: 404. Если такой же запуск уже идёт, возвращается его `runId` |
| GET | `/api/v1/supply/admin/runs` | Admin | query `sourceId`, `status` (`running`, `succeeded`, `failed`), `page` (с 1), `pageSize` (по умолчанию 20) | 200 `{ items, total, page, pageSize }`, новые запуски сверху; строка: `id`, `sourceId`, `sourceCode`, `jobKind`, `startedAt`, `finishedAt`, `status`, `itemsIn`, `itemsUpserted`, `requestsUsed`, `errorKind`, `errorMessage` |
| GET | `/api/v1/supply/admin/metrics` | Admin | | 200 `{ day, sources: [{ source, requests, failures, budgetUsedVisitors, budgetUsedBackground, budgetUsedActualization, averageLatencyMs }], runsSucceeded, runsFailed, requestsUsed }` за текущие сутки каждого источника |

Ключи источников в ответах не возвращаются.

## Служебное

| Путь | Где | Что |
|---|---|---|
| `/healthz` | nginx | без пароля; `Healthy`, если Gateway и все сервисы готовы |
| `/health/live`, `/health/ready` | Gateway и каждый сервис | внутри сети; снаружи не опубликованы |
