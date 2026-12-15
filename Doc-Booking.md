# Booking

`src/Services/Booking/`. Заявки на туры, предложения менеджера и избранное. База `travel_booking`.

## Простой пример

Клиент на странице тура нажимает «Оставить заявку»:

```http
POST /api/v1/bookings
{ "tourId": "3f2a…", "comment": "Двое взрослых, июль" }
→ 201 { "id": "b7c1…", "status": 0, … }
```

Booking сначала спрашивает у Catalog по gRPC, опубликован ли тур. Если нет, ответ 422 `tour-unavailable`, заявка не создаётся. Дальше заявку ведёт менеджер: берёт в работу, отправляет предложение, клиент его подтверждает. Весь сценарий: [Заявки и чат](Doc-How-Booking-Chat).

## Модель

| Сущность | Поля |
|---|---|
| `Booking` | `Id`, `ClientId`, `TourId`, `Comment`, `Status`, `CreatedAt`, `UpdatedAt`, `AssignedManagerId`, `AssignedAt`, `TourTitleSnapshot` (до 200 символов), `TourDurationDaysSnapshot`: название и длительность тура на момент создания заявки; у заявок, созданных до миграции `AddBookingTourSnapshotAndOutboxDelivery`, пустые |
| `BookingStatusHistory` | `BookingId`, `Status`, `ChangedByUserId`, `ChangedAt` |
| `BookingAssignmentHistory` | `BookingId`, `PreviousManagerId`, `NewManagerId`, `ChangedByUserId`, `ChangedAt`, `Comment` (до 500 символов): одна строка на каждую смену ответственного |
| `Proposal` | `BookingId`, `ManagerId`, `TourSnapshot`, `Notes`, `IsConfirmed`, `CreatedAt` |
| `TourSnapshot` | `TourId`, `Title`, `Description`, `Price`, `Currency`, `DurationDays`, `SnapshotTakenAt`: копия тура на момент предложения |
| `Favorite` | `UserId`, `TourId`, `AddedAt`; пара уникальна |
| `ClientNote` | `Id`, `ClientId`, `AuthorId`, `Text` (до 500 символов), `CreatedAt`. Имени автора в строке нет |
| `OutboxMessage` | `EventType`, `Payload`, `Status` (`Pending`, `Processed`, `Failed`), `CreatedAt`, `ProcessedAt`, `AttemptCount`, `NextAttemptAt`, `LastError` |

Статус заявки в JSON передаётся числом:

| Число | Статус | Смысл |
|---|---|---|
| 0 | `New` | создана клиентом |
| 1 | `InProgress` | менеджер взял в работу |
| 2 | `ProposalSent` | клиенту отправлено предложение |
| 3 | `Confirmed` | клиент подтвердил предложение |
| 4 | `Closed` | заявка завершена |
| 5 | `Cancelled` | отменена |

Перевод чисел в названия на фронтенде: `src/api/bookings.ts`.

## Переходы статусов

| Из | Можно в |
|---|---|
| `New` | `InProgress`, `Cancelled` |
| `InProgress` | `ProposalSent` (только если есть хотя бы одно предложение), `Cancelled` |
| `ProposalSent` | `Confirmed`, `InProgress`, `Cancelled` |
| `Confirmed` | `Closed`, `Cancelled` |
| `Closed`, `Cancelled` | никуда |

Недопустимый переход: `BookingDomainException`, ответ 422.

## Кто что может

| Действие | Клиент | Manager, Admin |
|---|---|---|
| создать заявку | да | да |
| свои заявки `GET /bookings/my` | да | да |
| все заявки `GET /bookings` | нет (403 на Gateway) | да |
| заявка по id | только своя, иначе 403 | любая; плюс имя и email клиента из Identity |
| смена статуса `PATCH …/status` | только своя и только в `Cancelled` | любой допустимый переход |
| предложение `POST …/proposal` | нет | да, кроме `Closed` и `Cancelled` |
| подтверждение `POST …/confirm` | своя заявка | да |
| взять заявку `POST …/take` | нет (403) | да, кроме `Closed` и `Cancelled` |
| назначить менеджера `PUT …/assigned-manager` | нет (403) | да, кроме `Closed` и `Cancelled` |
| список `GET /bookings?assigned=me\|queue\|all` | нет (403) | да |

