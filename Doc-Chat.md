# Chat

`src/Services/Chat/`. Переписка клиента и менеджера внутри заявки, в реальном времени через SignalR. База `travel_chat`.

## Простой пример

Клиент открывает свою заявку в личном кабинете:

1. Фронтенд загружает историю: `GET /api/v1/chat/booking/{bookingId}/messages`.
2. Открывает соединение SignalR с `/api/v1/chat/hubs/chat` и вызывает `JoinBookingGroup(bookingId)`.
3. Клиент пишет «Можно на неделю позже?», фронтенд вызывает `SendMessage(bookingId, text)`.
4. Сервер сохраняет сообщение и рассылает событие `MessageReceived` всем в группе `booking_{bookingId}`. Менеджер, у которого открыта та же заявка, видит сообщение сразу.

## Доступ

Каждый вызов (`GET messages`, `JoinBookingGroup`, `SendMessage`) спрашивает у Booking по gRPC `ValidateBookingAccess(bookingId, userId)`. Читать (`has_access`) может клиент этой заявки и любой Manager или Admin (роль Booking уточняет у Identity). Писать (`can_write`) могут клиент-владелец, ответственный менеджер заявки и Admin. Другой менеджер, в том числе в заявке из общей очереди, только читает, пока не станет ответственным (`POST /bookings/{id}/take` или назначение, см. [Booking](Doc-Booking#ответственный-менеджер)).

- `GET messages` и `JoinBookingGroup` смотрят `has_access`. `GET messages` без доступа: 403, в хабе `HubException`.
- `SendMessage` смотрит `can_write`. Без права писать хаб отвечает `HubException`, а команда `SendMessageCommand` бросает `ForbiddenException` (403). Сообщение не сохраняется и не рассылается.
- Если в ответе Booking нет поля `can_write` (Booking без поддержки поля), право писать совпадает с `has_access`.
- Booking недоступен: ошибка gRPC считается отказом в доступе и в праве писать (403 или `HubException`), в лог пишется предупреждение. Ответа 503 у Chat нет.
- Ответственного Chat не хранит: каждый раз спрашивает Booking.

## Сообщение

`ChatMessage`: `Id`, `BookingId`, `SenderId`, `SenderName`, `SenderRole` (`Client`, `Manager`, `Admin`, `System`), `Text`, `Attachments` (список строк, необязательно), `CreatedAt`. В JSON те же поля в camelCase.

## Соединение и вход

Браузер не передаёт заголовок `Authorization` в WebSocket. Gateway берёт токен из cookie сессии и сам добавляет заголовок при проксировании, поэтому хаб видит обычного вошедшего пользователя. Подробно: [Вход и сессия](Doc-How-Auth).

Если Redis задан, Chat читает тот же ключ сессии, что Identity и Gateway. Устаревший claim `sv` или блокировка обрывают вызов хаба (`HubException` «Сессия завершена.») и уже открытое соединение: подписчик канала `identity:session-revoked` вызывает `Abort`. История переписки при этом не удаляется. Без Redis проверка на хабе не отвергает соединение.

На фронтенде (`src/api/chat.ts`):

- адрес хаба `${origin}/api/v1/chat/hubs/chat`, можно переопределить `VITE_CHAT_HUB_URL`;
- `withCredentials`, автоматическое переподключение;
- одно соединение на открытую заявку.

## Redis

Redis, если задана строка `ConnectionStrings__Redis`, проверяет готовность (`/health/ready`) и отзыв сессии (ключ `identity:session:{userId}` и канал `identity:session-revoked`). Backplane SignalR не настроен: при нескольких экземплярах Chat сообщения не дойдут до клиентов на другом экземпляре. Сейчас экземпляр один. Без Redis готовность этот пункт не требует, а обрыв сокета по блокировке не выполняется.

## Настройки

`ConnectionStrings__ChatDb`, `ConnectionStrings__Redis`, `JwtSettings__*`, `GrpcSettings__InternalServiceToken`, `GrpcClients__BookingServiceUrl`.
