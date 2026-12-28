module Api
  module V1
    # GET /api/v1/events                  upcoming meetups in my city (the map)
    # GET /api/v1/events?city=north-van   ...in another city
    # GET /api/v1/events?joined=true      upcoming meetups I joined, any city (Profile)
    # GET /api/v1/events/walk             one meetup by slug (Home and Chat cards)
    class EventsController < ApplicationController
      def index
        events = Event.upcoming.includes(:city, :host)
        events =
          if params[:joined] == "true"
            events.where(id: current_user.event_joins.select(:event_id))
          else
            events.where(city: params[:city].present? ? City.find_by!(slug: params[:city]) : current_user.city)
          end
        render json: EventSerializer.many(events, viewer: current_user, joined_event_ids: joined_ids)
      end

      def show
        event = Event.includes(:city, :host).find_by!(slug: params[:id])
        render json: EventSerializer.one(event, viewer: current_user, joined_event_ids: joined_ids)
      end

      private

      def joined_ids = current_user.event_joins.pluck(:event_id).to_set
    end
  end
end
