class ApplicationController < ActionController::API
  include ActionController::Cookies
  include Authentication

  # Writes must be JSON. A malicious site can make a browser submit an HTML
  # form (urlencoded) to us with the user's cookie, but it can't send
  # application/json cross-site without a CORS preflight we never allow.
  # Together with SameSite=Lax this is our CSRF protection (ADR 0019).
  before_action :require_json_body, unless: -> { request.get? || request.head? || request.delete? }

  # The React app sends camelCase JSON ({ emailAddress: ... }); Ruby code
  # reads snake_case (params[:email_address]). Convert once, here.
  before_action { params.deep_transform_keys!(&:underscore) }

  # Errors as JSON with the right status, instead of Rails' HTML error pages
  rescue_from ActiveRecord::RecordNotFound do
    render json: { error: "Not found" }, status: :not_found
  end

  rescue_from ActionController::ParameterMissing do |error|
    render json: { error: error.message }, status: :bad_request
  end

  rescue_from ActiveRecord::RecordInvalid do |error|
    render json: { error: "Validation failed", details: error.record.errors.to_hash(true) }, status: :unprocessable_content
  end

  private

  def require_json_body
    return if request.media_type == "application/json"

    render json: { error: "Send JSON (Content-Type: application/json)" }, status: :unsupported_media_type
  end
end
