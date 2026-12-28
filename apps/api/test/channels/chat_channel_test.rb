require "test_helper"

class ChatChannelTest < ActionCable::Channel::TestCase
  test "streams the signed-in person's own chats" do
    stub_connection current_user: users(:allora)
    subscribe

    assert subscription.confirmed?
    assert_has_stream_for users(:allora)
  end

  test "a new message is broadcast to every member, after commit" do
    conversation = conversations(:dm_arfat)

    assert_broadcasts(ChatChannel.broadcasting_for(users(:allora)), 1) do
      assert_broadcasts(ChatChannel.broadcasting_for(users(:arfat)), 1) do
        conversation.messages.create!(author: users(:arfat), kind: "text", body: "Live!")
      end
    end

    payload = broadcasts(ChatChannel.broadcasting_for(users(:allora))).last
    payload = ActiveSupport::JSON.decode(payload)
    assert_equal "message", payload["type"]
    assert_equal conversation.id, payload["conversationId"]
    assert_equal "Live!", payload.dig("message", "text")
  end

  test "people outside the chat hear nothing" do
    outsider = users(:allora)
    conversation = conversations(:brasanada) # Allora isn't a member in the fixtures

    member = users(:arfat)
    conversation.memberships.create!(user: member)
    assert_no_broadcasts(ChatChannel.broadcasting_for(outsider)) do
      conversation.messages.create!(author: member, kind: "text", body: "Members only")
    end
  end
end
