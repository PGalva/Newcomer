module Api
  module V1
    # GET /api/v1/events(?city=west-vancouver): upcoming meetups for the map.
    # Defaults to the signed-in user's city.
    class EventsController < ApplicationController
      def index
        city = params[:city].present? ? City.find_by!(slug: params[:city]) : current_user.city
        events = Event.upcoming.where(city: city).includes(:city, :host)
        render json: EventSerializer.many(events, viewer: current_user, joined_event_ids: current_user.event_joins.pluck(:event_id).to_set)
      end
    end
  end
end
