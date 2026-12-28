# The WebSocket's front door (ADR 0024).
#
# A WebSocket starts as a normal HTTP request, so the browser sends the same
# signed, httpOnly session cookie as every API call (ADR 0019). No token in
# the URL, nothing for JavaScript to hold. No valid session: the socket is
# refused before any channel opens.
#
# In production the socket goes straight to the API, another site, where the
# cookie isn't sent. There the web app passes a one-minute signed ticket
# instead: ?token=… from POST /api/v1/cable_token (ADR 0025).
#
# Browsers don't apply CORS to WebSockets: any page could try to open one
# with your cookie. Rails' allowed_request_origins (config/environments/*)
# refuses sockets opened from other sites.
module ApplicationCable
  class Connection < ActionCable::Connection::Base
    identified_by :current_user

    def connect
      self.current_user = find_verified_user
    end

    private

    def find_verified_user
      user_from_cookie || user_from_ticket || reject_unauthorized_connection
    end

    def user_from_cookie
      id = cookies.signed[Authentication::COOKIE]
      Session.find_by(id: id)&.user if id
    end

    # find_signed checks the signature, the purpose and the expiry
    def user_from_ticket
      User.find_signed(request.params[:token], purpose: :cable) if request.params[:token].present?
    end
  end
end
