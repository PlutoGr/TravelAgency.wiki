# Identity

`src/Services/Identity/`. Отвечает за пользователей: регистрация, вход, выпуск и обновление токенов, выход, профиль и роли, управление пользователями администратором, а также за глобальные настройки сайта (singleton `SiteSettings` и журнал `SiteSettingsAudit`). Единственный сервис, который хранит пароли (только хеш BCrypt). База `travel_identity`. Профиль на `Users`: имя, фамилия, телефон и `AvatarMediaFileId`. Аватар лежит в Media (`purpose=avatar`), наружу отдаётся `/api/v1/media/files/{id}/a256`. Миграция `20261102140000_DropNarrowedProfileColumns` (следом за `20261027060000_AddUserProfileAndAvatar`) в `Up` удаляет столбцы `City`, `About`, `TourismSince`, `LanguagesJson` и `Specialization`. `Down` возвращает пять пустых необязательных столбцов и прежние значения не восстанавливает. `AvatarMediaFileId` миграция не трогает. Задача #104, PR #347.

## Простой пример

```http
POST /identity/login
{ "email": "user@example.com", "password": "CHANGE_ME" }
```

```json
{ "accessToken": "eyJ…", "refreshToken": "q8Zk…", "expiresAt": "2026-10-17T09:15:00Z" }
```

Так отвечает сам сервис. Снаружи через Gateway клиент этих токенов не видит: Gateway переносит их в httpOnly cookie и отвечает `{ "success": true }` (см. [Вход и сессия](Doc-How-Auth)).

## API сервиса

Внутренний префикс `/identity`. Вход и профиль снаружи `/api/v1/auth`; настройки сайта снаружи `/api/v1/site-settings`; список и карточка пользователя снаружи `/api/v1/admin/users`.

| Метод | Путь | Доступ | Запрос | Ответ |
|---|---|---|---|---|
| POST | `/identity/register` | все, лимит `auth` | `RegisterRequest(email, password, firstName, lastName, phone?)` | 201 `AuthTokensDto`; 409, если email занят |
| POST | `/identity/login` | все, лимит `auth` | `LoginRequest(email, password)` | `AuthTokensDto`; 401 «Invalid credentials.» при неверном пароле или временной блокировке перебора; 401 `code=AccountBlocked` после верного пароля, если аккаунт заблокирован |
| POST | `/identity/refresh` | все, лимит `auth` | `RefreshTokenRequest(refreshToken)` | новая пара токенов; 401, если токен неизвестен, отозван или истёк. Повтор отозванного гасит активные refresh-токены этого пользователя |
| POST | `/identity/logout` | вошедший | `RefreshTokenRequest` | 204 |
| GET | `/identity/me` | вошедший | | `UserProfileDto`: `id`, `email`, `firstName`, `lastName`, `phone`, `role` (`Client`, `Manager`, `Admin`), `createdAt`, `avatarUrl`. Пустые `phone` и `avatarUrl` остаются в JSON как `null`. Ключей `city`, `about`, `tourismSince`, `languages`, `specialization` нет |
| PATCH | `/identity/me` | вошедший | `UpdateProfileRequest`: необязательные `firstName`, `lastName`, `phone` (E.164 или `""`). Нет ключа или `null` оставляет прежнее значение. `phone` `""` записывает `null`. Незнакомое имя, включая `email`, `role`, `city`, `about`, `tourismSince`, `languages`, `specialization`, даёт 400, профиль не меняется (`JsonUnmappedMemberHandling.Disallow`) | тот же `UserProfileDto` |
| POST | `/identity/me/avatar` | вошедший | multipart `file` (jpeg/png/webp ≤5 МБ) | `UserProfileDto` с `avatarUrl` |
| DELETE | `/identity/me/avatar` | вошедший | | `UserProfileDto` без аватара |
| GET | `/identity/users/{id}/manager-card` | вошедший | | `ManagerPublicCardDto`: `id`, `displayName`. `avatarUrl` пишется только при сохранённом фото, иначе ключа нет. 200 для Manager и Admin (в том числе заблокированных). Неизвестный id и Client (включая свой id): 404 `detail` «User not found.». `Cache-Control: no-store`. Тело ответа в журнал не пишется. Почты, телефона, `city`, `about`, `tourismSince`, `languages`, `specialization` и роли в DTO нет |

