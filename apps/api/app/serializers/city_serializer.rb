# Same shape as the web app's City: id is the slug, center is [lng, lat]
class CitySerializer < ApplicationSerializer
  def as_json
    {
      id: record.slug,
      name: record.name,
      newcomers: record.newcomers_count,
      center: [ record.longitude.to_f, record.latitude.to_f ]
    }
  end
end
