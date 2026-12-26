class Deal < ApplicationRecord
  enum :category, { groceries: "groceries", phone: "phone", home: "home", health: "health" }, validate: true

  belongs_to :city
  belongs_to :shared_by, class_name: "User", optional: true
  has_many :saved_deals, dependent: :destroy

  validates :slug, presence: true, uniqueness: true
  validates :name, :offer, presence: true
end
