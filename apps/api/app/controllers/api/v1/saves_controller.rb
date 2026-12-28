module Api
  module V1
    # POST   /api/v1/deals/:deal_id/save  save a deal (the heart)
    # DELETE /api/v1/deals/:deal_id/save  unsave
    # :deal_id is the slug ("market"), the same id the web app uses.
    class SavesController < ApplicationController
      def create
        deal = Deal.find_by!(slug: params[:deal_id])
        find_or_create_safely!(SavedDeal, user: current_user, deal: deal)
        render json: DealSerializer.one(deal, viewer: current_user, saved_deal_ids: Set[deal.id])
      end

      def destroy
        deal = Deal.find_by!(slug: params[:deal_id])
        current_user.saved_deals.find_by(deal: deal)&.destroy!
        render json: DealSerializer.one(deal, viewer: current_user, saved_deal_ids: Set.new)
      end
    end
  end
end
