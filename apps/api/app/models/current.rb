# Per-request globals: who is calling. Reset by Rails after every request.
class Current < ActiveSupport::CurrentAttributes
  attribute :session
  delegate :user, to: :session, allow_nil: true
end
