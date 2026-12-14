# Фича: вывод сервиса Catalog

Эпик: [Epic-Tour-Import](Epic-Tour-Import). Задача: #456. Размер: Крупная. Вид: бэк. Тесты: поправить существующие.

Эталон: нет

Архитектура: [Epic-Tour-Import](Epic-Tour-Import#архитектура).

## Бизнес и сценарии
Ожидание эпика: [Epic-Tour-Import](Epic-Tour-Import#ожидания).

Что меняем и зачем: Одна модель туров вместо двух: авторские туры выводятся, при необходимости вернутся собственным источником Supplier.
- контейнер Catalog, маршруты Gateway, проверка в деплое убираются
- клиент gRPC Catalog в Booking убирается, новые заявки по `TourId` не принимаются
- база `travel_catalog` не удаляется
- страницы `Doc-` обновляются

Зависит от: #454, #455.

Соседние фичи: [Feature-Test-Tours-Cleanup](Feature-Test-Tours-Cleanup) (#454), [Feature-Hotel-Catalog-Page](Feature-Hotel-Catalog-Page) (#455).

## Решения
Открытых вопросов нет.

## Тест-кейсы
поправить существующие: тесты Booking на клиент Catalog, проверки Gateway и деплоя.
