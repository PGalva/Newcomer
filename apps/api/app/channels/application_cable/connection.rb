# The WebSocket's front door (ADR 0024).
#
# A WebSocket starts as a normal HTTP request, so the browser sends the same
# signed, httpOnly session cookie as every API call (ADR 0019). No token in
# the URL, nothing for JavaScript to hold. No valid session: the socket is
# refused before any channel opens.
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
      session = Session.find_by(id: cookies.signed[Authentication::COOKIE]) if cookies.signed[Authentication::COOKIE]
      session&.user || reject_unauthorized_connection
    end
  end
end
