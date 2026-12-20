import type { Localized } from './types'
import { copy } from './copy'

export interface StackGroup {
  id: keyof typeof copy.stack.groups
  title: Localized
  items: readonly string[]
}

const g = copy.stack.groups

export const stackGroups: readonly StackGroup[] = [
  {
    id: 'product',
    title: g.product,
    items: ['TypeScript', 'React 19', 'Next.js', 'Vite', 'Tailwind CSS', 'Three.js / R3F', 'GSAP'],
  },
  {
    id: 'backend',
    title: g.backend,
    items: ['Node.js', 'Python', 'FastAPI', 'SQLite / D1', 'REST APIs', 'Telegram Bot API'],
  },
  {
    id: 'ai',
    title: g.ai,
    items: ['Claude API', 'Gemini API', 'PyTorch', 'Transformers', 'llama.cpp · GGUF', 'Fine-tuning (SFT)', 'NLP classifiers'],
  },
  {
    id: 'apple',
    title: g.apple,
    items: ['Swift', 'SwiftUI', 'Apple Vision', 'Docker', 'Cloudflare Workers', 'Vercel', 'GitHub Actions'],
  },
]
