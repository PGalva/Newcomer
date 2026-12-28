class Conversation < ApplicationRecord
  # prefix: "group" alone would create Conversation.group, which clashes with
  # ActiveRecord's GROUP BY method. With the prefix: Conversation.kind_group,
  # conversation.kind_dm?, and so on.
  enum :kind, { dm: "dm", group: "group", meetup: "meetup" }, prefix: true, validate: true

  belongs_to :event, optional: true
  has_many :memberships, dependent: :destroy
  has_many :members, through: :memberships, source: :user
  has_many :messages, dependent: :destroy

  validates :title, presence: true, unless: :kind_dm?
  validates :event, presence: true, if: :kind_meetup?

  # The chat list in a fixed number of queries, however many chats there are:
  # one grouped COUNT for every unread badge, one DISTINCT ON for every last
  # message. Same rule as Membership#unread_count, for all chats at once.
  def self.summaries_for(user)
    ids = user.memberships.select(:conversation_id)

    unread = Message.joins("INNER JOIN memberships ON memberships.conversation_id = messages.conversation_id")
                    .where(memberships: { user_id: user.id })
                    .where.not(author_id: user.id)
                    .where("memberships.last_read_at IS NULL OR messages.created_at > memberships.last_read_at")
                    .group("messages.conversation_id")
                    .count

    # Postgres DISTINCT ON: the first row of each conversation_id, in this order
    last = Message.where(conversation_id: ids)
                  .select("DISTINCT ON (messages.conversation_id) messages.*")
                  .order("messages.conversation_id, messages.created_at DESC")
                  .includes(:author, :event)
                  .index_by(&:conversation_id)

    { unread_counts: unread, last_messages: last }
  end

  def last_message
    messages.order(:created_at).last
  end

  # In a DM the "title" is the other person
  def other_member_for(user)
    members.where.not(id: user.id).first if kind_dm?
  end
end
