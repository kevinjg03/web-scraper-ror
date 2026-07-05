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
