# Фича: поля визитки менеджера

Эпик: [Epic-Manager-Client-Pages](Epic-Manager-Client-Pages). Задача: #371. Размер: на выходе Аналитики. Вид: бэк. Тесты: сначала сценарии.

Эталон: нет (серверный срез; вид экранов - [Feature-Profile-Screens-Firefly](Feature-Profile-Screens-Firefly)).

## Бизнес и сценарии
Ожидание эпика: [Epic-Manager-Client-Pages](Epic-Manager-Client-Pages)#ожидания.

Что меняем и зачем: на существующей визитке менеджера появляются должность, год «работаю в туризме с», текст «о себе» и теги «В чём разбираюсь»; менеджер и админ пишут свою визитку отдельно от аккаунта. Без города, языков, специализации, паспорта, телефона и почты в ответе карточки.

Соседние фичи: [Feature-Profile-Screens-Firefly](Feature-Profile-Screens-Firefly) (показ и правка на фронте).

## Архитектура
См. [Epic-Manager-Client-Pages](Epic-Manager-Client-Pages)#архитектура: поля на `Users` в Identity, расширение `GET .../manager-card`, `PATCH /api/v1/auth/me/manager-card` через `auth-route`, доступ Manager/Admin, чужую визитку писать нельзя. gRPC, Booking, Catalog, Chat и Media без изменений.

## Решения

## Тест-кейсы
сначала сценарии - сценарии на выходе Архитектуры (или в Тест-кейсах, если размер Крупная).