| GET | `/identity/site-settings` | все | | `SiteSettingsPublicDto` (название, контакты, ссылки, баннер). Заголовок `Cache-Control: public, max-age=60` |
| GET | `/identity/site-settings/manage` | Admin | | `SiteSettingsAdminDto` плюс `updatedAt`, `updatedByUserId`; `Cache-Control: no-store` |
| PUT | `/identity/site-settings/manage` | Admin | `UpdateSiteSettingsRequest` | обновлённый `SiteSettingsAdminDto` и `message` с текстом тоста; 400 при ошибке проверки |
| GET | `/identity/site-settings/manage/audit` | Admin | | до 50 записей `SiteSettingsAuditItemDto` (поле, старое и новое значение, кто, когда) |
| GET | `/identity/admin/users` | Admin | `q`, `role` (`Client`/`Manager`/`Admin`), `status` (`Active`/`Blocked`), `page` | страница `AdminUserListDto` по 20 записей, `Cache-Control: no-store` |
| GET | `/identity/admin/users/{id}` | Admin | | карточка и до 50 записей журнала |
| PUT | `/identity/admin/users/{id}/role` | Admin | `{ role }` | смена роли; 400, если это собственное понижение или не останется ни одного активного администратора |
| POST | `/identity/admin/users/{id}/block` | Admin | `{ reason }` | блокировка с причиной; повторная даёт 409 |
| POST | `/identity/admin/users/{id}/unblock` | Admin | | снятие блокировки |

