# Фронтенд

`src/Frontend/travel-agency-frontend/`. Одностраничное приложение: каталог туров для гостей, личный кабинет клиента, кабинет менеджера и раздел администрирования. В контейнере собирается Vite и раздаётся nginx, тот же nginx проксирует `/api/` в Gateway.

## Простой пример

Гость открывает `/tours?country=Турция`:

1. Роутер показывает `TourCatalogPage`.
2. Страница через React Query вызывает `getTours` из `src/api/catalog.ts`, axios отправляет `GET /api/v1/catalog/tours?country=Турция`.
3. Карточки рисуют обложку по адресу `/api/v1/media/files/{id}/w800`, который фронтенд строит сам (`src/utils/media.ts`).

Гость нажимает «Оставить заявку» на странице тура, но не вошёл: открывается окно входа, а после входа окно заявки открывается само. Подробно: [Действие после входа](#действие-после-входа).


## Поиск на главной

На `/` блок героя (`HeroSection`) содержит единую строку поиска (`SearchBar`): поля «Куда?» и «Когда?» одной высоты и типографики, кнопка «Найти».

- «Куда?»: подсказки только из `GET /catalog/directions` (поля `name` и `country`). Список открывается по фокусу и вводу. Сопоставление при отправке: `normalizePlace` / `matchPlace` в `catalogQuery.ts` (точное имя направления даёт `direction`, точная страна или свободный текст даёт `country`).
- «Когда?»: календарь диапазона (см. [Выбор даты](#выбор-даты)). Правила адреса (`resolveHomeSearch` + `catalogPath`): один день - только `dateFrom`; диапазон или повтор того же дня - `dateFrom` и `dateTo`; оба поля пустые - `/tours` без query; цена, категория и сортировка с главной не задаются.
- Подпись даты в поле: короткие месяцы из фиксированного списка (`янв` … `дек`), без дефиса и тире между границами. Пустое поле: «Выберите даты».
- До 768px поля столбиком, подсказки и календарь нижней панелью; с 768px строка и два соседних месяца.

Ключевые файлы: `SearchBar.tsx`, `HeroSection.tsx`, `catalogQuery.ts` (`resolveHomeSearch`).

Фича: [Поиск и календарь на главной](Feature-Home-Search-Calendar). Задача #248, PR #257.

## Выбор даты

Один календарь на react-day-picker v10. Стили своими классами Tailwind, CSS библиотеки не подключается. Поле: `DateField`. Сетка: `DateRangeCalendar`. Подписи и московское «сегодня»: `homeCalendar.ts`. Панель: `SearchPopup` (замер до показа; календарь целиком снизу или сверху по месту, компактные клетки 40/36px, при нехватке места строка поиска поднимается; страница под попапом не скроллится; список городов может скроллиться внутри; ниже 768px нижняя панель).

- Главная, «Когда?»: диапазон. Дни раньше календарной даты `Europe/Moscow` недоступны, сегодня доступен, верхняя граница 2100-12-31. В запрос уходит `yyyy-MM-dd`.
- Каталог, «С» и «По»: два отдельных поля одной даты, границы 2000-01-01 и 2100-12-31. Ключи `dateFrom` и `dateTo` те же.
- Менеджер: «Создана с» и «Создана по», даты заезда и даты в мастере тура. Одиночная дата без нижней границы «сегодня» и без зажима 2000-2100. Значение `yyyy-MM-dd`. Пустое поле: «Выберите дату».

Ключевые файлы: `DateField.tsx`, `DateRangeCalendar.tsx`, `SearchPopup.tsx`, `SearchBar.tsx`, `TourFilters.tsx`, `ManagerBookingsPage.tsx`, `DatesEditor.tsx`, `TourWizard.tsx`, `homeCalendar.ts`.

Фича: [Единые поля дат](Feature-Unified-Date-Pickers). Задача #271, PR #272.

## Галерея на странице тура

На `/tours/:id` компонент `TourGallery` показывает основное фото и ленту миниатюр.

- Основной кадр: блок `aspect-[16/9]`, картинка с `object-contain` (вариант `gallery` в `media.ts` - 1600×900). Подпись у края 16:9 исходника не срезается. Лайтбокс по-прежнему с `object-contain`.
- Лента миниатюр: `flex gap-2 overflow-x-auto p-1`. Отступ `p-1` оставляет место под кольцо выбора `ring-2 ring-offset-2`, чтобы рамка не обрезалась краем прокрутки и не сдвигала соседей.
- Ошибка загрузки: `ResponsiveTourImage` по `onError` меняет `<img>` на песочную заглушку (`bg-sand`). То же поведение на карточках каталога и в избранном, где используется тот же компонент.
- Скелет загрузки `TourDetailPage` совпадает с кадром 16:9.

Ключевые файлы: `TourGallery.tsx`, `ResponsiveTourImage.tsx`, `src/utils/media.ts`.

Фича: [Галерея на странице тура](Feature-Tour-Gallery). Задача #247, PR #258.

## Стек

React 19, TypeScript, Vite 7, Tailwind CSS 4, React Router 7, React Query 5, zustand, axios, `@microsoft/signalr`, framer-motion, react-hot-toast, lucide-react, react-day-picker 10, date-fns 4. Тесты: vitest и Testing Library.

## Страницы

| Адрес | Страница | Доступ |
|---|---|---|
| `/` | `HomePage` | все |
| `/tours` | `TourCatalogPage` | все |
| `/tours/:id` | `TourDetailPage` | все |
| `/dashboard` | `DashboardPage` | client, manager, admin |
| `/dashboard/bookings`, `/dashboard/bookings/:id` | `MyBookingsPage`, `BookingDetailPage` (с чатом) | client, manager, admin |
| `/dashboard/profile` | `ProfilePage` | client, manager, admin |
| `/dashboard/favorites` | `FavoritesPage` | client, manager, admin |
| `/manager` | `ManagerDashboardPage` | manager, admin |
| `/manager/bookings`, `/manager/bookings/:id` | `ManagerBookingsPage`, `ManagerBookingDetailPage` | manager, admin |
| `/manager/tours` | `ManagerToursPage` | manager, admin |
| `/manager/tours/new`, `/manager/tours/:tourId` | `TourWizardPage` (мастер из 7 шагов) | manager, admin |
| `/manager/clients` | `ManagerClientsPage` (список клиентов собирается из всех заявок) | manager, admin |
| `/admin` | `AdminSectionPage` | admin |
| `/admin/users` | `AdminUsersPage` (поиск, фильтр роли и статуса, страницы по 20) | admin |
| `/admin/users/:userId` | `AdminUserCardPage` (роль, блокировка, журнал) | admin |
| `/admin/settings` | `AdminSiteSettingsPage` (форма глобальных настроек и журнал) | admin |
| прочее | `NotFoundPage` | все |

На `/dashboard/profile` клиент, менеджер и администратор сохраняют имя, фамилию, телефон и город через `PATCH /api/v1/auth/me` (email только для чтения). Фото загружается и удаляется через `POST` и `DELETE /api/v1/auth/me/avatar` (multipart, без прямого вызова Media). Вкладка «Настройки» открывается по `?tab=settings`: блоки пароля, уведомлений и видимости неактивны, с подписью «Появится позже».

Доступ проверяет `ProtectedRoute` по иерархии ролей: client, затем manager, затем admin. Проходит роль не ниже нижней роли в списке, поэтому страница менеджера открывается и админу. Пункт «Администрирование» есть в меню только у админа. Внутри заголовок и ссылки на «Пользователи» и «Настройки сайта». `/admin/users` ищет по имени, email и телефону, фильтрует роль и статус и листает страницы по 20. Пустой результат: «Пользователи не найдены. Измените запрос или сбросьте фильтр». Карточка просит подтвердить смену роли текстом «Изменить роль пользователя {имя} на «{роль}»?» и требует причину блокировки. Журнал на карточке показывает последние действия. Создать или удалить аккаунт на этих страницах нельзя. `/admin/settings` показывает форму: название сайта, телефон, email, адрес, часы работы, до 10 ссылок `https://`, текст баннера и переключатель. Сохранение вызывает `PUT /api/v1/site-settings/manage` и показывает тост «Настройки сохранены. Изменения на сайте появятся в течение минуты»; ниже журнал последних 50 изменений. Шапка, подвал и блок контактов читают `GET /api/v1/site-settings` без входа (кэш до 60 с); баннер и подписи выводятся как текст, ссылки в подвале только с префиксом `https://`. Если публичный ответ недоступен, остаются значения по умолчанию (`TravelAgency` и плейсхолдеры). Менеджер и клиент с `/admin` попадают на главную. Гость уходит на вход, адрес возврата сохраняется. Это только удобство интерфейса: настоящая проверка на Gateway и в сервисах, роль берётся из токена.

## Обращение к API

`src/api/client.ts`:

- `baseURL` = `VITE_API_URL` или `/api/v1`;
- `withCredentials: true`: браузер сам отправляет cookie сессии, токены в JavaScript не попадают;
- при 401 перехватчик один раз вызывает `POST /auth/refresh` (параллельные запросы ждут одно обновление) и повторяет запрос; если обновить не удалось, переход на `/?auth=login`. Для `getMe` 401 считается нормой (гость) и переход не делается.

Модули: `auth`, `catalog`, `tourManage` (шлёт `If-Match`), `bookings` (переводит числовой статус в название), `favorites` (карточки через `/catalog/tours/cards`), `chat` (SignalR), `mediaUpload`, `siteSettings` (публичные настройки и manage для админа), `adminUsers` (список и карточка пользователя).

## Состояние

| Где | Что |
|---|---|
| React Query | данные с сервера: туры, заявки, избранное |
| `authStore` (zustand) | текущий пользователь и роль |
| `favoritesStore` | id туров в избранном для быстрых сердечек |
| `uiStore` | окно входа, отложенное действие после входа (`authIntent`) и мобильное меню |
| `siteSettingsStore` | публичные настройки сайта для шапки, подвала и блока контактов |

## Действие после входа

Если гость нажимает кнопку, которой нужен вход, фронтенд запоминает намерение (`authIntent` в `uiStore`) и открывает окно входа. После входа действие выполняется само. Намерение живёт только в памяти вкладки; если закрыть окно входа, оно стирается.

| Где нажали | Намерение | Что после входа |
|---|---|---|
| «Оставить заявку» на странице тура (`TourDetailPage`) | `request`: тур и выбранное предложение | страница тура открывает окно заявки с тем же предложением |
| сердечко на карточке тура (`TourCard`, `HotDealsCarousel`) | `favorite`: тур | тур добавляется в избранное |

Избранное. После входа `App.tsx` загружает список избранного и вызывает `resumeFavoriteIntent` (`src/store/authIntent.ts`). Намерение стирается сразу. Если тур уже в списке, ничего не меняется. Если список не загрузился, избранное не трогается и показывается тост «Не удалось добавить тур в избранное. Попробуйте ещё раз». Повтора в фоне нет.

Заявка. Если тур не загрузился, намерение стирается и показывается тост «Не удалось открыть тур, заявка не отправлена. Обновите страницу и попробуйте снова».

Тесты: `src/store/authIntent.test.ts`, `src/pages/TourDetailPage.test.tsx`.

## Доменная логика на клиенте

`src/domain/`:

- `tourWizard.ts`: шаги мастера и перевод формы в запросы;
- `tourManageErrors.ts`: тексты для кодов проверки публикации (`title`, `images.cover` и другие, см. [Конструктор и публикация тура](Doc-How-Tour-Publishing)); тест следит, чтобы у каждого кода был текст.

## Сборка и nginx

`Dockerfile`: сборка `npm ci` и `npm run build` в `node:24-alpine`, результат копируется в `nginx:alpine`. Конфигурация nginx (`nginx.conf`, `nginx-domain.conf.template`, `nginx-entrypoint.sh`) выбирает режим по смонтированным файлам: HTTP, HTTPS с доменом, basic auth. Подробно: [Где и как работает](Doc-Infrastructure).

## Локально

```bash
cd src/Frontend/travel-agency-frontend
npm ci
npm run dev        # http://localhost:5173, /api проксируется на http://localhost:5001
npm run test:run   # тесты
npm run lint
```

Dev-сервер Vite убирает из cookie атрибуты `Secure` и `Domain`, чтобы вход работал по `http://localhost`. Подробно: [Локальная разработка](Doc-Local-Development).

## Настройки сборки

| Переменная | Что |
|---|---|
| `VITE_API_URL` | адрес API, по умолчанию `/api/v1` |
| `VITE_CHAT_HUB_URL` | адрес хаба чата, по умолчанию `${origin}/api/v1/chat/hubs/chat` |
