class EventJoin < ApplicationRecord
  belongs_to :user
  # counter_cache keeps events.going_count up to date on create and destroy
  belongs_to :event, counter_cache: :going_count

  validates :event_id, uniqueness: { scope: :user_id }
end
