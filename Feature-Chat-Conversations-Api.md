# Фича: API чатов, вкладки «Мои» и «Общие», отправка и прочтение

Эпик: [Epic-Chat](Epic-Chat). Задача: #427. Размер: Крупная. Вид: бэк. Тесты: сначала сценарии.

Эталон: нет (интерфейс не меняется). Пример направления, не вёрстка для копирования.

Архитектура: [Epic-Chat](Epic-Chat#архитектура).

## Бизнес и сценарии
Ожидание эпика: [Epic-Chat](Epic-Chat#ожидания).

Что меняем и зачем: Даёт фронту чаты клиента с агентством: список по вкладкам, ленту, отправку без дублей и прочтение.
- в `booking.proto` методы `ListManagerClientIds` и `GetClientBookings`, их реализация в Booking
- политика доступа в Chat: клиент только свой чат, любой менеджер и админ любой
- `GET chat/conversations?tab=mine|all`, `GET chat/conversations/me`, `GET chat/conversations/{id}`, `GET chat/clients/{clientId}/conversation`
- `GET .../messages` с `beforeSeq`, `afterSeq`, `aroundSeq`, `bookingId`, `withoutBooking`
- `POST .../messages` с `clientMessageId` (повтор не создаёт дубль), `POST .../read` (курсор только вперёд), `GET chat/unread` (значки вкладок и меню)
- шапка клиента: менеджер последней активной заявки или «Турагентство»
- снимок имени клиента `chat_conversations.client_name`: после #426 заполняется только сообщением самого клиента, а если первым написал менеджер, остаётся пустым; для списка чатов и поиска имя нужно добрать
- старый метод хаба `SendMessage(bookingId, …)` не передаёт `client_message_id`, поэтому повтор там может создать дубль; отправка без дублей идёт через `POST .../messages`, старый путь удаляется в #436

Зависит от: #426.

Соседние фичи: [Feature-Chat-Conversation-Model](Feature-Chat-Conversation-Model) (#426), [Feature-Chat-Realtime](Feature-Chat-Realtime) (#428), [Feature-Chat-Messages-Section](Feature-Chat-Messages-Section) (#429), [Feature-Chat-Booking-Events](Feature-Chat-Booking-Events) (#430), [Feature-Chat-Attachments-Backend](Feature-Chat-Attachments-Backend) (#432), [Feature-Chat-Search-Backend](Feature-Chat-Search-Backend) (#434).

## Решения
Открытых вопросов нет.

## Тест-кейсы
сначала сценарии: видимость вкладок, передача заявки, доступ, идемпотентность отправки, курсоры, шапка.
