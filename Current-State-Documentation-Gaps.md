# Известные расхождения docs ↔ code

_Обновлено: 2026-05-23_

Ниже перечислены заметные расхождения между историческими wiki/README формулировками и фактическим кодом.

| Тема | Что встречается в старых доках | Что в коде сейчас |
|---|---|---|
| Порт Gateway | `5000` | Docker/Frontend proxy используют `5001`, launch profile `5166` |
| Frontend proxy target | старые значения | `vite.config.ts` указывает `http://localhost:5001` |
| Chat DB key | `DefaultConnection` | используется `ConnectionStrings:ChatDb` |
| Chat protocol to Booking | местами описан HTTP | фактически gRPC client (`GrpcClients__BookingServiceUrl`) |
| Chat hub path through gateway | frontend default `.../api/v1/chat/hubs/chat` | service hub mapped `/hubs/chat`; требуется явная e2e-проверка gateway path transform |
| Media bucket | `travel-agency-media` | по текущему конфигу `media` |
| Docker profile for media/chat | `--profile full up media-service/chat-service` | profile `full` задан только для `frontend` |

## Как использовать этот документ

- как чеклист при ревизии старых страниц (`Architecture`, `Service-*`, `API-Mapping`, `README`)
- как опорный список для синхронизации onboarding-инструкций с реальным кодом

## Связанные страницы

- [Обзор проекта](Current-State-Overview)
- [Архитектура и зависимости](Current-State-Architecture)
- [API-карта](Current-State-API-Mapping)
