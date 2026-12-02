# Фича: убрать светлый контур у шапки со светлячками

Сделано: [Doc-Frontend](Doc-Frontend), PR [#414](https://github.com/PlutoGr/TravelAgency/pull/414).

Эпик: [Epic-Manager-Client-Pages](Epic-Manager-Client-Pages). Задача: [#413](https://github.com/PlutoGr/TravelAgency/issues/413). Размер: Малая. Вид: фронт. Тесты: без новых. Фича-источник: [Feature-Short-Card-Centered-Modal](Feature-Short-Card-Centered-Modal), [#411](https://github.com/PlutoGr/TravelAgency/issues/411).

Эталон: мок [`mocks/368/index.html`](https://github.com/PlutoGr/TravelAgency/wiki/mocks/368/index.html) - направление для лица карточки (шапка со светлячками), не вёрстка для копирования. Снимки третьего демо 2026-12-02 17:53 (текущий контур, не целевой вид): [короткая карточка менеджера](https://github.com/PlutoGr/TravelAgency/wiki/mocks/413/1-manager-card-desktop-1440.png), [короткая карточка клиента](https://github.com/PlutoGr/TravelAgency/wiki/mocks/413/2-client-card-desktop-1440.png), [помеченный фрагмент верхней кромки](https://github.com/PlutoGr/TravelAgency/wiki/mocks/413/3-outline-marked.png). Целевой вид задан списком изменений и строкой «Решения» от 2026-12-02 17:53. После правки: [короткая карточка менеджера](https://github.com/PlutoGr/TravelAgency/wiki/mocks/414/1-manager-card-desktop-1440.png), [кромка](https://github.com/PlutoGr/TravelAgency/wiki/mocks/414/9-zoom-manager-top.png), [визитка](https://github.com/PlutoGr/TravelAgency/wiki/mocks/414/5-profile-card-desktop-1440.png).

Архитектура: [Epic-Manager-Client-Pages](Epic-Manager-Client-Pages)#архитектура.

## Бизнес и сценарии
Ожидание эпика: [Epic-Manager-Client-Pages](Epic-Manager-Client-Pages)#ожидания.

Что меняем и зачем: на третьем демо 2026-12-02 владелец попросил убрать белый контур вокруг шапки со светлячками. Светлая полоса по верхнему краю фото - это рамка `border border-sand` (`#F5F0E8`) на `article` лица карточки. Шапка должна доходить до внешнего края карточки и срезаться её скруглением, без светлой обводки.

1. Короткая карточка. Снять `border border-sand` с лица `ManagerCardFace` и `ClientCardFace` в оболочке `ShortCardShell`. Фото шапки `/profile/card-header-fireflies.jpg` доходит до внешнего края и верхних углов и срезается радиусом 28px. Тень `shadow-modal` на оболочке остаётся, светлого ободка нет. Если после снятия рамки на скруглении останется тонкая светлая кромка от `bg-warm-white`, её тоже убрать (шапка должна обрезаться по радиусу карточки без светлой подложки в углах). [Снимок 1](https://github.com/PlutoGr/TravelAgency/wiki/mocks/413/1-manager-card-desktop-1440.png), [снимок 2](https://github.com/PlutoGr/TravelAgency/wiki/mocks/413/2-client-card-desktop-1440.png), [помеченный фрагмент](https://github.com/PlutoGr/TravelAgency/wiki/mocks/413/3-outline-marked.png).

2. Согласованность. Та же рамка стоит на визитке страницы профиля (тот же `ManagerCardFace` / `ClientCardFace`) и на состояниях загрузки и ошибки короткой карточки в `ShortCardShell`. Снять её и там, чтобы шапка выглядела одинаково. Кольцо `ring-4 ring-warm-white` у аватара не трогать: это не контур шапки. Положение окна, мутный фон, крестик и меню не менять.

Соседние фичи: [Feature-Short-Card-Centered-Modal](Feature-Short-Card-Centered-Modal), [Feature-Profile-Card-Trip-Photos](Feature-Profile-Card-Trip-Photos).

## Решения
| Вопрос | Варианты | Выбрано | Почему | Дата |
|---|---|---|---|---|
| Светлый контур у шапки со светлячками | оставить рамку `border-sand` на лице карточки; снять рамку, шапка доходит до внешнего края и срезается скруглением, тень остаётся | снять светлую рамку; шапка до внешнего края карточки, без светлого ободка, тень допустима; то же на визитке профиля | Владелец на третьем демо 2026-12-02 в 17:53 попросил убрать белый контур вокруг задника со светлячками. Контур - рамка `border border-sand` (`#F5F0E8`) на `article` лица карточки, она же на странице профиля. | 2026-12-02 |

## Тест-кейсы
Без новых. Если существующий тест завязан на класс `border-sand` у лица карточки, его поправить. Ни один тест не зависит от текущей даты или времени.
