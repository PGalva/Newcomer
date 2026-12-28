module Api
  module V1
    # GET /api/v1/conversations      the user's chats, newest activity first
    # GET /api/v1/conversations/:id  one chat with its messages
    class ConversationsController < ApplicationController
      def index
        conversations = current_user.conversations.includes(:members, :event)
        summaries = Conversation.summaries_for(current_user)
        newest = ->(c) { summaries[:last_messages][c.id]&.created_at || c.created_at }
        render json: ConversationSerializer.many(conversations.sort_by(&newest).reverse, viewer: current_user, **summaries)
      end

      def show
        # Scoped to the user's own chats: someone else's chat is a 404, not a 403,
        # so the API doesn't even confirm it exists.
        conversation = current_user.conversations.includes(:members, :event).find(params[:id])
        membership = conversation.memberships.find_by!(user: current_user)
        messages = conversation.messages.order(:created_at).includes(:author, :event)
        render json: ConversationSerializer.one(
          conversation, viewer: current_user, messages: messages,
          unread_counts: { conversation.id => membership.unread_count },
          last_messages: { conversation.id => messages.last }
        )
      end
    end
  end
end
