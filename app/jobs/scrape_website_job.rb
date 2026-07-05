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
