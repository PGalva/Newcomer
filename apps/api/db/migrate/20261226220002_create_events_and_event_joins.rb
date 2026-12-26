class CreateEventsAndEventJoins < ActiveRecord::Migration[8.1]
  def change
    create_table :events do |t|
      t.references :city, null: false, foreign_key: true
      t.references :host, foreign_key: { to_table: :users }
      t.string :title, null: false
      t.datetime :starts_at, null: false
      t.string :place, null: false
      t.string :category, null: false
      t.boolean :free, null: false, default: true
      t.string :photo_url
      t.decimal :latitude, precision: 9, scale: 6, null: false
      t.decimal :longitude, precision: 9, scale: 6, null: false
      # counter_cache for event_joins (ADR 0018: seeds start it at the demo figure)
      t.integer :going_count, null: false, default: 0
      t.timestamps
    end
    add_index :events, [ :city_id, :starts_at ]

    # Many-to-many: who joined which meetup (the front's joinedEvents array)
    create_table :event_joins do |t|
      t.references :user, null: false, foreign_key: true
      t.references :event, null: false, foreign_key: true
      t.timestamps
    end
    # The database itself refuses a second join by the same person
    add_index :event_joins, [ :user_id, :event_id ], unique: true
  end
end
