require "test_helper"

module Api
  module V1
    class SessionsControllerTest < ActionDispatch::IntegrationTest
      test "signing in sets an httpOnly, SameSite=Lax cookie and returns the user" do
        post api_v1_session_path, params: { emailAddress: "Allora@Newcomer.test", password: "newcomer-demo" }, as: :json

        assert_response :created
        assert_equal "allora", json["handle"]
        assert_equal "allora@newcomer.test", json["email"]
        assert_not json.key?("passwordDigest")

        cookie = response.headers["Set-Cookie"].then { Array(_1).join("\n") }
        assert_match(/session_id=/, cookie)
        assert_match(/httponly/i, cookie)
        assert_match(/samesite=lax/i, cookie)
      end

      test "the cookie identifies the user on the next request" do
        sign_in_as users(:allora)

        get api_v1_me_path
        assert_response :ok
        assert_equal "Allora Carvalho", json["name"]
        assert_equal "west-vancouver", json.dig("city", "id")
      end

      test "a wrong password and an unknown email get the same answer" do
        post api_v1_session_path, params: { emailAddress: "allora@newcomer.test", password: "nope" }, as: :json
        wrong_password = [ response.status, json ]

        post api_v1_session_path, params: { emailAddress: "nobody@newcomer.test", password: "nope" }, as: :json
        unknown_email = [ response.status, json ]

        assert_equal [ 401, { "error" => "Wrong email or password" } ], wrong_password
        assert_equal wrong_password, unknown_email
      end

      test "a form post (what a cross-site attack can send) is refused" do
        post api_v1_session_path, params: { emailAddress: "allora@newcomer.test", password: "newcomer-demo" } # urlencoded

        assert_response :unsupported_media_type
        assert_not response.headers["Set-Cookie"].to_s.include?("session_id")
      end

      test "signing out deletes the session on the server" do
        sign_in_as users(:allora)

        assert_difference -> { Session.count }, -1 do
          delete api_v1_session_path
        end
        assert_response :no_content

        get api_v1_me_path
        assert_response :unauthorized
      end
    end
  end
end
