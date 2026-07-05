# Preview all emails at http://localhost:3000/rails/mailers/scraping_request_mailer
class ScrapingRequestMailerPreview < ActionMailer::Preview
  # Preview this email at http://localhost:3000/rails/mailers/scraping_request_mailer/completed
  def completed
    ScrapingRequestMailer.with(scraping_request: sample_request).completed
  end

  # Preview this email at http://localhost:3000/rails/mailers/scraping_request_mailer/failed
  def failed
    ScrapingRequestMailer.with(scraping_request: sample_request(error_message: "HTTP request failed with status 500")).failed
  end

  private

  def sample_request(error_message: nil)
    ScrapingRequest.new(
      url: "https://example.com",
      status: error_message ? "failed" : "completed",
      title: "Example Domain",
      description: "Example page used for demos.",
      links_count: 1,
      error_message: error_message,
      user_email: "student@example.com"
    )
  end
end
