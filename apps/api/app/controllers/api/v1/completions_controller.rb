module Api
  module V1
    # POST   /api/v1/checklist/:step_id/completion  tick a Survival Hub step
    # DELETE /api/v1/checklist/:step_id/completion  untick (the web app's Undo)
    class CompletionsController < ApplicationController
      def create
        step = ChecklistStep.find_by!(slug: params[:step_id])
        find_or_create_safely!(ChecklistCompletion, user: current_user, checklist_step: step)
        render json: ChecklistStepSerializer.one(step, viewer: current_user, done_step_ids: Set[step.id])
      end

      def destroy
        step = ChecklistStep.find_by!(slug: params[:step_id])
        current_user.checklist_completions.find_by(checklist_step: step)&.destroy!
        render json: ChecklistStepSerializer.one(step, viewer: current_user, done_step_ids: Set.new)
      end
    end
  end
end
