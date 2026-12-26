class Question < ApplicationRecord
  enum :category, { paperwork: "paperwork", housing: "housing", transit: "transit", social: "social" }, validate: true

  belongs_to :author, class_name: "User"
  belongs_to :city, optional: true
  belongs_to :event, optional: true
  has_many :answers, dependent: :destroy

  validates :body, presence: true, length: { maximum: 2_000 }

  scope :newest_first, -> { order(created_at: :desc) }

  # Veterans flag likely scams; the feed shows a warning from this many flags
  def flagged?
    flagged_count.positive?
  end

  # Top answer = most helpful, derived (same rule as the web app)
  def top_answer
    answers.max_by(&:answer_votes_count)
  end
end
