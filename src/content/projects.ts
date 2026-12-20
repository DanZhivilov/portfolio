import type { Project } from './types'

/**
 * Top-5 projects, in display order. Sources: the GitHub READMEs of each repo
 * and the FixyCRM product docs. `null` metrics and links are placeholders
 * to fill in: see README → "To fill in".
 */
export const projects: readonly Project[] = [
  {
    id: 'fixycrm',
    name: 'FixyCRM',
    shape: 'kanban',
    flagship: true,
    kind: { en: 'SaaS · auto repair shops', ru: 'SaaS · автосервисы' },
    tagline: {
      en: 'A CRM for independent auto repair shops in Kazakhstan and Belarus. Leads stop getting lost: every request turns into a visit.',
      ru: 'CRM для независимых автосервисов Казахстана и Беларуси. Обращения больше не теряются: каждое превращается в визит.',
    },
    problem: {
      en: 'Requests are scattered across calls, WhatsApp and notebooks, and customers rarely come back after the first repair.',
      ru: 'Обращения разбросаны по звонкам, WhatsApp и блокнотам, а клиенты редко возвращаются после первого ремонта.',
    },
    solution: {
      en: 'One history from the first message to the next service: bookings, work orders, stock and payments, an AI manager for routine questions, the shop’s own Telegram bot and reviews on 2GIS.',
      ru: 'Одна история от первого сообщения до следующего ТО: записи, заказ-наряды, склад и оплаты, ИИ-менеджер для типовых вопросов, свой Telegram-бот сервиса и отзывы в 2ГИС.',
    },
    role: {
      en: 'Co-founder & Co-CEO: product, architecture, interface design, development and sales.',
      ru: 'Кофаундер и Co-CEO: продукт, архитектура, дизайн интерфейса, разработка и продажи.',
    },
    team: null,
    stack: ['React 19', 'TypeScript', 'Vite', 'Node.js', 'SQLite / D1', 'Claude API', 'Telegram Bot API'],
    metrics: [
      { value: null, label: { en: 'shops connected', ru: 'автосервисов подключено' } },
      { value: null, label: { en: 'requests processed', ru: 'обращений обработано' } },
    ],
    links: [{ kind: 'site', label: { en: 'fixycrm.app', ru: 'fixycrm.app' }, href: 'https://fixycrm.app' }],
    privateNote: { en: 'Source is closed: commercial product', ru: 'Код закрыт: коммерческий продукт' },
  },
  {
    id: 'qala-pulse',
    name: 'Qala Pulse',
    shape: 'city',
    flagship: true,
    kind: { en: 'GovTech · AI', ru: 'GovTech · ИИ' },
    tagline: {
      en: 'An AI platform for city feedback, built for the Pavlodar akimat. Resident requests are classified and routed to the right department automatically.',
      ru: 'ИИ-платформа обратной связи города, сделанная для акимата Павлодара. Обращения жителей сами классифицируются и уходят в нужный отдел.',
    },
    problem: {
      en: 'Residents report problems everywhere: news comments, messengers, official accounts. Messages get lost, duplicated or reach the right department too late.',
      ru: 'Жители пишут о проблемах везде: в комментариях к новостям, мессенджерах, официальных аккаунтах. Сообщения теряются, дублируются или доходят до нужного отдела слишком поздно.',
    },
    solution: {
      en: 'Collects posts and requests from RSS, a Telegram bot and file imports. Gemini routes each one to one of 11 departments with a confidence score, rates sentiment and urgency, groups issues on a city map and tracks every request until the resident gets a reply.',
      ru: 'Собирает посты и обращения из RSS, Telegram-бота и импорта файлов. Gemini направляет каждое в один из 11 отделов с оценкой уверенности, определяет тональность и срочность, группирует проблемы на карте города и ведёт обращение до ответа жителю.',
    },
    role: {
      en: 'Backend development: API, data pipeline and integrations.',
      ru: 'Бэкенд-разработка: API, обработка данных и интеграции.',
    },
    team: {
      en: 'Team “legion” · Pavlodar AI Hackathon Fest 2026',
      ru: 'Команда «legion» · Pavlodar AI Hackathon Fest 2026',
    },
    stack: ['Python', 'SQLite', 'Gemini API', 'Telegram Bot API', 'Leaflet', 'Docker'],
    metrics: [
      { value: '11', label: { en: 'city departments in routing', ru: 'отделов города в маршрутизации' } },
      { value: 'RU · KK · EN', label: { en: 'interface languages', ru: 'языка интерфейса' } },
      { value: null, label: { en: 'hackathon result', ru: 'итог хакатона' } },
    ],
    links: [
      {
        kind: 'repo',
        label: { en: 'Repository', ru: 'Репозиторий' },
        href: 'https://github.com/DanZhivilov/qala-pulse',
      },
      { kind: 'demo', label: { en: 'Demo', ru: 'Демо' }, href: null },
    ],
    privateNote: null,
  },
  {
    id: 'ai-tutor',
    name: 'AI Tutor',
    shape: 'question',
    flagship: false,
    kind: { en: 'EdTech · local LLM', ru: 'EdTech · локальная LLM' },
    tagline: {
      en: 'An offline AI tutor that explains the student’s mistake with hints and never gives away the answer.',
      ru: 'Офлайн ИИ-репетитор: объясняет ошибку ученика подсказками и никогда не выдаёт готовый ответ.',
    },
    problem: {
      en: 'A ready answer teaches nothing, and large models need a GPU and an internet connection that a school classroom often doesn’t have.',
      ru: 'Готовый ответ ничему не учит, а большим моделям нужны видеокарта и интернет, которых в школьном классе часто нет.',
    },
    solution: {
      en: 'A fine-tuned Qwen3.5-0.8B returns a diagnosis of the mistake, 2–4 hints and a check question. It runs on a regular CPU in about three seconds, in Russian and Kazakh, across math, physics, chemistry and CS.',
      ru: 'Дообученная Qwen3.5-0.8B возвращает диагноз ошибки, 2–4 подсказки и проверочный вопрос. Работает на обычном процессоре примерно за три секунды, на русском и казахском, по математике, физике, химии и информатике.',
    },
    role: {
      en: 'Model training: the SFT pipeline on Kaggle GPUs, data and hyperparameter experiments, GGUF build and CPU benchmarks.',
      ru: 'Обучение модели: SFT-пайплайн на GPU Kaggle, эксперименты с данными и гиперпараметрами, сборка GGUF и бенчмарки на CPU.',
    },
    team: {
      en: 'Team of three · “AI for Education” hackathon, Dec 2026',
      ru: 'Команда из трёх человек · хакатон «AI for Education», декабрь 2026',
    },
    stack: ['Python', 'PyTorch', 'Transformers', 'llama.cpp', 'FastAPI', 'Docker'],
    metrics: [
      { value: '3.0 s', label: { en: 'average answer on 4 CPU cores', ru: 'средний ответ на 4 ядрах CPU' } },
      { value: '0%', label: { en: 'answer leaks', ru: 'утечек ответа' } },
      { value: '20 → 52', label: { en: 'score on unseen topics', ru: 'балл на новых темах' } },
    ],
    links: [
      {
        kind: 'repo',
        label: { en: 'Repository', ru: 'Репозиторий' },
        href: 'https://github.com/DanZhivilov/ai-tutor-qwen',
      },
      { kind: 'demo', label: { en: 'Demo', ru: 'Демо' }, href: null },
    ],
    privateNote: null,
  },
  {
    id: 'screenshelf',
    name: 'ScreenShelf',
    shape: 'shelf',
    flagship: false,
    kind: { en: 'macOS app', ru: 'Приложение для macOS' },
    tagline: {
      en: 'A macOS menu-bar app that gives every screenshot a meaningful name and keeps it on a floating Liquid Glass shelf.',
      ru: 'Приложение в строке меню macOS: даёт каждому скриншоту понятное имя и держит его на плавающей полке в стиле Liquid Glass.',
    },
    problem: {
      en: 'The desktop fills up with “Screenshot 2026-12-14 at 21.58.41.png”, and the one you need is impossible to find or share quickly.',
      ru: 'Рабочий стол забит файлами «Снимок экрана 2026-12-14 в 21.58.41.png», и нужный не найти и не отправить быстро.',
    },
    solution: {
      en: 'On-device OCR names each shot from its text and the app it was taken in, keeping card numbers and phones out of file names. The shelf pops up right away: drag into Telegram, pin, stitch or search by text.',
      ru: 'Распознавание текста на устройстве называет снимок по его содержимому и приложению, не пропуская в имя номера карт и телефоны. Полка всплывает сразу: перетащить в Telegram, закрепить, склеить или найти по тексту.',
    },
    role: {
      en: 'Solo project: idea, design, Swift development and releases.',
      ru: 'Сольный проект: идея, дизайн, разработка на Swift и релизы.',
    },
    team: null,
    stack: ['Swift', 'SwiftUI', 'Apple Vision', 'AppKit'],
    metrics: [
      { value: '1.4 MB', label: { en: 'app size', ru: 'размер приложения' } },
      { value: '0%', label: { en: 'CPU when idle', ru: 'CPU в простое' } },
      { value: null, label: { en: 'installs', ru: 'установок' } },
    ],
    links: [
      {
        kind: 'repo',
        label: { en: 'Repository', ru: 'Репозиторий' },
        href: 'https://github.com/DanZhivilov/ScreenShelf',
      },
      {
        kind: 'download',
        label: { en: 'Latest release', ru: 'Последний релиз' },
        href: 'https://github.com/DanZhivilov/ScreenShelf/releases/latest',
      },
    ],
    privateNote: null,
  },
  {
    id: 'onetap',
    name: 'OneTap',
    shape: 'nfc',
    flagship: false,
    kind: { en: 'NFC · local business', ru: 'NFC · локальный бизнес' },
    tagline: {
      en: 'NFC cards that send customers straight to a business’s reviews in 2GIS with a single tap.',
      ru: 'NFC-карточки, которые одним касанием телефона отправляют клиента прямо к отзывам о бизнесе в 2ГИС.',
    },
    problem: {
      en: 'Happy customers rarely leave reviews: finding the company in 2GIS and opening the review form takes too many steps.',
      ru: 'Довольные клиенты редко оставляют отзывы: найти компанию в 2ГИС и открыть форму отзыва слишком долго.',
    },
    solution: {
      en: 'A card at the counter: tap it with a phone and the review page opens. The website presents the product, shows pricing and collects leads.',
      ru: 'Карточка на кассе: поднёс телефон, и открылась страница отзыва. Сайт показывает продукт, цены и собирает заявки.',
    },
    role: {
      en: 'The website end to end: design, development, SEO and deployment on Cloudflare Workers.',
      ru: 'Сайт под ключ: дизайн, разработка, SEO и выкладка на Cloudflare Workers.',
    },
    team: null,
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'Cloudflare Workers', 'D1 · R2'],
    metrics: [
      { value: null, label: { en: 'businesses using the cards', ru: 'бизнесов с карточками' } },
      { value: null, label: { en: 'reviews collected', ru: 'собрано отзывов' } },
    ],
    links: [
      {
        kind: 'repo',
        label: { en: 'Repository', ru: 'Репозиторий' },
        href: 'https://github.com/DanZhivilov/onetap-website',
      },
      { kind: 'site', label: { en: 'Website', ru: 'Сайт' }, href: null },
    ],
    privateNote: null,
  },
]

