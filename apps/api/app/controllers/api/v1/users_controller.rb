module Api
  module V1
    # POST /api/v1/users: sign up, then sign in straight away
    class UsersController < ApplicationController
      allow_unauthenticated_access only: :create
      rate_limit to: 10, within: 3.minutes, only: :create,
                 with: -> { render json: { error: "Too many attempts. Try again in a few minutes." }, status: :too_many_requests }

      def create
        attrs = params.require(:user).permit(:name, :email_address, :password, :arrival, :city)
        city = attrs[:city].present? ? City.find_by!(slug: attrs[:city]) : nil
        user = User.create!(attrs.except(:city).merge(city: city))
        start_new_session_for(user)
        render json: MeSerializer.one(user), status: :created
      end
    end
  end
end