`PATCH` с `Confirmed` отвечает 400: подтверждение идёт только через `confirm` с `proposalId`. Неверный `proposalId`: 422. Поле `clientPhone` в ответе всегда `null`: `BookingDto` собирается без номера. `GetUserSummary` телефон не передаёт, `GetUserPhone` в заявку не подставляется.

## Карточка клиента

Простой пример. Менеджер, чей id стоит в `AssignedManagerId` заявки этого клиента, открывает карточку:

```http
GET /api/v1/bookings/clients/{id}
→ 200
{ "id": "…", "displayName": "…", "email": "client@example.com", "phone": "+79991234567", "bookings": [ { "id": "…", "tourId": "…", "status": 0, "createdAt": "…" } ], "notes": [] }
```

Заголовок `Cache-Control: no-store`. Ключ `phone` есть только у непустого номера, который этому зрителю разрешён. Внешний контракт: [Публичный API](Doc-Public-API#заявки-и-избранное-booking).

`ClientCardsController` слушает `bookings/clients` с политикой `RequireManager`. Админ проходит по иерархии ролей. Гость на шлюзе получает 401, роль Client - 403.

Сборка одной карточки. Сначала заявки клиента. Нет ни одной - 404, `detail` равен `Client card was not found.`, Identity не вызывается. Затем `GetUserSummary`. NotFound, роль не Client, id не guid и пустой guid - тот же 404. Другой сбой gRPC - 503, `detail` равен `Upstream service unavailable`. Если круг телефона разрешает, Booking вызывает `GetUserPhone`. NotFound этого вызова - тот же 404. Пустая строка номера в JSON не пишется. Заметки читаются из `ClientNotes`, свежие сверху, при равном `CreatedAt` - по `Id` по убыванию. Заявки в том же порядке. `status` - число `0`…`5`.

Список `GET /bookings/clients` группирует заявки по `ClientId`. В массив входит учётка с ролью Client. NotFound сводки и другая роль строку пропускают. Сбой сводки, кроме NotFound, роняет весь список в 503. `bookingCount` равен числу заявок группы. Порядок строк - по дате создания последней заявки, свежие сверху, затем по `id` клиента по убыванию.

Правило телефона одно для карточки и для каждой строки списка. Админ вызывает `GetUserPhone` всегда. Менеджер вызывает его, пока его id равен `AssignedManagerId` хотя бы одной заявки, включая закрытую и отменённую. Круг задаёт этот столбец. `NotFound` телефона на списке тоже отдаёт 404 всего списка, а не строку без ключа.

`POST /bookings/clients/{id}/notes` дописывает `ClientNote` и отвечает 201 одной записью `id`, `text`, `authorName`, `createdAt`, с тем же `Cache-Control: no-store`. Текст перед записью обрезается по краям. Пустая строка и длина больше 500 дают 400 раньше проверки клиента: `title` равен `Validation Error`, `errors.text` - «Напишите текст заметки.» или «Заметка не длиннее 500 символов.» Назначение для записи не требуется. Сбой `GetUserSummary` по автору даёт 503, строка не сохраняется. NotFound автора и пустой `display_name` пишут `authorName` «Сотрудник». Имя берётся при отдаче, не из столбца.

`GET` заметок и лишние методы списка и карточки отвечают 405 без тела. Заметка не меняет имя, телефон, почту и фото, не пишет сообщение чата и не пишет outbox.

Миграция `20261102165250_AddClientNotes` создаёт таблицу `ClientNotes`: `Id`, `ClientId`, `AuthorId`, `Text` (`character varying(500)`), `CreatedAt` (`timestamp with time zone`), индекс `IX_ClientNotes_ClientId`. Внешнего ключа, столбца имени, правки и удаления нет. `Down` удаляет таблицу. Задача #105, PR #349.

## Ответственный менеджер

Простой пример. Заявка без ответственного лежит в общей очереди. Менеджер её берёт:

```http
POST /api/v1/bookings/b7c1…/take
{ "expectedManagerId": null }
→ 200 { "id": "b7c1…", "assignedManagerId": "<id менеджера>", "assignedAt": "2026-10-19T14:00:00Z", … }
```

Второй менеджер, который отправил тот же запрос, получает 409 «Заявку уже взял другой менеджер».

- `AssignedManagerId = null`: заявка в общей очереди. `GET /bookings?assigned=queue` отдаёт такие заявки, `assigned=me` заявки текущего менеджера, `assigned=all` (по умолчанию) все. Другое значение: 400.
- `expectedManagerId`: какой ответственный был на экране у того, кто нажал (`null` для очереди). Если в базе уже другой, ответ 409, назначение не меняется.
- Одновременное «Взять» защищено системным столбцом PostgreSQL `xmin` (concurrency token): второй `SaveChanges` получает `DbUpdateConcurrencyException`, ответ тот же 409.
- Повтор тем же менеджером (`expectedManagerId` равен его id) возвращает 200 и не добавляет строку истории.
- `PUT /bookings/{id}/assigned-manager` назначает другого менеджера. Booking спрашивает роль цели у Identity (`GetUserSummary`): если Identity пользователя не нашёл (NotFound) или роль не Manager, ответ 400 «Указанный пользователь не менеджер.». Любой другой сбой вызова Identity даёт 503, назначение не меняется.
- Закрытая (`Closed`) или отменённая (`Cancelled`) заявка: 422.
- Каждая смена пишет строку `BookingAssignmentHistory` и сообщение outbox `BookingManagerAssigned`.

Закреплённый менеджер клиента. При создании заявки Booking берёт ответственного последней заявки этого клиента, у которой менеджер назначен (учитываются и отменённые, и завершённые). Значение копируется в новую заявку, только если Identity подтверждает роль Manager; тогда же пишется первая строка истории. Если Identity пользователя не нашёл или роль другая, заявка попадает в общую очередь. Любой другой сбой вызова Identity даёт 503, заявка не сохраняется. Снятие уже назначенного менеджера при смене роли (#170) не делается.

Что видно в ответе. `BookingDto` содержит `assignedManagerId`, `assignedAt` и `assignedManagerName` (имя из Identity; при сбое Identity поле пустое, ответ не падает). `assignmentHistory` заполнен только для Manager и Admin, у клиента поле `null`.

Чат. Чат один на клиента с агентством, карточка заявки показывает сообщения со ссылкой на эту заявку. Писать через карточку заявки могут клиент-владелец, любой менеджер и Admin: ответственный за заявку менеджер чат больше не ограничивает, прежнее правило «пишет только ответственный» снято. Доступ проверяет сам сервис Chat, Booking отдаёт ему только данные о заявках через gRPC. Подробно: [Chat](Doc-Chat#доступ), [Заявки и чат](Doc-How-Booking-Chat#ответственный-менеджер).

Миграция `20261019135257_AddBookingAssignedManager` добавляет в `Bookings` пустые столбцы `AssignedManagerId` и `AssignedAt`, таблицу `BookingAssignmentHistories` и индексы. Существующие заявки не заполняются: после миграции все они в общей очереди. Тогда действовало правило «пишет только ответственный», поэтому менеджер писал в чат такой заявки только после `take` или назначения. Это состояние на момент задачи #220: с задачи #436 любой менеджер пишет в чат любого клиента, в том числе в заявке из общей очереди. Задача #220, PR #245.

## Связи с другими сервисами (gRPC)

| Вызов | Когда |
|---|---|
| Catalog `GetTourSnapshot` | создание заявки и добавление в избранное; тур должен быть опубликован |
| Catalog `GetTourSnapshotForExistingBooking` | создание предложения; подходит и снятый с публикации тур |
| Identity `GetUserSummary` | `GET /bookings/{id}` для менеджера и админа (имя и email клиента); имя ответственного менеджера; проверка роли Manager при создании заявки и в `assigned-manager`; карточка и список клиентов (имя, почта, роль, `avatar_url`, `display_name`); имя автора заметки. Телефона в ответе нет |
| Identity `GetUserPhone` | номер для карточки и списка клиентов, только после правила телефона |
| сервер `ValidateBookingAccess` | остался в контракте, но Chat его больше не вызывает (задача #436): доступ к чату Chat проверяет сам |
| сервер `GetBookingAssignment` | клиент, ответственный и прежние менеджеры заявки; Chat берёт `client_id` при отправке сообщения с `bookingId` |
| Chat `AppendSystemMessage` | отправитель outbox доставляет `BookingCreated`: карточка заявки в чате клиента |

Цена в снимке: самое дешёвое предложение тура, действующее сегодня; если такого нет, самое дешёвое из всех; если предложений нет, 0 USD. Подробно: [Межсервисные контракты](Doc-gRPC-Contracts).

## Избранное

`GET /favorites`, `POST /favorites/{tourId}` (409, если уже есть), `DELETE /favorites/{tourId}`. Карточки избранного фронтенд берёт из Catalog: `GET /catalog/tours/cards?ids=`.

## Outbox

При создании заявки, смене статуса и отправке предложения в той же транзакции пишутся сообщения `BookingCreated`, `BookingStatusChanged`, `ProposalSent`. При каждой смене ответственного, включая закрепление при создании, пишется `BookingManagerAssigned` (`BookingId`, `PreviousManagerId`, `NewManagerId`, `ChangedBy`).

`BookingCreated` несёт `bookingId`, `clientId`, `tourId`, `tourTitle`, `durationDays`, `createdAt`: название и длительность берутся из снимка заявки, который сохраняется из того же вызова `GetTourSnapshot`.

Простой пример: клиент создал заявку, пока Chat перезапускался. Событие осталось `Pending`, следующая попытка отложена на 5 секунд, потом на 10, 20 и так далее. После запуска Chat событие доставлено, в чате клиента появилась одна карточка заявки.

- Отправитель - фоновая служба `BookingOutboxDispatchWorker`: раз в `BookingOutbox__PollIntervalSeconds` (5 с) читает до `BookingOutbox__BatchSize` (20) ожидающих событий из списка типов по времени создания. Сейчас в списке только `BookingCreated`, остальные события остаются `Pending`. Время берётся из `TimeProvider`.
- Доставка: Chat `AppendSystemMessage` с ключом `booking-created:{bookingId}`. Успех, в том числе повтор с тем же ключом, ставит `Processed`.
- Временный сбой (`Unavailable`, `DeadlineExceeded`): событие остаётся `Pending`, растёт `AttemptCount`, `NextAttemptAt` сдвигается на паузу от 5 секунд, удваиваясь до 5 минут, проход останавливается, чтобы не нарушить порядок.
- Другая ошибка gRPC или неверные данные события: `Failed` с текстом в `LastError`, проход идёт дальше. Такое событие не повторяется.
- Миграция `AddBookingTourSnapshotAndOutboxDelivery` закрыла прежние `BookingCreated` в ожидании (`Processed`): карточки задним числом не создаются.

Отправка остальных событий пока не реализована; см. [дорожную карту](Plan-Roadmap). Задача #430, PR #481.

## Настройки

`ConnectionStrings__BookingDb`, `JwtSettings__*`, `GrpcSettings__InternalServiceToken`, `GrpcClients__CatalogServiceUrl`, `GrpcClients__IdentityServiceUrl`, `GrpcClients__ChatServiceUrl` (по умолчанию `http://chat-service:8081`), `BookingOutbox__PollIntervalSeconds`, `BookingOutbox__BatchSize`.
