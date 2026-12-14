# Фича: слепки «цена от»

Эпик: [Epic-Tour-Import](Epic-Tour-Import). Задача: #449. Размер: Крупная. Вид: бэк. Тесты: сначала сценарии.

Эталон: нет

Архитектура: [Epic-Tour-Import](Epic-Tour-Import#архитектура).

## Бизнес и сценарии
Ожидание эпика: [Epic-Tour-Import](Epic-Tour-Import#ожидания).

Что меняем и зачем: Каталог и витрина отвечают из заранее собранных цен за доли секунды, не тратя бюджет на каждый показ.
- `price_from` и `showcase_directions` (страна, город вылета, необязательный курорт, диапазон дат вылета)
- фоновый проход по направлениям в порядке важности в пределах доли бюджета, только даты вылета внутри диапазона
- запись из поиска и горящих, очистка прошедших недель
- `GET /supply/hotels` и `GET /supply/hotels/{id}`

Зависит от: #448.

Соседние фичи: [Feature-Supplier-Search-Actualize](Feature-Supplier-Search-Actualize) (#448), [Feature-Supplier-Second-Source-Merge](Feature-Supplier-Second-Source-Merge) (#451), [Feature-Supplier-Showcase-Directions](Feature-Supplier-Showcase-Directions) (#452), [Feature-Hotel-Catalog-Page](Feature-Hotel-Catalog-Page) (#455).

## Решения
Открытых вопросов нет.

## Тест-кейсы
сначала сценарии: запись только более низкой цены, срок годности по фальшивым часам, остановка по доле, порядок направлений, диапазон дат. Таблица тест-кейсов заполняется в колонке «Тест-кейсы».
