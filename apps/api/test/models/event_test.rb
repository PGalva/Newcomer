require "test_helper"

class EventTest < ActiveSupport::TestCase
  setup { @event = events(:walk) }

  test "joining and leaving keep going_count in sync (counter_cache)" do
    join = nil
    assert_difference -> { @event.reload.going_count }, +1 do
      join = @event.event_joins.create!(user: users(:arfat))
    end

    assert_difference -> { @event.reload.going_count }, -1 do
      join.destroy!
    end
  end

  test "a person joins a meetup once" do
    # Allora already joined in the fixtures (event_joins.yml)
    assert_not @event.event_joins.new(user: users(:allora)).valid?
  end

  test "this_weekend? is derived from starts_at" do
    monday = Time.zone.local(2026, 12, 21, 9)

    @event.starts_at = Time.zone.local(2026, 12, 26, 10) # Saturday of the same week
    assert @event.this_weekend?(monday)

    @event.starts_at = Time.zone.local(2026, 12, 23, 10) # Wednesday
    assert_not @event.this_weekend?(monday)

    @event.starts_at = Time.zone.local(2027, 1, 2, 10) # next Saturday
    assert_not @event.this_weekend?(monday)
  end
end
