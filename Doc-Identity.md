# Identity

`src/Services/Identity/`. Отвечает за пользователей: регистрация, вход, выпуск и обновление токенов, выход, профиль и роли, управление пользователями администратором, а также за глобальные настройки сайта (singleton `SiteSettings` и журнал `SiteSettingsAudit`). Единственный сервис, который хранит пароли (только хеш BCrypt). База `travel_identity`. Профиль на `Users`: имя, фамилия, телефон, `AvatarMediaFileId` и поля визитки `Position`, `TourismSince`, `About`, `TagsJson`. Аватар лежит в Media (`purpose=avatar`), наружу отдаётся `/api/v1/media/files/{id}/a256`. Миграция `20261102140000_DropNarrowedProfileColumns` (следом за `20261027060000_AddUserProfileAndAvatar`) в `Up` удаляет столбцы `City`, `About`, `TourismSince`, `LanguagesJson` и `Specialization`. `Down` возвращает пять пустых необязательных столбцов и прежние значения не восстанавливает. `AvatarMediaFileId` миграция не трогает. Задача #104, PR #347. Миграция `20261104120000_AddManagerCardFields` добавляет `Position`, `TourismSince`, `About` и `TagsJson`. У существующих строк они пустые (`null`). `Down` снимает только эти четыре столбца. `City`, `LanguagesJson` и `Specialization` не возвращаются. Задача #371, PR #373. Смена пароля в настройках, запрос восстановления и запрос смены почты: [Ссылки аккаунта](#ссылки-аккаунта). Задача #169, PR #350.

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
| POST | `/identity/login` | все, лимит `auth` | `LoginRequest(email, password)` | `AuthTokensDto`; 401 «Invalid credentials.» при неверном пароле или временной блокировке перебора, а также пока у менеджера не завершён возврат заявок в очередь; 401 `code=AccountBlocked` после верного пароля, если аккаунт заблокирован |
| POST | `/identity/refresh` | все, лимит `auth` | `RefreshTokenRequest(refreshToken)` | новая пара токенов; 401, если токен неизвестен, отозван или истёк, а также пока у менеджера не завершён возврат заявок в очередь. Повтор отозванного гасит активные refresh-токены этого пользователя, кроме случаев из раздела [Токены](#токены) |
| POST | `/identity/logout` | вошедший | `RefreshTokenRequest` | 204 |
| GET | `/identity/me` | вошедший | | `UserProfileDto`: `id`, `email`, `firstName`, `lastName`, `phone`, `role` (`Client`, `Manager`, `Admin`), `createdAt`, `avatarUrl`, `rights` — снимок кодов из текущего access-токена. Пустой массив остаётся `[]`. Пустые `phone` и `avatarUrl` остаются в JSON как `null`. Ключей `position`, `tourismSince`, `about`, `tags`, `city`, `languages`, `specialization` нет |
| PATCH | `/identity/me` | вошедший | `UpdateProfileRequest`: необязательные `firstName`, `lastName`, `phone` (E.164 или `""`). Нет ключа или `null` оставляет прежнее значение. `phone` `""` записывает `null`. Незнакомое имя, включая `email`, `role`, `position`, `tourismSince`, `about`, `tags`, `city`, `languages`, `specialization`, даёт 400, профиль не меняется (`JsonUnmappedMemberHandling.Disallow`) | тот же `UserProfileDto` |
| POST | `/identity/me/avatar` | вошедший | multipart `file` (jpeg/png/webp ≤5 МБ) | `UserProfileDto` с `avatarUrl` |
| DELETE | `/identity/me/avatar` | вошедший | | `UserProfileDto` без аватара |
| POST | `/identity/password-resets/request` | все, лимит `auth` | `{ email }` | 200 `{ message }` с фразой «Если такой адрес зарегистрирован, мы отправили на него письмо со ссылкой. Проверьте почту и папку «Спам»». Тот же 200, если сработал лимит `auth`. 400 `code=InvalidEmail`, письма нет |
| POST | `/identity/password-resets/inspect` | все, лимит `auth` | `{ token }` | 200 `{ outcome: "ready" \| "invalid" }`. Осмотр ссылку не гасит |
| POST | `/identity/password-resets` | все, лимит `auth` | `{ token, password, passwordConfirm }` | 200 `{ outcome: "changed", session: "current" \| "other" \| "none" }` или `{ outcome: "invalid" }`. 400 `PasswordMismatch` или `PasswordRule`, ссылка жива. Пока у менеджера не завершён возврат заявок в очередь, ответ `invalid`, пароль не меняется |
| POST | `/identity/me/password` | вошедший, лимит `auth` | `{ currentPassword, newPassword, passwordConfirm }` | 200 `AuthTokensDto`. 400, сессии прежние. Устаревшая сессия: 401 с пустым телом. Пока у менеджера не завершён возврат заявок в очередь: 401 |
| POST | `/identity/me/email` | вошедший, лимит `auth` | `{ email, currentPassword }` | 200 `{ message }` «Мы отправили письмо на новый адрес. Пока вы не подтвердите его, вход остаётся по прежнему адресу.» 400, писем нет и пара ссылок не гасится |
| POST | `/identity/email-confirmations` | все, лимит `auth` | `{ token, refreshToken? }` | 200 `{ outcome: "changed" \| "taken" \| "invalid", session? }` |
| POST | `/identity/email-cancellations` | все, лимит `auth` | `{ token }` | 200 `{ outcome: "cancelled" \| "invalid" }` |
| GET | `/identity/users/{id}/manager-card` | вошедший | | `ManagerPublicCardDto`: `id`, `displayName`, `position`, `tourismSince`, `about`, `tags`, `photos`. `avatarUrl` пишется только при сохранённом фото, иначе ключа нет. Пустые `position`, `tourismSince` и `about` остаются в JSON как `null`. `tags` всегда массив: без тегов это `[]`. `photos` всегда массив `{ id, url, fullUrl }` в порядке добавления: без снимков это `[]`, `url` - превью `w800`, `fullUrl` - `w1600`, оба публичные. 200 для Manager и Admin (в том числе заблокированных). Неизвестный id и Client (включая свой id): 404 `detail` «User not found.». `Cache-Control: no-store`. Тело ответа в журнал не пишется. Почты, телефона, `city`, `languages`, `specialization` и роли в DTO нет |
| POST | `/identity/me/manager-card/photos` | Manager, Admin (`RequireManagerOrAdmin`) | multipart `file` (jpeg/png/webp ≤5 МБ) | 200 тот же `ManagerPublicCardDto` с новым снимком, `Cache-Control: no-store`. Identity кладёт файл в Media (`purpose=trip-photo`, токен вызывающего), затем пишет привязку. Седьмой снимок: 400 «Можно добавить не больше 6 фото.», загруженный файл убирается из Media. Пустое тело: 400 «Подходят JPG, PNG или WebP.». Отказ проверки в Media (400) приходит как 400 с `errors.file`: «Файл не похож на изображение. Подходят JPG, PNG или WebP.» вместо английского текста о несовпадении типа. Тот же русский текст подставляется вместо «File is not a valid image.», когда заголовок файла похож на JPEG, а тело не читается как изображение (`errors.FileContent`). Остальные тексты Media (в том числе «Файл больше 5 МБ.») передаются как есть. Недоступный или упавший Media: 400 «Не удалось загрузить фото. Попробуйте ещё раз.». Client: 403, гость: 401 |
| DELETE | `/identity/me/manager-card/photos/{photoId}` | Manager, Admin (`RequireManagerOrAdmin`) | | 200 `ManagerPublicCardDto` без снимка, `Cache-Control: no-store`. Чужой или неизвестный `photoId`: 404 «Снимок не найден.». Привязка снимается первой, затем файл в Media: сбой Media снимок в карточку не возвращает. Client: 403, гость: 401 |
| PATCH | `/identity/me/manager-card` | Manager, Admin (`RequireManagerOrAdmin`) | снимок `UpdateManagerCardRequest`: обязательные `position`, `tourismSince`, `about`, `tags` | 200 тот же `ManagerPublicCardDto` текущего пользователя (`photos` в запросе нет и сохранённая галерея не меняется), `Cache-Control: no-store`. Client: 403. Гость: 401. Чужой ключ, неверный тип и пропуск любого из четырёх полей дают 400, строка не меняется. Почты, телефона и роли в теле нет |

Лишние поля этих тел, кроме `UpdateManagerCardRequest`, дают 400 (`JsonUnmappedMemberHandling.Disallow`). На этих действиях контроллер ставит `Cache-Control: no-store` до вызова обработчика.

| GET | `/identity/site-settings` | все | | `SiteSettingsPublicDto` (название, контакты, ссылки, баннер). Заголовок `Cache-Control: public, max-age=60` |
| GET | `/identity/site-settings/manage` | Admin или менеджер с правом `site-settings` | | `SiteSettingsAdminDto` плюс `updatedAt`, `updatedByUserId`; `Cache-Control: no-store` |
| PUT | `/identity/site-settings/manage` | Admin или менеджер с правом `site-settings` | `UpdateSiteSettingsRequest` | обновлённый `SiteSettingsAdminDto` и `message` с текстом тоста; 400 при ошибке проверки |
| GET | `/identity/site-settings/manage/audit` | Admin или менеджер с правом `site-settings` | | до 50 записей `SiteSettingsAuditItemDto` (поле, старое и новое значение, кто, когда) |
| GET | `/identity/admin/users` | Admin или менеджер с правом `manage-manager-rights` или `manage-staff` | `q`, `role` (`Client`/`Manager`/`Admin`), `status` (`Active`/`Blocked`), `page`, `senior` (`true` оставляет только менеджеров с правом `manage-manager-rights`) | страница `AdminUserListDto` по 20 записей, `Cache-Control: no-store`. Строка `AdminUserDto` содержит `rights`, `rightsCount`, `isSenior` («Главный») и `hasNoRights` («Без прав»); у клиента и администратора `rights` пустой. Менеджер только с `manage-manager-rights` видит в списке лишь менеджеров, запрос с другой ролью даёт пустую страницу. У администратора в ответе есть `queueWithoutHandler`: `true`, если есть незавершённая заявка без менеджера и ни у одного активного менеджера нет `take-queue`, иначе `false`; у менеджера с правом 7 или 8 и при сбое Booking поле `null`, список при этом открывается |
| GET | `/identity/admin/users/{id}/unfinished-bookings` | Admin или менеджер с правом `manage-manager-rights` или `manage-staff` | | `{ count }`: число незавершённых заявок менеджера (`New`, `InProgress`, `ProposalSent`, `Confirmed`), `Cache-Control: no-store`. Карточка, которую исполнитель не вправе видеть, и неизвестный id: 404. Клиент или администратор: 400 «Число незавершённых заявок есть только у менеджера». Booking недоступен: 503 «Сервис заявок недоступен. Число заявок получить нельзя.» |
| GET | `/identity/admin/users/{id}` | Admin или менеджер с правом `manage-manager-rights` или `manage-staff` | | карточка и до 50 записей журнала. Менеджер только с `manage-manager-rights` открывает карточку лишь менеджера, иначе 404. Журнал видит администратор; менеджер не видит журнал своей карточки, администратора и главного менеджера, для права 8 журнал доступен у клиентов и менеджеров |
| PUT | `/identity/admin/users/{id}/role` | Admin или менеджер с правом `manage-staff` | `{ role }` | смена роли; 400, если это собственное понижение или не останется ни одного активного администратора. Право 8 переводит клиента в менеджеры и менеджера в клиенты, но не трогает администратора, назначение администратором и главного менеджера (403). Перевод менеджера в клиенты сначала возвращает его незавершённые заявки в очередь ([Возврат заявок в очередь](#возврат-заявок-в-очередь)); если Booking недоступен, 503 «Сервис заявок недоступен. Роль и блокировка не изменены.», роль прежняя |
| POST | `/identity/admin/users/{id}/block` | Admin или менеджер с правом `manage-staff` | `{ reason }` | блокировка с причиной; повторная даёт 409. Право 8 блокирует только обычных менеджеров: клиент, администратор и главный менеджер дают 403. Блокировка менеджера сначала возвращает его незавершённые заявки в очередь; если Booking недоступен, 503 «Сервис заявок недоступен. Роль и блокировка не изменены.», блокировки нет |
| POST | `/identity/admin/users/{id}/unblock` | Admin или менеджер с правом `manage-staff` | | снятие блокировки. Право 8 снимает блокировку только с обычных менеджеров |
| PUT | `/identity/admin/users/{id}/rights` | Admin или менеджер с правом `manage-manager-rights` | `{ rights: string[] }`: полный набор включённых кодов | 200 `AdminUserMutationResponse` с карточкой и `message` «Права изменены» (или «Права не изменились», если набор тот же, без журнала). Запись целиком или отказ без изменения базы: нет списка 400 «Нужен полный список прав», неизвестный код 400 «Неизвестное право», цель-клиент 400 «Права задаются только менеджеру», цель-администратор 400 «Права администратора не настраиваются», свои права 403 «Нельзя менять собственные права». Администратор задаёт любой набор. Менеджер с правом 7 не меняет другого главного менеджера, не выдаёт и не снимает код `manage-manager-rights` и меняет только коды, которые включены у него самого, иначе 403 «Недостаточно прав». Право 8 само по себе права не записывает |

Лимит `auth`: скользящее окно 60 секунд (6 сегментов), 5 запросов с одного IP (`RateLimit:PermitLimit`). Работает в дополнение к лимиту Gateway. В `docker/docker-compose.yml` задано `RateLimit__PermitLimit=10000`, то есть локально и на dev лимит фактически выключен (задача #32).

## Модель

- **User**: `Id`, `Email`, `PasswordHash`, `FirstName`, `LastName`, `Phone`, `Position`, `TourismSince`, `About`, `TagsJson`, `Role`, `CreatedAt`, `UpdatedAt`, `LastLoginAt`, `BlockedAt`, `BlockReason`, `BlockedByUserId`, `SessionVersion`, `PendingReturnOperationId`, `PendingReturnedCount`, `PendingReturnCountedOperationId`. Регистрация по-прежнему создаёт только `Client`. Роль `Manager` или `Admin` назначает администратор. `SessionVersion` начинается с 0 и растёт при блокировке, при понижении роли, при отзыве хотя бы одного права менеджера, при установке пароля по ссылке и при смене пароля в настройках. Повышение роли и подтверждение почты версию оставляют прежней. `PendingReturnOperationId` хранит идентификатор незавершённого возврата заявок менеджера в очередь: пока он заполнен, вход, refresh, смена и сброс пароля этому пользователю закрыты. `PendingReturnedCount` копит число возвращённых заявок по операциям этого возврата, `PendingReturnCountedOperationId` не даёт учесть одну операцию дважды. После успешной смены роли или блокировки все три поля очищаются. Их добавила миграция `20261225213946_AddPendingReturnAndQueueAudit`. Задача #491, PR #564.
- **ManagerRights** (таблица `ManagerRights`): `UserId`, `CodesJson`, `ShowcaseGrant`. Строка есть только у роли Manager. Миграция `20261225200915_AddManagerRights` создаёт действующим менеджерам коды `others-clients`, `take-queue`, `manage-foreign-bookings` и `ShowcaseGrant = true`. Повторный запуск уже созданные строки не переписывает. Право `showcase` эта миграция не включает. Назначение менеджером создаёт пустую строку, уход с роли Manager строку удаляет, блокировка строку не трогает. Сидер тестовых менеджеров пишет тот же набор 1, 3, 4 и признак «Витрина». Задача #488, PR #561.
- **ManagerTripPhoto** (таблица `ManagerTripPhotos`): `Id`, `UserId`, `MediaFileId`, `CreatedAt`. Привязка снимка к менеджеру, сам файл лежит в Media. Не больше 6 строк на пользователя (`MaxPerUser`), лимит проверяется при записи, а не в запросе. Внешний ключ на `Users` с каскадным удалением, индекс по `UserId` и `CreatedAt`. Миграция `20261202090415_AddManagerTripPhotos`. Задача #381, PR #406.
- **RefreshToken**: `UserId`, `ExpiresAt`, `RevokedAt`. `Token` и `ReplacedByToken` хранят SHA-256 (hex, 64 символа) от значения токена, не само значение. Активен, если не отозван и не истёк.
- **UserRole**: `Client`, `Manager`, `Admin`. Иерархия: Client, затем Manager, затем Admin. Политики `RequireManager` и `RequireManagerOrAdmin` требуют роль не ниже Manager, поэтому Admin проходит. `RequireAdmin` требует Admin. `RequireSiteSettings` пускает администратора или менеджера с кодом `site-settings` в claim `rights`. `RequireAdminUsers` пускает администратора или менеджера с кодом `manage-manager-rights` или `manage-staff`. Дальше обработчики пользователей перечитывают роль и права исполнителя из базы (`AdminActorAccess`, `UserAdminMutator`) под общей блокировкой `IUserAdminLock`, поэтому устаревший claim не даёт лишнего доступа. Списки ролей собирает `RoleHierarchy`, сервисы и шлюз подключают их одним методом `AddRoleHierarchyPolicies`.

- **SiteSettings**: одна строка с публичными полями сайта (`SiteName`, `SupportPhone`, `ContactEmail`, `OfficeAddress`, `WorkingHours`, `SocialLinksJson`, `BannerText`, `BannerEnabled`, `UpdatedAt`, `UpdatedByUserId`). Секреты (SMTP и ключи) в эту таблицу не пишутся.
- **SiteSettingsAudit**: журнал смены поля (`FieldName`, `OldValue`, `NewValue`, `ChangedByUserId`, `ChangedAt`). На странице админа отдаются последние 50 записей.
- **UserAdminAudit**: журнал действий с пользователем (`TargetUserId`, `ActorUserId`, `Action` = `RoleChanged` / `Blocked` / `Unblocked` / `RightsChanged` / `BookingsReturnedToQueue`, `OldRole`, `NewRole`, `Reason`, `GrantedRightsJson`, `RevokedRightsJson`, `CreatedAt`). Смена прав пишет одну запись `RightsChanged`: выданные коды в `GrantedRightsJson`, снятые в `RevokedRightsJson`; в карточке они отдаются массивами `grantedRights` и `revokedRights`. Столбцы добавила миграция `20261225203434_AddUserAdminRightsAudit`. Задача #489, PR #562. На карточке последние 50 записей, имя автора подставляется при чтении. Повторная блокировка уже заблокированного и смена роли на ту же самую запись не создают. Когда снятие роли менеджера или блокировка менеджера вернули его заявки в очередь, рядом с записью о роли или блокировке пишется `BookingsReturnedToQueue` с `Reason` «возвращено в очередь: N заявок» (форма «заявок» и при N = 1).
- **PasswordResetToken**: `Id`, `UserId`, `TokenHash` (уникальный SHA-256), `ExpiresAt`, `ConsumedAt`, `CreatedAt`. Срок `AccountLinks:PasswordResetLifetime`, по умолчанию 1 час. Частичный уникальный индекс `IX_PasswordResetTokens_OneActive` оставляет одну непогашенную строку на пользователя.
- **EmailChangeRequest**: `Id`, `UserId`, `NewEmail` (до 256, уже в нижнем регистре), `ConfirmTokenHash`, `CancelTokenHash` (оба уникальны), `ExpiresAt`, `ConsumedAt`, `CreatedAt`. Срок `AccountLinks:EmailChangeLifetime`, по умолчанию 24 часа. Индекс `IX_EmailChangeRequests_OneActive` такой же: одна непогашенная строка на пользователя. Столбца ожидающей почты у `Users` нет.

Миграции `20261102185813_AddAccountLinks` и `20261102192551_OneActiveAccountLink`. `Down` второй возвращает обычные индексы по `UserId`, `Down` первой удаляет обе таблицы.

Публичный ответ кэшируется ключом `site-settings:public` на 60 с (`IDistributedCache`, без Redis в памяти процесса). `PUT` сбрасывает кэш. Проверки записи: телефон E.164, email по формату, ссылки только `https://`, не больше 10 ссылок, ограничение длины полей.

## Токены

| Токен | Срок | Что внутри |
|---|---|---|
| access (JWT) | 15 минут (`JwtSettings:AccessTokenExpirationMinutes`) | id пользователя, email, роль, версия сессии `sv`, claim `rights` (по одному коду на значение). У клиента claim пустой. У менеджера — включённые коды из базы. У администратора — все девять кодов из `ManagerRights.All`, без строки в базе. Claim пишется при входе, регистрации, обновлении токена и смене пароля; `Issuer = TravelAgency.Identity`, `Audience = TravelAgency` |
| refresh | 7 дней (`JwtSettings:RefreshTokenExpirationDays`) | случайная строка (64 байта). Клиенту возвращается само значение, в базе только его SHA-256 |

Блокировка и понижение роли увеличивают `SessionVersion`, отзывают все refresh-токены пользователя и публикуют в Redis ключ `identity:session:{userId}` (`версия|0` или `версия|1`, TTL на 2 минуты дольше срока access-токена) и сообщение в канал `identity:session-revoked`. Повышение роли токены не гасит: новая роль приходит со следующим refresh, не позже 15 минут. Отзыв хотя бы одного права менеджера через `PUT /identity/admin/users/{id}/rights` идёт тем же путём, что понижение роли: `SessionVersion` растёт, все refresh-токены цели отзываются, в Redis публикуются новая версия и `identity:session-revoked`, поэтому текущий access-токен цели отвечает 401. Выдача прав без отзыва `SessionVersion` не меняет: новый код появляется в claim после refresh, не позже 15 минут. Установка пароля по ссылке и смена пароля в настройках делают то же с `blocked=false`: версия растёт, все refresh отзываются, в Redis уходит новая версия. Подтверждение почты версию оставляет прежней, чужие refresh этой учётки отзывает, а активный refresh текущей cookie сохраняет, если он принадлежит ей. Чужой access доживает до своих 15 минут. Разблокировка причину и дату блокировки стирает, версию не увеличивает и публикует `blocked=false`, чтобы новый вход с текущей версией снова проходил. Пока Redis недоступен, Identity всё равно отвергает устаревший access-токен по базе (`ActiveSessionMiddleware`). Gateway и Chat при ошибке Redis запрос пропускают. `ActiveSessionMiddleware` не проверяет вход, регистрацию, refresh, logout, `/identity/password-resets`, `/identity/email-confirmations` и `/identity/email-cancellations` (`SessionRevocationPaths`). На `/identity/me/email` заблокированная учётка проходит дальше, а незаблокированная с устаревшей версией получает 401. Смена пароля в настройках из этого исключения вынута.

При обновлении старый refresh-токен отзывается одним условным `UPDATE`, который проходит только пока `RevokedAt` пуст. В `ReplacedByToken` записывается SHA-256 нового значения. Два параллельных запроса с одним и тем же токеном: ровно один получает новую пару, второй получает 401 и новую сессию не гасит. Повтор уже отозванного токена отвечает 401 и отзывает все активные refresh-токены этого пользователя. Есть исключения, когда повтор только отвечает 401 и более поздний вход не гасит: пользователь заблокирован или у него не завершён возврат заявок в очередь; замена токена сама отозвана без следующей ротации; токен погашен без ротации, а активный refresh создан не раньше этого отзыва. Вход, refresh, смена и сброс пароля, блокировка, отзыв прав и понижение роли идут под строчной блокировкой пользователя (`SELECT … FOR UPDATE` в `UserSessionLock`), поэтому не пересекаются. Вход, refresh и смена пароля после записи перечитывают пользователя: если он заблокирован, начат возврат заявок или `SessionVersion` изменился, только что выданные refresh отзываются и ответ 401. В лог пишутся идентификатор пользователя и идентификатор строки, без значения токена. Уже сохранённые строки миграция хеширует на месте, поэтому старая сессия по-прежнему находится по хешу предъявленного значения (задача [#218](https://github.com/PlutoGr/TravelAgency/issues/218)).

## Защита от перебора

- После 5 неудачных входов на один email (`LockoutSettings:LockoutThreshold`) вход блокируется на 15 минут (`LockoutDurationMinutes`). Ответ при блокировке тот же 401 «Invalid credentials», чтобы не подсказывать, существует ли аккаунт.
- Счётчик хранится в Redis (`RedisLockoutService`), если задана `ConnectionStrings__Redis`; иначе в памяти процесса (`InMemoryLockoutService`).
- Успешный вход сбрасывает счётчик.

## Ссылки аккаунта

Простой пример. Вошедший меняет пароль в настройках:

```http
POST /identity/me/password
{ "currentPassword": "CHANGE_ME", "newPassword": "ChangeMe1", "passwordConfirm": "ChangeMe1" }
```

Ответ 200, `AuthTokensDto`. Через Gateway это cookie и `{ "success": true }` ([Вход и сессия](Doc-How-Auth)).

Запрос восстановления для любого адреса верного вида отвечает одним и тем же 200 и одной фразой `AccountLinkMessages.PasswordResetRequested`. Письмо при этом не уходит. В `appsettings.json` `AccountLinks:PublicBaseUrl` пустой, compose эту переменную не задаёт: `AccountMailComposer.CanLink` ложен, и ссылка не собирается. Реализация порта одна: `NoOpAccountMailSender`. Она всегда возвращает отказ. Пока порт отвечает отказом, строка ссылки не записывается, прежние ссылки не гасятся, секрет на экран не попадает. Запрос всё равно вызывает порт: для ветки без письма это `AccountMail.Decline` (`Deliver=false`).

Тексты, которые собирает `AccountMailComposer`, когда `PublicBaseUrl` задан:

| Письмо | Кому | Тема и текст | Ссылка |
|---|---|---|---|
| Восстановление | существующий незаблокированный адрес, слот писем есть, порт принял | «Восстановление пароля». «Чтобы задать новый пароль, перейдите по ссылке. Она действует 1 час и только один раз. Если вы не запрашивали восстановление, ничего делать не нужно.» Подпись «Задать новый пароль» | `{PublicBaseUrl}/account/password/new?token={секрет}` |
| Пароль изменён | тот же адрес после установки по ссылке. С вкладки «Настройки» не собирается | «Пароль изменён». «Пароль вашего аккаунта изменён. Если это были не вы, восстановите доступ.» Подпись «Восстановить доступ» | `{PublicBaseUrl}/?auth=forgot` |
| Подтвердите новый адрес | новый свободный адрес | «Подтвердите новый адрес». «Подтвердите этот адрес для входа. Ссылка действует 24 часа и только один раз. Если вы не запрашивали смену, ничего делать не нужно.» Старого адреса в тексте нет. Подпись «Подтвердить адрес» | `{PublicBaseUrl}/account/email/confirm?token={секрет}` |
| Запрошена смена адреса | текущий адрес, вместе с письмом подтверждения | «Запрошена смена адреса». «Запрошена смена адреса входа на {новый адрес}. Пока новый адрес не подтверждён, вход остаётся прежним. Если это были не вы, отмените запрос.» Подпись «Это был не я» | `{PublicBaseUrl}/account/email/cancel?token={секрет}` |
| Адрес занят | ящик, которому адрес уже принадлежит | «Попытка привязать ваш адрес». «Кто-то пытался привязать этот адрес к другому аккаунту.» | ссылки нет |

Секрет: 32 байта, base64url без `=`, в базе только SHA-256 тем же `RefreshToken.Hash`. Пара подтверждения пишется после приёма обоих писем. Письмо о занятом адресе гасит прежнюю пару и новую не создаёт. Письмо «Пароль изменён» уходит уже после зафиксированной смены: отказ порта смену не откатывает. При конфликте уникального индекса запись повторяется один раз.

Счётчик писем: не больше 3 на нормализованный адрес за скользящий час, ключи `account-mail:password-reset:` и `account-mail:email-change:`. Redis, если задан `ConnectionStrings__Redis`, иначе память процесса. В предел смены входят письмо подтверждения и письмо о занятом адресе. Письмо на старый адрес в предел не входит. Отказ хранилища счётчика обрабатывается как исчерпанный предел. Неизвестный адрес ключ восстановления не заводит. При отказе порта слот освобождается.

Установка по ссылке. `invalid` (нет строки, просрочка, погашена, нет пользователя, учётка заблокирована, у менеджера не завершён возврат заявок в очередь) пароль не меняет и строку не гасит. При живой ссылке сначала `PasswordMismatch`, затем `PasswordRule`. Успех в одной транзакции: новый хеш BCrypt, ссылка погашена, `ResetFailedAttempts`, `SessionVersion` увеличен, все refresh отозваны. `session`: `current`, если bearer этой учётки, `other`, если вошла другая, `none`, если входа нет. Отдельного запрета «новый пароль должен отличаться» нет.

Смена пароля в настройках проверяет сначала `PasswordRule`, затем `PasswordMismatch`. Неверный текущий пароль: 400 `CurrentPasswordInvalid`, хеш и сессии прежние. Успех увеличивает версию, гасит прежние refresh и выпускает новую пару уже на новую версию. Счётчик неудачных входов этот путь не трогает. Письма нет. 502 шлюза хеш не откатывает.

Смена почты. Заблокированная учётка сразу получает нейтральный 200, пароль не проверяется. Дальше `InvalidEmail`, затем `EmailUnchanged` (тот же адрес без учёта регистра), затем `CurrentPasswordInvalid`. Занятость чужого адреса читается только после верного пароля. Свободный адрес, занятый адрес и исчерпанный предел дают один и тот же нейтральный 200. До подтверждения `Users.Email` прежний.

Подтверждение. `taken`: адрес уже у другой учётки или уникальный индекс `Users.Email` не дал записать. Пара гасится, сессии не отзываются. `changed`: почта становится `NewEmail`, пара гасится, версия сессии прежняя. `invalid` строку не гасит. Отмена `cancelled` гасит пару и адрес не меняет. Уже подтверждённый адрес отмена не возвращает.

Свой 429 Identity на `/identity/password-resets/request` тот же обработчик превращает в 200 с общей фразой и `Cache-Control: no-store`. На остальных путях 429 остаётся 429.

Решение по сессиям: [ADR-004](Doc-ADR-004-Account-Sessions).

## gRPC

Сервер `IdentityGrpc` на порту 8081. `GetUserSummary(user_id)` → `user_id`, `email`, `first_name`, `last_name`, `role`, `avatar_url`, `display_name`, `is_blocked`. Телефона в этом ответе нет. Поле `is_blocked` (задача #490, PR #563) отдаёт признак блокировки учётки. `GetUsersSummary(user_ids)` → `users` с теми же полями (до 100 идентификаторов, один запрос к базе, неизвестные пропускаются, повторы схлопываются, неверный идентификатор или больше 100 дают `InvalidArgument`); его вызывает Chat для имён, а Booking для сводок ответственных менеджеров при сборке списка и карточки клиентов (роль и `is_blocked`, чтобы отличить свободного клиента). `GetUserPhone(user_id)` → `user_id`, `phone`: номер как в `Users.Phone`, пустая строка, если номера нет; неизвестный id - gRPC `NotFound`. Оба вызова делает Booking. `GetUserPhone` Booking вызывает после правила телефона карточки. См. [Межсервисные контракты](Doc-gRPC-Contracts). Задача #105, PR #349.

## Возврат заявок в очередь

Когда менеджера переводят в клиенты или блокируют, его незавершённые заявки (`New`, `InProgress`, `ProposalSent`, `Confirmed`) возвращаются в общую очередь Booking. Заявки `Closed` и `Cancelled` остаются за ним. Повышение менеджера до администратора, смена роли клиента и блокировка клиента или администратора Booking не вызывают. Задача #491, PR #564.

1. Под общей блокировкой `IUserAdminLock` Identity записывает пользователю `PendingReturnOperationId` (или берёт уже сохранённый), увеличивает `SessionVersion`, отзывает все его refresh-токены и публикует отзыв сессии. Идентификатор фиксируется отдельной промежуточной фиксацией, поэтому переживает откат после сбоя Booking. Общая блокировка держится сессионным `pg_advisory_lock`, который не снимается при этой фиксации.
2. Identity вызывает Booking `ReturnManagerBookingsToQueue` с этим идентификатором. Повтор с тем же идентификатором отдаёт прежнее число и заявки второй раз не снимает.
3. Затем Identity спрашивает `CountUnfinishedByManager`. Если у менеджера снова есть незавершённые заявки, запускается новая операция с новым идентификатором, всего до трёх проходов. Числа всех операций складываются в `PendingReturnedCount`.
4. Если незавершённых заявок не осталось, под строчной блокировкой пользователя меняется роль или ставится блокировка, пишутся записи журнала, поля незавершённого возврата очищаются.

Если Booking недоступен, ответ 503 «Сервис заявок недоступен. Роль и блокировка не изменены.», роль и блокировка прежние, а `PendingReturnOperationId` остаётся. Повтор той же смены роли или блокировки продолжает ту же операцию. Если после трёх проходов у менеджера всё ещё есть незавершённые заявки, ответ 409 «Не удалось вернуть заявки в очередь. Роль и блокировка не изменены.». Пока возврат не завершён, вход этого менеджера отвечает 401 «Invalid credentials.», refresh 401, смена пароля в настройках 401, установка пароля по ссылке `invalid`. Повышение до администратора после неудачного возврата незавершённый возврат не продолжает и очищает его поля, иначе вход остался бы закрытым.

Число для окна подтверждения отдаёт `GET /identity/admin/users/{id}/unfinished-bookings` через `CountUnfinishedBookings`. Подсказку «очередь без обработчика» список пользователей считает через `CountUnfinishedQueueBookings` и список активных менеджеров с их правами. Все три вызова идут с сервисным токеном `x-internal-auth`. См. [Booking](Doc-Booking#возврат-заявок-в-очередь).

## Прочее

- Персональные данные в логах маскируются (`PiiMaskingDestructuringPolicy`). Новые тела и команды ссылок маскирует `PiiMaskingDestructuringPolicy` (пароль и секрет как пароль, адрес как email).
- Ошибки в формате ProblemDetails. Как они пишутся в лог: [Логирование ошибок](#логирование-ошибок).
- Демо-аккаунты создаёт `IdentityDataSeeder` (см. [Локальный запуск](Doc-Local-Development#демо-данные)).

## Логирование ошибок

Простой пример. `POST /identity/login` с неверным паролем: ответ 401 ProblemDetails с `detail` «Invalid credentials.», в лог одна строка Warning без стектрейса и без записи уровня Error: `POST /identity/login 401 UnauthorizedException: Invalid credentials. traceId=...`. Строка access-лога для этого запроса уровня Information.

- `LoginCommandHandler` бросает `UnauthorizedException("Invalid credentials.")` в трёх случаях: email не найден, пароль не совпал, временная блокировка перебора. Если пароль верный, а `BlockedAt` заполнен, ответ `AccountBlockedException`: 401, `code=AccountBlocked`, текст «Доступ к аккаунту ограничен. Свяжитесь с поддержкой: {телефон}» (телефон из настроек сайта; без телефона фраза заканчивается точкой). Refresh заблокированного пользователя отзыв refresh-токенов подтверждает и отвечает обычным 401, без телефона поддержки.
- `IdentityExceptionMapper` переводит `AppException` в его код: `UnauthorizedException` и `AccountBlockedException` 401, `NotFoundException` 404, `ConflictException` 409, `BadRequestException` и `AppValidationException` 400, `ForbiddenException` 403, `ServiceUnavailableException` 503. Для `AccountBlocked` в ProblemDetails есть поле `code`. Все эти ответы пишутся как Warning без стектрейса, непредвиденное исключение как 500 и Error со стектрейсом.
- `CodedBadRequestException` даёт 400 и поле `code`: `InvalidEmail`, `EmailUnchanged`, `CurrentPasswordInvalid`, `PasswordMismatch`, `PasswordRule`. `RegisterCommandValidator` ставит тот же `PasswordRule` (`PasswordRules`: 8…128 символов, `[A-Z]`, `[a-z]`, `[0-9]`). Общий обработчик отдаёт этот код наружу: он есть в `OwnedValidationCodes`, рядом с `InvalidEmail`.
- Общее правило для всех сервисов: [Архитектура](Doc-Architecture#логирование-ошибок).

## Настройки

`ConnectionStrings__IdentityDb`, `ConnectionStrings__Redis` (необязательно), `JwtSettings__*`, `LockoutSettings__*`, `GrpcSettings__InternalServiceToken`, `GrpcClients__BookingServiceUrl` (адрес gRPC Booking, по умолчанию `http://booking-service:8081`), `Seeding__TestUserPassword`, `AccountLinks__PasswordResetLifetime`, `AccountLinks__EmailChangeLifetime`, `AccountLinks__PublicBaseUrl`. Значения только в окружении.

## Здоровье

`/health/live`, `/health/ready`.
