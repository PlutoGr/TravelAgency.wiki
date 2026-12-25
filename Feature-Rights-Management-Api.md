# Фича: Управление правами: методы, делегирование, журнал

Статус: сделано. Документация: [Doc-Identity](Doc-Identity), [Doc-Public-API](Doc-Public-API), [Doc-How-Auth](Doc-How-Auth), [Doc-Gateway](Doc-Gateway); PR [#562](https://github.com/PlutoGr/TravelAgency/pull/562).

Эпик: [Epic-Roles-And-Permissions](Epic-Roles-And-Permissions). Задача: #489. Размер: Крупная. Вид: бэк. Тесты: сначала сценарии.

Эталон: нет.

Архитектура: [Epic-Roles-And-Permissions](Epic-Roles-And-Permissions#архитектура).

## Бизнес и сценарии
Ожидание эпика: [Epic-Roles-And-Permissions](Epic-Roles-And-Permissions#ожидания).

Что меняем и зачем: Администратор и главный менеджер выдают и забирают права в границах решений 5, 6 и 7.
- `PUT /api/v1/admin/users/{id}/rights` одним полным списком, всё или ничего; кто что может менять (администратор, право 7, право 8)
- отзыв хотя бы одного права гасит сессию, выдача нет
- журнал `UserAdminAudit`: смена прав
- список пользователей с числом прав, признаками «Главный» и «Без прав» и фильтром `senior=true`; список и карточка менеджеров для права 7
- политики шлюза и самого Identity для настроек сайта (право 9) и пользователей (право 7 или 8)
- проверка исполнителя в `UserAdminMutator` перечитывает права под блокировкой

Зависит от: #488. Когда: после #91.

Соседние фичи: [Feature-Rights-Model-And-Token](Feature-Rights-Model-And-Token) (#488), [Feature-Rights-Return-To-Queue](Feature-Rights-Return-To-Queue) (#491), [Feature-Rights-Management-Front](Feature-Rights-Management-Front) (#494).

## Решения
Открытых вопросов нет.

## Тест-кейсы
сначала сценарии. Таблица тест-кейсов заполняется в колонке «Тест-кейсы».
