# Guia Paso A Paso: Rails Scraper Monitor

Esta guia documenta como replicar desde cero el proyecto de clase:

```txt
Rails + SQLite + Vite + Inertia + React + TSX + Solid Queue + Action Mailer
```

La aplicacion permite registrar una URL, guardar una `ScrapingRequest`, encolar
un job con Solid Queue, ejecutar scraping en segundo plano con Nokogiri y enviar
un correo al finalizar.

## 1. Preparar El Ambiente Con mise

Primero fija el runtime del proyecto. En este proyecto usamos `mise` para Node y
`.ruby-version` para Ruby.

```bash
mise --version
ruby -v
node -v
```

Crea `.mise.toml`:

```toml
[tools]
node = "24.14.1"
```

Crea `.ruby-version`:

```txt
ruby-4.0.3
```

Confia la configuracion local de `mise`:

```bash
mise trust
```

Instala las herramientas declaradas:

```bash
mise install
```

Verifica:

```bash
mise current
mise exec -- node -v
ruby -v
```

### Error Encontrado: mise No Confia En .mise.toml

Mensaje:

```txt
Config files in .mise.toml are not trusted.
Trust them with `mise trust`.
```

Solucion:

```bash
mise trust
mise install
```

### Error Encontrado: mise No Puede Descargar Node

Mensaje parecido:

```txt
error sending request for url (https://nodejs.org/dist/index.json)
```

Esto ocurre si el entorno bloquea red. Solucion: permitir red y repetir:

```bash
mise install
```

### Error Encontrado: Ruby De mise No Compila Gems En Windows

En Windows puede aparecer:

```txt
The compiler failed to generate an executable file.
You have to install development tools first.
```

En este proyecto se resolvio usando Ruby del sistema, que ya funcionaba, y
dejando `mise` solo para Node.

Deja `.mise.toml` asi:

```toml
[tools]
node = "24.14.1"
```

Y conserva `.ruby-version`:

```txt
ruby-4.0.3
```

## 2. Crear El Proyecto Rails Con SQLite

Desde una carpeta vacia:

```bash
rails new . --database=sqlite3 --skip-jbuilder --skip-action-text --skip-active-storage
```

Usamos SQLite para que la clase no dependa de instalar PostgreSQL. El foco es
Solid Queue, jobs, mailers e Inertia.

Si accidentalmente creaste el proyecto con PostgreSQL, cambia el Gemfile:

```ruby
gem "sqlite3", ">= 2.1"
```

Y reemplaza `config/database.yml` con una configuracion SQLite como:

```yml
default: &default
  adapter: sqlite3
  pool: <%= ENV.fetch("RAILS_MAX_THREADS") { 5 } %>
  timeout: 5000

development:
  primary:
    <<: *default
    database: storage/development.sqlite3
  cache:
    <<: *default
    database: storage/development_cache.sqlite3
    migrations_paths: db/cache_migrate
  queue:
    <<: *default
    database: storage/development_queue.sqlite3
    migrations_paths: db/queue_migrate
  cable:
    <<: *default
    database: storage/development_cable.sqlite3
    migrations_paths: db/cable_migrate

test:
  primary:
    <<: *default
    database: storage/test.sqlite3
  cache:
    <<: *default
    database: storage/test_cache.sqlite3
    migrations_paths: db/cache_migrate
  queue:
    <<: *default
    database: storage/test_queue.sqlite3
    migrations_paths: db/queue_migrate
  cable:
    <<: *default
    database: storage/test_cable.sqlite3
    migrations_paths: db/cable_migrate

production:
  primary:
    <<: *default
    database: storage/production.sqlite3
  cache:
    <<: *default
    database: storage/production_cache.sqlite3
    migrations_paths: db/cache_migrate
  queue:
    <<: *default
    database: storage/production_queue.sqlite3
    migrations_paths: db/queue_migrate
  cable:
    <<: *default
    database: storage/production_cable.sqlite3
    migrations_paths: db/cable_migrate
```

