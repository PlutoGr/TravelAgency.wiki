# Сервис Booking (TravelAgency.Booking)

Сервис заявок и избранного: создание заявок клиентом, просмотр своих заявок, обработка менеджером (статусы, предложения), подтверждение предложения клиентом. CRM-ядро MVP.

---

## Содержание

1. [Назначение и роль](#1-назначение-и-роль)
2. [Стек и зависимости](#2-стек-и-зависимости)
3. [Структура проектов](#3-структура-проектов)
4. [Домен](#4-домен)
5. [API (HTTP)](#5-api-http)
6. [gRPC](#6-grpc)
7. [Инфраструктура и межсервисные вызовы](#7-инфраструктура-и-межсервисные-вызовы)
8. [Конфигурация и запуск](#8-конфигурация-и-запуск)

---

## 1) Назначение и роль

- **Заявки (bookings)**: клиент создаёт заявку (связь с туром из Catalog и текущим пользователем из Identity); менеджер видит список заявок, меняет статус, создаёт предложение (proposal); клиент может подтвердить предложение или отменить заявку.
- **Избранное (favorites)**: добавление/удаление тура в избранное, список избранного (по текущему пользователю).
- **Статусы заявки**: New → InProgress → ProposalSent → Confirmed → Closed/Cancelled (логика переходов в Application).
- **gRPC**: сервис Booking предоставляет ValidateBookingAccess — для Chat (проверка доступа пользователя к заявке перед выдачей сообщений). Сам Booking вызывает Identity (GetUserSummary) и Catalog (GetTourSnapshot) по gRPC при создании заявки/предложения.

Собственная БД: **travel_booking** (PostgreSQL).

---

## 2) Стек и зависимости

| Компонент | Технология |
|-----------|------------|
| Платформа | .NET 10, ASP.NET Core |
| БД | PostgreSQL, EF Core |
| Медиатор | MediatR |
| Валидация | FluentValidation |
| gRPC-клиенты | к Identity и Catalog; gRPC-сервер для Chat |
| JWT | авторизация по ролям (Client / Manager / Admin) |
| Логирование | Serilog |
| Трейсинг | OpenTelemetry |
| Общее | Shared.Contracts, Shared.Infrastructure, Contracts.Grpc |

---

## 3) Структура проектов

```
src/Services/Booking/
├── TravelAgency.Booking.Domain/
├── TravelAgency.Booking.Application/   # CreateBooking, GetMyBookings, GetManagerBookings, ChangeStatus, CreateProposal, ConfirmProposal, Favorites
├── TravelAgency.Booking.Infrastructure/  # DbContext, репозитории, gRPC-клиенты к Identity/Catalog, BookingGrpcService
├── TravelAgency.Booking.API/             # BookingsController, FavoritesController
├── TravelAgency.Booking.UnitTests/
├── TravelAgency.Booking.Infrastructure.UnitTests/
└── TravelAgency.Booking.IntegrationTests/
```

---

## 4) Домен

- **Booking** — заявка: связь с пользователем (Client), туром (TourId — ссылка на Catalog), статус, даты, история статусов.
- **Proposal** — предложение от менеджера по заявке (цена, условия, дата отправки).
- **Favorite** — избранный тур пользователя.
- Доменные правила: допустимые переходы статусов, право клиента отменять только свою заявку; менеджер/Admin — менять статус и создавать предложения.

---

## 5) API (HTTP)

Базовые маршруты: **`/bookings`**, **`/favorites`** (через Gateway: `/api/v1/bookings/*`, `/api/v1/favorites/*`). Все эндпоинты требуют аутентификации (Authorize).

### Bookings

| Метод | Путь | Доступ | Описание |
|-------|------|--------|----------|
| POST | /bookings | Client (RequireAuthenticated) | Создание заявки (CreateBookingRequest). Возврат 201, BookingDto. |
| GET | /bookings | Manager | Список заявок для менеджера (GetManagerBookings). |
| GET | /bookings/my | Client | Список заявок текущего пользователя. |
| GET | /bookings/{id} | Client/Manager (доступ к своей или по роли) | Детали заявки. |
| PATCH | /bookings/{id}/status | Client (только отмена своей) / Manager, Admin | Смена статуса заявки. |
| POST | /bookings/{id}/proposal | Manager, Admin | Создание предложения по заявке (201, ProposalDto). |
| POST | /bookings/{id}/confirm | Client | Подтверждение предложения клиентом (ConfirmProposalRequest). |

### Favorites

| Метод | Путь | Доступ | Описание |
|-------|------|--------|----------|
| GET | /favorites | Client | Список избранного (FavoriteDto). |
| POST | /favorites/{tourId} | Client | Добавить тур в избранное. |
| DELETE | /favorites/{tourId} | Client | Удалить из избранного. |

Политики: RequireAuthenticated, RequireManager — из Shared.Contracts (AuthPolicies).

---

## 6) gRPC

- **Клиент**: Booking вызывает Identity (GetUserSummary) и Catalog (GetTourSnapshot) при создании заявки/предложения — проверка существования пользователя и тура, получение снимка данных.
- **Сервер**: BookingService (пакет booking). Метод **ValidateBookingAccess**(ValidateBookingAccessRequest) → ValidateBookingAccessResponse (has_access). Вызывается Chat-сервисом перед выдачей сообщений по заявке или подпиской на hub.

URL клиентов задаются в конфигурации: GrpcClients:CatalogServiceUrl, GrpcClients:IdentityServiceUrl. Аутентификация сервис-сервис: InternalServiceToken через GrpcAuthInterceptor.

---

## 7) Инфраструктура и межсервисные вызовы

- **BookingDbContext** — заявки, предложения, избранное; при необходимости outbox для событий (в MVP может быть только подготовка к V2).
- Репозитории: Bookings, Proposals, Favorites.
- gRPC-клиенты к Identity и Catalog регистрируются в Infrastructure; вызовы из handlers приложения.
- **BookingGrpcService** — реализация ValidateBookingAccess (проверка прав текущего пользователя/JWT к заявке).
- Миграции применяются при старте (UseBookingMigrations).

---

## 8) Конфигурация и запуск

- **ConnectionStrings:BookingDb** — PostgreSQL (travel_booking).
- **JwtSettings** — проверка токена и ролей.
- **GrpcClients:CatalogServiceUrl**, **GrpcClients:IdentityServiceUrl** — адреса сервисов в Docker (например, http://catalog-service:8080, http://identity-service:8080).
- **GrpcSettings:InternalServiceToken** — для исходящих и входящих gRPC-вызовов.
- В Docker Compose: **booking-service**, порт 5030→8080, зависит от postgres и catalog-service. ASPNETCORE_RUN_MIGRATIONS=true.

См. также: [Архитектура](Architecture), [Сервис Catalog](Service-Catalog), [Сервис Identity](Service-Identity), [Сервис Chat](Service-Chat).
