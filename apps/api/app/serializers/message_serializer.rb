# The web app's ChatMessage union: text messages carry text, meetup messages an eventId
class MessageSerializer < ApplicationSerializer
  def as_json
    base = { id: record.id, kind: record.kind, author: PersonSerializer.one(record.author), sentAt: iso(record.created_at) }
    record.text? ? base.merge(text: record.body) : base.merge(eventId: record.event&.slug)
  end
end
