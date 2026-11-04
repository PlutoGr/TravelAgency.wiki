# Фича: поля визитки менеджера

Эпик: [Epic-Manager-Client-Pages](Epic-Manager-Client-Pages). Задача: #371. Размер: Крупная. Вид: бэк. Тесты: сначала сценарии.

Эталон: нет (серверный срез; вид экранов - [Feature-Profile-Screens-Firefly](Feature-Profile-Screens-Firefly)).

## Бизнес и сценарии
Ожидание эпика: [Epic-Manager-Client-Pages](Epic-Manager-Client-Pages)#ожидания.

Что меняем и зачем: на существующей визитке менеджера появляются должность, год «работаю в туризме с», текст «о себе» и теги «В чём разбираюсь»; менеджер и админ пишут свою визитку отдельно от аккаунта. Без города, языков, специализации, паспорта, телефона и почты в ответе карточки. Вид: бэк. Тесты: сначала сценарии.

Соседние фичи: [Feature-Profile-Screens-Firefly](Feature-Profile-Screens-Firefly) (показ и правка на фронте).

## Архитектура

Срез опирается на [Epic-Manager-Client-Pages](Epic-Manager-Client-Pages)#архитектура. Визитка - поля `Users` в Identity, не новый сервис. Чтение остаётся `GET /api/v1/users/{id}/manager-card`. Своя визитка пишется `PATCH /api/v1/auth/me/manager-card` через существующий `auth-route` (внутри `/identity/me/manager-card`). Пишут только Manager и Admin, клиенту на запись 403. `manager-card-route` остаётся только GET. `PATCH /api/v1/auth/me` поля визитки не принимает. Пустые должность, год, текст и теги сохраняются. В ответе лежит год, подпись «стаж N лет» считается при показе. Телефона, почты и роли в карточке нет. Фото и имя по-прежнему задаёт аккаунт, визитка их только читает. gRPC, Booking, Catalog, Chat и Media остаются прежними. Галерея в этот срез не входит (#372).

Пример. Менеджер сохраняет визитку.

`PATCH /api/v1/auth/me/manager-card`

```json
{
  "position": "Старший менеджер по турам",
  "tourismSince": 2013,
  "about": "Подбираю поездки под даты и состав.",
  "tags": ["Турция", "Горнолыжные туры"]
}
```

Ответ `200`, `Cache-Control: no-store`, то же тело, что у чтения этой карточки:

```json
{
  "id": "<guid>",
  "displayName": "Анна Соколова",
  "avatarUrl": "/api/v1/media/files/<guid>/a256",
  "position": "Старший менеджер по турам",
  "tourismSince": 2013,
  "about": "Подбираю поездки под даты и состав.",
  "tags": ["Турция", "Горнолыжные туры"]
}
```

Пустая визитка: `position`, `tourismSince` и `about` равны `null`, `tags` равен `[]`. Ключа `avatarUrl` нет, пока фото не сохранено.

Модель. База `travel_identity`, таблица `Users`. Четыре новых необязательных столбца и отдельная запись визитки. `UpdateProfile` по-прежнему меняет только имя, фамилию и телефон.

| Смысл | JSON | Столбец | Хранение |
|---|---|---|---|
| должность | `position` | `Position` | `character varying(60)` |
| год «работаю в туризме с» | `tourismSince` | `TourismSince` | `integer` |
| о себе | `about` | `About` | `character varying(1000)` |
| теги «В чём разбираюсь» | `tags` | `TagsJson` | `text`, JSON-массив строк; в столбце `null`, если тегов нет |

Числа лет в столбце и в JSON нет. `displayName` по-прежнему имя и фамилия. `avatarUrl` по-прежнему `/api/v1/media/files/{id}/a256` из `AvatarMediaFileId`.

Пределы взяты из эталона `mocks/368/`. У текста «о себе» тот же потолок 1000, что был у `MaxAboutLength`.

- `position`: trim по краям. Пустая строка и `null` сохраняются как `null`. После trim не длиннее 60 символов. Внутренние пробелы не схлопываются.
- `tourismSince`: `null` либо целое от 1980 до текущего года UTC включительно. Нижняя граница - список лет эталона, от текущего года вниз до 1980.
- `about`: trim по краям. Пустая строка и `null` сохраняются как `null`. Переводы строк сохраняются. После trim не длиннее 1000 символов.
- `tags`: массив. У элемента схлопываются подряд идущие пробелы и снимаются края. Длина элемента от 1 до 30 символов, элементов не больше 10, порядок как в запросе. Повтор без учёта регистра - ошибка. Пустой элемент - ошибка. `[]` очищает теги. В столбце массив сериализуется как JSON (`JsonSerializerDefaults.Web`).

