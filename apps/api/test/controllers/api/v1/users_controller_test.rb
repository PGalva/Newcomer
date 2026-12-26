require "test_helper"

module Api
  module V1
    class UsersControllerTest < ActionDispatch::IntegrationTest
      test "signing up creates the account and signs in (camelCase keys accepted)" do
        assert_difference -> { User.count }, +1 do
          post api_v1_users_path, as: :json, params: {
            user: { name: "Luana Ribeiro", emailAddress: "luana@example.com", password: "long-enough", city: "west-vancouver", arrival: "this-month" }
          }
        end

        assert_response :created
        assert_equal "luana-ribeiro", json["handle"]
        assert_equal "West Vancouver", json.dig("city", "name")

        get api_v1_me_path
        assert_response :ok
        assert_equal "luana@example.com", json["email"]
      end

      test "invalid sign-up explains each field" do
        post api_v1_users_path, as: :json, params: { user: { name: "X", emailAddress: "allora@newcomer.test", password: "short" } }

        assert_response :unprocessable_content
        assert_includes json.dig("details", "email_address").first, "already been taken"
        assert_includes json.dig("details", "password").first, "too short"
      end

      test "an unknown city is a 404" do
        post api_v1_users_path, as: :json, params: { user: { name: "X", emailAddress: "x@example.com", password: "long-enough", city: "atlantis" } }

        assert_response :not_found
      end
    end
  end
end
