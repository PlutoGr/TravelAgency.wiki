# Фича: справочники, отели и сопоставление

Эпик: [Epic-Tour-Import](Epic-Tour-Import). Задача: #447. Размер: Крупная. Вид: бэк. Тесты: сначала сценарии.

Эталон: нет

Архитектура: [Epic-Tour-Import](Epic-Tour-Import#архитектура).

## Бизнес и сценарии
Ожидание эпика: [Epic-Tour-Import](Epic-Tour-Import#ожидания).

Что меняем и зачем: Единый справочник стран, курортов, городов вылета и отелей нужен каталогу, витрине и склейке источников.
- наши справочники и отели
- сопоставление кодов источника (`source_dictionary_map`, `hotel_mappings`) с оценкой и очередью спорных
- загрузка по расписанию раз в сутки
- `GET /supply/dictionaries/{kind}`
- административные методы сопоставлений

Зависит от: #446.

Соседние фичи: [Feature-Supplier-Demo-Aggregator](Feature-Supplier-Demo-Aggregator) (#446), [Feature-Supplier-Search-Actualize](Feature-Supplier-Search-Actualize) (#448), [Feature-Supplier-Second-Source-Merge](Feature-Supplier-Second-Source-Merge) (#451), [Feature-Supplier-Showcase-Directions](Feature-Supplier-Showcase-Directions) (#452).

## Решения
Открытых вопросов нет.

## Тест-кейсы
сначала сценарии: автосклейка от порога, спорное в очередь, подтверждение и отклонение администратором, повторная загрузка без дублей. Таблица тест-кейсов заполняется в колонке «Тест-кейсы».