Чтение. `GET /api/v1/users/{id}/manager-card` уходит в Identity `GET /identity/users/{id}/manager-card`. Маршрут шлюза `manager-card-route` по-прежнему только GET и только для вошедшего. В `ManagerPublicCardDto` к `id`, `displayName` и необязательному `avatarUrl` добавляются всегда присутствующие `position`, `tourismSince`, `about` и `tags`. `tags` не бывает `null`. Доступ прежний: гость получает 401. Неизвестный id и роль Client, включая свой id, получают 404 с `detail` «User not found.». Manager и Admin, в том числе заблокированные, получают 200. Тело ответа в журнал не пишется.

В ответе карточки нет ключей `email`, `phone`, `role`, `firstName`, `lastName`, `city`, `languages`, `specialization`, `passport`, `createdAt` и полей блокировки. Отдельного поля стажа нет.

Запись. `PATCH /api/v1/auth/me/manager-card`. Новый маршрут YARP не нужен: путь забирает `auth-route` (`/api/v1/auth/{**catch-all}` становится `/identity/me/manager-card`). В `TokenResponsePaths` путь не добавляется: тело - карточка, не пара токенов. Действие Identity закрыто политикой `RequireManagerOrAdmin`: Manager и Admin проходят, гость получает 401, Client получает 403. Идентификатора в пути нет, чужая визитка этим вызовом не записывается.

Тело - снимок четырёх полей, не частичное слияние `PATCH /api/v1/auth/me`. Все четыре ключа обязательны: так `null` и `[]` очищают год и теги. У записи профиля `null` оставляет прежнее значение, и тем же правилом год было бы не очистить. Незнакомое имя (`email`, `phone`, `role`, `firstName`, `lastName`, `city`, `languages`, `specialization`, `passport`, `avatarUrl` и любое другое) даёт 400, строка не меняется. На теле тот же `JsonUnmappedMemberHandling.Disallow`, что у `UpdateProfileRequest`.

Успех: 200 и `ManagerPublicCardDto` этого пользователя, заголовок `Cache-Control: no-store`. `UpdatedAt` обновляется так же, как при записи профиля. Почта, имя, телефон, роль, фото и сессия остаются прежними. Тело запроса и ответа в журнал не пишется.

Ошибки записи оставляют строку как была.

- 401, если входа нет.
- 403, если роль Client.
- 404 с `detail` «User not found.», если строки пользователя нет, как у `GET /identity/me`.
- 400, `application/problem+json`, заголовок «Validation Error», ключи `errors`: `position`, `tourismSince`, `about`, `tags`. Тексты: «Должность не длиннее 60 символов.»; «Укажите год с 1980 по текущий.»; «Текст «О себе» не длиннее 1000 символов.»; для тега «Не длиннее 30 символов.», «Можно не больше 10.», «Такой тег уже есть.», для пустого элемента «Укажите тег.». Неверный тип JSON тоже даёт 400.

`PATCH /api/v1/auth/me` по-прежнему принимает только `firstName`, `lastName` и `phone`. Ключи `position`, `tourismSince`, `about`, `tags`, `city`, `languages` и `specialization` дают 400, профиль не меняется. В `UserProfileDto` этих ключей нет.

Миграция. Новый файл EF следом за `20261102140000_DropNarrowedProfileColumns`. Ту миграцию не переписывать: её `Up` по-прежнему удаляет `City`, `About`, `TourismSince`, `LanguagesJson` и `Specialization`. Новая `Up` добавляет `Position`, `TourismSince`, `About` и `TagsJson`. `City`, `LanguagesJson` и `Specialization` не возвращаются. Уже существующие строки получают пустые поля. Старые значения не переносятся: столбцы уже удалены. `Down` новой миграции снимает только эти четыре столбца. `AvatarMediaFileId` остаётся.

Вместе с миграцией обновляются проверки, которые сейчас запрещают `About` и `TourismSince` на `User` и в теле карточки. Свойства снова есть. Запрет остаётся на `PATCH /identity/me` и на ключах `city`, `languages`, `specialization`, `passport`.

Без изменений в этом срезе. gRPC `GetUserSummary` и `GetUserPhone`. Booking, Catalog, Chat, Media. Назначение аватара `purpose=avatar`. Имя ответственного на заявке. Галерея: нет столбца, нет загрузки, нет purpose в Media. Фронт не правится. Текущий `getManagerCard` по-прежнему оставляет только `id`, `displayName` и `avatarUrl`.

## Решения
| Дата | Вопрос | Варианты | Выбрано |
|---|---|---|---|
| 2026-11-04 | Размер фичи | Малая; Крупная | Крупная (публичный API + Identity) |
| 2026-11-04 | Нижняя граница tourismSince | 1950 (старый пол); 1980 (список лет эталона) | 1980 (как в mocks/368 и архитектуре эпика) |

## Тест-кейсы
Сценарии этой крупной фичи пишет колонка «Тест-кейсы».
