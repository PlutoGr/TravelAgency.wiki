# Фича: тесты рамки кадра аватарки под jsdom 31

Эпик: [Epic-Backlog](Epic-Backlog). Задача: #390. Размер: Малая. Вид: фронт. Тесты: поправить существующие. Фича-источник: [Feature-Avatar-Crop-Polish](Feature-Avatar-Crop-Polish), #359.

Эталон: нет.

Архитектура: [Epic-Backlog](Epic-Backlog)#архитектура.

## Бизнес и сценарии
Ожидание эпика: [Epic-Backlog](Epic-Backlog)#бизнес-и-сценарии.

Что меняем и зачем: запрос [#396](https://github.com/PlutoGr/TravelAgency/pull/396) поднимает jsdom с 30.1.3 до 31.0.1. Обязательная проверка «Фронтенд сборка и тесты» на голове `14378eeae9285fb68de39a0b845d13a01c5b81cc` красная (прогон [46346318431](https://github.com/PlutoGr/TravelAgency/actions/runs/46346318431)). Сборка проходит. Из 554 тестов падает один: `src/pages/ProfileAvatarCropPolish.test.tsx`, сценарий «ТК-1 styles the scale and the ring for every entry and keeps the price slider». Ожидалась сериализация тени вида `1px #1A1A2E` или `1px rgb(26, 26, 46)`. jsdom 31 отдаёт `box-shadow: rgb(26, 26, 46) 0px 0px 0px 1px, rgba(20, 16, 12, 0.45) 0px 0px 0px 9999px`. Код окна обрезки не менять, если рамка на экране верна: правится проверка, чтобы она смотрела те же свойства кольца (ширина 1px, цвет `#1A1A2E` / `rgb(26, 26, 46)`, затемнение `rgba(20, 16, 12, 0.45)`) и проходила и на jsdom в `main`, и на 31.0.1. jsdom в этом запросе не поднимать (это #396). Слияние #396 — после зелёной проверки. Вики не затронута.

Соседние фичи: [Feature-Avatar-Crop-Polish](Feature-Avatar-Crop-Polish).

## Решения

## Тест-кейсы
Поправить существующие: `src/pages/ProfileAvatarCropPolish.test.tsx`, сценарий ТК-1 (и только соседние утверждения в этом файле, если они падают по той же сериализации стиля). Новых автотестов нет.
