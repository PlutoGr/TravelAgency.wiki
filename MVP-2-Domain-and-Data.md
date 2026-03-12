# MVP-2 Domain and Data

## Новые сущности

**Notification:**
- `NotificationId`, `UserId`, `Type`, `Payload`, `IsRead`, `CreatedAt`

---

## Изменения в моделях

- События заявок (Booking) становятся официальным интеграционным контрактом (публикуются в RabbitMQ).
- Каталог поддерживает проекцию в search index (Elasticsearch).

---

## Консистентность

- Eventual consistency между booking, chat и notification.
- Повторная доставка сообщений должна быть безопасной: consumer’ы идемпотентны по ключу сообщения/события.

---

См. также: [Архитектура MVP-2](MVP-2-Expansion) · [Дорожная карта](MVP-Roadmap)