Instala gems:

```bash
bundle install
```

## 3. Agregar Gems Del Proyecto

En `Gemfile`, agrega:

```ruby
gem "vite_rails"
gem "inertia_rails"
gem "nokogiri"
gem "solid_queue"
```

Rails 8 ya puede traer `solid_queue`, `solid_cache` y `solid_cable`, pero es
importante confirmar que `solid_queue` exista porque sera el backend de Active
Job.

Instala:

```bash
bundle install
```

## 4. Instalar Vite

Ejecuta:

```bash
bundle exec vite install
```

Esto crea:

```txt
config/vite.json
vite.config.ts
app/frontend/entrypoints/application.js
Procfile.dev
```

Luego prepara `package.json` para React, Inertia y TypeScript:

```json
{
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --host 0.0.0.0",
    "build": "vite build",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@inertiajs/react": "^2.3.0",
    "@vitejs/plugin-react": "^5.1.1",
    "vite": "^7.2.7",
    "vite-plugin-ruby": "^5.2.0",
    "typescript": "^5.9.3",
    "react": "^19.2.3",
    "react-dom": "^19.2.3"
  },
  "devDependencies": {
    "@types/react": "^19.2.7",
    "@types/react-dom": "^19.2.3"
  }
}
```

Instala paquetes JS:

```bash
yarn.cmd install
```

### Error Encontrado: yarn.ps1 Bloqueado En Windows

Mensaje:

```txt
No se puede cargar el archivo yarn.ps1 porque la ejecucion de scripts esta deshabilitada
```

Solucion rapida: usa `yarn.cmd` en lugar de `yarn`.

```bash
yarn.cmd install
yarn.cmd typecheck
yarn.cmd build
```

### Error Encontrado: vite-plugin-ruby Incompatible

Mensaje:

```txt
vite-plugin-ruby@^5.1.1 might not be compatible with vite_ruby-3.10.2
```

Solucion: usar la version que espera `vite_ruby`.

Puedes consultarla con:

```bash
bundle exec ruby -e "require 'vite_ruby'; puts ViteRuby::DEFAULT_PLUGIN_VERSION"
```

En este proyecto fue:

```txt
^5.2.0
```

Corrige `package.json`:

```json
"vite-plugin-ruby": "^5.2.0"
```

Reinstala:

```bash
yarn.cmd install
```

## 5. Configurar Vite Para React

Edita `vite.config.ts`:

```ts
import { defineConfig } from 'vite'
import RubyPlugin from 'vite-plugin-ruby'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    RubyPlugin(),
    react(),
  ],
  resolve: {
    alias: {
      '@': '/app/frontend',
    },
  },
})
```

Crea `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["DOM", "DOM.Iterable", "ES2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "baseUrl": ".",
    "paths": {
      "@/*": ["app/frontend/*"]
    }
  },
  "include": ["app/frontend/**/*.ts", "app/frontend/**/*.tsx"]
}
```

Crea `app/frontend/vite-env.d.ts`:

```ts
/// <reference types="vite/client" />
```

## 6. Configurar Inertia En Rails

Crea `config/initializers/inertia_rails.rb`:

```ruby
# frozen_string_literal: true

InertiaRails.configure do |config|
  config.version = ViteRuby.digest
  config.encrypt_history = true
  config.always_include_errors_hash = true
  config.use_script_element_for_initial_page = true
  config.use_data_inertia_head_attribute = true
end
```

Actualiza `app/controllers/application_controller.rb`:

```ruby
class ApplicationController < ActionController::Base
  inertia_share flash: -> {
    {
      notice: flash.notice,
      alert: flash.alert
    }
  }

  allow_browser versions: :modern
end
```

Importante: si Rails genero esta linea por importmap, quitale:

```ruby
stale_when_importmap_changes
```

