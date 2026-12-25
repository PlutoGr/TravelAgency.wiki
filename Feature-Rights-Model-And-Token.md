# Фича: Модель прав менеджера и права в токене

Статус: сделано. Документация: [Doc-Identity](Doc-Identity), [Doc-Public-API](Doc-Public-API), [Doc-How-Auth](Doc-How-Auth); PR [#561](https://github.com/PlutoGr/TravelAgency/pull/561).

Эпик: [Epic-Roles-And-Permissions](Epic-Roles-And-Permissions). Задача: #488. Размер: Крупная. Вид: бэк. Тесты: сначала сценарии.

Эталон: нет.

Архитектура: [Epic-Roles-And-Permissions](Epic-Roles-And-Permissions#архитектура).

## Бизнес и сценарии
Ожидание эпика: [Epic-Roles-And-Permissions](Epic-Roles-And-Permissions#ожидания).

Что меняем и зачем: Основа эпика: у каждого менеджера есть набор включённых прав, и сервисы узнают его из токена доступа.
- класс `ManagerRights` в `Shared.Contracts`: коды девяти прав, наборы «Менеджер» и «Главный менеджер»
- таблица прав менеджера в Identity: включённые коды и признак выдачи права «Витрина»
- миграция действующих менеджеров: права 1, 3, 4 и признак; сидер тестовых менеджеров с тем же набором
- claim `rights` при входе и обновлении токена (у администратора все девять кодов, у клиента пусто); чтение claim в `ICurrentUserService`
- `GET /api/v1/auth/me` отдаёт снимок из токена
- пустая строка прав при назначении менеджером, удаление при уходе с роли

Зависит от: нет. Когда: после #91.

Соседние фичи: [Feature-Rights-Management-Api](Feature-Rights-Management-Api) (#489), [Feature-Rights-Booking](Feature-Rights-Booking) (#490), [Feature-Rights-Cabinet](Feature-Rights-Cabinet) (#493).

## Решения
Открытых вопросов нет.

## Тест-кейсы
сначала сценарии. Таблица тест-кейсов заполняется в колонке «Тест-кейсы».
