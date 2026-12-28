# Feed card (top answer only) or thread (every answer, most helpful first)
class QuestionSerializer < ApplicationSerializer
  def as_json
    answers = record.answers.sort_by { |a| [ -a.answer_votes_count, a.created_at ] }
    json = {
      id: record.id,
      author: PersonSerializer.one(record.author),
      text: record.body,
      createdAt: iso(record.created_at),
      category: record.category,
      area: record.area,
      flaggedBy: record.flagged? ? record.flagged_count : nil,
      eventId: record.event&.slug,
      answersCount: record.answers_count
    }
    if context[:with_answers]
      json.merge(answers: AnswerSerializer.many(answers, **context))
    else
      json.merge(topAnswer: answers.first && AnswerSerializer.one(answers.first, **context))
    end
  end
end
