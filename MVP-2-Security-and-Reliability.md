# MVP-2 Security and Reliability

## Security additions

- Подпись/валидация сообщений в брокере через доверенный transport.
- Ограничение прав producer/consumer по очередям (разделение доступа).
- Retention и masking политики для payload уведомлений (не хранить лишнее, маскировать PII).

---

## Reliability additions

- **Dead-letter queue (DLQ)** для непроцессируемых сообщений.
- **Retry policy** у consumer’ов с backoff.
- Мониторинг lag очередей и количества retry.

---

См. также: [Архитектура MVP-2](MVP-2-Expansion) · [Операции MVP-2](MVP-2-Operations) · [Дорожная карта](MVP-Roadmap)
