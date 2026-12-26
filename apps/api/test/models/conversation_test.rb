require "test_helper"

class ConversationTest < ActiveSupport::TestCase
  test "groups and meetup chats need a title; DMs don't" do
    assert Conversation.new(kind: "dm").valid?
    assert_not Conversation.new(kind: "group").valid?
  end

  test "a meetup chat belongs to an event" do
    chat = Conversation.new(kind: "meetup", title: "Seawall walk · Sat")

    assert_not chat.valid?
    chat.event = events(:walk)
    assert chat.valid?
  end

  test "in a DM the other member stands in for the title" do
    dm = conversations(:dm_arfat)

    assert_equal users(:arfat), dm.other_member_for(users(:allora))
    assert_nil conversations(:brasanada).other_member_for(users(:allora))
  end

  test "last_message is the newest one" do
    assert_equal messages(:new_from_allora), conversations(:dm_arfat).last_message
  end
end
