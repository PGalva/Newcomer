module Api
  module V1
    # GET /api/v1/health
    #
    # Answers "is the API up, and can it reach the database?" in JSON.
    # The React app (and later an uptime monitor) calls it; Rails' built-in
    # /up only says the app booted and answers in HTML.
    class HealthController < ApplicationController
      allow_unauthenticated_access

      def show
        ActiveRecord::Base.with_connection { |db| db.select_value("SELECT 1") }
        render json: { status: "ok", database: "ok", rails: Rails.version }
      rescue ActiveRecord::ActiveRecordError
        render json: { status: "degraded", database: "unreachable", rails: Rails.version }, status: :service_unavailable
      end
    end
  end
end
