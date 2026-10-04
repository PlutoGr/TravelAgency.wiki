# Документация: TravelAgency

Единый портал документации по платформе TravelAgency: архитектура бэкенда, сервисы, API-контракты, фронтенд и инфраструктура.

---

## Быстрая навигация

| Раздел | Описание |
|--------|----------|
| [Видение проекта](Product-Vision) | Долгосрочный ориентир продукта: концепция агрегатора, составление туров, модель данных, роли |
| [Обзор проекта](Current-State-Overview) | Краткий срез платформы, состава сервисов и технологического контура |
| [Архитектура и зависимости](Current-State-Architecture) | Runtime-схема, зависимости сервисов, инфраструктура, security/observability |
| [API-карта](Current-State-API-Mapping) | Актуальные внешние endpoint'ы через Gateway |
| [Gateway](Current-State-Gateway) | Роль и поведение API Gateway |
| [Identity](Current-State-Identity) | Auth, users, JWT, профиль, gRPC summary |
| [Catalog](Current-State-Catalog) | Туры, направления, фильтрация, snapshot-контракты |
| [Booking](Current-State-Booking) | Заявки, предложения, статусы, избранное |
| [Chat](Current-State-Chat) | История сообщений и SignalR realtime |
| [Media](Current-State-Media) | Upload/download, presign, thumbnails |
| [gRPC контракты](Current-State-gRPC-Contracts) | Межсервисные контракты Identity/Catalog/Booking |
| [Архитектура](Architecture) | Архитектурные принципы и системный обзор |
| [Сервис API Gateway](Service-Gateway) | Подробное описание Gateway |
| [Сервис Identity](Service-Identity) | Подробное описание Identity |
| [Сервис Catalog](Service-Catalog) | Подробное описание Catalog |
| [Сервис Booking](Service-Booking) | Подробное описание Booking |
| [Сервис Chat](Service-Chat) | Подробное описание Chat |
| [Сервис Media](Service-Media) | Подробное описание Media |
| [Детали реализации](Implementation-Details) | Структура репозитория, порты, инфраструктура и окружение |
| [Соответствие экранов и API](API-Mapping) | Связь интерфейса и API |
| [Содержимое сайта](Site-Content) | Страницы, сценарии пользователей, UI/UX |
| [Стек и версии](Tech-Stack) | Используемые технологии и версии |
| [Глоссарий](Glossary) | Термины проекта |

---

## Рекомендуемый порядок чтения

1. [Обзор проекта](Current-State-Overview)
2. [Архитектура и зависимости](Current-State-Architecture)
3. [API-карта](Current-State-API-Mapping)
4. [Gateway](Current-State-Gateway)
5. [Identity](Current-State-Identity)
6. [Catalog](Current-State-Catalog)
7. [Booking](Current-State-Booking)
8. [Chat](Current-State-Chat)
9. [Media](Current-State-Media)
10. [gRPC контракты](Current-State-gRPC-Contracts)
