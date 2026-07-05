import { Head, Link, useForm } from '@inertiajs/react'
import type { FormEvent } from 'react'
import AppLayout from '../components/AppLayout'
import { RequestForm } from '../components/forms/RequestForm'

type NewProps = {
  errors?: Partial<Record<'url' | 'user_email', string[]>>
  values?: {
    url?: string
    user_email?: string
  }
}

export default function New({ errors = {}, values = {} }: NewProps) {
  const { data, setData, post, processing } = useForm({
    scraping_request: {
      url: values.url ?? '',
      user_email: values.user_email ?? '',
    },
  })

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    post('/scraping_requests')
  }

  return (
    <AppLayout>
      <Head title="Nueva solicitud" />

      <section className="page-header">
        <div>
          <h1 className="page-title">Nueva solicitud</h1>
          <p className="page-description">
            Rails guardara el registro y Solid Queue ejecutara el scraping en segundo plano.
          </p>
        </div>

        <Link href="/" className="button secondary">
          Volver
        </Link>
      </section>

      <section className="panel">
        <RequestForm></RequestForm>
      </section>
    </AppLayout>
  )
}
