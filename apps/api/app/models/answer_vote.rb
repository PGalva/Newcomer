# One "Helpful" vote: one row per person per answer (ADR 0018)
class AnswerVote < ApplicationRecord
  belongs_to :user
  belongs_to :answer, counter_cache: true

  validates :answer_id, uniqueness: { scope: :user_id }
  validate :not_own_answer

  private

  # "Helpful" is other people vouching for an answer: voting for your own
  # would inflate the top answer of a thread.
  def not_own_answer
    errors.add(:base, "You can't mark your own answer as helpful") if answer && answer.author_id == user_id
  end
end