Лимит `auth`: скользящее окно 60 секунд (6 сегментов), 5 запросов с одного IP (`RateLimit:PermitLimit`). Работает в дополнение к лимиту Gateway. В `docker/docker-compose.yml` задано `RateLimit__PermitLimit=10000`, то есть локально и на dev лимит фактически выключен (задача #32).

## Модель

- **User**: `Id`, `Email`, `PasswordHash`, `FirstName`, `LastName`, `Phone`, `Role`, `CreatedAt`, `UpdatedAt`, `LastLoginAt`, `BlockedAt`, `BlockReason`, `BlockedByUserId`, `SessionVersion`. Регистрация по-прежнему создаёт только `Client`. Роль `Manager` или `Admin` назначает администратор. `SessionVersion` начинается с 0 и растёт при блокировке и при понижении роли. Повышение роли версию не меняет.
- **RefreshToken**: `UserId`, `ExpiresAt`, `RevokedAt`. `Token` и `ReplacedByToken` хранят SHA-256 (hex, 64 символа) от значения токена, не само значение. Активен, если не отозван и не истёк.
- **UserRole**: `Client`, `Manager`, `Admin`. Иерархия: Client, затем Manager, затем Admin. Политики `RequireManager` и `RequireManagerOrAdmin` требуют роль не ниже Manager, поэтому Admin проходит. `RequireAdmin` требует Admin. Списки ролей собирает `RoleHierarchy`, сервисы и шлюз подключают их одним методом `AddRoleHierarchyPolicies`.

- **SiteSettings**: одна строка с публичными полями сайта (`SiteName`, `SupportPhone`, `ContactEmail`, `OfficeAddress`, `WorkingHours`, `SocialLinksJson`, `BannerText`, `BannerEnabled`, `UpdatedAt`, `UpdatedByUserId`). Секреты (SMTP и ключи) в эту таблицу не пишутся.
- **SiteSettingsAudit**: журнал смены поля (`FieldName`, `OldValue`, `NewValue`, `ChangedByUserId`, `ChangedAt`). На странице админа отдаются последние 50 записей.
- **UserAdminAudit**: журнал действий с пользователем (`TargetUserId`, `ActorUserId`, `Action` = `RoleChanged` / `Blocked` / `Unblocked`, `OldRole`, `NewRole`, `Reason`, `CreatedAt`). На карточке последние 50 записей, имя автора подставляется при чтении. Повторная блокировка уже заблокированного и смена роли на ту же самую запись не создают.

Публичный ответ кэшируется ключом `site-settings:public` на 60 с (`IDistributedCache`, без Redis в памяти процесса). `PUT` сбрасывает кэш. Проверки записи: телефон E.164, email по формату, ссылки только `https://`, не больше 10 ссылок, ограничение длины полей.

## Токены

| Токен | Срок | Что внутри |
|---|---|---|
| access (JWT) | 15 минут (`JwtSettings:AccessTokenExpirationMinutes`) | id пользователя, email, роль, версия сессии `sv`; `Issuer = TravelAgency.Identity`, `Audience = TravelAgency` |
| refresh | 7 дней (`JwtSettings:RefreshTokenExpirationDays`) | случайная строка (64 байта). Клиенту возвращается само значение, в базе только его SHA-256 |

Блокировка и понижение роли увеличивают `SessionVersion`, отзывают все refresh-токены пользователя и публикуют в Redis ключ `identity:session:{userId}` (`версия|0` или `версия|1`, TTL на 2 минуты дольше срока access-токена) и сообщение в канал `identity:session-revoked`. Повышение роли токены не гасит: новая роль приходит со следующим refresh, не позже 15 минут. Разблокировка причину и дату блокировки стирает, версию не увеличивает и публикует `blocked=false`, чтобы новый вход с текущей версией снова проходил. Пока Redis недоступен, Identity всё равно отвергает устаревший access-токен по базе (`ActiveSessionMiddleware`). Gateway и Chat при ошибке Redis запрос пропускают. Пути входа, регистрации, refresh и logout эта проверка не трогает, чтобы заблокированный пользователь получил текст поддержки.

При обновлении старый refresh-токен отзывается одним условным `UPDATE`, который проходит только пока `RevokedAt` пуст. В `ReplacedByToken` записывается SHA-256 нового значения. Два параллельных запроса с одним и тем же токеном: ровно один получает новую пару, второй получает 401 и новую сессию не гасит. Повтор уже отозванного токена отвечает 401 и отзывает все активные refresh-токены этого пользователя. В лог пишутся идентификатор пользователя и идентификатор строки, без значения токена. Уже сохранённые строки миграция хеширует на месте, поэтому старая сессия по-прежнему находится по хешу предъявленного значения (задача [#218](https://github.com/PlutoGr/TravelAgency/issues/218)).

## Защита от перебора

- После 5 неудачных входов на один email (`LockoutSettings:LockoutThreshold`) вход блокируется на 15 минут (`LockoutDurationMinutes`). Ответ при блокировке тот же 401 «Invalid credentials», чтобы не подсказывать, существует ли аккаунт.
- Счётчик хранится в Redis (`RedisLockoutService`), если задана `ConnectionStrings__Redis`; иначе в памяти процесса (`InMemoryLockoutService`).
- Успешный вход сбрасывает счётчик.

## gRPC

Сервер `IdentityGrpc` на порту 8081. `GetUserSummary(user_id)` → `user_id`, `email`, `first_name`, `last_name`, `role`, `avatar_url`, `display_name`. Телефона в этом ответе нет. `GetUserPhone(user_id)` → `user_id`, `phone`: номер как в `Users.Phone`, пустая строка, если номера нет; неизвестный id - gRPC `NotFound`. Оба вызова делает Booking. `GetUserPhone` Booking вызывает после правила телефона карточки. См. [Межсервисные контракты](Doc-gRPC-Contracts). Задача #105, PR #349.

## Прочее

- Персональные данные в логах маскируются (`PiiMaskingDestructuringPolicy`).
- Ошибки в формате ProblemDetails. Как они пишутся в лог: [Логирование ошибок](#логирование-ошибок).
- Демо-аккаунты создаёт `IdentityDataSeeder` (см. [Локальный запуск](Doc-Local-Development#демо-данные)).

## Логирование ошибок

Простой пример. `POST /identity/login` с неверным паролем: ответ 401 ProblemDetails с `detail` «Invalid credentials.», в лог одна строка Warning без стектрейса и без записи уровня Error: `POST /identity/login 401 UnauthorizedException: Invalid credentials. traceId=...`. Строка access-лога для этого запроса уровня Information.

- `LoginCommandHandler` бросает `UnauthorizedException("Invalid credentials.")` в трёх случаях: email не найден, пароль не совпал, временная блокировка перебора. Если пароль верный, а `BlockedAt` заполнен, ответ `AccountBlockedException`: 401, `code=AccountBlocked`, текст «Доступ к аккаунту ограничен. Свяжитесь с поддержкой: {телефон}» (телефон из настроек сайта; без телефона фраза заканчивается точкой). Refresh заблокированного пользователя отзыв refresh-токенов подтверждает и отвечает обычным 401, без телефона поддержки.
- `IdentityExceptionMapper` переводит `AppException` в его код: `UnauthorizedException` и `AccountBlockedException` 401, `NotFoundException` 404, `ConflictException` 409, `BadRequestException` и `AppValidationException` 400, `ForbiddenException` 403. Для `AccountBlocked` в ProblemDetails есть поле `code`. Все эти ответы пишутся как Warning без стектрейса, непредвиденное исключение как 500 и Error со стектрейсом.
- Общее правило для всех сервисов: [Архитектура](Doc-Architecture#логирование-ошибок).

## Настройки

`ConnectionStrings__IdentityDb`, `ConnectionStrings__Redis` (необязательно), `JwtSettings__*`, `LockoutSettings__*`, `GrpcSettings__InternalServiceToken`, `Seeding__TestUserPassword`. Значения только в окружении.

## Здоровье

`/health/live`, `/health/ready`.
