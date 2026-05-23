# gRPC контракты

_Обновлено: 2026-05-23_

Контракты находятся в `src/Shared/TravelAgency.Contracts.Grpc/Protos/`.

## Общая схема вызовов

| Caller | Callee | RPC |
|---|---|---|
| Booking | Identity | `GetUserSummary` |
| Booking | Catalog | `GetTourSnapshot` |
| Chat | Booking | `ValidateBookingAccess` |

Все gRPC вызовы защищены внутренним заголовком `x-internal-auth` (`GrpcSettings:InternalServiceToken`).

## identity.proto

Service: `IdentityGrpc`

| RPC | Request | Response |
|---|---|---|
| `GetUserSummary` | `GetUserSummaryRequest` | `UserSummaryResponse` |

`GetUserSummaryRequest`

- `user_id: string`

`UserSummaryResponse`

- `user_id: string`
- `email: string`
- `first_name: string`
- `last_name: string`
- `role: string`

## catalog.proto

Service: `CatalogService`

| RPC | Request | Response |
|---|---|---|
| `GetTourSnapshot` | `GetTourSnapshotRequest` | `TourSnapshotResponse` |

`GetTourSnapshotRequest`

- `tour_id: string`

`TourSnapshotResponse`

- `tour_id: string`
- `title: string`
- `description: string`
- `price: double`
- `currency: string`
- `duration_days: int32`
- `snapshot_taken_at: string`
- `found: bool`

## booking.proto

Service: `BookingService`

| RPC | Request | Response |
|---|---|---|
| `ValidateBookingAccess` | `ValidateBookingAccessRequest` | `ValidateBookingAccessResponse` |

`ValidateBookingAccessRequest`

- `booking_id: string`
- `user_id: string`

`ValidateBookingAccessResponse`

- `has_access: bool`

## Связанные страницы

- [Booking](Current-State-Booking)
- [Chat](Current-State-Chat)
- [Identity](Current-State-Identity)
- [Catalog](Current-State-Catalog)
