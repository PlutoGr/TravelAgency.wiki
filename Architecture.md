# Архитектура бэкенда

Документ описывает целевую и реализованную архитектуру платформы TravelAgency: сервисные границы, взаимодействия и инфраструктурные зависимости.

---

## Содержание

1. [Архитектурные принципы](#1-архитектурные-принципы)
2. [Runtime-схема](#2-runtime-схема)
3. [Состав сервисов](#3-состав-сервисов)
4. [Межсервисное взаимодействие](#4-межсервисное-взаимодействие)
5. [Инфраструктурный контур](#5-инфраструктурный-контур)
6. [Безопасность и доступ](#6-безопасность-и-доступ)
7. [Наблюдаемость](#7-наблюдаемость)
8. [Структура сервисов](#8-структура-сервисов)
9. [Ссылки на детали](#9-ссылки-на-детали)

---

## 1) Архитектурные принципы

1. **Service per domain**: отдельный сервис на отдельную предметную область.
2. **Database per service**: у каждого сервиса собственная БД и миграции.
3. **API-first**: межсервисная интеграция через HTTP/gRPC контракты.
4. **Gateway without business logic**: в Gateway только маршрутизация, auth-политики, rate limiting и observability.
5. **Явные контракты и трассируемость**: единые DTO, correlation id, health-checks, structured logs.

---

## 2) Runtime-схема

```mermaid
flowchart LR
    FE[Frontend] --> GW[Gateway]
    GW --> ID[Identity]
    GW --> CAT[Catalog]
    GW --> BKG[Booking]
    GW --> CH[Chat]
    GW --> MED[Media]

    BKG -- gRPC --> CAT
    BKG -- gRPC --> ID
    CH -- gRPC --> BKG

    ID --> PG[(PostgreSQL)]
    CAT --> PG
    BKG --> PG
    CH --> PG
    MED --> PG
    GW -. runtime .-> REDIS[(Redis)]
    CH -. runtime .-> REDIS
    ID -. runtime .-> REDIS
    MED --> MINIO[(MinIO/S3)]
```

---

## 3) Состав сервисов

| Сервис | Назначение | Основные интерфейсы |
|--------|------------|---------------------|
| **Gateway** | Единая внешняя точка входа, auth policies, rate limiting | `/api/v1/*`, `/health/*` |
| **Identity** | Аутентификация, пользователи, роли, токены | `/identity/*`, `GetUserSummary` gRPC |
| **Catalog** | Каталог туров и направлений | `/catalog/*`, `GetTourSnapshot` gRPC |
| **Booking** | Заявки, предложения, статусы, избранное | `/bookings/*`, `/favorites/*`, `ValidateBookingAccess` gRPC |
| **Chat** | История сообщений и realtime-чат по заявке | `/chat/*`, `/hubs/chat` |
| **Media** | Загрузка/выдача файлов, presign, thumbnails | `/media/*` |

---

## 4) Межсервисное взаимодействие

| Caller | Callee | Протокол | Контракт |
|--------|--------|----------|----------|
| Booking | Identity | gRPC | `GetUserSummary` |
| Booking | Catalog | gRPC | `GetTourSnapshot` |
| Chat | Booking | gRPC | `ValidateBookingAccess` |

Дополнительно:
- Все gRPC вызовы защищены `GrpcSettings:InternalServiceToken`.
- Внешний API для клиентов проходит через Gateway по префиксу `/api/v1`.

---

## 5) Инфраструктурный контур

| Компонент | Роль |
|-----------|------|
| **PostgreSQL** | Основные данные сервисов (отдельная БД на сервис) |
| **Redis** | Runtime-сценарии и интеграционные проверки в отдельных сервисах |
| **MinIO/S3** | Объектное хранилище для Media |
| **Docker Compose** | Локальная оркестрация сервисов |

---

## 6) Безопасность и доступ

- Аутентификация: JWT access tokens + refresh flow.
- Авторизация: RBAC (`Client`, `Manager`, `Admin`) и policy-based rules.
- Контроль доступа к маршрутам: на уровне Gateway и сервисов.
- Внутренние вызовы: gRPC с сервисным токеном.
- Базовые security headers, CORS whitelist, rate limiting.

---

## 7) Наблюдаемость

- **Логи:** Serilog (structured logs + correlation id).
- **Трейсинг:** OpenTelemetry.
- **Диагностика:** `/health/live` и `/health/ready` у сервисов и Gateway.

---

## 8) Структура сервисов

Каждый доменный сервис следует слоистой структуре:

```text
ServiceName/
├── Domain/
├── Application/
├── Infrastructure/
└── API/
```

Используемые паттерны: Clean Architecture, CQRS (где уместно), Repository + Unit of Work, ProblemDetails для ошибок.

---

## 9) Ссылки на детали

- [Обзор проекта](Current-State-Overview)
- [Архитектура и зависимости](Current-State-Architecture)
- [API-карта](Current-State-API-Mapping)
- [Детали реализации](Implementation-Details)
- [Сервис API Gateway](Service-Gateway)
- [Сервис Identity](Service-Identity)
- [Сервис Catalog](Service-Catalog)
- [Сервис Booking](Service-Booking)
- [Сервис Chat](Service-Chat)
- [Сервис Media](Service-Media)
