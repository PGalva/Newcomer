require "test_helper"

module Api
  module V1
    class HealthControllerTest < ActionDispatch::IntegrationTest
      test "reports ok when the database answers" do
        get api_v1_health_path

        assert_response :ok
        assert_equal "application/json", response.media_type
        body = response.parsed_body
        assert_equal "ok", body["status"]
        assert_equal "ok", body["database"]
      end

      test "reports degraded with 503 when the database is unreachable" do
        # Simulate the database going away for this one request: replace
        # with_connection on ActiveRecord::Base, then put the original back.
        ActiveRecord::Base.define_singleton_method(:with_connection) { |*| raise ActiveRecord::ConnectionNotEstablished, "db down" }
        begin
          get api_v1_health_path
        ensure
          ActiveRecord::Base.singleton_class.remove_method(:with_connection)
        end

        assert_response :service_unavailable
        assert_equal "unreachable", response.parsed_body["database"]
      end
    end
  end
end
