# Supplier

`src/Services/Supplier/`. Каркас сервиса источников туров: отдельный сервис со своей базой `travel_supplier`, через который дальше пойдут слепки предложений, поиск и заявки на предложения туроператоров. Сейчас работают база с первой миграцией, проверки состояния, gRPC-сервер с проверкой сервисного токена и маршруты Gateway `/api/v1/supply/*`. Контроллеров REST пока нет, методы gRPC ещё не реализованы: их наполняют следующие фичи эпика [#254](https://github.com/PlutoGr/TravelAgency/issues/254). Каркас добавлен в [#444](https://github.com/PlutoGr/TravelAgency/issues/444), PR [#567](https://github.com/PlutoGr/TravelAgency/pull/567).

## Простой пример

```text
Из сети compose: GET http://supplier-service:8080/health/ready → 200
gRPC supplier.SupplierService/GetOfferSnapshot без сервисного токена → Unauthenticated (код 16)
Через Gateway:   GET /api/v1/supply/anything → запрос проходит в Supplier, контроллера нет, ответ 404
```

## База

- База `travel_supplier`. На чистой установке её создаёт `docker/init-db.sql`. На уже работающем сервере этот скрипт повторно не выполняется, поэтому при старте Supplier сам создаёт базу, если её ещё нет (`SupplierDatabase.EnsureCreated`), и затем применяет миграции. Миграции применяются при `ASPNETCORE_RUN_MIGRATIONS=true` или в окружении Development.
- Первая миграция `20261226012621_InitialCreate` включает расширение `pg_trgm` и создаёт таблицу `meal_types` (единый справочник питания) с уникальным индексом по `code`.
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

Сервис проверяет JWT так же, как остальные сервисы. Контроллеров пока нет, поэтому бизнес-методов REST ещё нет.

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
