# Booking

_Обновлено: 2026-05-23_

## Назначение

Booking сервис реализует:

- lifecycle заявок
- предложения менеджера
- подтверждение предложения клиентом
- избранное пользователя
- gRPC проверку доступа к заявке для Chat

## Структура проекта

- `TravelAgency.Booking.API`
- `TravelAgency.Booking.Application`
- `TravelAgency.Booking.Domain`
- `TravelAgency.Booking.Infrastructure`
- `TravelAgency.Booking.UnitTests`
- `TravelAgency.Booking.Infrastructure.UnitTests`
- `TravelAgency.Booking.IntegrationTests`

## REST API

Service routes: `/bookings/*`, `/favorites/*`  
Public routes via Gateway: `/api/v1/bookings/*`, `/api/v1/favorites/*`

### Bookings

| Method | Service route | Public route | Auth | Request | Response |
|---|---|---|---|---|---|
| POST | `/bookings` | `/api/v1/bookings` | Authenticated | `CreateBookingRequest` | `BookingDto` (201) |
| GET | `/bookings` | `/api/v1/bookings` | `RequireManager` | - | `IReadOnlyList<BookingDto>` |
| GET | `/bookings/my` | `/api/v1/bookings/my` | Authenticated | - | `IReadOnlyList<BookingDto>` |
| GET | `/bookings/{id}` | `/api/v1/bookings/{id}` | Authenticated | - | `BookingDto` |
| PATCH | `/bookings/{id}/status` | `/api/v1/bookings/{id}/status` | Authenticated | `ChangeBookingStatusRequest` | `BookingDto` |
| POST | `/bookings/{id}/confirm` | `/api/v1/bookings/{id}/confirm` | Authenticated | `ConfirmProposalRequest` | `BookingDto` |
| POST | `/bookings/{id}/proposal` | `/api/v1/bookings/{id}/proposal` | `RequireManager` | `CreateProposalRequest` | `ProposalDto` (201) |

### Favorites

| Method | Service route | Public route | Auth | Request | Response |
|---|---|---|---|---|---|
| GET | `/favorites` | `/api/v1/favorites` | Authenticated | - | `IReadOnlyList<FavoriteDto>` |
| POST | `/favorites/{tourId}` | `/api/v1/favorites/{tourId}` | Authenticated | route `tourId` | `FavoriteDto` (201) |
| DELETE | `/favorites/{tourId}` | `/api/v1/favorites/{tourId}` | Authenticated | route `tourId` | 204 |

## DTO и объекты API

### Requests

- `CreateBookingRequest(tourId, comment?)`
- `ChangeBookingStatusRequest(newStatus)`
- `ConfirmProposalRequest(proposalId)`
- `CreateProposalRequest(notes?)`

### Responses

- `BookingDto(id, clientId, tourId, comment, status, createdAt, updatedAt, proposals, clientName?, clientEmail?, clientPhone?)`
- `ProposalDto(id, bookingId, managerId, tourSnapshot, notes?, isConfirmed, createdAt)`
- `BookingTourSnapshotDto(tourId, title, description, price, currency, durationDays, snapshotTakenAt)`
- `FavoriteDto(id, userId, tourId, addedAt)`

## Доменная модель

### `Booking`

Основные поля: `Id`, `ClientId`, `TourId`, `Comment`, `Status`, `CreatedAt`, `UpdatedAt`, `Proposals`, `StatusHistory`, `OutboxMessages`

Основное поведение:

- `Create`
- `TransitionTo` (валидные переходы статусов)
- `AddProposal` (создаёт outbox message)
- `ConfirmProposal`

### `Proposal`

`Id`, `BookingId`, `ManagerId`, `TourSnapshot`, `Notes`, `IsConfirmed`, `CreatedAt`; поведение `Confirm`.

### `Favorite`

`Id`, `UserId`, `TourId`, `AddedAt`.

### Прочие доменные объекты

- `BookingStatusHistory`
- `OutboxMessage`
- `TourSnapshot` (value object)

### Enums

`BookingStatus`:

- `New`, `InProgress`, `ProposalSent`, `Confirmed`, `Closed`, `Cancelled`

`OutboxMessageStatus`:

- `Pending`, `Processed`, `Failed`

## Внутренние контракты (gRPC)

- Booking как **клиент**:
  - Identity: `GetUserSummary`
  - Catalog: `GetTourSnapshot`
- Booking как **сервер**:
  - `ValidateBookingAccess(booking_id, user_id) -> has_access`

См. [gRPC контракты](Current-State-gRPC-Contracts).

## Конфигурация

Критичные параметры:

- `ConnectionStrings__BookingDb`
- `JwtSettings__SigningKey`, `JwtSettings__Issuer`, `JwtSettings__Audience`
- `GrpcClients__CatalogServiceUrl`
- `GrpcClients__IdentityServiceUrl`
- `GrpcSettings__InternalServiceToken`

## Health

| Method | Route |
|---|---|
| GET | `/health/live` |
| GET | `/health/ready` |
