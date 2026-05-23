# Identity

_Обновлено: 2026-05-23_

## Назначение

Identity сервис отвечает за:

- регистрацию и логин
- refresh/logout
- профиль текущего пользователя
- выпуск JWT + refresh tokens
- gRPC `GetUserSummary` для внутренних сервисов

## Структура проекта

- `TravelAgency.Identity.API`
- `TravelAgency.Identity.Application`
- `TravelAgency.Identity.Domain`
- `TravelAgency.Identity.Infrastructure`
- `TravelAgency.Identity.UnitTests`
- `TravelAgency.Identity.IntegrationTests`

## REST API

Service routes: `/identity/*`  
Public routes via Gateway: `/api/v1/auth/*`

| Method | Service route | Public route | Auth | Request | Response |
|---|---|---|---|---|---|
| POST | `/identity/register` | `/api/v1/auth/register` | Anonymous | `RegisterRequest` | `AuthTokensDto` (201) |
| POST | `/identity/login` | `/api/v1/auth/login` | Anonymous | `LoginRequest` | `AuthTokensDto` |
| POST | `/identity/refresh` | `/api/v1/auth/refresh` | Anonymous | `RefreshTokenRequest` | `AuthTokensDto` |
| POST | `/identity/logout` | `/api/v1/auth/logout` | Authorized | `RefreshTokenRequest` | 204 |
| GET | `/identity/me` | `/api/v1/auth/me` | Authorized | - | `UserProfileDto` |
| PATCH | `/identity/me` | `/api/v1/auth/me` | Authorized | `UpdateProfileRequest` | `UserProfileDto` |

Для `register/login/refresh` включён rate limit policy `auth`.

## DTO и объекты API

### Requests

- `RegisterRequest(email, password, firstName, lastName, phone?)`
- `LoginRequest(email, password)`
- `RefreshTokenRequest(refreshToken)`
- `UpdateProfileRequest(firstName?, lastName?, phone?)`

### Responses

- `AuthTokensDto(accessToken, refreshToken, expiresAt)`
- `UserProfileDto(id, email, firstName, lastName, phone?, role, createdAt)`

## Доменная модель

### `User`

Поля: `Id`, `Email`, `PasswordHash`, `FirstName`, `LastName`, `Phone`, `Role`, `CreatedAt`, `UpdatedAt`  
Поведение: `Create`, `UpdateProfile`, `ChangePassword`

### `RefreshToken`

Поля: `Id`, `UserId`, `Token`, `ExpiresAt`, `CreatedAt`, `RevokedAt`, `ReplacedByToken`  
Вычисляемые флаги: `IsExpired`, `IsRevoked`, `IsActive`  
Поведение: `Create`, `Revoke`

### `UserRole`

- `Client`
- `Manager`
- `Admin`

## Внутренние контракты (gRPC)

- Service: `IdentityGrpc`
- RPC: `GetUserSummary(GetUserSummaryRequest) -> UserSummaryResponse`
- Используется Booking сервисом

См. [gRPC контракты](Current-State-gRPC-Contracts).

## Конфигурация

Критичные параметры:

- `ConnectionStrings__IdentityDb`
- `JwtSettings__SigningKey`, `JwtSettings__Issuer`, `JwtSettings__Audience`
- `GrpcSettings__InternalServiceToken`
- `ConnectionStrings__Redis` (optional, для lockout)

## Health

| Method | Route |
|---|---|
| GET | `/health/live` |
| GET | `/health/ready` |
