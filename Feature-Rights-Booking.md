# Фича: Права 1-4 в Booking и действующий менеджер

Сделано: [Doc-Booking](Doc-Booking), [Doc-Public-API](Doc-Public-API), [Doc-How-Booking-Chat](Doc-How-Booking-Chat), [Doc-gRPC-Contracts](Doc-gRPC-Contracts), [Doc-Identity](Doc-Identity), [Doc-Glossary](Doc-Glossary), [Doc-Architecture](Doc-Architecture); PR [#563](https://github.com/PlutoGr/TravelAgency/pull/563).

Статус: сделано.

Эпик: [Epic-Roles-And-Permissions](Epic-Roles-And-Permissions). Задача: #490. Размер: Крупная. Вид: бэк. Тесты: сначала сценарии.

Эталон: нет.

Архитектура: [Epic-Roles-And-Permissions](Epic-Roles-And-Permissions#архитектура).

## Бизнес и сценарии
Ожидание эпика: [Epic-Roles-And-Permissions](Epic-Roles-And-Permissions#ожидания).

Что меняем и зачем: Менеджер без прав видит и ведёт только свои заявки и клиентов.
- фильтры заявок `me`, `queue`, `all`; заявка по идентификатору
- `take` только из очереди и только с правом 3
- статус, предложения, подтверждение и передача по праву 4
- карточки клиентов и телефон по праву 2
- признак блокировки в `UserSummaryResponse`; заблокированный менеджер не назначается на новую заявку и не принимается целью передачи
- определение «свободного клиента» по действующим менеджерам

Зависит от: #488. Когда: после #91.

Соседние фичи: [Feature-Rights-Model-And-Token](Feature-Rights-Model-And-Token) (#488), [Feature-Rights-Return-To-Queue](Feature-Rights-Return-To-Queue) (#491), [Feature-Rights-Chat](Feature-Rights-Chat) (#492).

## Решения
Открытых вопросов нет.

## Тест-кейсы
сначала сценарии. Сценарии покрыты тестами `BookingRightsScenarioTests` и `BookingRightsHttpTests` (PR #563).

| № | Предусловие | Шаги | Ожидаемый результат | Уровень | Автотест |
|---|---|---|---|---|---|
| ТК-1 | Менеджер без прав; есть заявка в очереди | `GET /bookings?assigned=queue`, затем `POST /bookings/{id}/take` | Оба запроса 403, заявка остаётся в очереди | unit, integration | да |
| ТК-2 | Менеджер с `take-queue`; есть заявка в очереди | `GET /bookings?assigned=queue`, затем `take` | Список 200 с заявкой очереди, `take` закрепляет заявку за менеджером; администратор тоже видит очередь | unit, integration | да |
| ТК-3 | Менеджер без прав; есть своя, чужая и заявка в очереди | `GET /bookings?assigned=all` | В ответе только своя заявка | unit | да |
| ТК-4 | Чужая заявка другого менеджера | Открыть `GET /bookings/{id}` без прав и с `others-clients` | Без права 403 «Недостаточно прав, чтобы открыть эту заявку.», с `others-clients` 200 | unit, integration | да |
| ТК-5 | Чужая заявка в `InProgress` | Сменить статус с одним `others-clients` и с `manage-foreign-bookings` | С одним `others-clients` 403 «Недостаточно прав, чтобы вести эту заявку.»; с `manage-foreign-bookings` проверка права проходит | unit, integration | да |
| ТК-6 | Своя заявка; менеджер без прав | Сменить статус, отправить предложение, подтвердить, передать другому менеджеру | Все действия проходят без прав 1-4 | unit | да |
| ТК-7 | Заявка в очереди; менеджер с `take-queue` и `manage-foreign-bookings` | Отправить предложение до `take` | 403: заявку из очереди сначала берут | unit | да |
| ТК-8 | Чужая заявка; менеджер с `take-queue` и `manage-foreign-bookings` | `POST /bookings/{id}/take` | 403, ответственный не меняется | unit | да |
| ТК-9 | Клиенты: свой, свободный (заявки в очереди или у заблокированного менеджера), клиент другого действующего менеджера | `GET /bookings/clients` и карточка без прав и с `others-clients` | Без права 1 видны свой и свободные, карточка чужого клиента 404; с `others-clients` чужой клиент виден | unit | да |
| ТК-10 | Клиент другого действующего менеджера; менеджер с `others-clients` | Открыть карточку без `foreign-phones` и с `foreign-phones` | Без права 2 ключа `phone` нет; с `foreign-phones` телефон отдан; свой клиент отдаёт телефон без права 2 | unit | да |
| ТК-11 | Своя заявка; цель передачи заблокированный менеджер. Прежний менеджер клиента заблокирован | `PUT /bookings/{id}/assigned-manager` на заблокированного менеджера; клиент создаёт новую заявку | Передача: 400 «Указанный менеджер заблокирован.», ответственный не меняется. Новая заявка создаётся без ответственного, в очереди; после разблокировки следующая заявка снова закрепляется за этим менеджером | unit, integration, ручная на dev | да |
