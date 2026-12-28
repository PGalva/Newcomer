module Api
  module V1
    # PATCH /api/v1/conversations/:conversation_id/read
    # Opening a chat: one UPDATE of last_read_at (ADR 0018). Idempotent.
    class ReadsController < ApplicationController
      def update
        membership = current_user.memberships.find_by!(conversation_id: params[:conversation_id])
        membership.mark_read!
        render json: { conversationId: membership.conversation_id, unreadCount: 0, lastReadAt: membership.last_read_at.iso8601 }
      end
    end
  end
end
