import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

async function enableMocking() {
  // Part B (E2): VITE_API_MOCKING=false turns MSW off in dev to hit the real backend.
  if (!import.meta.env.DEV || import.meta.env.VITE_API_MOCKING === 'false') {
    return
  }

  const { worker } = await import('./mocks/browser')

  return worker.start()
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})