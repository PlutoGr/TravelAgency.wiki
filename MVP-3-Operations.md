# MVP-3 Operations

## Platform

- **Kubernetes** (по подтверждённой необходимости масштабирования).
- **Horizontal Pod Autoscaler** для нагруженных сервисов.
- **Centralized monitoring and alerting** (Prometheus, Grafana, алерты по SLO).

---

## Эксплуатационные практики

- **Canary / blue-green** релизы для снижения риска деплоя.
- **Runbooks** для типовых инцидентов (что делать при падении сервиса, переполнении очереди и т.д.).
- Регулярные **нагрузочные тесты** и **capacity planning**.

---

См. также: [Архитектура MVP-3](MVP-3-Scale) · [Приёмка MVP-3](MVP-3-Acceptance) · [Дорожная карта](MVP-Roadmap)
