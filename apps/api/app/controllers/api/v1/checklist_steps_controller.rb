module Api
  module V1
    # GET /api/v1/checklist: Survival Hub steps in order, each with done for this user
    class ChecklistStepsController < ApplicationController
      def index
        render json: ChecklistStepSerializer.many(
          ChecklistStep.ordered, viewer: current_user,
          done_step_ids: current_user.checklist_completions.pluck(:checklist_step_id).to_set
        )
      end
    end
  end
end
