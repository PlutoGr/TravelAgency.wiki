# Дорожная карта

Ориентир продукта: [Видение продукта](Plan-Product-Vision). Что уже работает: страницы `Doc-`. Новая работа: эпики и фичи в разделе «Фичи».

Статусы: **сделано** (ссылка на `Doc-`), **в очереди** (задача), **не начато** (задачи нет).

**Большой MVP** (точка показа) - сайт проходит полный маршрут от гостя до подтверждения и документов, с явными упрощениями (см. ниже). Это не «идеальный продукт», а рабочий сквозной сценарий для демонстрации.

## Сейчас

Где проект сейчас: ядро сайта уже работает; параллельно открыты крупные эпики доработки и подготовки к большому MVP.

### Уже работает (ядро)

| Тема | Статус |
|---|---|
| Каталог авторских туров, фильтры, страница тура | сделано: [Catalog](Doc-Catalog) |
| Заявки, предложения, статусы | сделано: [Заявки и чат](Doc-How-Booking-Chat), [Booking](Doc-Booking) |
| Чат по заявке | сделано: [Chat](Doc-Chat) |
| Кабинеты клиента и менеджера, вход и роли | сделано: [Frontend](Doc-Frontend), [Вход и сессия](Doc-How-Auth) |
| Профили и настройки (#92) | сделано: [Frontend](Doc-Frontend), [Identity](Doc-Identity), [Epic-Profiles](Epic-Profiles) |
| Страницы менеджера и клиента, профили (#368) | сделано: [Frontend](Doc-Frontend), [Identity](Doc-Identity), [Публичное API](Doc-Public-API), [Epic-Manager-Client-Pages](Epic-Manager-Client-Pages) |
| Навигация кабинета (меню и сайдбар) (#382) | сделано: [Frontend](Doc-Frontend), [Epic-Cabinet-Navigation](Epic-Cabinet-Navigation) |
| Конструктор и публикация тура, фото | сделано: [Конструктор](Doc-How-Tour-Publishing), [Картинки](Doc-How-Images) |
| CI, деплой, HTTPS на dev | сделано: [Инфраструктура](Doc-Infrastructure) |

### Порядок эпиков

Решение владельца 2026-12-22, порядок [#537](https://github.com/PlutoGr/TravelAgency/issues/537) и [#282](https://github.com/PlutoGr/TravelAgency/issues/282) изменён решением владельца 2026-12-26:

1. [#91](https://github.com/PlutoGr/TravelAgency/issues/91): расширенная система чатов
2. [#443](https://github.com/PlutoGr/TravelAgency/issues/443): роли и права менеджеров
3. [#254](https://github.com/PlutoGr/TravelAgency/issues/254): новая модель туров под импорт
4. [#537](https://github.com/PlutoGr/TravelAgency/issues/537): чаты, часть 2
5. [#282](https://github.com/PlutoGr/TravelAgency/issues/282): визуальный редизайн
6. [#289](https://github.com/PlutoGr/TravelAgency/issues/289): полный цикл бронирования, проектируем заново
7. [#279](https://github.com/PlutoGr/TravelAgency/issues/279): отзывы клиентов

Анализ редизайна приостановлен, вернёмся к нему, когда подойдёт его очередь. Экраны туров [#453](https://github.com/PlutoGr/TravelAgency/issues/453) и [#455](https://github.com/PlutoGr/TravelAgency/issues/455) делаем в начале редизайна, вывод старого каталога [#456](https://github.com/PlutoGr/TravelAgency/issues/456) идёт за ними. Обязательные задачи безопасности до открытия сайта перечислены в [#516](https://github.com/PlutoGr/TravelAgency/issues/516).

### Открытые крупные эпики

| Эпик | Задача | Вики | Статус |
|---|---|---|---|
| Расширенная система чатов | [#91](https://github.com/PlutoGr/TravelAgency/issues/91) | [Epic-Chat](Epic-Chat) | в работе |
| UX/UI аудит сайта | [#93](https://github.com/PlutoGr/TravelAgency/issues/93) | [Epic-Ux-Audit](Epic-Ux-Audit) | готово |
| Отзывы клиентов | [#279](https://github.com/PlutoGr/TravelAgency/issues/279) | [Epic-Reviews](Epic-Reviews) | очередь (разбиение согласовано, готов к запуску) |
| Визуальный редизайн | [#282](https://github.com/PlutoGr/TravelAgency/issues/282) | [Epic-Visual-Redesign](Epic-Visual-Redesign) | в очереди (анализ приостановлен) |
| ИИ-агенты на сайте | [#283](https://github.com/PlutoGr/TravelAgency/issues/283) | [Epic-Site-Agents](Epic-Site-Agents) | в очереди |
| Модель туров под импорт | [#254](https://github.com/PlutoGr/TravelAgency/issues/254) | [Epic-Tour-Import](Epic-Tour-Import) | очередь (разбиение согласовано, готов к запуску) |
| Роли и права менеджеров | [#443](https://github.com/PlutoGr/TravelAgency/issues/443) | [Epic-Roles-And-Permissions](Epic-Roles-And-Permissions) | очередь (разбиение согласовано, готов к запуску) |
| Безопасность приложения, данных и проверок | [#516](https://github.com/PlutoGr/TravelAgency/issues/516) | [Epic-Security](Epic-Security) | в очереди |
| Агрегация: Supplier и данные | [#118](https://github.com/PlutoGr/TravelAgency/issues/118) | [Epic-Supplier-Service](Epic-Supplier-Service) | закрыт: вошёл в #254 |
| Агрегация: поиск и карточка предложения | [#119](https://github.com/PlutoGr/TravelAgency/issues/119) | [Epic-Offer-Search](Epic-Offer-Search) | в очереди |
| Агрегация: заявка на предложение оператора | [#120](https://github.com/PlutoGr/TravelAgency/issues/120) | [Epic-Offer-Booking](Epic-Offer-Booking) | в очереди |
| Агрегация: источники, операторы, цена | [#121](https://github.com/PlutoGr/TravelAgency/issues/121) | [Epic-Sources-Pricing](Epic-Sources-Pricing) | в очереди |
| Агрегация: подборки и витрина | [#122](https://github.com/PlutoGr/TravelAgency/issues/122) | [Epic-Hotel-Collections](Epic-Hotel-Collections) | в очереди |
| Агрегация: первый реальный источник | [#123](https://github.com/PlutoGr/TravelAgency/issues/123) | [Epic-First-Operator-Source](Epic-First-Operator-Source) | в очереди |
| Чаты, часть 2 | [#537](https://github.com/PlutoGr/TravelAgency/issues/537) | [Epic-Chat-Part-2](Epic-Chat-Part-2) | в очереди (готов к разработке, перед #282) |
| Полный цикл бронирования до показа | [#289](https://github.com/PlutoGr/TravelAgency/issues/289) | [Epic-Booking-Cycle](Epic-Booking-Cycle) | в очереди |
| Подключение туроператоров (цель: 10) | [#290](https://github.com/PlutoGr/TravelAgency/issues/290) | [Epic-Tour-Operators](Epic-Tour-Operators) | в очереди |
| Мелкие доработки | [#8](https://github.com/PlutoGr/TravelAgency/issues/8) | [Epic-Backlog](Epic-Backlog) | в очереди |
| Блоки главной (витрина, «почему мы», поиск) | фичи | [Showcase](Feature-Home-Tour-Showcase), [Why-Us](Feature-Home-Why-Us), [Search](Feature-Home-Search-Calendar) | в очереди / частично |

## До большого MVP: что ещё нужно

Сквозной маршрут, который должен работать на показе:

**гость / клиент находит тур → заявка → менеджер → чат → данные туриста → действия по брони → оплата → подтверждение / билеты.**

| Шаг маршрута | Статус | Эпик / задача |
|---|---|---|
| Гость видит каталог и поиск; CTA к регистрации / входу | сделано (базово) | [Auth](Doc-How-Auth), [Frontend](Doc-Frontend); профили [#368](https://github.com/PlutoGr/TravelAgency/issues/368) сделано |
| Клиент и менеджер: кабинеты | сделано (базово) | [Frontend](Doc-Frontend); профили [#368](https://github.com/PlutoGr/TravelAgency/issues/368) сделано; навигация кабинета [#382](https://github.com/PlutoGr/TravelAgency/issues/382) сделано |
| Заявка на тур | сделано (авторский тур); предложение оператора в очереди | [Booking](Doc-Booking), [#120](https://github.com/PlutoGr/TravelAgency/issues/120) |
| Чат клиент ↔ менеджер | сделано (чат по заявке); расширение: разбиение | [Chat](Doc-Chat), [#91](https://github.com/PlutoGr/TravelAgency/issues/91) |
| Данные туриста (паспорт, телефон, контакты) | в очереди | [#289](https://github.com/PlutoGr/TravelAgency/issues/289) |
| Действия менеджера по брони (номер у оператора, договор) | в очереди | [#289](https://github.com/PlutoGr/TravelAgency/issues/289), [#120](https://github.com/PlutoGr/TravelAgency/issues/120) |
| Оплата | в очереди (упрощённо) | [#289](https://github.com/PlutoGr/TravelAgency/issues/289) |
| Подтверждение и выдача документов / билетов | в очереди (упрощённо) | [#289](https://github.com/PlutoGr/TravelAgency/issues/289) |
| Туры от операторов в поиске (не только авторские) | в очереди | [#254](https://github.com/PlutoGr/TravelAgency/issues/254), [#119](https://github.com/PlutoGr/TravelAgency/issues/119)–[#123](https://github.com/PlutoGr/TravelAgency/issues/123), [#290](https://github.com/PlutoGr/TravelAgency/issues/290) |

Крупные эпики, без которых большой MVP не считается закрытым: **#289** (цикл бронирования), **#290** / **#123** (хотя бы прогресс по операторам и первый источник), **#254** (модель под импорт), плюс доведение уже открытого **#91** до состояния, достаточного для показа. Отзывы (#279), визуальный редизайн (#282), ИИ-агенты (#283) - желательны, но не блокируют сквозной маршрут, если помечены как опциональные на показе.

### Упрощения и оговорки большого MVP

На показе допустимо и ожидаемо:

- **нет встроенной платёжной системы** - менеджер передаёт способы оплаты / QR в чате или карточке заявки; факт оплаты фиксируется вручную;
- **нет автоброни у оператора по API** - менеджер бронирует в кабинете оператора и вносит номер брони / статус на сайт (#120 / #289);
- **паспортные данные** собираются полями или через чат; сканы паспортов на сайте не обязательны до отдельной проработки безопасности;
- **договор** - шаблон / ссылка / файл, без электронной подписи;
- **документы и билеты** - загрузка файла или ссылка менеджером, без автоматической выгрузки от оператора;
- **поиск как у Tourvisor** может быть упрощён: достаточно рабочих фильтров и выдачи; полный паритет с агрегаторами не требуется;
- **не все 10 операторов** обязаны быть подключены к дню показа: обязателен работающий путь «туры есть → заявка → цикл менеджера»; таблица из 10 - целевой план интеграций (#290).

## Интеграции с туроператорами

Цель: автоматический приём туров. Сводка: [#290](https://github.com/PlutoGr/TravelAgency/issues/290), [Epic-Tour-Operators](Epic-Tour-Operators). Первый источник: [#123](https://github.com/PlutoGr/TravelAgency/issues/123). Модель: [#254](https://github.com/PlutoGr/TravelAgency/issues/254).

Имена с [?] из расшифровки встречи 2026-10-16, подлежат уточнению.

| План интеграции | Статус |
|---|---|
| Собираем интеграцию с Anex | не начато |
| Собираем интеграцию с Библио-Глобус | не начато |
| Собираем интеграцию с Coral | не начато |
| Собираем интеграцию с Fun&Sun | не начато |
| Собираем интеграцию с Let's Fly [?] | не начато |
| Собираем интеграцию с Pegas | не начато |
| Собираем интеграцию с Русский Экспресс | не начато |
| Собираем интеграцию с Space Travel [?] | не начато |
| Собираем интеграцию с Sunmar | не начато |
| Собираем интеграцию с Интурист [?] | не начато |

## После большого MVP

Кратко, без детализации до отдельного решения:

- доведение всех 10 операторов, если к показу подключены не все;
- аналитика, воронки, отчёты;
- полноценный эквайринг и электронное согласование договора;
- автобронь у оператора по API (если появится доступ);
- Kubernetes и автомасштабирование только при подтверждённой необходимости;
- расширенный мониторинг, SLO, брокер сообщений, поиск через Elasticsearch.

Инфраструктурные остатки ядра (бэкапы #18, метрики #12 и др.) ведутся по мере необходимости и не определяют большой MVP, если сквозной маршрут закрыт.

## Как вести эту страницу

- пункт меняет статус в том же цикле, в котором закрывается задача;
- «сделано» ссылается на `Doc-`;
- новые эпики до большого MVP появляются здесь вместе с задачей;
- строка оператора меняет статус при старте и при готовности адаптера.
