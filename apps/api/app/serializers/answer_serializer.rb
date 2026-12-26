class AnswerSerializer < ApplicationSerializer
  def as_json
    {
      id: record.id,
      author: PersonSerializer.one(record.author),
      text: record.body,
      createdAt: iso(record.created_at),
      helpful: record.answer_votes_count,
      helpfulByMe: context.fetch(:voted_answer_ids, Set.new).include?(record.id)
    }
  end
end
