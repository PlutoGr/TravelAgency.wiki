# Фича: тест закрытия окна обрезки под jsdom 31 (ТК-4)

Эпик: [Epic-Backlog](Epic-Backlog). Задача: #405. Размер: Малая. Вид: фронт. Тесты: поправить существующие. Фича-источник: [Feature-Avatar-Crop-Polish](Feature-Avatar-Crop-Polish), #359.

Эталон: нет.

Архитектура: [Epic-Backlog](Epic-Backlog)#архитектура.

## Бизнес и сценарии
Ожидание эпика: [Epic-Backlog](Epic-Backlog)#бизнес-и-сценарии.

Что меняем и зачем: запрос [#396](https://github.com/PlutoGr/TravelAgency/pull/396) поднимает jsdom до 31.0.1. Голова `b7c00caec04fc258a28e3191f83e8ee1c3fca0bd` уже содержит правку [#390](https://github.com/PlutoGr/TravelAgency/issues/390), но обязательная проверка «Фронтенд сборка и тесты» красная (прогон [46842930214](https://github.com/PlutoGr/TravelAgency/actions/runs/46842930214), задание [«Фронтенд сборка и тесты»](https://github.com/PlutoGr/TravelAgency/actions/runs/46842930214/job/143327926145), шаг «Тесты (vitest)»). Сборка и .NET прошли. Из 70 файлов и 554 тестов упал один: `src/pages/ProfileAvatarCrop.test.tsx`, сценарий «ТК-4 closes without a request and keeps the draft and the focus in the dialog». Падение на строке 314, первый способ закрытия в цикле — кнопка «Отмена»: `await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Обрезка фото' })).not.toBeInTheDocument())`. Окно `role="dialog"` с `aria-label="Обрезка фото"` остаётся в документе в открытом виде: `style="opacity: 1; transform: none;"`, у `body` ещё `overflow: hidden`. Это не промежуточный кадр выхода (`exit` у `Modal` — `opacity: 0` и сдвиг/масштаб). Гипотезу «анимация выхода не успевает завершиться» нужно проверить; также обработчик «Отмена», путь `onClose` / `locked` в `AvatarCropDialog` и `Modal` (AnimatePresence, spring, 0.2 с).

Поправить ТК-4 так, чтобы проверка смотрела те же смысловые свойства (окно уходит из документа, запрос загрузки не уходит, черновик профиля сохраняется, фокус пока окно открыто остаётся внутри него) и проходила и на jsdom в `main`, и на 31.0.1. Все четыре способа закрытия («Отмена», «Закрыть», клик по `[data-overlay]`, Escape) остаются зелёными. Код окна не менять, если закрытие на экране верно: не подгонять проверку под одну хрупкую сериализацию или ожидание. Если закрытие на экране реально ломается — править код окна. jsdom в этом запросе не поднимать (это #396). Слияние #396 — после зелёной проверки. Вики не затронута.

Соседние фичи: [Feature-Avatar-Crop-Jsdom31-Tests](Feature-Avatar-Crop-Jsdom31-Tests), [Feature-Avatar-Crop-Polish](Feature-Avatar-Crop-Polish).

## Решения

## Тест-кейсы
Поправить существующие: `src/pages/ProfileAvatarCrop.test.tsx`, сценарий ТК-4 (и только соседние утверждения в этом файле, если они падают по той же причине закрытия окна). Новых автотестов нет.
