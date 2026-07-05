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
