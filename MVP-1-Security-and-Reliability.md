# MVP-1 Security and Reliability

## Security baseline

- JWT access + refresh токены.
- RBAC: роли `Client`, `Manager`, `Admin`.
- HTTPS-only в production.
- CORS whitelist для доверенных origin.
- Маскирование PII в логах.

---

## Межсервисная безопасность

- gRPC service-to-service: mTLS и/или внутренний JWT.
- Внутренние endpoint’ы не доступны извне (только через Gateway для публичного API).

---

## Надёжность

- **Таймауты, retry, circuit breaker** на gRPC-клиентах при вызовах между сервисами.
- **Idempotency key** для критичных `POST` (например, создание заявки), где применимо.
- **Outbox** в booking-service как минимум для доменных событий (BookingCreated, BookingStatusChanged, ProposalSent).

---

См. также: [Архитектура MVP-1](MVP-1-Core) · [Операции MVP-1](MVP-1-Operations) · [Дорожная карта](MVP-Roadmap)
