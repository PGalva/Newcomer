module Api
  module V1
    # GET   /api/v1/me  who am I? 401 when signed out (the app shows Login)
    # PATCH /api/v1/me  change my own profile (the onboarding's city and
    #                   arrival, the profile's bio). There is no /users/:id
    #                   to edit: you can only ever change yourself.
    class MeController < ApplicationController
      def show
        render json: MeSerializer.one(current_user)
      end

      def update
        attrs = params.require(:me).permit(:name, :bio, :country, :arrival, :city, neighbourhoods: [], interests: [])
        attrs[:city] = City.find_by!(slug: attrs[:city]) if attrs.key?(:city)
        current_user.update!(attrs)
        render json: MeSerializer.one(current_user)
      end
    end
  end
end
