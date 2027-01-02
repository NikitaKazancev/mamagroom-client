# МамагруМ · Next.js

В общем проекте сначала прочитай `../.agents/development.md`. В отдельном клоне начни с [README](README.md). До изменения кода прочитай [правила Next.js](.agents/nextjs.md) и [устройство сайта и матрицу проверок](.agents/studio.md). Исторический .cursorrules для Next 14 не описывает текущий проект.

| Задача | Основные файлы |
| --- | --- |
| Страницы и язык | [App Router](src/app) · [маршруты](src/i18n/routing.ts) · [старые ссылки](src/proxy.ts) |
| Верстка, первый экран, питомцы | [Главная](src/modules/studio/studio.tsx) · [первый экран](src/modules/studio/hero.tsx) · [стили](src/modules/studio/studio.css) |
| Прайс и запись | [Цены](src/modules/studio/rates.tsx) · [формат тарифа](src/modules/studio/tariff.ts) · [запись](src/modules/studio/booking.tsx) · [ссылки](src/constants/links.constants.ts) |
| Галерея | [Сайт](src/modules/studio/gallery.tsx) · [редактор](src/modules/admin/work-form.tsx) · [кадрирование](src/modules/admin/photo-crop.tsx) · [запись](src/api/breed/work.server.ts) |
| Админка и права | [Разделы](src/modules/admin/sections.tsx) · [формы](src/modules/settings) · [права](src/api/user/user.types.ts) · [история](src/modules/admin/history.tsx) · [корзина](src/modules/admin/trash.tsx) |
| Редактируемые тексты | [Ключи](src/api/constant/constant.types.ts) · [группы редактора](src/modules/admin/texts.tsx) · [отображение](src/modules/studio/content.ts) |
| HTTP и кэш | [Чтение](src/api/request.ts) · [транспорт](src/api/transport.ts) · [запись](src/api/mutate.ts) · [рассылка тегов](src/api/cache-sync.ts) |
| Поиск, JSON-LD и аналитика | [Памятка](.agents/yandex.md) · [разметка](src/modules/studio/schema.ts) |

Для изменения API, данных или ролей сверь также `mamagroom-server/AGENTS.md`. Для новой возможности проверь доступность через клавиатуру, состояние ошибки, смену языка, обновление страницы и отображение на узком экране. Не вставляй ключи и данные сотрудников в клиентскую сборку.
