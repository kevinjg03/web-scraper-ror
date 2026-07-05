require "test_helper"

class ScrapingRequestMailerTest < ActionMailer::TestCase
  setup do
    @scraping_request = scraping_requests(:one)
  end

  test "completed" do
    mail = ScrapingRequestMailer.with(scraping_request: @scraping_request).completed

    assert_equal "Tu scraping finalizo correctamente", mail.subject
    assert_equal [ @scraping_request.user_email ], mail.to
    assert_equal [ "no-reply@scraper-monitor.test" ], mail.from
    assert_match @scraping_request.url, mail.body.encoded
  end

  test "failed" do
    @scraping_request.update!(status: "failed", error_message: "Timeout")
    mail = ScrapingRequestMailer.with(scraping_request: @scraping_request).failed

    assert_equal "Tu scraping fallo", mail.subject
    assert_equal [ @scraping_request.user_email ], mail.to
    assert_equal [ "no-reply@scraper-monitor.test" ], mail.from
    assert_match "Timeout", mail.body.encoded
  end
end