### Error Encontrado: stale_when_importmap_changes Sin Importmap

Si quitaste `importmap-rails`, esa llamada puede romper el boot porque pertenece
al stack anterior. Solucion: eliminarla de `ApplicationController`.

## 7. Configurar Layout Para Inertia

Edita `app/views/layouts/application.html.erb`:

```erb
<!DOCTYPE html>
<html>
  <head>
    <title><%= content_for(:title) || "Rails Scraper Monitor" %></title>
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <%= csrf_meta_tags %>
    <%= csp_meta_tag %>
    <%= inertia_ssr_head %>

    <%= vite_client_tag %>
    <%= vite_typescript_tag "application.tsx" %>
  </head>

  <body>
    <%= inertia_root %>
  </body>
</html>
```

## 8. Crear El Modelo ScrapingRequest

Genera el modelo:

```bash
bundle exec rails generate model ScrapingRequest \
  url:string \
  status:string \
  title:string \
  description:text \
  links_count:integer \
  error_message:text \
  started_at:datetime \
  finished_at:datetime \
  user_email:string
```

Ajusta la migracion para defaults e indices:

```ruby
class CreateScrapingRequests < ActiveRecord::Migration[8.1]
  def change
    create_table :scraping_requests do |t|
      t.string :url, null: false
      t.string :status, null: false, default: "pending"
      t.string :title
      t.text :description
      t.integer :links_count
      t.text :error_message
      t.datetime :started_at
      t.datetime :finished_at
      t.string :user_email, null: false

      t.timestamps
    end

    add_index :scraping_requests, :status
    add_index :scraping_requests, :created_at
  end
end
```

Modelo:

```ruby
class ScrapingRequest < ApplicationRecord
  STATUSES = %w[pending running completed failed].freeze

  validates :url, presence: true
  validates :user_email, presence: true
  validates :status, inclusion: { in: STATUSES }
  validate :url_must_use_http

  before_validation :set_default_status, on: :create

  def duration_in_seconds
    return nil unless started_at && finished_at

    (finished_at - started_at).round(2)
  end

  private

  def set_default_status
    self.status ||= "pending"
  end

  def url_must_use_http
    return if url.blank?

    uri = URI.parse(url)
    return if uri.is_a?(URI::HTTP) && uri.host.present?

    errors.add(:url, "debe comenzar con http:// o https://")
  rescue URI::InvalidURIError
    errors.add(:url, "no es una URL valida")
  end
end
```

## 9. Crear Controller Y Rutas

Genera:

```bash
bundle exec rails generate controller ScrapingRequests index show new create
```

Configura rutas:

```ruby
Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  resources :scraping_requests, only: [:index, :show, :new, :create]

  root "scraping_requests#index"
end
```

Controller:

```ruby
class ScrapingRequestsController < ApplicationController
  def index
    scraping_requests = ScrapingRequest.order(created_at: :desc)

    render inertia: {
      component: "ScrapingRequests/Index",
      props: {
        scraping_requests: scraping_requests.map { |request| serialize_scraping_request(request) }
      }
    }
  end

  def show
    scraping_request = ScrapingRequest.find(params[:id])

    render inertia: {
      component: "ScrapingRequests/Show",
      props: {
        scraping_request: serialize_scraping_request(scraping_request)
      }
    }
  end

  def new
    render inertia: {
      component: "ScrapingRequests/New",
      props: {
        errors: {}
      }
    }
  end

  def create
    scraping_request = ScrapingRequest.new(scraping_request_params)

    if scraping_request.save
      ScrapeWebsiteJob.perform_later(scraping_request.id)

      redirect_to scraping_request_path(scraping_request),
        notice: "Solicitud creada. El scraping se ejecutara en segundo plano."
    else
      render inertia: {
        component: "ScrapingRequests/New",
        props: {
          errors: scraping_request.errors.to_hash(true),
          values: scraping_request.slice(:url, :user_email)
        }
      }, status: :unprocessable_entity
    end
  end

  private

  def scraping_request_params
    params.require(:scraping_request).permit(:url, :user_email)
  end

  def serialize_scraping_request(scraping_request)
    scraping_request.as_json(
      only: [
        :id,
        :url,
        :status,
        :title,
        :description,
        :links_count,
        :error_message,
        :user_email,
        :started_at,
        :finished_at,
        :created_at
      ],
      methods: [:duration_in_seconds]
    )
  end
end
```

