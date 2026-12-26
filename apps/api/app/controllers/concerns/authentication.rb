# Who is calling? (ADR 0019)
#
# The browser sends a signed, httpOnly cookie holding a Session id. JavaScript
# can't read it, and Rails can tell if it was tampered with. Every controller
# requires a signed-in user unless it opts out with allow_unauthenticated_access.
module Authentication
  extend ActiveSupport::Concern

  COOKIE = :session_id

  included do
    before_action :require_authentication
  end

  class_methods do
    def allow_unauthenticated_access(**options)
      skip_before_action :require_authentication, **options
    end
  end

  private

  def require_authentication
    resume_session || render(json: { error: "Sign in to continue" }, status: :unauthorized)
  end

  def resume_session
    Current.session ||= Session.find_by(id: cookies.signed[COOKIE]) if cookies.signed[COOKIE]
  end

  def current_user
    Current.user
  end

  def start_new_session_for(user)
    user.sessions.create!(user_agent: request.user_agent, ip_address: request.remote_ip).tap do |session|
      Current.session = session
      cookies.signed.permanent[COOKIE] = {
        value: session.id,
        httponly: true,                 # invisible to JavaScript (XSS can't steal it)
        same_site: :lax,                # not sent on cross-site POSTs (CSRF)
        secure: Rails.env.production?   # HTTPS only in production
      }
    end
  end

  def terminate_session
    Current.session&.destroy
    cookies.delete(COOKIE)
  end
end
