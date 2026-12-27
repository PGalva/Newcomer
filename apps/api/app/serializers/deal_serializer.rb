class DealSerializer < ApplicationSerializer
  def as_json
    {
      id: record.slug,
      category: record.category,
      name: record.name,
      mark: record.mark,
      offer: record.offer,
      detail: record.detail,
      place: record.place,
      when: record.availability,
      sharedBy: record.shared_by && { name: record.shared_by.name, avatar: record.shared_by.avatar_url },
      confirmations: record.confirmations_count,
      checked: record.checked_on&.strftime("%b %Y"),
      savedByMe: context.fetch(:saved_deal_ids, Set.new).include?(record.id)
    }
  end
end
