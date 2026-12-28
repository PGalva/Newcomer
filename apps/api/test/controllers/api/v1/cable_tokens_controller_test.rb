require "test_helper"

module Api
  module V1
    class CableTokensControllerTest < ActionDispatch::IntegrationTest
      test "a signed-in user gets a one-minute ticket that names them" do
        sign_in_as users(:allora)

        post api_v1_cable_token_path, as: :json
        assert_response :ok
        token = response.parsed_body["token"]
        assert_equal users(:allora), User.find_signed(token, purpose: :cable)
      end

      test "no session, no ticket" do
        post api_v1_cable_token_path, as: :json
        assert_response :unauthorized
      end
    end
  end
end
