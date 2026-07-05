Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  resources :scraping_requests, only: [:index, :show, :new, :create]

  root "scraping_requests#index"
end
