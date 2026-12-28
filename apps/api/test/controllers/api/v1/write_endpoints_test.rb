require "test_helper"

module Api
  module V1
    class WriteEndpointsTest < ActionDispatch::IntegrationTest
      setup { sign_in_as users(:allora) }

      # ---- Profile ----------------------------------------------------------

      test "PATCH /me changes only my own profile" do
        patch api_v1_me_path, as: :json, params: { me: { bio: "Looking for a running group", arrival: "this-month" } }

        assert_response :ok
        assert_equal "Looking for a running group", json["bio"]
        assert_equal "this-month", users(:allora).reload.arrival
      end

      test "PATCH /me sets neighbourhoods and interests" do
        patch api_v1_me_path, as: :json, params: { me: { neighbourhoods: [ "Ambleside" ], interests: [ "Hiking", "Cooking" ] } }

        assert_response :ok
        assert_equal [ "Ambleside" ], json["neighbourhoods"]
        assert_equal [ "Hiking", "Cooking" ], users(:allora).reload.interests
      end

      test "PATCH /me validates like sign-up does" do
        patch api_v1_me_path, as: :json, params: { me: { arrival: "yesterday" } }

        assert_response :unprocessable_content
        assert json.dig("details", "arrival")
      end

      # ---- Questions and answers ------------------------------------------

      test "asking a question puts it in my city with me as the author" do
        assert_difference -> { users(:allora).questions.count }, +1 do
          post api_v1_questions_path, as: :json, params: { question: { text: "Where do I get a library card?", category: "paperwork" } }
        end

        assert_response :created
        assert_equal "allora", json.dig("author", "handle")
        assert_equal [], json["answers"]
        assert_equal cities(:west_vancouver), Question.last.city
      end

      test "an invalid question explains what's wrong" do
        post api_v1_questions_path, as: :json, params: { question: { text: "", category: "gossip" } }

        assert_response :unprocessable_content
        assert json.dig("details", "body")
        assert json.dig("details", "category")
      end

      test "answering adds to the thread and to answersCount" do
        assert_difference -> { questions(:sin).reload.answers_count }, +1 do
          post api_v1_question_answers_path(questions(:sin)), as: :json, params: { answer: { text: "Go before 9am." } }
        end

        assert_response :created
        assert_equal "Go before 9am.", json["text"]
      end

      test "I can delete my own question and answer" do
        mine = questions(:sin).answers.create!(author: users(:allora), body: "My own tip")
        delete api_v1_answer_path(mine)
        assert_response :no_content

        delete api_v1_question_path(questions(:sin)) # Allora asked it
        assert_response :no_content
        assert_not Question.exists?(questions(:sin).id)
      end

      test "someone else's question or answer is a 404, and stays" do
        theirs = Question.create!(author: users(:arfat), body: "Arfat's question", category: "social")
        delete api_v1_question_path(theirs)
        assert_response :not_found
        assert Question.exists?(theirs.id)

        delete api_v1_answer_path(answers(:from_arfat))
        assert_response :not_found
        assert Answer.exists?(answers(:from_arfat).id)
      end

      # ---- Votes ------------------------------------------------------------

      test "voting is idempotent and undoable" do
        answer = answers(:from_arfat)

        2.times do
          post api_v1_answer_vote_path(answer), as: :json
          assert_response :ok
        end
        assert_equal 1, json["helpful"]
        assert json["helpfulByMe"]

        2.times do
          delete api_v1_answer_vote_path(answer)
          assert_response :ok
        end
        assert_equal 0, json["helpful"]
        assert_not json["helpfulByMe"]
      end

      test "nobody can mark their own answer as helpful" do
        mine = questions(:sin).answers.create!(author: users(:allora), body: "My own tip")

        post api_v1_answer_vote_path(mine), as: :json

        assert_response :unprocessable_content
        assert_equal 0, mine.reload.answer_votes_count
      end

      # ---- Meetups, deals, checklist ---------------------------------------

      test "joining and leaving a meetup is idempotent and moves going" do
        event = events(:walk) # Allora already joined in the fixtures (going 1)

        delete api_v1_event_join_path(event)
        assert_response :ok
        assert_equal 0, json["going"]
        assert_not json["joinedByMe"]

        2.times { post api_v1_event_join_path(event), as: :json }
        assert_response :ok
        assert_equal 1, json["going"]
        assert json["joinedByMe"]
      end

      test "saving a deal by its slug" do
        post api_v1_deal_save_path("thrift"), as: :json
        assert_response :ok
        assert json["savedByMe"]

        delete api_v1_deal_save_path("thrift")
        assert_not json["savedByMe"]
      end

      test "ticking and unticking a checklist step" do
        post api_v1_checklist_step_completion_path("msp"), as: :json
        assert_response :ok
        assert json["done"]

        delete api_v1_checklist_step_completion_path("msp")
        assert_not json["done"]

        post api_v1_checklist_step_completion_path("nope"), as: :json
        assert_response :not_found
      end

      # ---- Chat ---------------------------------------------------------------

      test "sending a message adds it to the chat and marks it read" do
        chat = conversations(:dm_arfat)

        post api_v1_conversation_messages_path(chat), as: :json, params: { message: { text: "See you tomorrow!" } }

        assert_response :created
        assert_equal "See you tomorrow!", json["text"]
        assert_equal 0, memberships(:allora_in_dm).reload.unread_count
      end

      test "sharing a meetup in a chat" do
        post api_v1_conversation_messages_path(conversations(:dm_arfat)), as: :json, params: { message: { eventId: "walk" } }

        assert_response :created
        assert_equal "meetup", json["kind"]
        assert_equal "walk", json["eventId"]
      end

      test "a chat I'm not in is a 404, and nothing is written" do
        assert_no_difference -> { Message.count } do
          post api_v1_conversation_messages_path(conversations(:brasanada)), as: :json, params: { message: { text: "hi" } }
        end

        assert_response :not_found
      end

      test "opening a chat marks it read" do
        assert_equal 2, memberships(:allora_in_dm).unread_count

        patch api_v1_conversation_read_path(conversations(:dm_arfat)), as: :json

        assert_response :ok
        assert_equal 0, json["unreadCount"]
        assert_equal 0, memberships(:allora_in_dm).reload.unread_count
      end

      # ---- Guards -------------------------------------------------------------

      test "writes need a session" do
        delete api_v1_session_path

        post api_v1_questions_path, as: :json, params: { question: { text: "x", category: "social" } }
        assert_response :unauthorized
        post api_v1_event_join_path(events(:walk)), as: :json
        assert_response :unauthorized
      end
    end
  end
end
