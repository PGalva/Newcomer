# Sign in with email + password, kept in a cookie-backed session (ADR 0019).
# Same shape as Rails 8's authentication generator, written by hand because
# our users table already exists.
class AddAuthentication < ActiveRecord::Migration[8.1]
  def up
    add_column :users, :email_address, :string
    add_column :users, :password_digest, :string

    # Databases from Phase 4b already have users. Give each one a placeholder
    # email and an unusable password, so the NOT NULL constraints below can
    # be added. db/seeds.rb then sets the real demo credentials.
    execute <<~SQL
      UPDATE users SET email_address = handle || '@newcomer.test'
    SQL
    unusable = BCrypt::Password.create(SecureRandom.hex(32))
    execute "UPDATE users SET password_digest = #{connection.quote(unusable)}"

    change_column_null :users, :email_address, false
    change_column_null :users, :password_digest, false
    add_index :users, :email_address, unique: true

    # One row per signed-in browser: signing out deletes it, which ends that
    # session on the server even if someone kept a copy of the cookie.
    create_table :sessions do |t|
      t.references :user, null: false, foreign_key: true
      t.string :ip_address
      t.string :user_agent
      t.timestamps
    end
  end

  def down
    drop_table :sessions
    remove_index :users, :email_address
    remove_column :users, :password_digest
    remove_column :users, :email_address
  end
end
