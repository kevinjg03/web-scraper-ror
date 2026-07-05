import { Link, usePage } from '@inertiajs/react'
import type { ReactNode } from 'react'
import type { PageProps } from '@/types'

type AppLayoutProps = {
  children: ReactNode
}

export default function AppLayout({ children }: AppLayoutProps) {
  const { flash } = usePage<PageProps>().props

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand">
            <span className="brand-title">Rails Scraper Monitor</span>
            <span className="brand-subtitle">Rails + Vite + Inertia + React + Solid Queue</span>
          </Link>

          <Link href="/scraping_requests/new" className="button secondary">
            Nueva solicitud
          </Link>
        </div>
      </header>

      <main className="page">
        {flash?.notice ? <div className="flash">{flash.notice}</div> : null}
        {children}
      </main>
    </div>
  )
}
