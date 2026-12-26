class CreateConversationsMembershipsAndMessages < ActiveRecord::Migration[8.1]
  def change
    create_table :conversations do |t|
      t.string :kind, null: false # dm | group | meetup
      t.string :title              # DMs have none: the screen shows the other person
      t.string :photo_url
      t.references :event, foreign_key: true # meetup chats only
      t.integer :members_count, null: false, default: 0
      t.timestamps
    end

    # Who is in which conversation, and until when they have read it.
    # last_read_at is the front's readAt (ADR 0014) as a column (ADR 0018).
    create_table :memberships do |t|
      t.references :user, null: false, foreign_key: true
      t.references :conversation, null: false, foreign_key: true
      t.datetime :last_read_at
      t.timestamps
    end
    add_index :memberships, [ :user_id, :conversation_id ], unique: true

    create_table :messages do |t|
      t.references :conversation, null: false, foreign_key: true
      t.references :author, null: false, foreign_key: { to_table: :users }
      t.string :kind, null: false, default: "text" # text | meetup
      t.text :body
      t.references :event, foreign_key: true # kind = meetup only
      t.timestamps
    end
    # Unread count = messages in a conversation after a time: this index makes it cheap
    add_index :messages, [ :conversation_id, :created_at ]
  end
end
