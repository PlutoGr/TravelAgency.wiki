# Архитектура бэкенда (MVP на микросервисах)

Документ описывает прагматичный вариант: **сразу микросервисная архитектура**, но без тяжёлой инфраструктуры на старте.

**Ключевая идея:**
- сервисные границы фиксируем сразу;
- запускаемся быстро через Docker Compose;
- сложные компоненты (Kafka/ClickHouse/K8s) подключаем позже, когда появится реальная нагрузка.

---

## Содержание

1. [Архитектурные принципы](#1-архитектурные-принципы)
2. [Целевая схема MVP](#2-целевая-схема-mvp)
3. [Сервисы MVP: подробно](#3-сервисы-mvp-подробно)
4. [Что исключаем из MVP](#4-что-исключаем-из-mvp-осознанно)
5. [Межсервисное взаимодействие](#5-межсервисное-взаимодействие)
6. [Инфраструктура MVP](#6-инфраструктура-mvp)
7. [Безопасность и доступ](#7-безопасность-и-доступ)
8. [Наблюдаемость](#8-наблюдаемость-минимум-для-mvp)
9. [Структура сервиса](#9-рекомендованная-внутренняя-структура-сервиса)
10. [План эволюции](#10-план-эволюции-без-смены-архитектуры)
11. [Критерий успеха MVP](#11-критерий-успеха-mvp)

---

## 1) Архитектурные принципы

1. **Service per domain**: отдельный сервис на отдельную предметную область.
2. **Database per service**: у каждого сервиса своя БД и своя схема миграций.
3. **API-first контракты**: взаимодействие между сервисами только через публичные API.
4. **Никакой бизнес-логики в Gateway**: только маршрутизация, auth-политики, rate limiting.
5. **Эволюционность**: MVP с минимальным стеком, позже мягко добавляем брокер/аналитику/оркестрацию.

---

## 2) Целевая схема MVP

```
                   [Web / Mobile Client]
                           |
                           v
                  +---------------------+
                  |     API Gateway     |
                  | (YARP, auth checks, |
                  |  rate limit, routes)|
                  +----+----+----+------+
                       |    |    |
        +--------------+    |    +----------------+
        |                   |                     |
        v                   v                     v
+---------------+   +---------------+    +----------------+
| Identity      |   | Catalog       |    | Booking        |
| Service       |   | Service       |    | Service        |
+-------+-------+   +-------+-------+    +--------+-------+
        |                   |                     |
        v                   v                     v
 [identity-db]       [catalog-db]          [booking-db]

 Опционально в MVP (если успеваем):
   - Chat Service (+ chat-db, SignalR)
   - Media Service (+ S3-compatible storage)
```

---

## 3) Сервисы MVP: подробно

### 3.1 API Gateway

| Аспект | Описание |
|--------|----------|
| **Назначение** | Единая точка входа, роутинг, валидация токена, RBAC, rate limiting |
| **Стек** | .NET 9, ASP.NET Core, YARP, Serilog + OpenTelemetry |
| **БД** | Нет собственной БД |

**Маршруты (внешние):**
- `/api/auth/*` → Identity Service
- `/api/catalog/*` → Catalog Service
- `/api/bookings/*` → Booking Service
- `/api/chat/*` → Chat Service (если подключен)

---

### 3.2 Identity Service

| Аспект | Описание |
|--------|----------|
| **Назначение** | Регистрация, логин, refresh token; роли: Client, Manager, Admin; профиль пользователя |
| **Стек** | .NET 9, ASP.NET Core Web API, PostgreSQL + EF Core 9, OpenIddict (или Duende), FluentValidation, BCrypt |
| **БД** | `identity-db` (пользователи, роли, refresh tokens, audit log) |

**Ключевые API:**
- `POST /identity/register`, `POST /identity/login`, `POST /identity/refresh`, `POST /identity/logout`
- `GET /identity/me`, `PATCH /identity/me`

Только этот сервис знает пароли; остальные доверяют claims из JWT.

---

### 3.3 Catalog Service

| Аспект | Описание |
|--------|----------|
| **Назначение** | Каталог туров/отелей/направлений, фильтрация, сортировка, пагинация, календарь цен |
| **Стек** | .NET 9, ASP.NET Core Web API, PostgreSQL + EF Core 9, Redis (опц.), FluentValidation |
| **БД** | `catalog-db` (туры, отели, направления, цены, availability, медиа-ссылки) |

**Ключевые API:**
- `GET /catalog/tours`, `GET /catalog/tours/{id}`, `GET /catalog/directions`
- `POST /catalog/tours`, `PUT /catalog/tours/{id}`, `PATCH /catalog/tours/{id}/prices` (manager/admin)

Поиск в MVP: SQL + индексы; Elasticsearch — в V2.

---

### 3.4 Booking Service (CRM-ядро MVP)

| Аспект | Описание |
|--------|----------|
| **Назначение** | Заявки клиента, обработка менеджером, избранное; статусы: New → InProgress → ProposalSent → Confirmed → Closed/Cancelled |
| **Стек** | .NET 9, ASP.NET Core Web API, PostgreSQL + EF Core 9, FluentValidation, BackgroundService (outbox) |
| **БД** | `booking-db`: заявки, история статусов, предложения, избранное, outbox |

**Ключевые API:**
- `POST /bookings`, `GET /bookings/my`, `GET /bookings/{id}`
- `PATCH /bookings/{id}/status`, `POST /bookings/{id}/proposal` (manager)
- `POST /favorites/{tourId}`, `DELETE /favorites/{tourId}`

**События (outbox):** `BookingCreated`, `BookingStatusChanged`, `ProposalSent`.

---

### 3.5 Chat Service (опционально в MVP)

| Аспект | Описание |
|--------|----------|
| **Назначение** | Чат клиент ↔ менеджер в рамках заявки, история, системные сообщения |
| **Стек** | .NET 9, ASP.NET Core + SignalR, PostgreSQL, Redis backplane (при >1 инстанса) |
| **API/Hub** | `/hubs/chat`, `GET /chat/booking/{bookingId}/messages` |

**Fallback:** если сроки жмут — сообщения как комментарии в Booking (без отдельного Chat Service).

---

### 3.6 Media Service (опционально в MVP)

| Аспект | Описание |
|--------|----------|
| **Назначение** | Загрузка и выдача файлов/фото, S3-compatible storage |
| **Стек** | .NET 9, ASP.NET Core, MinIO/S3, ImageSharp (thumbnails) |
| **API** | `POST /media/upload`, `GET /media/{id}`, `POST /media/presign` |

Ограничение MIME/размера; presigned URL с TTL.

---

## 4) Что исключаем из MVP (осознанно)

- Kafka  
- ClickHouse  
- Kubernetes  
- Сложные multi-region и advanced autoscaling  

Перенос на этап роста, не отказ навсегда.

---

## 5) Межсервисное взаимодействие

| Режим | MVP | V2 |
|-------|-----|-----|
| **Синхронно** | gRPC | gRPC |
| **Асинхронно** | Outbox + фоновый publisher | RabbitMQ + MassTransit |

---

## 6) Инфраструктура MVP

```
Docker Compose
├── gateway
├── identity-service        → postgres (identity-db)
├── catalog-service         → postgres (catalog-db)
├── booking-service         → postgres (booking-db)
├── chat-service (optional) → postgres (chat-db)
├── media-service (optional)→ minio
├── redis (optional)
└── postgres (можно 1 инстанс, разные БД на MVP)
```

Даже при одном физическом Postgres — разные логические БД/схемы по сервисам.

---

## 7) Безопасность и доступ

- JWT access + refresh  
- RBAC: `Client`, `Manager`, `Admin`  
- HTTPS-only в production, CORS whitelist  
- Rate limiting в gateway  
- Маскирование PII в логах  
- Audit trail для критичных действий менеджера  

---

## 8) Наблюдаемость (минимум для MVP)

- **Логи:** Serilog (structured logs, correlation id)  
- **Трейсы:** OpenTelemetry между gateway и сервисами  
- **Health:** `/health/live`, `/health/ready` у каждого сервиса  

Prometheus/Grafana/Jaeger — на втором этапе.

---

## 9) Рекомендованная внутренняя структура сервиса

```
ServiceName/
├── Domain/
├── Application/
├── Infrastructure/
└── API/
```

Паттерны: Clean Architecture, CQRS (где полезно), Repository + Unit of Work, Centralized error handling (ProblemDetails).

---

## 10) План эволюции без смены архитектуры

| Этап | Срок | Содержание |
|------|------|------------|
| **V1 (MVP)** | 6–10 недель | Gateway + Identity + Catalog + Booking; Chat/Media по приоритету; Compose |
| **V2** | После первых пользователей | RabbitMQ + MassTransit, Notification Service, Elasticsearch |
| **V3** | Масштабирование | Analytics (ClickHouse/Timescale), Kubernetes, observability |

---

## 11) Критерий успеха MVP

Пользователь должен уметь:
1. Зарегистрироваться/войти  
2. Найти тур в каталоге с фильтрами  
3. Создать заявку  
4. Получать ответы менеджера (чат или комментарии)  
5. Видеть статус заявки до подтверждения  

См. также: [Приёмка MVP-1](MVP-1-Acceptance) и [Содержимое сайта](Site-Content).
