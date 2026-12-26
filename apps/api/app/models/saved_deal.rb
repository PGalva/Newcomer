class SavedDeal < ApplicationRecord
  belongs_to :user
  belongs_to :deal

  validates :deal_id, uniqueness: { scope: :user_id }
end
