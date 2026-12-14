# Фича: русский текст ошибки для файла, который не читается как изображение

Статус: сделано. Документация: [Doc-Identity](Doc-Identity); PR [#422](https://github.com/PlutoGr/TravelAgency/pull/422). Эпик: [Epic-Backlog](Epic-Backlog). Задача: [#408](https://github.com/PlutoGr/TravelAgency/issues/408). Размер: Малая. Вид: бэк. Тесты: поправить существующие. Фича-источник: [Feature-Profile-Card-Trip-Photos](Feature-Profile-Card-Trip-Photos), #381.

Эталон: нет.

Архитектура: [Epic-Backlog](Epic-Backlog)#архитектура.

## Бизнес и сценарии
Ожидание эпика: [Epic-Backlog](Epic-Backlog)#бизнес-и-сценарии.

Что меняем и зачем: при загрузке фото из поездок файл с заголовком JPEG и повреждённым телом проходит проверку типа, но Media не может его прочитать и отвечает 400 с `FileContent` = «File is not a valid image.» (`UploadMediaCommandHandler.cs`, строка 200). Identity пропускает этот текст как есть: `TripPhotoMediaHttpClient.cs` (`ForScreen`, строка 112) заменяет только «File content does not match declared content type.». Менеджер видит английскую фразу под сеткой фото. Нужно показывать тот же русский текст, что и при несовпадении типа: «Файл не похож на изображение. Подходят JPG, PNG или WebP.». Общие загрузки и фото туров не затрагиваются. Проверено на dev при приёмке #381.

Соседние фичи: нет.

## Решения

## Тест-кейсы
Поправить существующие: проверки загрузки фото из поездок в `TravelAgency.Identity.IntegrationTests` (`ManagerTripPhotoIntegrationTests`) и Media (`TripPhotoTests`), где уже есть случай несовпадения типа; добавить к нему случай нечитаемого файла только если он остаётся устойчивым. Отдельных новых сценариев нет.
