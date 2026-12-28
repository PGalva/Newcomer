module Api
  module V1
    # GET    /api/v1/questions(?category=housing)  feed, newest first, top answer each
    # GET    /api/v1/questions/:id                 thread with every answer
    # POST   /api/v1/questions                     ask (in your own city)
    # DELETE /api/v1/questions/:id                 only your own question
    class QuestionsController < ApplicationController
      def index
        questions = Question.newest_first.includes(:author, :event, answers: :author)
        questions = questions.where(category: params[:category]) if params[:category].present?
        # Profile's Questions tab: ?mine=asked or ?mine=answered
        questions = questions.where(author: current_user) if params[:mine] == "asked"
        questions = questions.where(id: current_user.answers.select(:question_id)) if params[:mine] == "answered"
        render json: QuestionSerializer.many(questions, viewer: current_user, voted_answer_ids: voted_answer_ids)
      end

      def show
        question = Question.includes(:author, :event, answers: :author).find(params[:id])
        render json: QuestionSerializer.one(question, viewer: current_user, voted_answer_ids: voted_answer_ids, with_answers: true)
      end

      def create
        attrs = params.require(:question).permit(:text, :category, :area, :event_id)
        question = current_user.questions.create!(
          body: attrs[:text], category: attrs[:category], area: attrs[:area],
          event: attrs[:event_id].presence && Event.find_by!(slug: attrs[:event_id]), city: current_user.city
        )
        render json: QuestionSerializer.one(question, viewer: current_user, with_answers: true), status: :created
      end

      def destroy
        # current_user.questions: someone else's question isn't found (404)
        current_user.questions.find(params[:id]).destroy!
        head :no_content
      end

      private

      # One query for every "helpfulByMe" on the page (instead of one per answer)
      def voted_answer_ids
        current_user.answer_votes.pluck(:answer_id).to_set
      end
    end
  end
end
