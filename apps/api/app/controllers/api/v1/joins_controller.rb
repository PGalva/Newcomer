module Api
  module V1
    # POST   /api/v1/events/:event_id/join  "I'm in"
    # DELETE /api/v1/events/:event_id/join  leave
    class JoinsController < ApplicationController
      def create
        event = Event.find(params[:event_id])
        find_or_create_safely!(EventJoin, user: current_user, event: event)
        render json: EventSerializer.one(event.reload, viewer: current_user, joined_event_ids: Set[event.id])
      end

      def destroy
        event = Event.find(params[:event_id])
        current_user.event_joins.find_by(event: event)&.destroy!
        render json: EventSerializer.one(event.reload, viewer: current_user, joined_event_ids: Set.new)
      end
    end
  end
end
