module Api
  module V1
    # GET /api/v1/me: who am I? 401 when signed out (the app shows Login)
    class MeController < ApplicationController
      def show
        render json: MeSerializer.one(current_user)
      end
    end
  end
end
