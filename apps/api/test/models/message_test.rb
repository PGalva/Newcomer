require "test_helper"

class MessageTest < ActiveSupport::TestCase
  setup { @chat = conversations(:dm_arfat) } # Allora is a member

  test "a text message needs a body" do
    message = @chat.messages.new(author: users(:allora), kind: "text")

    assert_not message.valid?
    assert_includes message.errors[:body], "can't be blank"
  end

  test "a meetup message needs an event and no body" do
    message = @chat.messages.new(author: users(:allora), kind: "meetup", body: "hi")

    assert_not message.valid?
    assert_includes message.errors[:event], "can't be blank"
    assert_includes message.errors[:body], "must be blank"

    message.assign_attributes(body: nil, event: events(:walk))
    assert message.valid?
  end

  test "kind must be text or meetup" do
    message = @chat.messages.new(author: users(:allora), kind: "sticker", body: "🙂")

    assert_not message.valid?
    assert_includes message.errors[:kind], "is not included in the list"
  end

  test "only members can post (second line of defence behind the controllers)" do
    message = conversations(:brasanada).messages.new(author: users(:allora), kind: "text", body: "hi")

    assert_not message.valid?
    assert_includes message.errors[:author], "isn't a member of this conversation"
  end
end
