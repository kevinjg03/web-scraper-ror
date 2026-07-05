import { Head, Link, router } from '@inertiajs/react'
import AppLayout from '../components/AppLayout'
import type { ScrapingRequest } from '@/types'

type ShowProps = {
  scraping_request: ScrapingRequest
}

const formatDateTime = (value: string | null) => {
  if (!value) return 'Pendiente'

  return new Intl.DateTimeFormat('es-GT', {
    dateStyle: 'medium',
    timeStyle: 'medium',
  }).format(new Date(value))
}

export default function Show({ scraping_request }: ShowProps) {
  const refresh = () => {
    router.reload({ only: ['scraping_request'] })
  }

  return (
    <AppLayout>
      <Head title={`Solicitud #${scraping_request.id}`} />

      <section className="page-header">
        <div>
          <h1 className="page-title">Solicitud #{scraping_request.id}</h1>
          <p className="page-description">
            Estado actual:{' '}
            <span className={`badge ${scraping_request.status}`}>{scraping_request.status}</span>
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="button secondary" type="button" onClick={refresh}>
            Refrescar
          </button>
          <Link href="/" className="button secondary">
            Volver
          </Link>
        </div>
      </section>

      <section className="panel">
        <div className="details-grid">
          <div className="detail full">
            <span className="detail-label">URL</span>
            <span className="detail-value url-cell">{scraping_request.url}</span>
          </div>

          <div className="detail">
            <span className="detail-label">Correo</span>
            <span className="detail-value">{scraping_request.user_email}</span>
          </div>

          <div className="detail">
            <span className="detail-label">Enlaces encontrados</span>
            <span className="detail-value">{scraping_request.links_count ?? 'Pendiente'}</span>
          </div>

          <div className="detail">
            <span className="detail-label">Inicio</span>
            <span className="detail-value">{formatDateTime(scraping_request.started_at)}</span>
          </div>

          <div className="detail">
            <span className="detail-label">Finalizacion</span>
            <span className="detail-value">{formatDateTime(scraping_request.finished_at)}</span>
          </div>

          <div className="detail">
            <span className="detail-label">Duracion</span>
            <span className="detail-value">
              {scraping_request.duration_in_seconds
                ? `${scraping_request.duration_in_seconds} segundos`
                : 'Pendiente'}
            </span>
          </div>

          <div className="detail full">
            <span className="detail-label">Titulo</span>
            <span className="detail-value">{scraping_request.title || 'No encontrado'}</span>
          </div>

          <div className="detail full">
            <span className="detail-label">Descripcion</span>
            <span className="detail-value">
              {scraping_request.description || 'No encontrada'}
            </span>
          </div>

          {scraping_request.error_message ? (
            <div className="detail full">
              <span className="detail-label">Error</span>
              <span className="detail-value">{scraping_request.error_message}</span>
            </div>
          ) : null}
        </div>
      </section>
    </AppLayout>
  )
}
