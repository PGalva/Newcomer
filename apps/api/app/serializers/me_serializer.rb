# The signed-in user, with the private fields only they can see
class MeSerializer < ApplicationSerializer
  def as_json
    PersonSerializer.one(record).merge(
      email: record.email_address,
      city: record.city && CitySerializer.one(record.city),
      arrival: record.arrival,
      country: record.country,
      bio: record.bio
    )
  end
end
