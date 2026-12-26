require "test_helper"

class MembershipTest < ActiveSupport::TestCase
  setup { @membership = memberships(:allora_in_dm) }

  test "unread counts only other people's messages after last_read_at" do
    # old_from_arfat is before the read marker; new_from_allora is her own
    assert_equal 2, @membership.unread_count
    assert_equal [ messages(:new_from_arfat), messages(:newer_from_arfat) ].sort, @membership.unread_messages.to_a.sort
  end

  test "a chat never opened has every message from others unread" do
    @membership.update!(last_read_at: nil)

    assert_equal 3, @membership.unread_count
  end

  test "mark_read! clears the unread count" do
    @membership.mark_read!

    assert_equal 0, @membership.reload.unread_count
  end

  test "a new message from someone else becomes unread" do
    @membership.mark_read!
    conversations(:dm_arfat).messages.create!(author: users(:arfat), kind: "text", body: "One more thing")

    assert_equal 1, @membership.unread_count
  end

  test "joining keeps members_count in sync (counter_cache)" do
    group = conversations(:brasanada)

    assert_difference -> { group.reload.members_count }, +1 do
      group.memberships.create!(user: users(:arfat))
    end
  end

  test "a person can't join the same conversation twice" do
    duplicate = Membership.new(user: users(:allora), conversation: conversations(:dm_arfat))

    assert_not duplicate.valid?
  end
end
