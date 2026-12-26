class ChecklistCompletion < ApplicationRecord
  belongs_to :user
  belongs_to :checklist_step

  validates :checklist_step_id, uniqueness: { scope: :user_id }
end
