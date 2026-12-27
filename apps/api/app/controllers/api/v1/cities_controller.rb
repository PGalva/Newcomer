module Api
  module V1
    # GET /api/v1/cities: public, the onboarding asks for a city before sign-up
    class CitiesController < ApplicationController
      allow_unauthenticated_access

      def index
        render json: CitySerializer.many(City.order(:name))
      end
    end
  end
end
