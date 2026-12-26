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

ActiveRecord::Schema[8.1].define(version: 2026_12_26_220004) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "answer_votes", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "answer_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["answer_id"], name: "index_answer_votes_on_answer_id"
    t.index ["user_id", "answer_id"], name: "index_answer_votes_on_user_id_and_answer_id", unique: true
    t.index ["user_id"], name: "index_answer_votes_on_user_id"
  end

  create_table "answers", force: :cascade do |t|
    t.bigint "question_id", null: false
    t.bigint "author_id", null: false
    t.text "body", null: false
    t.integer "answer_votes_count", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["author_id"], name: "index_answers_on_author_id"
    t.index ["question_id"], name: "index_answers_on_question_id"
  end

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

  create_table "conversations", force: :cascade do |t|
    t.string "kind", null: false
    t.string "title"
    t.string "photo_url"
    t.bigint "event_id"
    t.integer "members_count", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["event_id"], name: "index_conversations_on_event_id"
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

  create_table "memberships", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "conversation_id", null: false
    t.datetime "last_read_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["conversation_id"], name: "index_memberships_on_conversation_id"
    t.index ["user_id", "conversation_id"], name: "index_memberships_on_user_id_and_conversation_id", unique: true
    t.index ["user_id"], name: "index_memberships_on_user_id"
  end

  create_table "messages", force: :cascade do |t|
    t.bigint "conversation_id", null: false
    t.bigint "author_id", null: false
    t.string "kind", default: "text", null: false
    t.text "body"
    t.bigint "event_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["author_id"], name: "index_messages_on_author_id"
    t.index ["conversation_id", "created_at"], name: "index_messages_on_conversation_id_and_created_at"
    t.index ["conversation_id"], name: "index_messages_on_conversation_id"
    t.index ["event_id"], name: "index_messages_on_event_id"
  end

  create_table "questions", force: :cascade do |t|
    t.bigint "author_id", null: false
    t.bigint "city_id"
    t.bigint "event_id"
    t.text "body", null: false
    t.string "category", null: false
    t.string "area"
    t.integer "flagged_count", default: 0, null: false
    t.integer "answers_count", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["author_id"], name: "index_questions_on_author_id"
    t.index ["city_id"], name: "index_questions_on_city_id"
    t.index ["created_at"], name: "index_questions_on_created_at"
    t.index ["event_id"], name: "index_questions_on_event_id"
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

  add_foreign_key "answer_votes", "answers"
  add_foreign_key "answer_votes", "users"
  add_foreign_key "answers", "questions"
  add_foreign_key "answers", "users", column: "author_id"
  add_foreign_key "conversations", "events"
  add_foreign_key "event_joins", "events"
  add_foreign_key "event_joins", "users"
  add_foreign_key "events", "cities"
  add_foreign_key "events", "users", column: "host_id"
  add_foreign_key "memberships", "conversations"
  add_foreign_key "memberships", "users"
  add_foreign_key "messages", "conversations"
  add_foreign_key "messages", "events"
  add_foreign_key "messages", "users", column: "author_id"
  add_foreign_key "questions", "cities"
  add_foreign_key "questions", "events"
  add_foreign_key "questions", "users", column: "author_id"
  add_foreign_key "users", "cities"
end
