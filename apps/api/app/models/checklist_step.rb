class ChecklistStep < ApplicationRecord
  has_many :checklist_completions, dependent: :destroy

  validates :slug, presence: true, uniqueness: true
  validates :title, :position, presence: true

  scope :ordered, -> { order(:position) }
end
