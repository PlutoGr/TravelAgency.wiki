# Фича: параллельные загрузки вложений чата иногда получают 500

Статус: сделано. Эпик: [Epic-Chat](Epic-Chat). Задача: [#502](https://github.com/PlutoGr/TravelAgency/issues/502). Размер: Малая. Вид: бэк. Тесты: поправить существующие. Фича-источник: [Feature-Chat-Attachments-Backend](Feature-Chat-Attachments-Backend), #432.

Эталон: нет.

Архитектура: [Epic-Chat](Epic-Chat#архитектура).

## Бизнес и сценарии
Ожидание эпика: [Epic-Chat](Epic-Chat#ожидания).

Что меняем и зачем: две или три одновременные загрузки вложений чата одним пользователем (`POST /api/v1/media/upload?purpose=chat-attachment`) иногда заканчиваются ответом 500. Интерфейс чата грузит выбранные файлы параллельно, поэтому при выборе нескольких файлов один из них часто получает «Не удалось загрузить файл. Попробуйте ещё раз.», а повтор проходит. На dev 2026-12-15 при выборе картинки и текстового файла одной скрепкой картинка получила 201, текстовый файл 500; из трёх параллельных запросов браузера два получили 201 и один 500; одиночная загрузка проходит. В журнале Media: `InvalidOperationException: This NpgsqlTransaction has completed; it is no longer usable`. Вероятное место: `MediaFileRepository.TryReserveChatUploadAsync` (транзакция Serializable с повтором при конфликте сериализации): после неудачной фиксации откат уже завершённой транзакции бросает исключение, и повтор не выполняется. Нужно, чтобы при конфликте сериализации запрос повторялся и параллельные загрузки в пределах лимита получали 201, а лимит загрузок в час по-прежнему соблюдался при параллельных запросах. Это нужно ожиданию эпика: файлы должны хорошо отправляться, в том числе сразу много файлов, без ошибок.

Соседние фичи: [Feature-Chat-Attachments-Backend](Feature-Chat-Attachments-Backend) (#432), [Feature-Chat-Attachments-Ui](Feature-Chat-Attachments-Ui) (#433).

## Решения
Открытых вопросов нет.

## Тест-кейсы
Поправить существующие: проверки загрузки вложений чата в `TravelAgency.Media.IntegrationTests` (`ChatAttachmentTests`, в том числе `Tk07_ThirtyPerSlidingHour_OtherPurposesDoNotCount` про лимит загрузок в час) и проверки повтора при конфликте сериализации (`UploadReservationTests.ThirdSerializationConflict_IsUnavailable_EarlierAttemptsRetry` в `TravelAgency.Media.UnitTests/Infrastructure/ClamAvScannerTests.cs`). Отдельных новых сценариев нет.
