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
