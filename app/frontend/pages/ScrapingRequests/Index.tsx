import { Head, Link } from '@inertiajs/react'
import AppLayout from '../components/AppLayout'
import type { ScrapingRequest } from '@/types'

type IndexProps = {
  scraping_requests: ScrapingRequest[]
}

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('es-GT', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value))

export default function Index({ scraping_requests }: IndexProps) {
  return (
    <AppLayout>
      <Head title="Solicitudes" />

      <section className="page-header">
        <div>
          <h1 className="page-title">Solicitudes de scraping</h1>
          <p className="page-description">
            Registra URLs, encola el trabajo con Solid Queue y revisa los resultados cuando el
            worker termine.
          </p>
        </div>

        <Link href="/scraping_requests/new" className="button">
          Iniciar scraping
        </Link>
      </section>

      <section className="panel">
        {scraping_requests.length === 0 ? (
          <div className="empty-state">Todavia no hay solicitudes de scraping.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>URL</th>
                  <th>Estado</th>
                  <th>Correo</th>
                  <th>Creado</th>
                  <th>Resultado</th>
                </tr>
              </thead>
              <tbody>
                {scraping_requests.map((request) => (
                  <tr key={request.id}>
                    <td className="url-cell">{request.url}</td>
                    <td>
                      <span className={`badge ${request.status}`}>{request.status}</span>
                    </td>
                    <td>{request.user_email}</td>
                    <td>{formatDate(request.created_at)}</td>
                    <td>
                      <Link href={`/scraping_requests/${request.id}`} className="button secondary">
                        Ver
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AppLayout>
  )
}