## 10. Crear El Job De Scraping

Genera:

```bash
bundle exec rails generate job ScrapeWebsite
```

Implementa:

```ruby
require "net/http"
require "nokogiri"

class ScrapeWebsiteJob < ApplicationJob
  queue_as :scraping

  retry_on Net::OpenTimeout, Net::ReadTimeout, wait: 10.seconds, attempts: 3
  discard_on ActiveRecord::RecordNotFound

  def perform(scraping_request_id)
    scraping_request = ScrapingRequest.find(scraping_request_id)

    scraping_request.update!(
      status: "running",
      started_at: Time.current,
      error_message: nil
    )

    html = fetch_html(scraping_request.url)
    document = Nokogiri::HTML(html)

    scraping_request.update!(
      status: "completed",
      title: document.at("title")&.text&.strip,
      description: document.at('meta[name="description"]')&.[]("content"),
      links_count: document.css("a[href]").count,
      finished_at: Time.current
    )

    ScrapingRequestMailer
      .with(scraping_request: scraping_request)
      .completed
      .deliver_later
  rescue StandardError => error
    scraping_request&.update!(
      status: "failed",
      error_message: error.message,
      finished_at: Time.current
    )

    ScrapingRequestMailer
      .with(scraping_request: scraping_request)
      .failed
      .deliver_later if scraping_request

    raise error
  end

  private

  def fetch_html(url)
    uri = URI.parse(url)
    response = Net::HTTP.get_response(uri)

    raise "HTTP request failed with status #{response.code}" unless response.is_a?(Net::HTTPSuccess)

    response.body
  end
end
```

## 11. Crear Mailer

Genera:

```bash
bundle exec rails generate mailer ScrapingRequestMailer completed failed
```

Mailer:

```ruby
class ScrapingRequestMailer < ApplicationMailer
  default from: "no-reply@scraper-monitor.test"

  def completed
    @scraping_request = params[:scraping_request]

    mail(
      to: @scraping_request.user_email,
      subject: "Tu scraping finalizo correctamente"
    )
  end

  def failed
    @scraping_request = params[:scraping_request]

    mail(
      to: @scraping_request.user_email,
      subject: "Tu scraping fallo"
    )
  end
end
```

Vista HTML de completado:

```erb
<h1>Scraping finalizado</h1>

<p>La URL analizada fue:</p>

<p>
  <strong><%= @scraping_request.url %></strong>
</p>

<p>Resultados:</p>

<ul>
  <li>Titulo: <%= @scraping_request.title.presence || "No encontrado" %></li>
  <li>Descripcion: <%= @scraping_request.description.presence || "No encontrada" %></li>
  <li>Cantidad de enlaces: <%= @scraping_request.links_count || 0 %></li>
</ul>
```

Vista HTML de fallo:

```erb
<h1>El scraping fallo</h1>

<p>No se pudo analizar la URL:</p>

<p>
  <strong><%= @scraping_request.url %></strong>
</p>

<p>Error:</p>

<p>
  <%= @scraping_request.error_message.presence || "No se registro un mensaje de error." %>
</p>
```

## 12. Configurar Solid Queue

Instala archivos de Solid Queue:

```bash
bundle exec rails solid_queue:install
```

Esto genera:

```txt
config/queue.yml
config/recurring.yml
db/queue_schema.rb
bin/jobs
```

En `config/environments/development.rb`:

