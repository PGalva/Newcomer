# One stream per person, not per conversation (ADR 0024).
#
# The web app subscribes once after sign-in and hears about every chat the
# user is in: the open thread gets the message, the list gets a new last
# message and unread badge. Membership is checked when broadcasting (only
# members are sent the message), so a subscriber can't ask for someone
# else's stream: it only names itself, and it is the signed-in user.
class ChatChannel < ApplicationCable::Channel
  def subscribed
    stream_for current_user
  end
end
