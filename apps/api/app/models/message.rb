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
end
