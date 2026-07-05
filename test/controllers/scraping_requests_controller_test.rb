require "test_helper"

class ScrapingRequestsControllerTest < ActionDispatch::IntegrationTest
  setup do
    @scraping_request = scraping_requests(:one)
  end

  test "should get index" do
    get scraping_requests_url
    assert_response :success
  end

  test "should get show" do
    get scraping_request_url(@scraping_request)
    assert_response :success
  end

  test "should get new" do
    get new_scraping_request_url
    assert_response :success
  end

  test "should create scraping request" do
    assert_difference("ScrapingRequest.count") do
      post scraping_requests_url, params: {
        scraping_request: {
          url: "https://example.org",
          user_email: "new@example.com"
        }
      }
    end

    assert_redirected_to scraping_request_url(ScrapingRequest.last)
  end
end
