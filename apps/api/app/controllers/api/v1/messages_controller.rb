module Api
  module V1
    # POST /api/v1/conversations/:conversation_id/messages
    #   { message: { text: "…" } }        a text message
    #   { message: { eventId: "walk" } }   share a meetup in the chat
    class MessagesController < ApplicationController
      def create
        # Through current_user: a chat you're not in is a 404 (ADR 0021)
        conversation = current_user.conversations.find(params[:conversation_id])
        attrs = params.require(:message).permit(:text, :event_id)
        message =
          if attrs[:event_id].present?
            conversation.messages.create!(author: current_user, kind: "meetup", event: Event.find_by!(slug: attrs[:event_id]))
          else
            conversation.messages.create!(author: current_user, kind: "text", body: attrs[:text])
          end

        # Sending means you've read everything above it (same as the web app)
        conversation.memberships.find_by!(user: current_user).mark_read!(message.created_at)
        render json: MessageSerializer.one(message), status: :created
      end
    end
  end
end
