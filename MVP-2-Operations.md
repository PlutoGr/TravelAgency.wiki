# MVP-2 Operations

## Инфраструктурные добавления

- Запуск **RabbitMQ** и **Elasticsearch** в окружениях этапа.
- **Алерты** на:
  - рост DLQ;
  - рост latency поиска;
  - отставание consumer’ов (lag).

---

## Release strategy

- Пошаговый rollout notification-service (например, по каналам: сначала email, потом in-app).
- Feature flags для новых каналов уведомлений.
- Прогрев индекса Elasticsearch перед переключением трафика поиска с SQL на ES.

---

См. также: [Архитектура MVP-2](MVP-2-Expansion) · [Приёмка MVP-2](MVP-2-Acceptance) · [Дорожная карта](MVP-Roadmap)
