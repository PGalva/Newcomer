module Api
  module V1
    # POST /api/v1/cable_token  →  { token: "…" }
    #
    # In production the web app (Vercel) and the API (Render) are different
    # sites, so the browser won't send the SameSite=Lax session cookie on the
    # WebSocket to the API (ADR 0025). REST calls still carry it: they go
    # through Vercel's rewrite, same site. So the app asks REST for a ticket
    # and opens the socket with it.
    #
    # The ticket is signed by Rails, names one user, is good for one purpose
    # (:cable, not a session) and expires in a minute: if it leaks from a log,
    # it's already useless. POST, not GET, so a cross-site page can't read it
    # (and writes require JSON, ADR 0019).
    class CableTokensController < ApplicationController
      def create
        render json: { token: current_user.signed_id(purpose: :cable, expires_in: 1.minute) }
      end
    end
  end
end
