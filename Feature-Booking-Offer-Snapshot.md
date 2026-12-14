# Фича: снимок предложения в заявке

Эпик: [Epic-Tour-Import](Epic-Tour-Import). Задача: #450. Размер: Крупная. Вид: бэк. Тесты: сначала сценарии.

Эталон: нет

Архитектура: [Epic-Tour-Import](Epic-Tour-Import#архитектура).

## Бизнес и сценарии
Ожидание эпика: [Epic-Tour-Import](Epic-Tour-Import#ожидания).

Что меняем и зачем: Заявка хранит, что именно выбрал клиент, даже когда предложение у источника изменилось или исчезло.
- `supplier.proto`: `GetOfferSnapshot`, `GetHotelSummaries`
- миграция Booking: `subject_kind`, необязательный `tour_id`, `booking_offer_snapshots`
- заявка по `OfferId`, общий блок `Subject`
- служебные поля только менеджеру и администратору

Зависит от: #448.

Соседние фичи: [Feature-Supplier-Search-Actualize](Feature-Supplier-Search-Actualize) (#448), [Feature-Test-Tours-Cleanup](Feature-Test-Tours-Cleanup) (#454), [Feature-Hotel-Catalog-Page](Feature-Hotel-Catalog-Page) (#455).

## Решения
Открытых вопросов нет.

## Тест-кейсы
сначала сценарии: снимок с актуализацией, неудачная актуализация, устаревшее предложение 409, видимость служебных полей. Таблица тест-кейсов заполняется в колонке «Тест-кейсы».
