# Фича: онлайн-поиск и актуализация

Эпик: [Epic-Tour-Import](Epic-Tour-Import). Задача: #448. Размер: Крупная. Вид: бэк. Тесты: сначала сценарии.

Эталон: нет

Архитектура: [Epic-Tour-Import](Epic-Tour-Import#архитектура).

## Бизнес и сценарии
Ожидание эпика: [Epic-Tour-Import](Epic-Tour-Import#ожидания).

Что меняем и зачем: Клиент получает предложения разных операторов без дублей, а перед заявкой цена уточняется у источника.
- сессии поиска с общим ключом, 15 минут, до 200 в памяти
- нежурналируемые таблицы результатов
- склейка предложений одного источника и свёртка
- клиентская и служебная проекции
- методы поиска и актуализации, лимиты Gateway: 60 запросов в минуту с адреса, актуализация 10 в минуту

Зависит от: #447.

Соседние фичи: [Feature-Supplier-Dictionaries-Hotels](Feature-Supplier-Dictionaries-Hotels) (#447), [Feature-Supplier-Price-From](Feature-Supplier-Price-From) (#449), [Feature-Booking-Offer-Snapshot](Feature-Booking-Offer-Snapshot) (#450), [Feature-Supplier-Second-Source-Merge](Feature-Supplier-Second-Source-Merge) (#451), [Feature-Hotel-Catalog-Page](Feature-Hotel-Catalog-Page) (#455).

## Решения
Открытых вопросов нет.

## Тест-кейсы
сначала сценарии: общая сессия, порции по курсору, истечение сессии, проекции без полей источника, кэш актуализации. Таблица тест-кейсов заполняется в колонке «Тест-кейсы».
