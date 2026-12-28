# The web app's discriminated union (text | meetup) as a kind column plus
# fields that are required only for one kind.
class Message < ApplicationRecord
  enum :kind, { text: "text", meetup: "meetup" }, validate: true

  belongs_to :conversation
  belongs_to :author, class_name: "User"
  belongs_to :event, optional: true

  validates :body, presence: true, length: { maximum: 4_000 }, if: :text?
  validates :event, presence: true, if: :meetup?
  validates :body, absence: true, if: :meetup?
  validate :author_is_member, on: :create

  # Live chat (ADR 0024): after the row is committed, tell every member.
  # after_create_commit, not after_create: a socket must never announce a
  # message that a rolled-back transaction then removes.
  after_create_commit :broadcast_to_members

  private

  def broadcast_to_members
    payload = { type: "message", conversationId: conversation_id, message: MessageSerializer.one(self) }
    conversation.members.each { |member| ChatChannel.broadcast_to(member, payload) }
  end

  # Controllers already look conversations up through current_user (so a
  # stranger gets a 404). This is the second line of defence: no code path,
  # console or future endpoint can post into a chat its author isn't in.
  def author_is_member
    return if conversation.nil? || author.nil?

    errors.add(:author, "isn't a member of this conversation") unless conversation.memberships.exists?(user_id: author_id)
  end
end
