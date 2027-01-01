# Главная и панель МамагруМ

Публичный сайт находится по /ru и /en. Исходники лежат в src/modules/studio и в группе (site). Данные приходят из Nest через серверные запросы. Адрес /ru?breed=ID#price открывает нужную породу. Старые ссылки перенаправляет src/proxy.ts. Прежние разделы удалены. Для просмотра их исторических материалов используй резервную копию до миграции в отдельной БД.

## Публикация

1. Открой /ru/admin или /en/admin и войди под своей учётной записью. Язык определяет, какой набор записей ты меняешь. Доступ к операциям зависит от выданных прав.
2. В «Породы и цены» сначала добавь породу и процедуру. Затем задай варианты тарифа для нужной породы, веса и времени. Пустой вес означает отсутствие привязки к весу. Цены загружаются из БД. Никаких расчётов по примерным ставкам на странице нет.
3. В «До и после» выбери породу. Подготовь две фотографии одного питомца с похожим ракурсом и кадрированием. На сайте сравнение квадратное. Заполни заголовок и описание, выбери оба файла и сохрани. Для изменения текста уже сохранённой работы повторная загрузка не нужна. Одновременно публикуется одна пара для конкретного ID породы. Английские карточки имеют собственные ID.
4. У демопород Шпиц, Корги, Лабрадор и Мейн-кун при отсутствии своей пары отображается иллюстрация с пометкой ИИ. Сопоставление проверяет ID, тип, язык и имя. Настоящая пара заменяет пример. После снятия пары у демопороды снова появится пример. Для остальных пород без фотографий есть явная подпись.
5. В «Тексты» измени заголовок, описание салона, график, адрес, вопросы и ответы. Начальные значения находятся в content.ts. При смене адреса проверь ссылку на Яндекс Карты в src/constants/links.constants.ts. Там же находятся телефон, мессенджеры и адрес сервиса записи. Выбор из прайса можно скопировать в сообщение. Запись завершается в DIKIDI или при общении с администратором.
6. Проверь изменения в гостевой вкладке. При предупреждении о неполном сбросе обнови кэш в панели и проверь реплики по инструкции выкладки. Повторно загружать файлы не нужно.

## Корзина

При полном доступе или праве deleteMarkedForDeletion открой «Корзина» → «Проверить корзину». Сводка едина для всего сайта, включает активные зависимые цены и сессии удаляемых пользователей. Сначала восстанови случайно помеченные записи в соответствующем разделе. Подтверждение и «Удалить навсегда» применяются ко всей проверенной ревизии. Если состав изменился, проверь его снова. На хостинге не запускай очистку для теста.

## Проверки

Запускай node tests/routes.mjs и node node_modules/@playwright/test/cli.js test tests/public.spec.ts --headed. На хостинге добавь к первой команде --production, ко второй --config playwright.production.config.ts. Проверки примеров рассчитаны на исходные демоданные. После публикации реального прайса обнови ожидаемые названия и картинки тестов под соответствующие данные. На локальной базе дополнительно запусти node tests/editor-local.mjs --headed и вариант --mobile. После локальной сборки с локальным API и копирования .next/static и public в standalone можно проверить три реплики командой node tests/editor-local.mjs --cache --headed.

## Иллюстрации

Логотипы взяты из public/logos. Шрифты с лицензиями OFL и WebP перенесены из одобренного макета design/studio. Дополнительная пара лабрадора сгенерирована с помощью ImageGen и разделена на два квадратных файла public/studio/labrador-before.webp и public/studio/labrador-after.webp.

Запрос для этой пары

> A single wide photographic diptych in strict 2:1 landscape. Exactly two equal square portraits placed edge-to-edge, no border, no text, no graphics. A before and after dog grooming comparison. SAME adult friendly yellow Labrador Retriever looking into camera at eye level, same frontal head, eyes, muzzle, ears and upper chest size and alignment in both frames for a wipe slider. Both eyes in same positions across both frames. Soft out-of-focus grooming salon background with real sage tiles, warm light. Left square shows natural slightly tousled dull short coat, stray shedding tufts below ears and chest, right square shows a clean silky smooth brushed shiny golden short coat after bathing and deshedding, natural subtle difference, no haircut. Natural phone photography daylight. No people, labels, tags or accessories.
