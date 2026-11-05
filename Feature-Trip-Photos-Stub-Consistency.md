# Фича: единая заглушка «фото из поездок»

Эпик: [Epic-Manager-Client-Pages](Epic-Manager-Client-Pages). Задача: [#383](https://github.com/PlutoGr/TravelAgency/issues/383). Размер: Малая. Вид: фронт. Тесты: без новых. Фича-источник: [Feature-Profile-Screens-Firefly](Feature-Profile-Screens-Firefly), [#372](https://github.com/PlutoGr/TravelAgency/issues/372).

Эталон: [mocks/368/index.html](https://github.com/PlutoGr/TravelAgency/wiki/mocks/368/index.html) (блок галереи на визитке менеджера; на короткой карточке тот же пустой блок). Загрузка фото не входит.

Архитектура: [Epic-Manager-Client-Pages](Epic-Manager-Client-Pages)#архитектура.

## Бизнес и сценарии
Ожидание эпика: [Epic-Manager-Client-Pages](Epic-Manager-Client-Pages)#ожидания.

Что меняем и зачем: до появления загрузки галерея либо везде одна и та же заглушка, либо нигде. Сейчас на своей визитке есть «Пока нет снимков», у клиента в короткой карточке блока нет; в сайдбаре «Заполнено» счётчик без галереи, а в списке ниже шестой пункт «Фото из поездок / пока пусто». Это путает. Правим только согласованность; загрузку не делаем ([#381](https://github.com/PlutoGr/TravelAgency/issues/381)).

Решение: оставить визуальную заглушку галереи на своей визитке и на ManagerShortCard (тот же текст и вид, что в эталоне); убрать «Фото из поездок» из чеклиста «Заполнено», пока нет загрузки (счётчик и список совпадают). В редакторе нет обещания загрузить фото.

Соседние фичи: [#379](https://github.com/PlutoGr/TravelAgency/issues/379), [#380](https://github.com/PlutoGr/TravelAgency/issues/380), [#381](https://github.com/PlutoGr/TravelAgency/issues/381).

## Тест-кейсы
без новых
