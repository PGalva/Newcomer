# One "Helpful" vote: one row per person per answer (ADR 0018)
class AnswerVote < ApplicationRecord
  belongs_to :user
  belongs_to :answer, counter_cache: true

  validates :answer_id, uniqueness: { scope: :user_id }
end
