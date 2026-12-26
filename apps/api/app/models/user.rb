class User < ApplicationRecord
  # Same ids as the onboarding answer in the web app (mocks/onboarding.ts)
  ARRIVALS = %w[not-yet this-month 1-3-months 3-12-months over-a-year].freeze

  belongs_to :city, optional: true

  # Q&A: the column is author_id, so we name the foreign key explicitly
  has_many :questions, foreign_key: :author_id, inverse_of: :author, dependent: :destroy
  has_many :answers, foreign_key: :author_id, inverse_of: :author, dependent: :destroy
  has_many :answer_votes, dependent: :destroy

  # Meetups
  has_many :event_joins, dependent: :destroy
  has_many :joined_events, through: :event_joins, source: :event
  has_many :hosted_events, class_name: "Event", foreign_key: :host_id, inverse_of: :host, dependent: :nullify

  # Chat
  has_many :memberships, dependent: :destroy
  has_many :conversations, through: :memberships
  has_many :messages, foreign_key: :author_id, inverse_of: :author, dependent: :destroy

  # Survival Hub
  has_many :saved_deals, dependent: :destroy
  has_many :deals, through: :saved_deals
  has_many :checklist_completions, dependent: :destroy
  has_many :completed_steps, through: :checklist_completions, source: :checklist_step

  validates :handle, presence: true, uniqueness: true, format: { with: /\A[a-z0-9_-]+\z/ }
  validates :name, presence: true
  validates :arrival, inclusion: { in: ARRIVALS }, allow_nil: true
end
