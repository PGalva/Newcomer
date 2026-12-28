require "test_helper"

module ApplicationCable
  class ConnectionTest < ActionCable::Connection::TestCase
    test "connects with the signed session cookie" do
      session = users(:allora).sessions.create!
      cookies.signed[Authentication::COOKIE] = session.id

      connect
      assert_equal users(:allora), connection.current_user
    end

    test "refuses a socket without a session" do
      assert_reject_connection { connect }
    end

    test "connects with a fresh cable ticket (production, cross-site)" do
      token = users(:allora).signed_id(purpose: :cable, expires_in: 1.minute)

      connect params: { token: token }
      assert_equal users(:allora), connection.current_user
    end

    test "refuses an expired ticket, or one made for another purpose" do
      expired = users(:allora).signed_id(purpose: :cable, expires_in: 1.minute)
      travel 2.minutes do
        assert_reject_connection { connect params: { token: expired } }
      end

      other = users(:allora).signed_id(purpose: :password_reset, expires_in: 1.minute)
      assert_reject_connection { connect params: { token: other } }
    end

    test "refuses a forged cookie" do
      cookies[Authentication::COOKIE] = "1" # unsigned: anyone could write this
      assert_reject_connection { connect }
    end
  end
end
