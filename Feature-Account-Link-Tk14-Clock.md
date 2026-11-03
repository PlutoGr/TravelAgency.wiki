# Фича: стабильность Tk14/Tk15 ConfirmAndCancel по часам

Статус: сделано. Эпик: [Epic-Profiles](Epic-Profiles). Документация: вики не затронута (кроме этой страницы). Задача: [#365](https://github.com/PlutoGr/TravelAgency/issues/365). PR: [#366](https://github.com/PlutoGr/TravelAgency/pull/366). Размер: Малая. Фича-источник: [Feature-Profile-Account](Feature-Profile-Account), [#169](https://github.com/PlutoGr/TravelAgency/issues/169).

## Бизнес и сценарии
Простой пример: подтверждение смены почты при активной сессии должно оставлять текущий refresh (keep session), unit-тест Tk14/Tk15 это фиксирует и не должен краснеть от настенных часов CI.

Связь с #169 (аккаунт и сессии при смене почты). Ремонт Deploy на `main`: после 2026-11-03 12:00 UTC тест с фиксированным `Now` и `ExpiresAt = Now+1d` падает, потому что `RefreshToken.IsExpired` смотрит на `DateTime.UtcNow`.

### Поля и блоки
| Поле или блок | Кто заполняет | Кто читает | Зачем | Жизненный цикл | Вид и поведение |
|---|---|---|---|---|---|
| Срок refresh в тестах / IsExpired | разработчик | CI, Deploy | keep session при confirm | создание токена с запасом относительно реальных часов или TimeProvider | без UI |

### Критерии (Дано / Когда / Тогда)
- Дано unit-тест Tk14/Tk15 с фиксированным календарём теста, когда настенный UTC уже после прежнего ExpiresAt, тогда тест всё равно зелёный и `keep` не null для своей сессии.

## Архитектура
- Модель: `RefreshToken.IsExpired` / `IsActive` либо получают время через `TimeProvider`, либо тесты задают `ExpiresAt` от `DateTime.UtcNow` с запасом; продуктовый контракт keep session не меняется.
- API: без изменений контракта confirm/cancel.
- Влияние: Identity unit-тесты AccountLink (и соседние с тем же паттерном), Deploy to dev на `main`.

## Решения
| Дата | Вопрос | Решение | Почему |
|---|---|---|---|
| 2026-11-03 | Менять доменный `IsExpired` или только тесты? | Предпочтительно починить тесты/инъекцию времени так, чтобы доменная проверка срока не зависела от фиксированного `Now` теста; минимальный merge-разблокирующий фикс допустим | Ремонт очереди; поведение prod keep session сохранить |

## Тест-кейсы
| № | Предусловие | Шаги | Ожидаемый результат | Уровень | Автотест |
|---|---|---|---|---|---|
| ТК-1 | Код с фиксом на ветке ремонта | `dotnet test` фильтр `Tk14_And_Tk15_ConfirmAndCancel` | Passed | unit | да |
| ТК-2 | Соседние AccountLink unit с FixedClock Now | полный Identity.UnitTests | Passed | unit | да |
| ТК-3 | Merge в main | Deploy to dev counted run | success | e2e CI | да |
