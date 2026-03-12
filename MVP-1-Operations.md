# MVP-1 Operations

## Runtime

- **Целевая среда:** Docker Compose.
- **Сервисы:** gateway, identity, catalog, booking (+ chat, media по необходимости).

---

## Data ops

- Миграции БД выполняются отдельно в каждом сервисе (собственные схемы/БД).
- Ежедневный backup PostgreSQL.
- Проверка восстановления из бэка не реже раза в месяц.

---

## Observability (минимум)

- **Логи:** структурированные (например, Serilog), с `correlationId` для трассировки запроса.
- **Health endpoints:** `/health/live`, `/health/ready` у каждого сервиса.
- **Метрики (базовые):** p95 latency, error rate, длина очереди outbox (где применимо).

---

См. также: [Архитектура MVP-1](MVP-1-Core) · [Приёмка MVP-1](MVP-1-Acceptance) · [Дорожная карта](MVP-Roadmap)
