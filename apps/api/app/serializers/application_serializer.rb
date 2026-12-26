# Turns a record into the Hash the React app receives (ADR 0020).
#
# - Keys are camelCase, matching the TypeScript types in apps/web.
# - Only the fields written here leave the API: render json: user would also
#   send password_digest; a serializer never does.
# - `viewer` is the signed-in user, for fields like joinedByMe. Anything that
#   would need a query per record (sets of ids, counts) is computed once by the
#   controller and passed in as context, to avoid N+1 queries.
class ApplicationSerializer
  def self.one(record, **context)
    new(record, **context).as_json
  end

  def self.many(records, **context)
    records.map { |record| one(record, **context) }
  end

  def initialize(record, viewer: nil, **context)
    @record = record
    @viewer = viewer
    @context = context
  end

  private

  attr_reader :record, :viewer, :context

  def iso(time)
    time&.iso8601
  end
end
