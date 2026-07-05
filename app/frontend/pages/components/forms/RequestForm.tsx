export function RequestForm() {
    return (
        <form className="form" onSubmit={submit}>
          <label className="field">
            <span className="label">URL</span>
            <input
              className="input"
              name="url"
              placeholder="https://example.com"
              type="url"
              value={data.scraping_request.url}
              onChange={(event) =>
                setData('scraping_request', {
                  ...data.scraping_request,
                  url: event.target.value,
                })
              }
              required
            />
            {errors.url ? <span className="error">{errors.url.join(', ')}</span> : null}
          </label>

          <label className="field">
            <span className="label">Correo para notificacion</span>
            <input
              className="input"
              name="user_email"
              placeholder="estudiante@example.com"
              type="email"
              value={data.scraping_request.user_email}
              onChange={(event) =>
                setData('scraping_request', {
                  ...data.scraping_request,
                  user_email: event.target.value,
                })
              }
              required
            />
            {errors.user_email ? (
              <span className="error">{errors.user_email.join(', ')}</span>
            ) : null}
          </label>

          <button className="button" disabled={processing} type="submit">
            {processing ? 'Encolando...' : 'Iniciar scraping'}
          </button>
        </form>
    )
}