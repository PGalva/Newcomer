# Pretend to be a neighbour, to watch live chat in the browser (Phase 4e).
#
#   bin/rails "chat:say[arfat,Are you coming on Saturday?]"
#   bin/rails "chat:say[marcus,On my way,4]"     # into conversation 4
#
# Without a conversation id, it writes in the DM between that person and the
# demo account (Allora). The message goes through the model, so it is
# validated and broadcast exactly like one sent from the app.
namespace :chat do
  desc "Send a chat message as someone else (development)"
  task :say, %i[handle text conversation_id] => :environment do |_task, args|
    abort "This is a development tool." if Rails.env.production?

    author = User.find_by!(handle: args[:handle])
    conversation =
      if args[:conversation_id].present?
        author.conversations.find(args[:conversation_id])
      else
        demo = User.find_by!(handle: "allora")
        author.conversations.kind_dm.find_by!(id: demo.memberships.select(:conversation_id))
      end

    message = conversation.messages.create!(author: author, kind: "text", body: args[:text])
    puts "#{author.name} → #{conversation.title || 'DM'} (##{conversation.id}): #{message.body}"
  end
end
