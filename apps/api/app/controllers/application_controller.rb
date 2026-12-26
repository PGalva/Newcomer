class ApplicationController < ActionController::API
  include ActionController::Cookies
  include Authentication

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
end
