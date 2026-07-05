import { createInertiaApp } from '@inertiajs/react'
import { createRoot } from 'react-dom/client'
import '../styles/application.css'

void createInertiaApp({
  title: (title) => (title ? `${title} | Rails Scraper Monitor` : 'Rails Scraper Monitor'),
  resolve: (name) => {
    const pages = import.meta.glob('../pages/**/*.tsx', { eager: true })
    const page = pages[`../pages/${name}.tsx`]

    if (!page) {
      throw new Error(`Missing Inertia page: ${name}`)
    }

    return page
  },
  setup({ el, App, props }) {
    createRoot(el).render(<App {...props} />)
  },
})
