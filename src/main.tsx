import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/ultra'
import '@fontsource/barlow-condensed/500.css'
import '@fontsource/barlow-condensed/700.css'
// Hebrew glyphs: Ultra and Barlow Condensed have none, so these fill in per character
import '@fontsource/suez-one'
import '@fontsource/assistant/500.css'
import '@fontsource/assistant/700.css'
import './index.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
