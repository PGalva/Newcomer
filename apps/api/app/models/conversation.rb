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

  def last_message
    messages.order(:created_at).last
  end

  # In a DM the "title" is the other person
  def other_member_for(user)
    members.where.not(id: user.id).first if kind_dm?
  end
end
