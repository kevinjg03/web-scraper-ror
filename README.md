# Rails Scraper Monitor

Proyecto de clase para practicar Rails, Vite, Inertia, React, TSX, Solid Queue,
jobs asincronicos y mailers.

La guia completa para replicar el proyecto desde cero esta en:

```txt
docs/guia-paso-a-paso.md
```

La app permite registrar una URL y un correo. Rails guarda una
`ScrapingRequest`, encola `ScrapeWebsiteJob` con Solid Queue, el worker analiza
la pagina con Nokogiri y Action Mailer envia un correo al terminar.

## Ambiente

El proyecto usa `mise` para fijar Node:

```bash
mise install
```

Ruby se declara en `.ruby-version` y usa Ruby 4.0.3 del sistema.

## Instalacion

```bash
bundle install
yarn.cmd install
bundle exec rails db:prepare
bundle exec rails db:schema:load:queue
```

En Windows, el worker se ejecuta con Ruby explicitamente:

```bash
ruby bin/jobs
```

## Ejecutar En Desarrollo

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

## Mailtrap

Puedes configurar credenciales con:

```bash
bin/rails credentials:edit
```

Formato:

```yaml
mailtrap:
  user_name: "TU_USER"
  password: "TU_PASSWORD"
```

Tambien puedes usar variables de entorno:

```bash
MAILTRAP_USER_NAME=...
MAILTRAP_PASSWORD=...
```

Si no hay credenciales, development usa `delivery_method = :test` para no
fallar durante el laboratorio.

## Verificaciones

```bash
bundle exec rails test
yarn.cmd typecheck
yarn.cmd build
```
