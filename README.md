# Daniil Zhivilov — portfolio

«Signal → Product»: тысячи частиц на скролле собираются в имя, а потом в каждый продукт.
React 19 + Vite + TypeScript, React Three Fiber + GLSL, GSAP ScrollTrigger, Lenis, Motion.

## Запуск

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + сборка + пререндер HTML (EN) в dist/
npm run preview    # проверить продакшен-сборку
npm run og         # перерисовать public/og.png и apple-touch-icon.png
```

Адрес сайта для canonical, OG и hreflang берётся из `SITE_URL` (по умолчанию `https://danzhivilov.vercel.app`).
Если подключите свой домен, задайте `SITE_URL` в настройках Vercel и поправьте `public/robots.txt` и `public/sitemap.xml`.

## Где что лежит

| Файл | Что внутри |
|---|---|
| `src/content/projects.ts` | Пять проектов: типизированные данные RU/EN, метрики, ссылки |
| `src/content/copy.ts` | Все тексты интерфейса на двух языках |
| `src/content/contacts.ts` | Telegram, Instagram, GitHub, email |
| `src/content/stack.ts` | Стек по группам |
| `src/content/visuals.ts` | Геометрия подписей и форм частиц для каждого кейса |
| `src/three/` | Частицы: генераторы форм, шейдеры, слой Canvas (грузится лениво) |
| `src/lib/scenes.ts` | Связь скролла и сцен для 3D |

## Что заполнить

`null` в данных показывает на сайте заглушку `[метрика]` или `[ссылка]`.

**Метрики** (`src/content/projects.ts`, поле `value`):
- FixyCRM: сколько автосервисов подключено, сколько обращений обработано
- Qala Pulse: итог хакатона (место или награда)
- ScreenShelf: число установок
- OneTap: сколько бизнесов используют карточки, сколько собрано отзывов

**Ссылки** (`href: null`):
- Qala Pulse: демо
- AI Tutor: демо (в README репозитория упомянут релиз v5 с моделью, но релиза на GitHub нет; добавьте его или ссылку на демо)
- OneTap: адрес сайта

**Контакты**: email в `src/content/contacts.ts` (сейчас `[email]`).

## Поведение

- Мобилки: 6 000 частиц вместо 15 000, кейсы идут списком без пиннинга.
- `prefers-reduced-motion` и браузеры без WebGL: частиц нет, кейсы без визуалов, манифест сразу подсвечен, бегущая строка стоит.
- Рендер 3D на паузе, когда вкладка скрыта или открыт терминал.
- ⌘K / Ctrl+K открывает терминал: `help`, `open fixycrm`, `lang ru`, `copy tg`, `sudo hire`.
