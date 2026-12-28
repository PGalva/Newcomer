# Profile chips (Figma 247:686): plain lists, so Postgres arrays (like
# checklist_steps.needs). The web app picks each chip's colour.
class AddNeighbourhoodsAndInterestsToUsers < ActiveRecord::Migration[8.1]
  def change
    add_column :users, :neighbourhoods, :string, array: true, default: [], null: false
    add_column :users, :interests, :string, array: true, default: [], null: false
  end
end
