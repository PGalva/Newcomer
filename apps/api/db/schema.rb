# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_12_26_220002) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "cities", force: :cascade do |t|
    t.string "slug", null: false
    t.string "name", null: false
    t.integer "newcomers_count", default: 0, null: false
    t.decimal "latitude", precision: 9, scale: 6, null: false
    t.decimal "longitude", precision: 9, scale: 6, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["slug"], name: "index_cities_on_slug", unique: true
  end

  create_table "event_joins", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "event_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["event_id"], name: "index_event_joins_on_event_id"
    t.index ["user_id", "event_id"], name: "index_event_joins_on_user_id_and_event_id", unique: true
    t.index ["user_id"], name: "index_event_joins_on_user_id"
  end

  create_table "events", force: :cascade do |t|
    t.bigint "city_id", null: false
    t.bigint "host_id"
    t.string "title", null: false
    t.datetime "starts_at", null: false
    t.string "place", null: false
    t.string "category", null: false
    t.boolean "free", default: true, null: false
    t.string "photo_url"
    t.decimal "latitude", precision: 9, scale: 6, null: false
    t.decimal "longitude", precision: 9, scale: 6, null: false
    t.integer "going_count", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["city_id", "starts_at"], name: "index_events_on_city_id_and_starts_at"
    t.index ["city_id"], name: "index_events_on_city_id"
    t.index ["host_id"], name: "index_events_on_host_id"
  end

  create_table "users", force: :cascade do |t|
    t.string "handle", null: false
    t.string "name", null: false
    t.string "avatar_url"
    t.string "residency"
    t.string "badge_label"
    t.string "badge_tone"
    t.string "arrival"
    t.string "country"
    t.text "bio"
    t.bigint "city_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["city_id"], name: "index_users_on_city_id"
    t.index ["handle"], name: "index_users_on_handle", unique: true
  end

  add_foreign_key "event_joins", "events"
  add_foreign_key "event_joins", "users"
  add_foreign_key "events", "cities"
  add_foreign_key "events", "users", column: "host_id"
  add_foreign_key "users", "cities"
end
