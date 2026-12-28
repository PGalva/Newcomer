module Api
  module V1
    # POST   /api/v1/answers/:answer_id/vote  mark helpful
    # DELETE /api/v1/answers/:answer_id/vote  undo
    #
    # Both are idempotent (ADR 0021): voting twice or undoing a vote that
    # isn't there changes nothing and still answers 200 with the answer.
    class VotesController < ApplicationController
      def create
        answer = Answer.find(params[:answer_id])
        find_or_create_safely!(AnswerVote, user: current_user, answer: answer)
        render json: AnswerSerializer.one(answer.reload, viewer: current_user, voted_answer_ids: Set[answer.id])
      end

      def destroy
        answer = Answer.find(params[:answer_id])
        # destroy (not delete) so counter_cache lowers answer_votes_count
        current_user.answer_votes.find_by(answer: answer)&.destroy!
        render json: AnswerSerializer.one(answer.reload, viewer: current_user, voted_answer_ids: Set.new)
      end
    end
  end
end
