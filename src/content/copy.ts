import type { Localized } from './types'

/** Every UI string in both languages. Add a key here and TypeScript asks for both. */
export const copy = {
  meta: {
    title: {
      en: 'Daniil Zhivilov — Full-Stack & AI Developer',
      ru: 'Даниил Живилов — Full-Stack и AI-разработчик',
    },
    description: {
      en: 'Full-Stack & AI developer from Pavlodar, Kazakhstan. Co-founder and Co-CEO of FixyCRM. I build products end to end: from the idea and AI to launch and sales.',
      ru: 'Full-Stack и AI-разработчик из Павлодара. Кофаундер и Co-CEO FixyCRM. Строю продукты от начала до конца: от идеи и ИИ до запуска и продаж.',
    },
  },
  a11y: {
    skip: { en: 'Skip to content', ru: 'Перейти к содержимому' },
    nav: { en: 'Main', ru: 'Основная навигация' },
    menuOpen: { en: 'Open menu', ru: 'Открыть меню' },
    menuClose: { en: 'Close menu', ru: 'Закрыть меню' },
    lang: { en: 'Language', ru: 'Язык' },
    palette: { en: 'Open command terminal', ru: 'Открыть командный терминал' },
    external: { en: 'opens in a new tab', ru: 'откроется в новой вкладке' },
    projectNav: { en: 'Projects', ru: 'Проекты' },
  },
  nav: {
    work: { en: 'Work', ru: 'Работы' },
    about: { en: 'About', ru: 'Обо мне' },
    stack: { en: 'Stack', ru: 'Стек' },
    contact: { en: 'Contact', ru: 'Контакты' },
  },
  preloader: {
    label: { en: 'signals incoming', ru: 'входящие сигналы' },
    done: { en: 'routed', ru: 'доставлено' },
  },
  hero: {
    name: { en: 'Daniil Zhivilov', ru: 'Даниил Живилов' },
    status: { en: 'signals incoming', ru: 'входящие сигналы' },
    routing: { en: 'routing → products', ru: 'маршрут → продукты' },
    location: { en: 'Pavlodar, KZ', ru: 'Павлодар, KZ' },
    available: { en: 'Available for products & collabs', ru: 'Открыт к продуктам и коллаборациям' },
    availableShort: { en: 'Available', ru: 'Открыт к работе' },
    role: { en: 'Full-Stack & AI Developer.', ru: 'Full-Stack и AI-разработчик.' },
    lead: { en: 'I turn noisy signals into products.', ru: 'Превращаю шум сигналов в продукты.' },
    coLabel: { en: 'Co-founder & Co-CEO', ru: 'Кофаундер и Co-CEO' },
    scroll: { en: 'Scroll to route signals', ru: 'Листайте, чтобы проложить маршрут' },
    scrollShort: { en: 'Scroll', ru: 'Вниз' },
    cursor: { en: 'Drag', ru: 'Тяни' },
  },
  manifesto: {
    label: { en: '(01) — Manifesto', ru: '(01) — Манифест' },
    // Kept as word arrays so each word can light up independently; `*` marks the accent word.
    text: {
      en: 'Cities and businesses drown in *signals — leads, requests, taps, questions. I build the systems that route them into products.',
      ru: 'Города и бизнесы тонут в *сигналах — заявки, обращения, касания, вопросы. Я строю системы, которые превращают их в продукты.',
    },
    hint: { en: 'Words light up as you scroll', ru: 'Слова загораются при прокрутке' },
    stepsTitle: { en: 'How I work: one person, the whole route', ru: 'Как я работаю: один человек на весь маршрут' },
    steps: [
      {
        title: { en: 'Idea & product', ru: 'Идея и продукт' },
        text: {
          en: 'I talk to the people with the problem, cut the scope to what matters and design the interface.',
          ru: 'Говорю с теми, у кого проблема, оставляю в объёме главное и проектирую интерфейс.',
        },
      },
      {
        title: { en: 'Code & AI', ru: 'Код и ИИ' },
        text: {
          en: 'Frontend, backend and data in one pair of hands, plus AI where it removes real work: routing, answers, fine-tuned models.',
          ru: 'Фронтенд, бэкенд и данные в одних руках, плюс ИИ там, где он убирает реальную работу: маршрутизация, ответы, дообученные модели.',
        },
      },
      {
        title: { en: 'Launch & sales', ru: 'Запуск и продажи' },
        text: {
          en: 'I ship, put the product in front of customers and sell it myself, so feedback reaches the code the same week.',
          ru: 'Запускаю, показываю продукт клиентам и продаю его сам, поэтому обратная связь попадает в код в ту же неделю.',
        },
      },
    ],
  },
  work: {
    label: { en: '(02) — Selected work', ru: '(02) — Избранные работы' },
    title: { en: 'Five products, from signal to system', ru: 'Пять продуктов: от сигнала до системы' },
    intro: {
      en: 'Each one starts with a pile of scattered inputs and ends as a working system. Flagships first.',
      ru: 'Каждый начинается с кучи разрозненных сигналов и заканчивается работающей системой. Сначала флагманы.',
    },
    caseOf: { en: 'Case', ru: 'Кейс' },
    flagship: { en: 'Flagship', ru: 'Флагман' },
    problem: { en: 'Problem', ru: 'Проблема' },
    solution: { en: 'Solution', ru: 'Решение' },
    role: { en: 'My role', ru: 'Моя роль' },
    stack: { en: 'Stack', ru: 'Стек' },
    result: { en: 'Result', ru: 'Результат' },
    team: { en: 'Team project', ru: 'Командный проект' },
    metricPlaceholder: { en: '[metric]', ru: '[метрика]' },
    linkPlaceholder: { en: '[link]', ru: '[ссылка]' },
  },
  stack: {
    label: { en: '(03) — Stack', ru: '(03) — Стек' },
    title: { en: 'Tools I ship with', ru: 'Чем я делаю продукты' },
    pause: { en: 'Pause the moving list', ru: 'Остановить бегущую строку' },
    play: { en: 'Resume the moving list', ru: 'Запустить бегущую строку' },
    groups: {
      product: { en: 'Product & frontend', ru: 'Продукт и фронтенд' },
      backend: { en: 'Backend & data', ru: 'Бэкенд и данные' },
      ai: { en: 'AI & ML', ru: 'ИИ и ML' },
      apple: { en: 'Apple & infra', ru: 'Apple и инфраструктура' },
    },
  },
  contact: {
    label: { en: '(04) — End of route', ru: '(04) — Конец маршрута' },
    bigA: { en: 'Let’s', ru: 'Давайте' },
    bigB: { en: 'build', ru: 'строить' },
    lead: {
      en: 'Got a noisy problem? Send the signal.',
      ru: 'Есть шумная задача? Отправьте сигнал.',
    },
    primary: { en: 'Write on Telegram', ru: 'Написать в Telegram' },
    copy: { en: 'Copy', ru: 'Копировать' },
    copied: { en: 'Copied', ru: 'Скопировано' },
    copyFailed: { en: 'Copy failed: select the text', ru: 'Не скопировалось: выделите текст' },
    emailLabel: { en: 'Email', ru: 'Почта' },
    emailPlaceholder: { en: '[email]', ru: '[email]' },
    response: {
      en: 'I usually reply within a day.',
      ru: 'Обычно отвечаю в течение дня.',
    },
    localTime: { en: 'Local time', ru: 'Местное время' },
    built: { en: 'Built with R3F · GSAP · Lenis', ru: 'Сделано на R3F · GSAP · Lenis' },
    rights: { en: 'Daniil Zhivilov', ru: 'Даниил Живилов' },
    paletteHint: { en: 'Press ⌘K for the terminal', ru: 'Нажмите ⌘K, чтобы открыть терминал' },
  },
  palette: {
    title: { en: 'Signal terminal', ru: 'Терминал сигналов' },
    placeholder: { en: 'Type a command…', ru: 'Введите команду…' },
    empty: { en: 'No such command. Try “help”.', ru: 'Нет такой команды. Попробуйте «help».' },
    hint: { en: '↑↓ to move · Enter to run · Esc to close', ru: '↑↓ выбор · Enter запуск · Esc закрыть' },
    commands: {
      work: { en: 'Go to selected work', ru: 'Перейти к работам' },
      about: { en: 'Go to manifesto', ru: 'Перейти к манифесту' },
      stack: { en: 'Go to stack', ru: 'Перейти к стеку' },
      contact: { en: 'Go to contacts', ru: 'Перейти к контактам' },
      open: { en: 'Open case', ru: 'Открыть кейс' },
      lang: { en: 'Switch language', ru: 'Сменить язык' },
      copyTg: { en: 'Copy Telegram handle', ru: 'Скопировать Telegram' },
      telegram: { en: 'Message me on Telegram', ru: 'Написать в Telegram' },
      github: { en: 'Open GitHub', ru: 'Открыть GitHub' },
      instagram: { en: 'Open Instagram', ru: 'Открыть Instagram' },
      whoami: { en: 'Who is this?', ru: 'Кто это?' },
      hire: { en: 'Hire me (requires sudo)', ru: 'Нанять (нужен sudo)' },
      help: { en: 'List commands', ru: 'Список команд' },
    },
    whoami: {
      en: 'daniil — full-stack & ai developer · pavlodar, kz · co-ceo @ fixycrm',
      ru: 'daniil — full-stack и ai-разработчик · павлодар, kz · co-ceo @ fixycrm',
    },
    hire: {
      en: 'permission granted. opening telegram…',
      ru: 'доступ разрешён. открываю telegram…',
    },
    help: {
      en: 'commands: work, about, stack, contact, open <project>, lang, copy tg, whoami, sudo hire',
      ru: 'команды: work, about, stack, contact, open <проект>, lang, copy tg, whoami, sudo hire',
    },
    copied: { en: 'copied @DanZhivilov', ru: 'скопировано: @DanZhivilov' },
  },
} as const

/** Narrowing helper used by `t()`; any leaf of `copy` is a Localized string. */
export type CopyLeaf = Localized
