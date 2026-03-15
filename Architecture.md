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
3. [Состав проектов (репозиториев)](#3-состав-проектов-репозиториев)
4. [Сервисы MVP: подробно](#4-сервисы-mvp-подробно)
5. [Что исключаем из MVP](#5-что-исключаем-из-mvp-осознанно)
6. [Межсервисное взаимодействие](#6-межсервисное-взаимодействие)
7. [Инфраструктура MVP](#7-инфраструктура-mvp)
8. [Безопасность и доступ](#8-безопасность-и-доступ)
9. [Наблюдаемость](#9-наблюдаемость-минимум-для-mvp)
10. [Структура сервиса](#10-рекомендованная-внутренняя-структура-сервиса)
11. [План эволюции](#11-план-эволюции-без-смены-архитектуры)
12. [Критерий успеха MVP](#12-критерий-успеха-mvp)
13. [Детали реализации (репозиторий)](#13-детали-реализации-репозиторий)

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

## 3) Состав проектов (репозиториев)

Каждый сервис и клиентское приложение — отдельный **проект** (решение/приложение). Рекомендуется вести их в отдельных репозиториях или в одном монорепозитории с чёткой структурой папок.

| № | Проект | Тип | Назначение |
|---|--------|-----|------------|
| 1 | **gateway** | .NET 9, ASP.NET Core | API Gateway (YARP), единая точка входа |
| 2 | **identity-service** | .NET 9, ASP.NET Core Web API | Регистрация, логин, профиль, роли |
| 3 | **catalog-service** | .NET 9, ASP.NET Core Web API | Каталог туров, направления, цены |
| 4 | **booking-service** | .NET 9, ASP.NET Core Web API | Заявки, избранное, предложения, outbox |
| 5 | **chat-service** | .NET 9, ASP.NET Core + SignalR | Чат по заявкам (опционально в MVP; иначе — комментарии в booking) |
| 6 | **media-service** | .NET 9, ASP.NET Core | Загрузка и выдача файлов (опционально в MVP) |
| 7 | **frontend** | React + TypeScript + Vite | SPA: каталог, ЛК клиента, кабинет менеджера |

**Итого в MVP:** 4 обязательных бэкенд-проекта (gateway, identity, catalog, booking) + 1 фронтенд; при включении чата и медиа — до 7 проектов.

Опционально: общий репозиторий **shared** или **contracts** для gRPC-.proto, общих DTO и констант (если не дублировать их по сервисам).

---

## 4) Сервисы MVP: подробно

### 4.1 API Gateway

| Аспект | Описание |
|--------|----------|
| **Назначение** | Единая точка входа, роутинг, валидация токена, RBAC, rate limiting |
| **Стек** | .NET 10, ASP.NET Core, YARP, Serilog + OpenTelemetry |
| **БД** | Нет собственной БД |

**Маршруты (внешние):** `/api/v1/auth/*` → Identity; `/api/v1/catalog/*` → Catalog; `/api/v1/bookings/*`, `/api/v1/favorites/*` → Booking; `/api/v1/chat/*` → Chat; `/api/v1/media/*` → Media.

**Подробнее:** полное описание реализованного сервиса — [Сервис API Gateway](Service-Gateway).

---

### 4.2 Identity Service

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

### 4.3 Catalog Service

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

### 4.4 Booking Service (CRM-ядро MVP)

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

### 4.5 Chat Service (опционально в MVP)

| Аспект | Описание |
|--------|----------|
| **Назначение** | Чат клиент ↔ менеджер в рамках заявки, история, системные сообщения |
| **Стек** | .NET 9, ASP.NET Core + SignalR, PostgreSQL, Redis backplane (при >1 инстанса) |
| **API/Hub** | `/hubs/chat`, `GET /chat/booking/{bookingId}/messages` |

**Fallback:** если сроки жмут — сообщения как комментарии в Booking (без отдельного Chat Service).

---

### 4.6 Media Service (опционально в MVP)

| Аспект | Описание |
|--------|----------|
| **Назначение** | Загрузка и выдача файлов/фото, S3-compatible storage |
| **Стек** | .NET 9, ASP.NET Core, MinIO/S3, ImageSharp (thumbnails) |
| **API** | `POST /media/upload`, `GET /media/{id}`, `POST /media/presign` |

Ограничение MIME/размера; presigned URL с TTL.

---

## 5) Что исключаем из MVP (осознанно)

- Kafka  
- ClickHouse  
- Kubernetes  
- Сложные multi-region и advanced autoscaling  

Перенос на этап роста, не отказ навсегда.

---

## 6) Межсервисное взаимодействие

| Режим | MVP | V2 |
|-------|-----|-----|
| **Синхронно** | gRPC | gRPC |
| **Асинхронно** | Outbox + фоновый publisher | RabbitMQ + MassTransit |

---

## 7) Инфраструктура MVP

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

## 8) Безопасность и доступ

- JWT access + refresh  
- RBAC: `Client`, `Manager`, `Admin`  
- HTTPS-only в production, CORS whitelist  
- Rate limiting в gateway  
- Маскирование PII в логах  
- Audit trail для критичных действий менеджера  

---

## 9) Наблюдаемость (минимум для MVP)

- **Логи:** Serilog (structured logs, correlation id)  
- **Трейсы:** OpenTelemetry между gateway и сервисами  
- **Health:** `/health/live`, `/health/ready` у каждого сервиса  

Prometheus/Grafana/Jaeger — на втором этапе.

---

## 10) Рекомендованная внутренняя структура сервиса

```
ServiceName/
├── Domain/
├── Application/
├── Infrastructure/
└── API/
```

Паттерны: Clean Architecture, CQRS (где полезно), Repository + Unit of Work, Centralized error handling (ProblemDetails).

---

## 11) План эволюции без смены архитектуры

| Этап | Срок | Содержание |
|------|------|------------|
| **V1 (MVP)** | 6–10 недель | Gateway + Identity + Catalog + Booking; Chat/Media по приоритету; Compose |
| **V2** | После первых пользователей | RabbitMQ + MassTransit, Notification Service, Elasticsearch |
| **V3** | Масштабирование | Analytics (ClickHouse/Timescale), Kubernetes, observability |

---

## 12) Критерий успеха MVP

Пользователь должен уметь:
1. Зарегистрироваться/войти  
2. Найти тур в каталоге с фильтрами  
3. Создать заявку  
4. Получать ответы менеджера (чат или комментарии)  
5. Видеть статус заявки до подтверждения  

См. также: [Приёмка MVP-1](MVP-1-Acceptance) и [Содержимое сайта](Site-Content).

---

## 13) Детали реализации (репозиторий)

### 13.1 Структура решения

Решение **TravelAgency.sln** — монорепозиторий. Состав:

| Группа | Проекты |
|--------|---------|
| **Shared** | TravelAgency.Shared.Contracts, TravelAgency.Contracts.Grpc, TravelAgency.Shared.Infrastructure |
| **Gateway** | TravelAgency.Gateway, TravelAgency.Gateway.Tests |
| **Identity** | Domain, Application, Infrastructure, API, UnitTests, IntegrationTests |
| **Catalog** | Domain, Application, Infrastructure, API, UnitTests, IntegrationTests |
| **Booking** | Domain, Application, Infrastructure, API, UnitTests, Infrastructure.UnitTests, IntegrationTests |
| **Chat** | Domain, Application, Infrastructure, API, UnitTests, IntegrationTests |
| **Media** | Domain, Application, Infrastructure, API, UnitTests, IntegrationTests |

Фронтенд **travel-agency-frontend** (Vite + React) не входит в .sln; подключается через Docker Compose (профиль `full`).

### 13.2 Общие библиотеки

- **TravelAgency.Shared.Contracts** — DTO, роли (Client, Manager, Admin), политики авторизации, абстракции (ICurrentUserService и др.).
- **TravelAgency.Contracts.Grpc** — .proto-файлы и сгенерированный код для gRPC: Identity (GetUserSummary), Catalog (GetTourSnapshot), Booking (ValidateBookingAccess).
- **TravelAgency.Shared.Infrastructure** — Serilog, FluentValidation, MediatR, gRPC-клиенты, CorrelationIdMiddleware, GlobalExceptionHandlerMiddleware, маппинг исключений в ProblemDetails.

### 13.3 Внутренняя структура сервиса (Clean Architecture)

Каждый доменный сервис (Identity, Catalog, Booking, Chat, Media) разбит на слои:

- **Domain** — сущности, value objects, доменные исключения, интерфейсы репозиториев (без зависимостей от EF/инфраструктуры).
- **Application** — use cases (CQRS: команды/запросы через MediatR), валидация (FluentValidation), DTO, интерфейсы сервисов приложения.
- **Infrastructure** — EF Core DbContext, репозитории, внешние клиенты (gRPC, Redis, S3/MinIO), реализация интерфейсов из Application/Domain.
- **API** — ASP.NET Core host, контроллеры, минимальная конфигурация (auth, CORS, health, Swagger в Development), регистрация слоёв.

Миграции EF Core хранятся в проекте **Infrastructure** каждого сервиса; при старте опционально применяются через переменную окружения (например, `ASPNETCORE_RUN_MIGRATIONS=true` в Docker).

### 13.4 Межсервисное взаимодействие (gRPC)

Сервисы общаются по gRPC с проверкой внутреннего токена (GrpcSettings:InternalServiceToken):

- **Booking** вызывает **Identity** (GetUserSummary) и **Catalog** (GetTourSnapshot) для валидации пользователя и тура при создании заявки/предложения.
- **Chat** вызывает **Booking** (ValidateBookingAccess) для проверки доступа пользователя к заявке перед выдачей сообщений или подпиской на hub.

Контракты и имена пакетов: см. [Детали реализации](Implementation-Details#2-grpc-контракты-и-вызовы).

### 13.5 Базы данных и инфраструктура

- **PostgreSQL**: один инстанс в Docker; отдельные БД на сервис — `travel_identity`, `travel_catalog`, `travel_booking`, `travel_chat`, `travel_media` (создаются скриптом `docker/init-db.sql`).
- **Redis**: используется в Chat для health check (опционально; пустая строка отключает проверку).
- **MinIO**: S3-совместимое хранилище для Media; бакет `media` создаётся при старте (BucketInitializer).

### 13.6 Документация по сервисам

Подробное описание каждого сервиса см. в отдельных статьях:

- [Сервис API Gateway](Service-Gateway)
- [Сервис Identity](Service-Identity)
- [Сервис Catalog](Service-Catalog)
- [Сервис Booking](Service-Booking)
- [Сервис Chat](Service-Chat)
- [Сервис Media](Service-Media)
