class Event < ApplicationRecord
  enum :category, { outdoor: "outdoor", social: "social", networking: "networking" }, validate: true

  belongs_to :city
  belongs_to :host, class_name: "User", optional: true
  has_many :event_joins, dependent: :destroy
  has_many :attendees, through: :event_joins, source: :user

  validates :title, :starts_at, :place, :latitude, :longitude, presence: true

  scope :upcoming, -> { where(starts_at: Time.current..).order(:starts_at) }

  # "This weekend" chip on the map: derived from starts_at, never stored
  def this_weekend?(now = Time.current)
    starts_at.to_date.between?(now.to_date, now.end_of_week.to_date) && starts_at.on_weekend?
  end
end
