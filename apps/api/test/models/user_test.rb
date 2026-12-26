require "test_helper"

class UserTest < ActiveSupport::TestCase
  test "handle is required, unique and URL-safe" do
    assert_not User.new(name: "X").valid?
    assert_not User.new(name: "X", handle: "allora").valid?
    assert_not User.new(name: "X", handle: "Not Valid!").valid?
    assert User.new(name: "X", handle: "camila-souza").valid?
  end

  test "arrival uses the same ids as the onboarding screen" do
    assert User.new(name: "X", handle: "x", arrival: "this-month").valid?
    assert_not User.new(name: "X", handle: "x", arrival: "yesterday").valid?
  end

  test "joined events come through the join table" do
    users(:allora).event_joins.create!(event: events(:walk))

    assert_includes users(:allora).joined_events, events(:walk)
  end
end