```ruby
config.active_job.queue_adapter = :solid_queue
config.solid_queue.connects_to = { database: { writing: :queue } }
```

En `config/environments/test.rb`:

```ruby
config.active_job.queue_adapter = :solid_queue
config.solid_queue.connects_to = { database: { writing: :queue } }
```

Prepara base de datos principal:

```bash
bundle exec rails db:prepare
```

Carga el schema de la base de queue:

```bash
bundle exec rails db:schema:load:queue
```

Para test:

```bash
set RAILS_ENV=test
bundle exec rails db:schema:load:queue
```

En PowerShell:

```powershell
$env:RAILS_ENV="test"
bundle exec rails db:schema:load:queue
Remove-Item Env:\RAILS_ENV
```

### Error Encontrado: solid_queue_processes No Existe

Mensaje:

```txt
Could not find table 'solid_queue_processes'
```

Causas comunes:

1. No se cargo `db/queue_schema.rb`.
2. Solid Queue esta buscando sus tablas en la base `primary` en vez de `queue`.

Solucion:

```bash
bundle exec rails db:schema:load:queue
```

Y confirmar:

```ruby
config.solid_queue.connects_to = { database: { writing: :queue } }
```

en `development.rb` y `test.rb`.

## 13. Resolver Solid Queue En Windows

En Windows encontramos tres detalles.

### Error 1: bin/jobs Da Acceso Denegado

Mensaje:

```txt
Error al ejecutar el programa 'jobs': Acceso denegado
```

Solucion: ejecutar el script con Ruby:

```bash
ruby bin/jobs
```

Por eso `Procfile.dev` queda asi:

```txt
web: bin/rails s
vite: bin/vite dev
jobs: ruby bin/jobs
```

### Error 2: SIGQUIT No Existe En Windows

Mensaje:

```txt
unsupported signal 'SIGQUIT'
```

Solucion: crear `config/initializers/solid_queue_windows_signals.rb`:

```ruby
# frozen_string_literal: true

if Gem.win_platform?
  require "solid_queue/supervisor/signals"

  SolidQueue::Supervisor::Signals.module_eval do
    private

    def register_signal_handlers
      SolidQueue::Supervisor::Signals::SIGNALS.each do |signal|
        trap(signal) do
          signal_queue << signal
          interrupt
        end
      rescue ArgumentError
        next
      end
    end

    def restore_default_signal_handlers
      SolidQueue::Supervisor::Signals::SIGNALS.each do |signal|
        trap(signal, :DEFAULT)
      rescue ArgumentError
        next
      end
    end
  end
end
```

Esto ignora las senales que Ruby en Windows no soporta.

### Error 3: fork No Existe En Windows

Mensaje:

```txt
fork() function is unimplemented on this machine
```

Solucion: en `bin/jobs`, antes de cargar Rails:

```ruby
ENV["SOLID_QUEUE_SUPERVISOR_MODE"] ||= "async" if Gem.win_platform?
```

Archivo completo:

```ruby
#!/usr/bin/env ruby

ENV["SOLID_QUEUE_SUPERVISOR_MODE"] ||= "async" if Gem.win_platform?

require_relative "../config/environment"
require "solid_queue/cli"

SolidQueue::Cli.start(ARGV)
```

Esto le dice a Solid Queue que en Windows use modo `async` en vez de `fork`.

## 14. Configurar Mailtrap

En `config/environments/development.rb`:

```ruby
mailtrap_user = Rails.application.credentials.dig(:mailtrap, :user_name) || ENV["MAILTRAP_USER_NAME"]
mailtrap_password = Rails.application.credentials.dig(:mailtrap, :password) || ENV["MAILTRAP_PASSWORD"]

if mailtrap_user.present? && mailtrap_password.present?
  config.action_mailer.delivery_method = :smtp
  config.action_mailer.perform_deliveries = true
  config.action_mailer.raise_delivery_errors = true
  config.action_mailer.smtp_settings = {
    address: "sandbox.smtp.mailtrap.io",
    port: 2525,
    user_name: mailtrap_user,
    password: mailtrap_password,
    authentication: :plain,
    enable_starttls_auto: true
  }
else
  config.action_mailer.delivery_method = :test
end
```

