# One signed-in browser. The cookie only holds this row's id, signed by Rails
# so it can't be forged; deleting the row signs that browser out (ADR 0019).
class Session < ApplicationRecord
  belongs_to :user
end
