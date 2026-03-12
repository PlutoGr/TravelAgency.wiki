# MVP-3 Scale — Архитектура

## Цель этапа

Сделать платформу готовой к устойчивой нагрузке и управляемому росту.

---

## Добавляется к MVP-2

| Компонент | Назначение |
|-----------|------------|
| `analytics-service` | Аналитика на ClickHouse/Timescale, KPI, воронки, отчёты |
| Kubernetes | Deployment (при подтверждённой необходимости масштабирования) |
| Расширенная observability | Prometheus, Grafana, tracing backend |

---

## Взаимодействие

- **Frontend → Gateway:** REST/JSON + realtime (чаты, уведомления).
- **Service-to-service:** gRPC + event bus (RabbitMQ).
- **Analytics:** ingestion из событийной шины и outbox-потоков сервисов.

---

## Спецификация этапа

| Документ | Описание |
|----------|----------|
| [MVP-3 Scope](MVP-3-Scope) | Цели этапа и функции |
| [MVP-3 API-контракты](MVP-3-API-Contracts) | Analytics API, события для ingestion |
| [MVP-3 Домен и данные](MVP-3-Domain-and-Data) | Аналитическая модель, политики |
| [MVP-3 Безопасность и надёжность](MVP-3-Security-and-Reliability) | SLO, audit, DR |
| [MVP-3 Операции](MVP-3-Operations) | K8s, canary, runbooks |
| [MVP-3 Приёмка](MVP-3-Acceptance) | Критерии готовности |

Вернуться: [Дорожная карта MVP](MVP-Roadmap) · [Главная](Home)
