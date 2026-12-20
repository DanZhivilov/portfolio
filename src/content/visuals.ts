import type { Localized } from './types'

/**
 * Geometry shared by the DOM labels in each case visual and the particle
 * generators, so labels sit exactly on the formations. All values are
 * fractions of the visual box (0..1, y down).
 */

export const kanban = {
  columns: [
    { en: 'Leads', ru: 'Заявки' },
    { en: 'Contacted', ru: 'Связались' },
    { en: 'Estimate', ru: 'Смета' },
    { en: 'In repair', ru: 'В ремонте' },
    { en: 'Visit', ru: 'Визит' },
  ] satisfies Localized[],
  /** Column fill height: a funnel, most signals on the left. */
  heights: [1, 0.84, 0.66, 0.5, 0.36],
  weights: [0.3, 0.25, 0.19, 0.14, 0.12],
  top: 0.1,
  gap: 0.025,
}

export const city = {
  hubs: [
    { id: 'housing', x: 0.68, y: 0.14, label: { en: 'Housing', ru: 'ЖКХ' } },
    { id: 'akimat', x: 0.2, y: 0.34, label: { en: 'Akimat', ru: 'Акимат' } },
    { id: 'roads', x: 0.76, y: 0.68, label: { en: 'Roads', ru: 'Дороги' } },
    { id: 'transport', x: 0.36, y: 0.93, label: { en: 'Transport', ru: 'Транспорт' } },
  ],
  /** River: quadratic curve across the box (start, control, end). */
  river: [
    [0.02, 0.02],
    [0.3, 0.55],
    [0.62, 1.04],
  ] as const,
  request: {
    meta: { en: 'New request · KK', ru: 'Новое обращение · KK' },
    text: 'Жол бұзылған, Торайғыров к-сі',
    route: { en: '→ AI: roads · 0.94', ru: '→ ИИ: дороги · 0.94' },
  },
  caption: { en: 'Pavlodar · routing, illustrative', ru: 'Павлодар · маршрутизация, иллюстрация' },
}

export const tutor = {
  glyph: { x: 0.02, y: 0.08, w: 0.42, h: 0.84 },
  lines: [
    { y: 0.3, len: 0.42, label: { en: 'diagnosis', ru: 'диагноз' } },
    { y: 0.5, len: 0.34, label: { en: '2–4 hints', ru: '2–4 подсказки' } },
    { y: 0.7, len: 0.26, label: { en: 'check question', ru: 'проверочный вопрос' } },
  ],
  linesX: 0.52,
}

export const shelf = {
  cards: [
    { x: 0.1, y: 0.2, w: 0.5, h: 0.34, rot: -9 },
    { x: 0.2, y: 0.28, w: 0.5, h: 0.34, rot: -3 },
    { x: 0.32, y: 0.36, w: 0.5, h: 0.34, rot: 4 },
  ],
  before: 'Screenshot 2026-12-14 at 21.58.41.png',
  after: 'vscode-migration-error.png',
}

export const nfc = {
  card: { x: 0.04, y: 0.3, w: 0.36, h: 0.4 },
  arcs: { cx: 0.44, cy: 0.5, radii: [0.1, 0.18, 0.26] },
  stars: { x: 0.62, y: 0.78, size: 0.06, gap: 0.015 },
  tap: { en: 'tap', ru: 'касание' },
  review: { en: '→ 2GIS review', ru: '→ отзыв в 2ГИС' },
}
