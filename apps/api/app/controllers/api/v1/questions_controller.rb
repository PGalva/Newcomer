module Api
  module V1
    # GET /api/v1/questions(?category=housing)  feed, newest first, top answer each
    # GET /api/v1/questions/:id                 thread with every answer
    class QuestionsController < ApplicationController
      def index
        questions = Question.newest_first.includes(:author, answers: :author)
        questions = questions.where(category: params[:category]) if params[:category].present?
        render json: QuestionSerializer.many(questions, viewer: current_user, voted_answer_ids: voted_answer_ids)
      end

      def show
        question = Question.includes(:author, answers: :author).find(params[:id])
        render json: QuestionSerializer.one(question, viewer: current_user, voted_answer_ids: voted_answer_ids, with_answers: true)
      end

      private

      # One query for every "helpfulByMe" on the page (instead of one per answer)
      def voted_answer_ids
        current_user.answer_votes.pluck(:answer_id).to_set
      end
    end
  end
end
