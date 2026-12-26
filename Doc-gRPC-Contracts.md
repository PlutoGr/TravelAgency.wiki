# Межсервисные контракты (gRPC)

Сервисы вызывают друг друга напрямую по gRPC, минуя Gateway. Контракты лежат в `src/Shared/TravelAgency.Contracts.Grpc/Protos/`: `identity.proto`, `catalog.proto`, `booking.proto`, `media.proto`, `supplier.proto`.

## Простой пример

Клиент или менеджер отправляет сообщение с `bookingId`, то есть со ссылкой на заявку. Доступ к чату Chat проверяет сам, по роли из токена. У Booking он спрашивает только клиента заявки, чтобы убедиться, что заявка принадлежит клиенту этого чата:

```text
Chat → booking-service:8081  BookingService/GetBookingAssignment { booking_id: "…" }
Booking → Chat               { client_id: "…", assigned_manager_id: "…", previous_manager_ids: [...] }
```

Если заявка не найдена или принадлежит другому клиенту, Chat отвечает 400 «Заявка не относится к клиенту этого чата.». Если Booking недоступен, отправка отвечает 503.

## Как устроен вызов

- gRPC-сервер каждого сервиса слушает отдельный порт **8081** (HTTP/2 без TLS, внутри сети Docker). REST работает на 8080.
- Адреса задаются настройками `GrpcClients__<Сервис>ServiceUrl`, например `http://catalog-service:8081`.
- Каждый вызов несёт метаданные `x-internal-auth` с общим сервисным токеном (`GrpcSettings__InternalServiceToken`, на сервере переменная `GRPC_INTERNAL_SERVICE_TOKEN`). Проверяет его `GrpcAuthInterceptor` из `Shared.Infrastructure`; без токена ответ `Unauthenticated` (код 16).
- Через Gateway gRPC наружу не публикуется.
- После каждого деплоя смоук-проверка шлёт по одному вызову без токена на каждый сервер и ждёт ответ HTTP/2 с кодом 16 (см. [Где и как работает](Doc-Infrastructure#шаги-деплоя)).

## Кто кого вызывает

| Вызывающий | Сервер | RPC | Когда |
|---|---|---|---|
| Booking | Catalog | `GetTourSnapshot` | создание заявки, добавление в избранное |
| Booking | Catalog | `GetTourSnapshotForExistingBooking` | создание предложения по заявке |
| Booking | Identity | `GetUserSummary` | карточка заявки для менеджера и админа; имя ответственного; проверка роли Manager и признака блокировки (`is_blocked`) при создании заявки и в `PUT …/assigned-manager` |
| Booking | Identity | `GetUsersSummary` | список и карточка клиентов и запись заметки: сводки ответственных менеджеров (роль и `is_blocked`), чтобы отличить свободного клиента; пакетами до 100 id, сбой не маскируется пустым списком (ответ 503) |
| Booking | Identity | `GetUserPhone` | номер для карточки и списка клиентов, после правила телефона в Booking |
| Booking | Chat | `AppendSystemMessage` | отправитель outbox доставляет `BookingCreated` |
| Chat | Booking | `GetBookingAssignment` | отправка в чат с `bookingId`: `client_id`, чтобы проверить, что заявка принадлежит клиенту чата |
| Chat | Booking | `ListManagerClientIds` | вкладка «Мои» и счётчики сотрудника |
| Chat | Booking | `GetClientBookings` | шапка чата и подписи менеджеров в списке, один вызов на страницу |
| Chat | Identity | `GetUsersSummary` | имена менеджеров и клиентов для списка и шапки, имя автора и снимок имени при отправке, проверка, что сотрудник пишет первым клиенту; один вызов на сообщение и на страницу списка |
| Catalog | Media | `GetMediaFiles` | сохранение фото тура и публикация: владелец, размеры, ширина обложки |
| Chat | Media | `GetMediaFiles` | отправка сообщения с `attachmentIds` (проверка и снимок вложения) и чтение ленты (текущий статус проверки), пакеты до 100 id |
| Media | Identity | `GetUserSummary` | загрузка вложения чата сотрудником: проверка, что `clientId` является клиентом |
| Identity | Booking | `CountUnfinishedBookings` | число незавершённых заявок менеджера для `GET /api/v1/admin/users/{id}/unfinished-bookings` и проверка, что после возврата у менеджера не осталось незавершённых заявок |
| Identity | Booking | `ReturnManagerBookingsToQueue` | снятие роли менеджера или блокировка менеджера: возврат его незавершённых заявок в очередь |
| Identity | Booking | `CountUnfinishedQueueBookings` | список пользователей у администратора: подсказка «очередь без обработчика» |
| Catalog | Media | `MarkMediaFilesPublic` | публикация тура и `PUT images` у уже опубликованного тура |
| Chat | Media | `BindChatAttachments` | отправка сообщения с вложениями: файл помечается отправленным до сохранения |
| Media | Chat | `ListReferencedMediaIds` | уборка неотправленных вложений: какие id уже есть в сообщениях |
| Media | Chat | `CheckChatAccess` | чтение файла, миниатюры и статуса вложения чата и загрузка вложения менеджером без `others-clients`: доступ вызывающего к чату клиента (задача #492) |

## identity.proto

Сервис `IdentityGrpc`.

| RPC | Запрос | Ответ |
|---|---|---|
| `GetUserSummary` | `user_id` | `user_id`, `email`, `first_name`, `last_name`, `role`, `avatar_url`, `display_name`, `is_blocked` |
| `GetUsersSummary` | `repeated user_ids` (до 100) | `repeated users`: те же поля, что у `GetUserSummary` |
| `GetUserPhone` | `user_id` | `user_id`, `phone` |

`GetUserSummary` телефон не возвращает. Поле `is_blocked` (задача #490, PR #563) показывает, заблокирована ли учётка: Booking по нему не закрепляет заблокированного менеджера на новой заявке и не принимает его целью передачи. В `GetUserPhone` поле `phone` - пустая строка, если номера нет. Неизвестный `user_id` - `NotFound`. Вызов делает только Booking и только когда зрителю номер разрешён. Задача #105, PR #349.

## catalog.proto

Сервис `CatalogService`.

| RPC | Запрос | Ответ |
|---|---|---|
| `GetTourSnapshot` | `tour_id` | `TourSnapshotResponse`; `found = true` только для опубликованного тура |
| `GetTourSnapshotForExistingBooking` | `tour_id` | тот же ответ; `found = true` для опубликованного и снятого тура, для черновика `false` |

`TourSnapshotResponse`: `tour_id`, `title`, `description`, `price`, `currency`, `duration_days`, `snapshot_taken_at`, `found`.

Цена в снимке: самая низкая цена предложения, действующего сегодня; если такого нет, самая низкая цена среди всех предложений тура. Если предложений нет, `price = 0`, `currency = "USD"`.

## booking.proto

Сервис `BookingService`.

| RPC | Запрос | Ответ |
|---|---|---|
| `ValidateBookingAccess` | `booking_id`, `user_id` | `has_access`, `optional bool can_write = 2`. Остался в контракте и на сервере Booking, но после задачи #436 его не вызывает ни один сервис |
| `GetBookingAssignment` | `booking_id` | `client_id`, `assigned_manager_id` (пустая строка, если заявка в очереди), `repeated previous_manager_ids` |
| `ListManagerClientIds` | `manager_id` | `repeated client_ids`: клиенты, у которых есть заявка с этим ответственным, в любом статусе, без повторов |
| `GetClientBookings` | `repeated client_ids` | `repeated bookings`: `booking_id`, `client_id`, `status` (имя статуса), `assigned_manager_id` (пустая строка, если в очереди), `created_at` (UTC, ISO 8601) |
| `CountUnfinishedBookings` | `manager_id` | `count`: заявки менеджера в статусах `New`, `InProgress`, `ProposalSent`, `Confirmed` |
| `ReturnManagerBookingsToQueue` | `manager_id`, `operation_id`, `changed_by_user_id` | `returned_count`: сколько незавершённых заявок менеджера возвращено в очередь; повтор с тем же `operation_id` отдаёт прежнее число и ничего не меняет |
| `CountUnfinishedQueueBookings` | пусто | `count`: незавершённые заявки без ответственного |

`ListManagerClientIds` и `GetClientBookings`: неверный или пустой идентификатор даёт `InvalidArgument`; пустой список клиентов даёт пустой ответ. Оба читают базу одним запросом. У `GetClientBookings` не больше 100 идентификаторов, больше даёт `InvalidArgument` до обращения к базе. `GetUsersSummary`: неизвестные идентификаторы пропускаются, повторы схлопываются, пустой список даёт пустой ответ, неверный идентификатор или больше 100 дают `InvalidArgument`; вызывает только Chat, задача #440. Вызывает только Chat. Если Booking ещё не знает этих методов или недоступен, Chat отвечает 503 на «Мои» и счётчики сотрудника, остальное работает без подписей менеджеров. Задача #427, PR #439.

`ValidateBookingAccess` остался в `booking.proto` и на сервере Booking, но Chat его больше не вызывает: старый путь чата по заявке удалён (задача #436), а доступ к чату клиента с агентством Chat проверяет сам, по роли из токена. Логика метода, пока он есть в контракте:

| Кто | `has_access` | `can_write` |
|---|---|---|
| клиент заявки | `true` | `true` |
| Admin | `true` | `true` |
| Manager, ответственный за заявку | `true` | `true` |
| другой Manager, заявка в очереди или у другого | `true` | `false` |
| неизвестная заявка или пользователь, другая роль | `false` | `false` |

Роль Booking спрашивает у Identity. `can_write` объявлен как `optional`.

Три метода очереди (задача #491, PR #564) вызывает только Identity. Неверный или пустой идентификатор даёт `InvalidArgument`. `ReturnManagerBookingsToQueue` снимает ответственного с незавершённых заявок менеджера, пишет историю назначений и outbox `BookingManagerAssigned` с пустым новым менеджером и запоминает операцию в `ManagerBookingReturns`; если `operation_id` уже записан за другим менеджером, ответ `InvalidArgument`. Сбой любого из трёх вызовов Identity считает недоступностью Booking.

`GetBookingAssignment`: неверный `booking_id` даёт `InvalidArgument`, неизвестная заявка `NotFound`. В `previous_manager_ids` все менеджеры из истории назначений, кроме текущего, без повторов. Вызывается только через gRPC-порт с сервисным токеном. Chat вызывает метод при отправке сообщения с `bookingId` и берёт из ответа только `client_id`. Чтение чата и ленты этот метод не вызывает. Задача #426, PR #438.

## chat.proto

Сервис `ChatInternalService`, сервер Chat на порту 8081.

| RPC | Запрос | Ответ |
|---|---|---|
| `AppendSystemMessage` | `client_id`, `event_key`, `event_type`, `booking_id`, `data_json` (объект JSON, до 4 КБ), `occurred_at` (UTC, ISO 8601, становится временем сообщения) | `message_id`, `seq`, `created`. Повтор с тем же `event_key` возвращает уже сохранённое сообщение и `created = false`, номер не сдвигается. Чата нет - создаётся. Неверные поля - `InvalidArgument` |
| `ListReferencedMediaIds` | `ids[]` (не больше 100) | подмножество id, которые встречаются во вложениях сообщений |
| `CheckChatAccess` | `client_ids[]` (не больше 100, иначе `InvalidArgument`), `user_id` (обязателен), `role`, `rights[]` | `allowed_client_ids[]`: клиенты, к чатам которых вызывающему разрешён доступ. Решение принимает `ChatAccessPolicy`. Если Booking или Identity недоступны и без них нельзя решить доступ, `Unavailable` |

## media.proto

Сервис `MediaService`.

| RPC | Запрос | Ответ |
|---|---|---|
| `GetMediaFiles` | `ids[]` | `files[]`: `id`, `owner_id`, `content_type`, `width`, `height`, `is_public`, `available_sizes` (`w200`, `w800`, `w1600`), `purpose`, `scan_status` = 9 (`pending`, `clean`, `blocked`; пусто у файлов без проверки), `chat_client_id` = 10 (пусто, если не вложение чата), `original_file_name` = 11, `size_bytes` = 12, `chat_as_file` = 13. Не больше 100 id за вызов. Неизвестные и удалённые id пропускаются |
| `MarkMediaFilesPublic` | `ids[]` | пусто. Ставит `IsPublic = true` только у активных файлов с `purpose = tour-image`. Другое назначение, неизвестные и удалённые id не меняются. Флаг никогда не снимается, повтор безопасен |
| `BindChatAttachments` | `ids[]` (не больше 100) | Если каждый id — активное вложение чата, все они помечаются отправленными и возвращаются. Если хотя бы один id неизвестен, удалён или другого назначения, не привязывается ни один и ответ пустой. Повтор безопасен |

## supplier.proto

Сервис `SupplierService`, сервер Supplier на порту 8081 ([#444](https://github.com/PlutoGr/TravelAgency/issues/444), PR [#567](https://github.com/PlutoGr/TravelAgency/pull/567)).

| RPC | Запрос | Ответ |
|---|---|---|
| `GetOfferSnapshot` | `offer_id`, `actualize`, `adults`, `child_ages[]` | `status` (`OK`, `NOT_FOUND`, `EXPIRED`, `NOT_AVAILABLE`), `snapshot` |
| `GetHotelSummaries` | `hotel_ids[]` | `hotels[]`: `hotel_id`, `name`, `country`, `resort`, `stars` |

Обработчик пока пустой: вызов с сервисным токеном получает ответ «не реализовано». Вызов без токена отклоняется с кодом 16. Вызывающих Supplier по gRPC пока нет. Смоук после деплоя вызывает `GetOfferSnapshot` без токена и ждёт код 16.

## Совместимость

Поля в `.proto` не переименовываются и не переиспользуются по номерам: новые поля добавляются с новым номером, старые клиенты их игнорируют.
