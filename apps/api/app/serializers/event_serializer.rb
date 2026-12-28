# Same shape as the web app's MeetupEvent: coordinates are [lng, lat] for MapLibre
class EventSerializer < ApplicationSerializer
  def as_json
    {
      id: record.slug,
      cityId: record.city.slug,
      title: record.title,
      startsAt: iso(record.starts_at),
      place: record.place,
      category: record.category,
      going: record.going_count,
      free: record.free,
      thisWeekend: record.this_weekend?,
      photo: record.photo_url,
      host: record.host && PersonSerializer.one(record.host),
      coordinates: [ record.longitude.to_f, record.latitude.to_f ],
      joinedByMe: context.fetch(:joined_event_ids, Set.new).include?(record.id)
    }
  end
end
