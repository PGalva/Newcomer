module Api
  module V1
    # GET /api/v1/deals(?category=groceries)
    class DealsController < ApplicationController
      def index
        deals = Deal.where(city: current_user.city).includes(:shared_by).order(confirmations_count: :desc)
        deals = deals.where(category: params[:category]) if params[:category].present?
        render json: DealSerializer.many(deals, viewer: current_user, saved_deal_ids: current_user.saved_deals.pluck(:deal_id).to_set)
      end
    end
  end
end
