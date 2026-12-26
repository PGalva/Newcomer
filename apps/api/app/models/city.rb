class City < ApplicationRecord
  has_many :users, dependent: :nullify
  has_many :events, dependent: :destroy
  has_many :deals, dependent: :destroy

  validates :slug, presence: true, uniqueness: true
  validates :name, :latitude, :longitude, presence: true
end
