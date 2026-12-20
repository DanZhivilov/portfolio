import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { I18nProvider } from './lib/i18n'
import { App } from './App'

/** Build-time render of the English page, so text paints before any JavaScript runs. */
export function render(): string {
  return renderToString(
    <StrictMode>
      <I18nProvider>
        <App />
      </I18nProvider>
    </StrictMode>,
  )
}
