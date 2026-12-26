# Фича: каркас сервиса Supplier

Сделано: [Doc-Supplier](Doc-Supplier), [Doc-Architecture](Doc-Architecture), [Doc-Infrastructure](Doc-Infrastructure), [Doc-Gateway](Doc-Gateway), [Doc-Public-API](Doc-Public-API), [Doc-gRPC-Contracts](Doc-gRPC-Contracts), [Doc-Local-Development](Doc-Local-Development), [Doc-Tech-Stack](Doc-Tech-Stack); PR [#567](https://github.com/PlutoGr/TravelAgency/pull/567).

Эпик: [Epic-Tour-Import](Epic-Tour-Import). Задача: #444. Размер: Крупная. Вид: бэк. Тесты: поправить существующие.

Эталон: нет

Архитектура: [Epic-Tour-Import](Epic-Tour-Import#архитектура).

## Бизнес и сценарии
Ожидание эпика: [Epic-Tour-Import](Epic-Tour-Import#ожидания).

Что меняем и зачем: Основа эпика: отдельный сервис источников со своей базой, через который пойдут слепки, поиск и заявки на предложения.
- проекты сервиса по образцу остальных: API, Application, Domain, Infrastructure, тесты
- база `travel_supplier` и первая миграция с расширением `pg_trgm` и справочником питания
- REST на 8080, gRPC на 8081 с сервисным токеном, проверка состояния
- контейнер `supplier-service` с пределом памяти 768 МиБ
- кластер и маршруты Gateway `/api/v1/supply/*`, проверка в деплое

Соседние фичи: [Feature-Supplier-Adapter-Host](Feature-Supplier-Adapter-Host) (#445).

## Решения
Открытых вопросов нет.

## Тест-кейсы
поправить существующие: проверки состояния Gateway и сценарий деплоя.
