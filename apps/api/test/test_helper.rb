ENV["RAILS_ENV"] ||= "test"
require_relative "../config/environment"
require "rails/test_help"

module ActiveSupport
  class TestCase
    # Run tests in parallel with specified workers
    parallelize(workers: :number_of_processors)

    # Setup all fixtures in test/fixtures/*.yml for all tests in alphabetical order.
    fixtures :all

    # Add more helper methods to be used by all tests here...
  end
end

class ActionDispatch::IntegrationTest
  # Signs in through the real endpoint, so tests exercise the cookie flow
  def sign_in_as(user, password: user.handle == "allora" ? "newcomer-demo" : "arfat-secret")
    post api_v1_session_path, params: { emailAddress: user.email_address, password: password }, as: :json
    assert_response :created
  end

  def json
    response.parsed_body
  end

  # How many SQL queries a block runs (to catch N+1 queries)
  def count_queries(&block)
    count = 0
    counter = ->(*, payload) { count += 1 unless payload[:name].in?(%w[SCHEMA TRANSACTION]) }
    ActiveSupport::Notifications.subscribed(counter, "sql.active_record", &block)
    count
  end
end
