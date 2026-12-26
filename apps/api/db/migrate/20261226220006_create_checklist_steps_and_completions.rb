class CreateChecklistStepsAndCompletions < ActiveRecord::Migration[8.1]
  def change
    # Content of the Survival Hub checklist. Colours, icons and art stay in the
    # web app, keyed by slug: they are presentation, not data.
    create_table :checklist_steps do |t|
      t.string :slug, null: false
      t.integer :position, null: false
      t.string :title, null: false
      t.string :meta
      t.string :category
      t.text :description
      t.string :source
      # Postgres array column: ["Passport", "Permit"] without a join table
      t.string :needs, array: true, null: false, default: []
      t.string :link
      t.timestamps
    end
    add_index :checklist_steps, :slug, unique: true
    add_index :checklist_steps, :position

    create_table :checklist_completions do |t|
      t.references :user, null: false, foreign_key: true
      t.references :checklist_step, null: false, foreign_key: true
      t.timestamps
    end
    add_index :checklist_completions, [ :user_id, :checklist_step_id ], unique: true
  end
end
