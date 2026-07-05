export type ScrapingStatus = 'pending' | 'running' | 'completed' | 'failed'

export type ScrapingRequest = {
  id: number
  url: string
  status: ScrapingStatus
  title: string | null
  description: string | null
  links_count: number | null
  error_message: string | null
  started_at: string | null
  finished_at: string | null
  created_at: string
  user_email: string
  duration_in_seconds: number | null
}

export type Flash = {
  notice?: string | null
  alert?: string | null
}

export type PageProps = {
  flash?: Flash
}
