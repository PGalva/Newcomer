# Content only: the web app adds colour, icon and art by slug (ADR 0018)
class ChecklistStepSerializer < ApplicationSerializer
  def as_json
    {
      id: record.slug,
      title: record.title,
      meta: record.meta,
      category: record.category,
      description: record.description,
      source: record.source,
      needs: record.needs,
      link: record.link,
      done: context.fetch(:done_step_ids, Set.new).include?(record.id)
    }
  end
end
