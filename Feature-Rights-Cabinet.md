# Фича: Права в кабинете: меню, «Нет доступа», менеджер без прав

Эпик: [Epic-Roles-And-Permissions](Epic-Roles-And-Permissions). Задача: #493. Размер: Крупная. Вид: фронт. Тесты: сначала сценарии.

Эталон: `mocks/443/index.html`: дашборд, сообщения и бронирования менеджера без прав, «Нет доступа». Пример направления, не вёрстка для копирования.

Архитектура: [Epic-Roles-And-Permissions](Epic-Roles-And-Permissions#архитектура).

## Бизнес и сценарии
Ожидание эпика: [Epic-Roles-And-Permissions](Epic-Roles-And-Permissions#ожидания).

Что меняем и зачем: Кабинет подстраивается под права: что доступно, что не включено, кто выдаёт права.
- модуль `domain/rights.ts` с теми же кодами и наборами, тест сверки с `ManagerRights`
- снимок прав в `authStore` из `/api/v1/auth/me`
- `ProtectedRoute` с проверкой права
- страница «Нет доступа» ([Нет доступа](https://github.com/PlutoGr/TravelAgency/wiki/mocks/443/no-access.html))
- `cabinetChrome` с правами: пункты «Менеджеры», «Пользователи», «Настройки сайта», «Администрирование» в «Других разделах»
- дашборд, «Сообщения» и «Бронирования» менеджера без прав с пояснением ([Дашборд](https://github.com/PlutoGr/TravelAgency/wiki/mocks/443/manager-fresh.html), [Сообщения](https://github.com/PlutoGr/TravelAgency/wiki/mocks/443/manager-fresh-messages.html), [Бронирования](https://github.com/PlutoGr/TravelAgency/wiki/mocks/443/manager-fresh-bookings.html))
- строки навигации в `.cursor/briefs/frontend-style.md` меняются тем же слиянием только после «да» владельца на правку правил

Зависит от: #488. Когда: после #91.

Соседние фичи: [Feature-Rights-Model-And-Token](Feature-Rights-Model-And-Token) (#488), [Feature-Rights-Management-Front](Feature-Rights-Management-Front) (#494).

## Решения
Открытых вопросов нет.

## Тест-кейсы
сначала сценарии. Таблица тест-кейсов заполняется в колонке «Тест-кейсы».
