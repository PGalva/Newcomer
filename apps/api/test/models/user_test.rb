require "test_helper"

class UserTest < ActiveSupport::TestCase
  def build(**attrs)
    User.new({ name: "Luana Ribeiro", email_address: "luana@example.com", password: "long-enough" }.merge(attrs))
  end

  test "handle is generated from the name, unique and URL-safe" do
    user = build
    assert user.valid?
    assert_equal "luana-ribeiro", user.handle

    assert_equal "allora-carvalho", build(name: "Allora Carvalho").tap(&:valid?).handle
    assert_not build(handle: "allora").valid?        # taken
    assert_not build(handle: "Not Valid!").valid?    # not URL-safe
  end

  test "a second person with the same name gets a numbered handle" do
    build(name: "Allora Carvalho", email_address: "a@example.com").save!

    assert_equal "allora-carvalho-2", build(name: "Allora Carvalho").tap(&:valid?).handle
  end

  test "arrival uses the same ids as the onboarding screen" do
    assert build(arrival: "this-month").valid?
    assert_not build(arrival: "yesterday").valid?
  end

  test "email is normalized and unique" do
    user = build(email_address: "  Luana@Example.COM ")
    assert_equal "luana@example.com", user.email_address

    assert_not build(email_address: "allora@newcomer.test").valid?
    assert_not build(email_address: "not-an-email").valid?
  end

  test "passwords need at least 8 characters and are never stored in plain text" do
    assert_not build(password: "short").valid?

    user = build.tap(&:save!)
    assert_not_equal "long-enough", user.password_digest
    assert_equal user, User.authenticate_by(email_address: "luana@example.com", password: "long-enough")
    assert_nil User.authenticate_by(email_address: "luana@example.com", password: "wrong")
  end

  test "joined events come through the join table" do
    users(:arfat).event_joins.create!(event: events(:walk))

    assert_includes users(:arfat).joined_events, events(:walk)
  end
end
