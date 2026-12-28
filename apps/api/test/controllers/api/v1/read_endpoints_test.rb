require "test_helper"

module Api
  module V1
    class ReadEndpointsTest < ActionDispatch::IntegrationTest
      setup { sign_in_as users(:allora) }

      test "questions: feed with the most helpful answer and whether I voted" do
        answers(:from_arfat).answer_votes.create!(user: users(:allora))

        get api_v1_questions_path
        assert_response :ok
        question = json.first
        assert_equal "Do I need an appointment for the SIN?", question["text"]
        assert_equal "allora", question.dig("author", "handle")
        assert_equal 1, question.dig("topAnswer", "helpful")
        assert question.dig("topAnswer", "helpfulByMe")
        assert_not question.key?("answers")
      end

      test "questions: filter by category, thread with every answer, 404 for unknown ids" do
        get api_v1_questions_path(category: "housing")
        assert_equal [], json

        get api_v1_question_path(questions(:sin))
        assert_equal 1, json["answers"].size
        assert_equal false, json["answers"].first["helpfulByMe"]

        get api_v1_question_path(id: 0)
        assert_response :not_found
      end

      test "questions: the ones I asked and the ones I answered" do
        get api_v1_questions_path(mine: "asked")
        assert_equal [ questions(:sin).id ], json.map { |q| q["id"] }

        get api_v1_questions_path(mine: "answered")
        assert_equal [], json

        get api_v1_me_path
        assert_equal 1, json["questionsCount"]
        assert_equal 0, json["answersCount"]
      end

      test "events: upcoming meetups in my city, with joinedByMe and [lng, lat]" do
        get api_v1_events_path
        assert_response :ok
        walk = json.first
        assert_equal "walk", walk["id"]
        assert_equal "Seawall walk & coffee", walk["title"]
        assert walk["joinedByMe"]
        assert_equal [ -123.1515, 49.3262 ], walk["coordinates"]
        assert_equal "west-vancouver", walk["cityId"]
      end

      test "events: one meetup by slug, and the ones I joined" do
        get api_v1_event_path("walk")
        assert_response :ok
        assert_equal "walk", json["id"]
        assert json["joinedByMe"]

        get api_v1_events_path(joined: true)
        assert_equal [ "walk" ], json.map { |e| e["id"] }

        get api_v1_event_path("nope")
        assert_response :not_found
      end

      test "conversations: unread counts, DM titled by the other person, last message" do
        get api_v1_conversations_path
        assert_response :ok
        dm = json.find { _1["kind"] == "dm" }
        assert_equal "Arfat Shaikh", dm["title"]
        assert_equal 2, dm["unreadCount"]
        assert_equal "Thanks!", dm.dig("lastMessage", "text")
        assert_equal "dm", json.first["kind"], "newest activity first"
      end

      test "conversations: the list costs the same number of queries for 1 or 10 chats" do
        baseline = count_queries { get api_v1_conversations_path }

        9.times do |i|
          chat = Conversation.create!(kind: "group", title: "Group #{i}")
          chat.memberships.create!(user: users(:allora))
          chat.memberships.create!(user: users(:arfat)) # only members can post
          chat.messages.create!(author: users(:arfat), kind: "text", body: "hi #{i}")
        end

        assert_equal baseline, count_queries { get api_v1_conversations_path }
        assert_equal 10, json.size
      end

      test "conversations: a chat shows its messages in order" do
        get api_v1_conversation_path(conversations(:dm_arfat))
        assert_response :ok
        assert_equal [ "Of course, happy to help.", "Bring your passport.", "And the permit letter.", "Thanks!" ], json["messages"].map { _1["text"] }
      end

      test "conversations: someone else's chat is a 404" do
        get api_v1_conversation_path(conversations(:brasanada)) # Allora isn't a member
        assert_response :not_found
      end

      test "deals and checklist say what I saved and what I've done" do
        get api_v1_deals_path
        assert_equal({ "thrift" => false, "market" => true }, json.to_h { [ _1["id"], _1["savedByMe"] ] })

        get api_v1_checklist_path
        assert_equal [ [ "phone", true ], [ "msp", false ] ], json.map { [ _1["id"], _1["done"] ] }
        assert_equal [ "Passport", "Unlocked phone" ], json.first["needs"]
      end
    end
  end
end
