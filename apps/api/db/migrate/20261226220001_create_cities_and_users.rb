class CreateCitiesAndUsers < ActiveRecord::Migration[8.1]
  def change
    create_table :cities do |t|
      t.string :slug, null: false
      t.string :name, null: false
      t.integer :newcomers_count, null: false, default: 0
      # decimal(9,6): ~10 cm precision, enough for a map pin, without float rounding
      t.decimal :latitude, precision: 9, scale: 6, null: false
      t.decimal :longitude, precision: 9, scale: 6, null: false
      t.timestamps
    end
    add_index :cities, :slug, unique: true

    create_table :users do |t|
      # Stable short name ("arfat"): used by seeds now, @mentions later
      t.string :handle, null: false
      t.string :name, null: false
      t.string :avatar_url
      t.string :residency
      t.string :badge_label
      t.string :badge_tone
      t.string :arrival
      t.string :country
      t.text :bio
      t.references :city, foreign_key: true
      t.timestamps
    end
    add_index :users, :handle, unique: true
  end
end
