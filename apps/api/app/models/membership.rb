# A user in a conversation, and until when they have read it.
#
# We store the FACT (last_read_at) and derive the RESULT (unread count) with a
# query, instead of keeping an unread counter that every new message would have
# to bump for every member (ADR 0018).
class Membership < ApplicationRecord
  belongs_to :user
  belongs_to :conversation, counter_cache: :members_count

  validates :conversation_id, uniqueness: { scope: :user_id }

  # Messages from other people, sent after the last read. Uses the
  # (conversation_id, created_at) index on messages.
  def unread_messages
    scope = conversation.messages.where.not(author_id: user_id)
    return scope if last_read_at.nil? # never opened: everything is unread

    scope.where(Message.arel_table[:created_at].gt(last_read_at)) # strictly after
  end

  def unread_count
    unread_messages.count
  end

  def mark_read!(at = Time.current)
    update!(last_read_at: at)
  end
end
