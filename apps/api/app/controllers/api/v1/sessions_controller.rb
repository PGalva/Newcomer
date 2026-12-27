module Api
  module V1
    # POST /api/v1/session   sign in  -> sets the httpOnly cookie
    # DELETE /api/v1/session sign out -> deletes the session row and the cookie
    class SessionsController < ApplicationController
      allow_unauthenticated_access only: :create

      # Slow down password guessing: 10 tries per IP every 3 minutes
      rate_limit to: 10, within: 3.minutes, only: :create,
                 with: -> { render json: { error: "Too many attempts. Try again in a few minutes." }, status: :too_many_requests }

      def create
        user = User.authenticate_by(params.permit(:email_address, :password).to_h.symbolize_keys)
        if user
          start_new_session_for(user)
          render json: MeSerializer.one(user), status: :created
        else
          # Same message for unknown email and wrong password: don't reveal which accounts exist
          render json: { error: "Wrong email or password" }, status: :unauthorized
        end
      end

      def destroy
        terminate_session
        head :no_content
      end
    end
  end
end
