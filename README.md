# Y vs Z на работе

Лендинг-опрос для HR-исследования Coleman Group. Проект собран на Next.js App Router, React и TypeScript.

## Локальный запуск

1. Установите зависимости:

```bash
npm install
```

2. Создайте `.env.local`:

```bash
SUPABASE_URL=ваш_supabase_url
SUPABASE_SERVICE_ROLE_KEY=ваш_service_role_key
NEXT_PUBLIC_SURVEY_IS_ACTIVE=true
```

3. Запустите проект:

```bash
npm run dev
```

Откройте `http://localhost:3000`.

## Supabase

Код пишет ответы в таблицу `survey_responses`, а события шеринга и скачивания карточки в `survey_events`.

Проверьте отправку так:

1. Заполните все блоки анкеты.
2. Нажмите `Завершить исследование`.
3. Убедитесь, что в `survey_responses` появилась строка с `answers`, `scores`, `primary_archetype`, UTM-полями и `page_path`.
4. На финальном экране нажмите `Поделиться результатом` или `Скачать карточку`.
5. Убедитесь, что в `survey_events` появилось событие `share_result` или `download_card`.

Финальный результат показывается только после успешного ответа `/api/submit`.

## Деплой на Vercel

1. Импортируйте репозиторий в Vercel.
2. Добавьте переменные окружения `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SURVEY_IS_ACTIVE`.
3. Проверьте, что build command равен `npm run build`.
4. После деплоя пройдите анкету на production URL и проверьте записи в Supabase.

## Что пока реализовано моками

- В `data/questions.ts` добавлены первые три блока анкеты, не полная финальная анкета.
- В `data/archetypes.ts` используются короткие тестовые тексты архетипов.
- Scoring-матрица базовая: один выбранный ответ дает один балл одному архетипу.
- Вместо финального логотипа используется текстовый placeholder `Coleman Group`.
- Изображения людей представлены placeholder-блоками, без внешних случайных картинок.
