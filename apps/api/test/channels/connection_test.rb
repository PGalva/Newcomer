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

    test "refuses a forged cookie" do
      cookies[Authentication::COOKIE] = "1" # unsigned: anyone could write this
      assert_reject_connection { connect }
    end
  end
end
