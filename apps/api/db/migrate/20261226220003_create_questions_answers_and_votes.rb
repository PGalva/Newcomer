class CreateQuestionsAnswersAndVotes < ActiveRecord::Migration[8.1]
  def change
    create_table :questions do |t|
      t.references :author, null: false, foreign_key: { to_table: :users }
      t.references :city, foreign_key: true
      # Optional: a question that is really a meetup invite
      t.references :event, foreign_key: true
      t.text :body, null: false
      t.string :category, null: false
      t.string :area
      t.integer :flagged_count, null: false, default: 0
      t.integer :answers_count, null: false, default: 0
      t.timestamps
    end
    add_index :questions, :created_at

    create_table :answers do |t|
      t.references :question, null: false, foreign_key: true
      t.references :author, null: false, foreign_key: { to_table: :users }
      t.text :body, null: false
      t.integer :answer_votes_count, null: false, default: 0
      t.timestamps
    end

    # "Helpful": one row per person per answer (ADR 0018)
    create_table :answer_votes do |t|
      t.references :user, null: false, foreign_key: true
      t.references :answer, null: false, foreign_key: true
      t.timestamps
    end
    add_index :answer_votes, [ :user_id, :answer_id ], unique: true
  end
end
