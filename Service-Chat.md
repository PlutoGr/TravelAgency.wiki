# Сервис Chat (TravelAgency.Chat)

Сервис чата по заявкам: обмен сообщениями между клиентом и менеджером в контексте заявки (booking), история сообщений через REST, реал-тайм через SignalR Hub.

---

## Содержание

1. [Назначение и роль](#1-назначение-и-роль)
2. [Стек и зависимости](#2-стек-и-зависимости)
3. [Структура проектов](#3-структура-проектов)
4. [Домен](#4-домен)
5. [API (HTTP) и SignalR](#5-api-http-и-signalr)
6. [Межсервисное взаимодействие](#6-межсервисное-взаимодействие)
7. [Инфраструктура](#7-инфраструктура)
8. [Конфигурация и запуск](#8-конфигурация-и-запуск)

---

## 1) Назначение и роль

- **Сообщения по заявке**: хранение и выдача истории сообщений чата, привязанного к заявке (Booking). Доступ — только участники заявки (клиент или менеджер); проверка через вызов Booking gRPC (ValidateBookingAccess).
- **REST**: GET список сообщений по bookingId.
- **SignalR**: Hub `/hubs/chat` — подписка на комнату заявки, отправка сообщений в реал-тайме, системные сообщения при смене статуса и т.д. (при реализации).
- **Redis**: опционально используется для health check (readiness); при масштабировании Chat можно использовать Redis как backplane для SignalR.

Собственная БД: **travel_chat** (PostgreSQL).

---

## 2) Стек и зависимости

| Компонент | Технология |
|-----------|------------|
| Платформа | .NET 10, ASP.NET Core |
| БД | PostgreSQL, EF Core |
| Реал-тайм | SignalR |
| gRPC-клиент | к Booking (ValidateBookingAccess) |
| Redis | опционально (health check; при необходимости — SignalR backplane) |
| Логирование | Serilog |
| Трейсинг | OpenTelemetry |
| Общее | Shared.Contracts, Shared.Infrastructure, Contracts.Grpc |

---

## 3) Структура проектов

```
src/Services/Chat/
├── TravelAgency.Chat.Domain/       # Сущности сообщений, чата
├── TravelAgency.Chat.Application/   # GetMessages и др. use cases
├── TravelAgency.Chat.Infrastructure/ # DbContext, репозитории, gRPC-клиент к Booking
├── TravelAgency.Chat.API/          # ChatController, ChatHub, конфигурация
├── TravelAgency.Chat.UnitTests/
└── TravelAgency.Chat.IntegrationTests/
```

---

## 4) Домен

- **Чат/сообщения** — сущности, привязанные к заявке (BookingId); отправитель (UserId), текст, время, тип (user/system). Правило: доступ к сообщениям только при наличии доступа к заявке (проверка через Booking gRPC).

---

## 5) API (HTTP) и SignalR

Базовый маршрут REST: **`/chat`** (через Gateway: `/api/v1/chat/*`). Все эндпоинты требуют аутентификации (RequireAuthenticated).

### REST

| Метод | Путь | Описание |
|-------|------|----------|
| GET | /chat/booking/{bookingId}/messages | Список сообщений чата по заявке (ChatMessageDto). Проверка доступа через ValidateBookingAccess; при отсутствии доступа — 403. |

### SignalR

- **Hub**: `/hubs/chat` (MapHub&lt;ChatHub&gt;).
- Назначение: подписка на группу/комнату по заявке, отправка и получение сообщений в реал-тайме. Подключение к группе только после проверки доступа к заявке (вызов Booking gRPC). В MVP может быть минимальная реализация (подключение по bookingId, отправка сообщения, рассылка в группу).

---

## 6) Межсервисное взаимодействие

- **Booking gRPC**: перед выдачей сообщений (GET) или при подключении к Hub по заявке вызывается **ValidateBookingAccess**(booking_id, user_id). Ответ has_access определяет, может ли пользователь видеть чат этой заявки.
- Конфигурация: GrpcClients:BookingServiceUrl, GrpcSettings:InternalServiceToken.

---

## 7) Инфраструктура

- **ChatDbContext** — сообщения, привязка к заявке; миграции в Infrastructure.
- Репозитории для сообщений.
- gRPC-клиент к Booking — в Infrastructure; вызов из handler GetMessages и при необходимости из ChatHub.
- **Health checks**: liveness и readiness; в readiness при наличии ConnectionStrings:Redis добавляется проверка Redis (AspNetCore.HealthChecks.Redis). Пустая строка Redis отключает проверку (удобно для локальной разработки и тестов).
- Миграции: UseChatMigrations при старте.

---

## 8) Конфигурация и запуск

- **ConnectionStrings:ChatDb** — PostgreSQL (travel_chat).
- **ConnectionStrings:Redis** — опционально (redis:6379 в Docker); пустая строка — без Redis check.
- **GrpcClients:BookingServiceUrl** — адрес Booking (например, http://booking-service:8080).
- **GrpcSettings:InternalServiceToken** — для вызова Booking gRPC.
- **JwtSettings** — проверка JWT для REST и SignalR (контекст пользователя для ValidateBookingAccess).
- В Docker Compose: **chat-service**, порт 5040→8080, зависит от postgres, redis (health), booking-service. ASPNETCORE_RUN_MIGRATIONS=true.

См. также: [Архитектура](Architecture), [Сервис Booking](Service-Booking).
