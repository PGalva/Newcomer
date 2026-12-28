# A chat row. DMs have no title: the other person stands in for it.
# unreadCount and lastMessage come precomputed for the whole list (see
# Conversation.summaries_for), so the list costs a fixed number of queries.
class ConversationSerializer < ApplicationSerializer
  def as_json
    other = record.kind_dm? ? record.members.find { |m| m.id != viewer.id } : nil
    last = context.fetch(:last_messages, {})[record.id]
    json = {
      id: record.id,
      kind: record.kind,
      title: other ? other.name : record.title,
      tag: other ? other.residency : (record.kind_meetup? ? "Meetup chat" : nil),
      avatar: other&.avatar_url,
      photo: record.photo_url,
      eventId: record.event&.slug,
      members: record.members_count,
      unreadCount: context.fetch(:unread_counts, {}).fetch(record.id, 0),
      lastMessage: last && MessageSerializer.one(last)
    }
    context[:messages] ? json.merge(messages: MessageSerializer.many(context[:messages])) : json
  end
end
