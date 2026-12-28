# Events get a readable id ("walk"), like deals and checklist steps (ADR 0023).
# Rows that already exist get a placeholder slug; db:seed sets the real ones.
class AddSlugToEvents < ActiveRecord::Migration[8.1]
  def up
    add_column :events, :slug, :string
    execute "UPDATE events SET slug = 'event-' || id"
    change_column_null :events, :slug, false
    add_index :events, :slug, unique: true
  end

  def down
    remove_index :events, :slug
    remove_column :events, :slug
  end
end
