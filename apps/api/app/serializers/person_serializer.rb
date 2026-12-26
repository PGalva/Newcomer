# Anyone shown on screen: author, member, host (the web app's Person type)
class PersonSerializer < ApplicationSerializer
  def as_json
    {
      id: record.id,
      handle: record.handle,
      name: record.name,
      avatar: record.avatar_url,
      residency: record.residency,
      badge: record.badge_label && { label: record.badge_label, tone: record.badge_tone }
    }
  end
end