Edita credentials:

```bash
bin/rails credentials:edit
```

Agrega:

```yaml
mailtrap:
  user_name: "TU_USER"
  password: "TU_PASSWORD"
```

Explicacion: si hay credenciales, Rails envia por SMTP a Mailtrap. Si no hay,
usa `:test` para que el laboratorio no falle.

## 15. Crear Las Paginas React TSX

Estructura:

```txt
app/frontend/entrypoints/application.tsx
app/frontend/pages/components/AppLayout.tsx
app/frontend/pages/ScrapingRequests/Index.tsx
app/frontend/pages/ScrapingRequests/New.tsx
app/frontend/pages/ScrapingRequests/Show.tsx
app/frontend/styles/application.css
app/frontend/types.ts
```

Entrypoint:

```tsx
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
```

Explicacion:

- `createInertiaApp` conecta Rails con React.
- `import.meta.glob` carga paginas desde `app/frontend/pages`.
- El nombre enviado desde Rails debe coincidir con la ruta TSX:
  `ScrapingRequests/Index`.

## 16. Ignorar Archivos Locales

En `.gitignore`:

```gitignore
/storage/*.sqlite3
/storage/*.sqlite3-*
/public/vite*
node_modules
/.bundle
```

Explicacion: las bases SQLite, builds de Vite y dependencias locales no deben
versionarse.

## 17. Ejecutar El Proyecto

Terminal 1:

```bash
bundle exec rails server
```

Terminal 2:

```bash
bin/vite dev
```

Terminal 3:

```bash
ruby bin/jobs
```

Abre:

```txt
http://localhost:3000
```

Flujo esperado:

1. Crear una solicitud con URL y correo.
2. Rails guarda `ScrapingRequest` con estado `pending`.
3. Rails encola `ScrapeWebsiteJob`.
4. Solid Queue ejecuta el worker.
5. El job cambia estado a `running`.
6. Nokogiri extrae titulo, descripcion y cantidad de enlaces.
7. El registro pasa a `completed`.
8. Action Mailer encola el correo con `deliver_later`.

## 18. Verificaciones

Rutas:

```bash
bundle exec rails routes
```

Tests:

```bash
bundle exec rails test
```

TypeScript:

```bash
yarn.cmd typecheck
```

Build de frontend:

```bash
yarn.cmd build
```

Arranque corto de Rails:

```bash
bundle exec rails server -p 3000
```

Arranque del worker:

```bash
ruby bin/jobs
```

## 19. Resumen De Errores Y Soluciones

| Problema | Solucion |
| --- | --- |
| `.mise.toml` no confiable | `mise trust` |
| `mise install` sin red | permitir red y repetir `mise install` |
| Ruby de mise no compila gems | usar Ruby del sistema con `.ruby-version` |
| `yarn.ps1` bloqueado | usar `yarn.cmd` |
| `vite-plugin-ruby` incompatible | fijar `"vite-plugin-ruby": "^5.2.0"` |
| `stale_when_importmap_changes` rompe sin importmap | quitarlo de `ApplicationController` |
| `solid_queue_processes` no existe | `bundle exec rails db:schema:load:queue` |
| Solid Queue usa DB incorrecta | `config.solid_queue.connects_to = { database: { writing: :queue } }` |
| `bin/jobs` da acceso denegado en Windows | `ruby bin/jobs` |
| `SIGQUIT` no soportado | initializer `solid_queue_windows_signals.rb` |
| `fork()` no existe en Windows | `SOLID_QUEUE_SUPERVISOR_MODE=async` en `bin/jobs` |
