class Answer < ApplicationRecord
  belongs_to :question, counter_cache: true
  belongs_to :author, class_name: "User"
  has_many :answer_votes, dependent: :destroy

  validates :body, presence: true, length: { maximum: 2_000 }

  def helpful_for?(user)
    answer_votes.exists?(user: user)
  end
end
