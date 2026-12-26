# Supplier

`src/Services/Supplier/`. Сервис источников туров: отдельный сервис со своей базой `travel_supplier`, через который дальше пойдут слепки предложений, поиск и заявки на предложения туроператоров. Сейчас работают база, проверки состояния, gRPC-сервер с проверкой сервисного токена, маршруты Gateway `/api/v1/supply/*`, контракт переходника источника, демонстрационный переходник `demo-aggregator` и хост источников с лимитами, суточным бюджетом, расписаниями, журналом запусков и административными методами `/supply/admin/*`. Методы gRPC ещё не реализованы: их наполняют следующие фичи эпика [#254](https://github.com/PlutoGr/TravelAgency/issues/254). Каркас добавлен в [#444](https://github.com/PlutoGr/TravelAgency/issues/444), PR [#567](https://github.com/PlutoGr/TravelAgency/pull/567); контракт переходника и хост в [#445](https://github.com/PlutoGr/TravelAgency/issues/445), PR [#569](https://github.com/PlutoGr/TravelAgency/pull/569).

## Простой пример

```text
Из сети compose: GET http://supplier-service:8080/health/ready → 200
gRPC supplier.SupplierService/GetOfferSnapshot без сервисного токена → Unauthenticated (код 16)
Через Gateway:   GET /api/v1/supply/admin/sources с ролью Admin → 200, список источников с бюджетом и расписаниями
                 тот же запрос с ролью Manager или Client → 403, без входа → 401
```

## База

- База `travel_supplier`. На чистой установке её создаёт `docker/init-db.sql`. На уже работающем сервере этот скрипт повторно не выполняется, поэтому при старте Supplier сам создаёт базу, если её ещё нет (`SupplierDatabase.EnsureCreated`), и затем применяет миграции. Миграции применяются при `ASPNETCORE_RUN_MIGRATIONS=true` или в окружении Development.
- Первая миграция `20261226012621_InitialCreate` включает расширение `pg_trgm` и создаёт таблицу `meal_types` (единый справочник питания) с уникальным индексом по `code`.
- Миграция `20261226025223_AddSourceHost` создаёт таблицы `sources` (зарегистрированные источники, уникальный `code`), `source_schedules` (расписания задач, одна строка на пару источник и вид задачи), `source_budget_days` (расход суточного бюджета по источнику, дню и доле) и `runs` (журнал запусков, ссылка на источник с каскадным удалением, индексы по `source_id` и `started_at`).
- Миграция `20261226033554_LimitOneRunningJobPerSource` добавляет частичный уникальный индекс `IX_runs_source_id_job_kind_running` по `(source_id, job_kind)` для строк со `status = 'running'`: у одной пары источник и вид задачи не может быть двух идущих запусков.
- Справочник заполняется шестью строками: `RO` «Без питания», `BB` «Завтрак», `HB` «Полупансион», `FB` «Полный пансион», `AI` «Всё включено», `UAI` «Ультра всё включено».
- Строка подключения задаётся `ConnectionStrings__SupplierDb`.

## REST и маршруты Gateway

REST слушает порт 8080. Gateway направляет в кластер `supplier-cluster` (`http://supplier-service:8080`) четыре маршрута:

| Маршрут | Внешний путь | Методы | Доступ на Gateway |
|---|---|---|---|
| `supply-admin-route` (Order -2) | `/api/v1/supply/admin/**` | GET, POST, PUT, PATCH, DELETE | Admin |
| `supply-staff-route` (Order -1) | `/api/v1/supply/staff/**` | GET, POST, PUT, PATCH, DELETE | Manager, Admin |
| `supply-client-route` (Order -1) | `/api/v1/supply/offers/{offerId}/actualize` | POST | вошедший |
| `supply-public-route` | `/api/v1/supply/**` | GET, POST | все |

Сервис проверяет JWT так же, как остальные сервисы. Единственный контроллер REST сейчас `SupplyAdminController` (`/supply/admin/*`, политика `RequireAdmin`), см. [Административные методы](#административные-методы).

## Контракт переходника

`ISourceAdapter` (`TravelAgency.Supplier.Application/Adapters`) описывает один источник. Переходник только переводит формат источника во внутренние модели, а лимиты, бюджет, повторы и расписания берёт на себя хост.

- `AdapterType` и `Capabilities`: тип переходника и флаги того, что источник умеет (`Dictionaries`, `Hotels`, `OnlineSearch`, `PriceList`, `Actualize`, `HotOffers`).
- Методы: `GetDictionaryAsync` (справочники `Countries`, `Resorts`, `DepartureCities`, `Meals`, `Operators`, `HotelCategories`, `Currencies`), `GetHotelsAsync`, `StartSearchAsync` и `PollSearchAsync`, `GetPriceListAsync`, `GetHotOffersAsync`, `ActualizeAsync`, `CheckHealthAsync`. Списки отдаются страницами с курсором `NextCursor`.
- Модели обмена: `SourceOffer` (предложение с оператором, отелем, датами, составом туристов, питанием, ценой и доступностью `Unknown`, `Available`, `OnRequest`, `None`), `ActualizeResult` со статусом `Confirmed`, `PriceChanged`, `NotAvailable` или `Failed`, перелётами и доплатами, `SourceHealth`.
- Ошибки переходника: `SourceUnavailableException` (временная недоступность, хост повторяет вызов; её частный случай `SourceTimeoutException`), `SourceRateLimitedException` (источник ограничил частоту, можно указать `RetryAfter`), `SourceContractException` (ответ не по контракту, без повтора). Метод, которого источник не умеет, возвращает `NotSupportedException`; хост сверяется с `Capabilities` и такой метод не вызывает.
- Реестр `SourceRegistry` находит переходник по `sources.adapter_type` без учёта регистра. В `main` зарегистрирован переходник `demo-aggregator` ([#446](https://github.com/PlutoGr/TravelAgency/issues/446), PR [#573](https://github.com/PlutoGr/TravelAgency/pull/573)).
- Общий набор контрактных тестов `TravelAgency.Supplier.Adapters.ContractTests` проверяет, что неподдерживаемые методы бросают `NotSupportedException`, поддерживаемые возвращают модели контракта, а ошибки бывают только перечисленных видов. В нём есть фальшивый переходник, который этот набор проходит.

## Демонстрационный источник

В `TravelAgency.Supplier.Adapters/DemoAggregator` зарегистрирован переходник `demo-aggregator`. Возможности: `Dictionaries`, `Hotels`, `OnlineSearch`, `Actualize`, `HotOffers`. Прайс-лист не отдаётся. Данные строятся из `Sources:demo-aggregator:Seed` и даты `TimeProvider`: 6 стран, 30 курортов, 3 города вылета, 8 операторов, 300 отелей. Поиск завершается за несколько опросов. Актуализация возвращает подтверждение, изменение цены или отсутствие мест. Задержка и доля ошибок задаются `ResponseLatencyMs` и `ErrorShare`. Источник включён в `appsettings.Staging.json` и `appsettings.Development.json`, в `appsettings.json` выключен. Переменная `Sources__demo-aggregator__Enabled` перекрывает файл.

## Хост источников

`SourceHost` (`ISourceHost`) пропускает каждый вызов переходника через очередь, лимит частоты и бюджет источника.

1. Вызов `ExecuteAsync` проверяет, что источник найден, включён и не отключён размыкателем, и что переходник умеет нужную возможность.
2. Вызов встаёт в очередь своего источника. В очереди и в работе у источника может быть не больше `QueueCapacity` вызовов (по умолчанию 100); сверх этого возвращается 503 с заголовком `Retry-After` (`QueueRetryAfterSeconds`, по умолчанию 5).
3. Одновременно к источнику идёт не больше `max_concurrent_searches` вызовов (по умолчанию 8).
4. Перед каждой попыткой, включая повторы, хост ждёт свободное место в скользящем окне одной минуты (`per_minute_limit`, по умолчанию 60) и списывает единицу из доли суточного бюджета.
5. Одна попытка ограничена `AdapterTimeoutSeconds` (30 с). Таймаут считается недоступностью.
6. `SourceUnavailableException` и таймаут повторяются с паузами 2, 4 и 8 секунд, всего до трёх повторов. `SourceRateLimitedException` и `SourceContractException` не повторяются: при ограничении частоты источник ставится на паузу до `RetryAfter` или на минуту.
7. Если все попытки закончились недоступностью, растёт счётчик `consecutive_failures`. После трёх таких провалов подряд размыкатель ставит `disabled_until` на 10 минут и пишет в журнал запусков строку `health` с ошибкой `circuit_open`. Успешный вызов сбрасывает счётчик.

Ответы при отказе: переполненная очередь и открытый размыкатель 503, исчерпанная доля бюджета и ограничение частоты 429, ответ не по контракту 502, выключенный источник 400, неизвестный источник 404.

Каждый вызов пишется в лог (источник, метод, длительность, исход, доля бюджета) и в метрики .NET `System.Diagnostics.Metrics` с именем `TravelAgency.Supplier`: счётчик `supplier_source_requests_total`, гистограмма `supplier_source_latency_ms`, счётчик `supplier_budget_used`.

## Суточный бюджет

- У источника есть `daily_budget` (по умолчанию 3000 запросов) и доли `budget_shares` в JSON: по умолчанию посетители 60, фон 25, актуализация 15. Лимит доли равен целой части от произведения бюджета на долю.
- Сутки считаются в часовом поясе источника `budget_timezone` (по умолчанию `Europe/Moscow`) по `TimeProvider`. Расход хранится в `source_budget_days` и списывается атомарным `INSERT ... ON CONFLICT DO UPDATE ... WHERE used < лимит`.
- Доли расходуются раздельно, поэтому при исчерпании доли фона вызовы посетителей и актуализации продолжают работать.
- После `BackgroundShareReleaseHour` (по умолчанию 18:00 по времени источника) посетители могут тратить неизрасходованный остаток доли фона, а лимит фона уменьшается на то, что посетители уже взяли сверх своей доли.

## Регистрация источников и ключи

- При старте `SourceCatalogSynchronizer` создаёт строки `sources` для разделов конфигурации `Sources:<code>`, если строки с таким кодом ещё нет. Существующую строку он не меняет, поэтому выключение источника через административный метод сохраняется после перезапуска. Если база недоступна или миграции ещё не применены, синхронизация повторяется каждые 5 секунд.
- Значения по умолчанию для нового источника: `kind` = `demo`, `enabled` = false, `priority` = 90, `per_minute_limit` = 60, `max_concurrent_searches` = 8, `daily_budget` = 3000, `budget_timezone` = `Europe/Moscow` (неизвестный пояс тоже заменяется на `Europe/Moscow`).
- Новому источнику создаются расписания: `dictionaries` и `hotels` ежедневно в 03:00, `price_from` каждые 360 минут, `hot_offers` каждые 60 минут, `health` каждые 5 минут.
- При старте запуски в статусе `running`, начатые до запуска процесса, помечаются `failed` с сообщением «Запуск прерван перезапуском сервиса.»
- Ключи источника читаются только из конфигурации `Sources:<code>:*` (`Sources__<code>__*` в переменных окружения) и в базу не пишутся. Значения ключей, в имени которых есть `key`, `password`, `secret`, `token` или `login`, вычищаются из текста ошибки перед записью в журнал запусков, а при чтении журнала сообщение, где остался секрет, заменяется на «сообщение скрыто».

## Расписания и запуски

- `SourceSchedulerWorker` каждые 15 секунд берёт включённые расписания включённых источников, у которых наступило `next_run_at`, переносит следующий запуск и стартует задачу. Расписание `hot_offers` пропускается, если переходник не умеет `HotOffers`; `price_from` пропускается, если переходник не умеет ни `PriceList`, ни `OnlineSearch`.
- Следующий запуск: для `DailyAt` ближайшее такое время в часовом поясе источника (без немедленного старта), для интервала через `interval_minutes` минут (если интервал не задан, через 60).
- Виды задач: `dictionaries`, `hotels`, `price_from`, `hot_offers`, `health`. Все фоновые задачи тратят долю `background`.
- `dictionaries` обходит все виды справочников постранично, `hotels` все страницы отелей, `price_from` берёт прайс-лист, а если его нет, запускает онлайн-поиск и опрашивает его раз в 2 секунды не дольше `SearchTimeoutSeconds` (30 с), `hot_offers` берёт горящие предложения, `health` вызывает проверку источника. Полученные данные пока только считаются (`items_in`): сохранение слепков и справочников добавляют следующие фичи.
- Если для той же пары источник и вид задачи уже идёт запуск в этом процессе, возвращается его идентификатор. Строка `running`, оставшаяся без живой задачи, помечается прерванной, и запуск начинается заново. Гонку двух стартов отсекает уникальный индекс миграции `LimitOneRunningJobPerSource`.
- Запуск завершается статусом `succeeded` или `failed` с `items_in`, `requests_used`, `error_kind` и `error_message`. Виды ошибок: `unavailable`, `rate_limited`, `contract`, `timeout`, `budget`, `circuit_open`, `queue_full`, `disabled`.
- Планировщик удаляет записи журнала старше `RunRetentionDays` (90 дней).

## Административные методы

Все методы требуют роль Admin и доступны через Gateway по `/api/v1/supply/admin/*`. Подробности и коды ответов в [Публичном API](Doc-Public-API#supplier).

| Метод | Что делает |
|---|---|
| `GET /supply/admin/sources` | источники по приоритету и коду: настройки, состояние бюджета за текущие сутки источника, признак открытого размыкателя, расписания |
| `PUT /supply/admin/sources/{id}` | меняет `enabled`, `priority`, `perMinuteLimit`, `maxConcurrentSearches`, `dailyBudget`, `budgetShares`, `budgetTimezone` и расписания; после записи перечитывает лимиты хоста |
| `POST /supply/admin/sources/{id}/runs` | ручной запуск задачи `{ "jobKind": "health" }`, ответ `{ "runId": ... }` |
| `GET /supply/admin/runs` | журнал запусков, новые сверху; фильтры `sourceId` и `status`, страницы `page` и `pageSize` (по умолчанию 20, больше 100 сбрасывается в 20) |
| `GET /supply/admin/metrics` | за текущие сутки каждого источника: запросы, неудачные запуски, расход долей бюджета; `averageLatencyMs` пока всегда пустой |

Проверка `PUT`: лимит в минуту, число одновременных поисков и суточный бюджет должны быть больше нуля, доли неотрицательные и в сумме 100, часовой пояс известный, вид задачи и время `dailyAt` корректные. Изменение расписания ставит следующий запуск на ближайшее время, без немедленного старта.

## Настройки хоста

Раздел `SupplierHost` в `appsettings.json`: `AdapterTimeoutSeconds` 30, `SearchTimeoutSeconds` 30, `QueueCapacity` 100, `QueueRetryAfterSeconds` 5, `RetryDelaysSeconds` 2, 4, 8, `MaxRetries` 3, `BreakerFailureThreshold` 3, `BreakerOpenMinutes` 10, `RunRetentionDays` 90, `BackgroundShareReleaseHour` 18.

## gRPC

- gRPC-сервер слушает порт 8081. В `supplier.proto` объявлен `SupplierService` с методами `GetOfferSnapshot` и `GetHotelSummaries`.
- Обработчик `SupplierGrpcService` пока пустой: вызов с верным токеном получает ответ «не реализовано». Вызов без сервисного токена отклоняет общий `GrpcAuthInterceptor` ответом `Unauthenticated` (код 16).
- Вызывающих Supplier по gRPC пока нет.

## Здоровье

- `GET /health/live`: процесс жив.
- `GET /health/ready`: доступна база `travel_supplier` (проверка `supplier-db`).
- Gateway `/health/ready` учитывает `/health/live` Supplier. Деплой отдельно проверяет `/health/ready` Supplier и делает смоук gRPC без токена (см. [Где и как работает](Doc-Infrastructure#шаги-деплоя)).

## Запуск

- Контейнер `supplier-service`, предел памяти 768 МиБ. Локально порт `5060 → 8080`, на dev-сервере порты не публикуются.
- Локальный запуск без Docker: HTTP `5060`, gRPC `5061` (см. [Локальный запуск](Doc-Local-Development)).

## Связанные страницы
- [Архитектура](Doc-Architecture)
- [Gateway](Doc-Gateway)
- [Публичный API](Doc-Public-API)
- [Межсервисные контракты (gRPC)](Doc-gRPC-Contracts)
- [Где и как работает](Doc-Infrastructure)
