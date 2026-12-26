class CreateDealsAndSavedDeals < ActiveRecord::Migration[8.1]
  def change
    create_table :deals do |t|
      t.references :city, null: false, foreign_key: true
      t.references :shared_by, foreign_key: { to_table: :users }
      t.string :slug, null: false
      t.string :category, null: false
      t.string :name, null: false
      t.string :mark
      t.string :offer, null: false
      t.text :detail
      t.string :place
      t.string :availability # "Tuesdays", "Until Dec 31"
      t.integer :confirmations_count, null: false, default: 0
      t.date :checked_on
      t.timestamps
    end
    add_index :deals, :slug, unique: true

    create_table :saved_deals do |t|
      t.references :user, null: false, foreign_key: true
      t.references :deal, null: false, foreign_key: true
      t.timestamps
    end
    add_index :saved_deals, [ :user_id, :deal_id ], unique: true
  end
end
