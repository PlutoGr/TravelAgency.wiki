# MVP-2 API Contracts

## Внешний API

- Сохраняем совместимость с `/api/v1`.
- Добавляем endpoints уведомлений и расширенного поиска.

**Примеры:**
- `GET /api/v1/notifications`
- `PATCH /api/v1/notifications/{id}/read`
- `GET /api/v1/catalog/tours?search=...` (поиск через Elasticsearch)

---

## Межсервисные контракты

- **gRPC** сохраняется для синхронных запросов.
- **Событийные контракты через RabbitMQ:**
  - `BookingCreated`
  - `BookingStatusChanged`
  - `ProposalSent`
  - `ChatMessageSent`

---

См. также: [Архитектура MVP-2](MVP-2-Expansion) · [API Mapping](API-Mapping) · [Дорожная карта](MVP-Roadmap)
