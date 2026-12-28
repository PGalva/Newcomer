# The signed-in user, with the private fields only they can see
class MeSerializer < ApplicationSerializer
  def as_json
    PersonSerializer.one(record).merge(
      email: record.email_address,
      city: record.city && CitySerializer.one(record.city),
      arrival: record.arrival,
      country: record.country,
      bio: record.bio,
      neighbourhoods: record.neighbourhoods,
      interests: record.interests,
      # Profile stats: two COUNT queries, cheaper than sending every question
      questionsCount: record.questions.count,
      answersCount: record.answers.count
    )
  end
end
