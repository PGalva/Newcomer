require "test_helper"

class AnswerVoteTest < ActiveSupport::TestCase
  setup { @answer = answers(:from_arfat) }

  test "voting and unvoting keep answer_votes_count in sync" do
    vote = nil
    assert_difference -> { @answer.reload.answer_votes_count }, +1 do
      vote = @answer.answer_votes.create!(user: users(:allora))
    end
    assert @answer.helpful_for?(users(:allora))

    assert_difference -> { @answer.reload.answer_votes_count }, -1 do
      vote.destroy!
    end
  end

  test "the model refuses a second vote from the same person" do
    @answer.answer_votes.create!(user: users(:allora))

    assert_not @answer.answer_votes.new(user: users(:allora)).valid?
  end

  test "the database refuses it too, even when validations are skipped" do
    @answer.answer_votes.create!(user: users(:allora))

    # insert_all! skips validations and callbacks (insert_all without "!" would
    # silently ignore the conflict with ON CONFLICT DO NOTHING)
    assert_raises ActiveRecord::RecordNotUnique do
      AnswerVote.insert_all!([ { user_id: users(:allora).id, answer_id: @answer.id } ])
    end
  end

  test "nobody can mark their own answer as helpful" do
    vote = @answer.answer_votes.new(user: users(:arfat)) # Arfat wrote it

    assert_not vote.valid?
    assert_includes vote.errors[:base], "You can't mark your own answer as helpful"
  end
end
