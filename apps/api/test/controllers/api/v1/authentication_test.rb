require "test_helper"

module Api
  module V1
    # Every private endpoint says 401 to a signed-out browser, in JSON
    class AuthenticationTest < ActionDispatch::IntegrationTest
      PRIVATE = %w[/api/v1/me /api/v1/questions /api/v1/events /api/v1/conversations /api/v1/deals /api/v1/checklist].freeze

      test "private endpoints require a session" do
        PRIVATE.each do |path|
          get path
          assert_response :unauthorized, "#{path} should require sign-in"
          assert_equal "Sign in to continue", json["error"]
        end
      end

      test "a forged cookie is ignored" do
        cookies[:session_id] = Session.create!(user: users(:allora)).id.to_s # not signed by Rails

        get api_v1_me_path
        assert_response :unauthorized
      end

      test "health and cities are public" do
        get api_v1_health_path
        assert_response :ok
        get api_v1_cities_path
        assert_response :ok
        assert_equal [ { "id" => "west-vancouver", "name" => "West Vancouver", "newcomers" => 0, "center" => [ -123.19, 49.333 ] } ], json
      end
    end
  end
end
