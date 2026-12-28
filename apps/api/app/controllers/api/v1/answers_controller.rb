module Api
  module V1
    # POST   /api/v1/questions/:question_id/answers  answer any question
    # DELETE /api/v1/answers/:id                     only your own answer
    class AnswersController < ApplicationController
      def create
        question = Question.find(params[:question_id])
        answer = question.answers.create!(author: current_user, body: params.require(:answer).require(:text))
        render json: AnswerSerializer.one(answer, viewer: current_user), status: :created
      end

      def destroy
        current_user.answers.find(params[:id]).destroy!
        head :no_content
      end
    end
  end
end
