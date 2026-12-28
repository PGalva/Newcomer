# Demo data: the same people, questions, meetups, chats, deals and checklist the
# web app shows from apps/web/src/mocks. Run with `bin/rails db:seed`, or start
# over with `bin/rails db:seed:replant`.
#
# Idempotent: running it twice doesn't duplicate anything. Reference rows are
# found by a stable key (slug, handle, title); content that only makes sense
# once (messages, answers) is created only when its parent is new.
#
# Counter columns (going_count, members_count, answer_votes_count) start at the
# demo figures the screens show, because those crowds aren't real users here.
# From then on Rails' counter_cache keeps them up to date (ADR 0018).

# Production (the public demo, Phase 5a): only on purpose, and never with the
# password written below. Run once on the server with
#   SEED_DEMO=1 DEMO_PASSWORD=<your choice> bin/rails db:seed
if Rails.env.production?
  abort "Set SEED_DEMO=1 to load the demo content in production." unless ENV["SEED_DEMO"] == "1"
  abort "Set DEMO_PASSWORD (12+ characters) for the demo account." if ENV["DEMO_PASSWORD"].to_s.length < 12
end
demo_password = Rails.env.production? ? ENV.fetch("DEMO_PASSWORD") : "newcomer-demo"

now = Time.current

# "Sat 10:00" -> the next Saturday at 10:00 (today counts if it's still ahead)
next_at = lambda do |wday, hour, minute = 0|
  day = now.to_date
  day += 1 until day.wday == wday && now < day.in_time_zone.change(hour: hour, min: minute)
  day.in_time_zone.change(hour: hour, min: minute)
end
SATURDAY = 6
SUNDAY = 0

ActiveRecord::Base.transaction do
  # ---- Cities (mocks/onboarding.ts) ------------------------------------------
  cities = [
    { slug: "vancouver", name: "Vancouver", newcomers_count: 1240, latitude: 49.2827, longitude: -123.1207 },
    { slug: "west-vancouver", name: "West Vancouver", newcomers_count: 186, latitude: 49.333, longitude: -123.19 },
    { slug: "north-vancouver", name: "North Vancouver", newcomers_count: 412, latitude: 49.32, longitude: -123.0728 },
    { slug: "abbotsford", name: "Abbotsford", newcomers_count: 298, latitude: 49.0504, longitude: -122.3045 }
  ].to_h do |attrs|
    city = City.find_or_initialize_by(slug: attrs[:slug])
    city.update!(attrs)
    [ attrs[:slug].to_sym, city ]
  end
  west_van = cities[:"west-vancouver"]

  # ---- People (mocks/community.ts) -------------------------------------------
  # "allora" is the demo user (the web app's "me"). Sign in locally with
  #   allora@newcomer.test / newcomer-demo
  # In production her password is DEMO_PASSWORD instead (see the top).
  # Everyone else gets a random password nobody knows.
  people = [
    { handle: "allora", name: "Allora Carvalho", avatar_url: "/images/allora-hero.jpg", residency: "New resident · in BC 3 weeks",
      arrival: "1-3-months", country: "Brazil",
      neighbourhoods: [ "Ambleside", "Dundarave" ], interests: [ "Hiking", "Job search", "Português · English" ],
      bio: "Hi guys, I'm a new student in West Vancouver. Looking for hiking buddies and tips on a first job here." },
    { handle: "camilla", name: "Camilla Santiago", avatar_url: "/images/avatar-camilla.png", residency: "New resident · in BC 2 weeks" },
    { handle: "arfat", name: "Arfat Shaikh", avatar_url: "/images/avatar-arfat.png", residency: "Veteran · 4 yrs", badge_label: "Veteran · 4 yrs", badge_tone: "mint" },
    { handle: "hoshu", name: "Ho Shu Sha Yo", avatar_url: "/images/avatar-hoshu.png", residency: "New resident · in BC 5 days", badge_label: "Nov 2026 arrivals", badge_tone: "pink" },
    { handle: "marcus", name: "Marcus T.", avatar_url: "/images/avatar-marcus.png", residency: "Veteran · 9 yrs", badge_label: "Veteran · 9 yrs", badge_tone: "mint" },
    { handle: "rafael", name: "Rafael Moura", avatar_url: "/images/avatar-rafael.png", residency: "In BC 1 month · Nov 2026 arrivals" },
    { handle: "camila-souza", name: "Camila Souza", residency: "In BC 2 yrs · BrasaNada" },
    { handle: "luana", name: "Luana Ribeiro", residency: "New resident · in BC 1 week" },
    { handle: "diego", name: "Diego Ramírez", residency: "In BC 3 yrs · Latam BC WestVan" }
  ].to_h do |attrs|
    user = User.find_or_initialize_by(handle: attrs[:handle])
    password = attrs[:handle] == "allora" ? demo_password : SecureRandom.base58(24)
    user.update!(attrs.merge(city: west_van, email_address: "#{attrs[:handle]}@newcomer.test", password: password))
    [ attrs[:handle].tr("-", "_").to_sym, user ]
  end
  me = people[:allora]

  # ---- Meetups (mocks/events.ts) ---------------------------------------------
  events = [
    { key: :walk, title: "Seawall walk & coffee", starts_at: next_at.(SATURDAY, 10), place: "Ambleside Park", category: "outdoor",
      going_count: 8, photo_url: "/images/event-seawall.jpg", host: people[:arfat], latitude: 49.3262, longitude: -123.1515 },
    { key: :language, title: "Portuguese–English language swap", starts_at: next_at.(SATURDAY, 16), place: "Dundarave", category: "social",
      going_count: 14, photo_url: "/images/event-language.jpg", host: people[:hoshu], latitude: 49.3346, longitude: -123.1849 },
    { key: :jobs, title: "Newcomer job-search circle", starts_at: next_at.(SUNDAY, 11), place: "Public library", category: "networking",
      going_count: 6, photo_url: "/images/event-jobs.jpg", host: people[:marcus], latitude: 49.3291, longitude: -123.1628 },
    { key: :lighthouse, title: "Easy walk at Lighthouse Park", starts_at: next_at.(SATURDAY, 9), place: "Lighthouse Park", category: "outdoor",
      going_count: 4, host: people[:rafael], latitude: 49.3375, longitude: -123.2614 },
    { key: :picnic, title: "Brazilian picnic", starts_at: next_at.(SATURDAY, 13), place: "Ambleside Park", category: "outdoor",
      going_count: 18, photo_url: "/images/event-seawall.jpg", host: people[:camila_souza], latitude: 49.3248, longitude: -123.1468 }
  ].to_h do |attrs|
    slug = attrs[:key].to_s
    # Older databases have the row under a placeholder slug: find it by title once
    event = Event.find_by(slug: slug) || Event.find_or_initialize_by(city: west_van, title: attrs[:title])
    # going_count is only set on creation: afterwards it belongs to counter_cache
    event.going_count = attrs[:going_count] if event.new_record?
    event.update!(attrs.except(:key, :going_count).merge(slug: slug))
    [ attrs[:key], event ]
  end

  # The web app starts with the Seawall walk joined
  EventJoin.find_or_create_by!(user: me, event: events[:walk])

  # ---- Questions and answers (mocks/community.ts) ----------------------------
  questions = [
    { author: people[:camilla], minutes_ago: 12, category: "paperwork", area: "North Vancouver",
      body: "Do I need an appointment for the SIN at the North Van Service Canada office? My work permit just arrived.",
      answers: [
        { author: people[:arfat], minutes_ago: 10, votes: 8, body: "I went without one last month. Go early and bring your passport and permit; it took me about 40 minutes." },
        { author: people[:hoshu], minutes_ago: 8, votes: 3, body: "Same here at the Lonsdale office. Ask for the printed SIN confirmation letter, the bank asked me for it." },
        { author: people[:marcus], minutes_ago: 5, votes: 2, body: "You can also apply online but in person is faster. Mornings on Tuesday are the quietest." }
      ] },
    { author: people[:hoshu], minutes_ago: 60, category: "housing", area: "West Vancouver", flagged_count: 5,
      body: "Is this listing legit? Basement suite in Dundarave, the landlord is abroad and wants an e-transfer before I can see it.",
      answers: [
        { author: people[:marcus], minutes_ago: 50, votes: 12, body: "Classic scam. Never send money before you see the place and meet the landlord in person." },
        { author: people[:arfat], minutes_ago: 41, votes: 7, body: "Report the ad on the site too. Real landlords show the suite first." }
      ] },
    { author: people[:rafael], minutes_ago: 180, category: "social", area: "West Vancouver", event: events[:lighthouse],
      body: "Anyone up for an easy walk at Lighthouse Park this Saturday morning? Coffee after.",
      answers: [] }
  ]

  questions.each do |q|
    question = Question.find_or_initialize_by(author: q[:author], body: q[:body])
    next unless question.new_record?

    question.update!(q.slice(:category, :area, :event).merge(city: west_van, flagged_count: q[:flagged_count] || 0,
                                                         created_at: now - q[:minutes_ago].minutes))
    q[:answers].each do |a|
      question.answers.create!(author: a[:author], body: a[:body], answer_votes_count: a[:votes],
                               created_at: now - a[:minutes_ago].minutes)
    end
  end

  # ---- Chat (mocks/chat.ts) --------------------------------------------------
  # Each conversation: who is in it, its messages (minutes ago) and how many of
  # the latest ones Allora hasn't read yet (Figma: Arfat 2, Seawall walk 5).
  chats = [
    { kind: "group", title: "BrasaNada", photo_url: "/images/event-seawall.jpg", members_count: 512,
      members: %i[camila_souza luana], messages: [
        [ :camila_souza, 62, "Gente, quem topa um piquenique brasileiro no sábado?" ],
        [ :luana, 59, "Eu vou! Primeira vez que encontro a galera daqui" ],
        [ :allora, 57, "Bem-vindos! levo o pão de queijo" ],
        [ :camila_souza, 56, { meetup: :picnic } ]
      ] },
    { kind: "group", title: "Latam BC WestVan", photo_url: "/images/event-language.jpg", members_count: 248,
      members: %i[diego arfat], messages: [
        [ :diego, 300, "¿Alguien sabe dónde cambiar la licencia de conducir?" ],
        [ :arfat, 290, "ICBC on Marine Drive. Book online first, the line is long." ]
      ] },
    { kind: "group", title: "Nov 2026 arrivals", photo_url: "/images/allora-hero.jpg", members_count: 63,
      members: %i[rafael hoshu], messages: [
        [ :rafael, 1500, "Anyone else still waiting for their Compass card?" ],
        [ :hoshu, 1490, "Got mine at London Drugs, took two minutes." ]
      ] },
    { kind: "dm", key: "arfat", members: %i[arfat], unread: 2, messages: [
        [ :allora, 25, "Hi Arfat! I'm going to Service Canada tomorrow for my SIN. Can I ask you a few things?" ],
        [ :arfat, 20, "Of course, happy to help." ],
        [ :arfat, 18, "Sure! Bring your passport and the permit letter." ]
      ] },
    { kind: "dm", key: "camilla", members: %i[camilla], messages: [
        [ :camilla, 75, "Welcome to West Van! I arrived two weeks ago too." ],
        [ :allora, 68, "Thank you! Still figuring out the buses" ],
        [ :camilla, 60, "Let me know if you need something" ]
      ] },
    { kind: "meetup", title: "Seawall walk · Sat", event: :walk, members: %i[arfat hoshu rafael marcus], unread: 5, messages: [
        [ :arfat, 205, "See you all on Saturday!" ],
        [ :hoshu, 200, "Can I bring a friend?" ],
        [ :arfat, 196, "Of course, the more the better." ],
        [ :rafael, 190, "I'll be five minutes late" ],
        [ :marcus, 180, "Meeting by the concession stand" ]
      ] },
    { kind: "dm", key: "hoshu", members: %i[hoshu], messages: [
        [ :allora, 4330, "Day three and it hasn't stopped raining" ],
        [ :hoshu, 4320, "Haha same, the rain is something else" ]
      ] }
  ]

  chats.each do |c|
    conversation =
      if c[:kind] == "dm"
        # A DM is identified by its two members, not by a title
        other = people[c[:members].first]
        Conversation.kind_dm.joins(:memberships).where(memberships: { user_id: other.id })
                    .where(id: me.memberships.select(:conversation_id)).first
      else
        Conversation.find_by(kind: c[:kind], title: c[:title])
      end
    next if conversation # already seeded: keep its messages and read markers

    conversation = Conversation.create!(kind: c[:kind], title: c[:title], photo_url: c[:photo_url],
                                        event: events[c[:event]])
    ([ :allora ] + c[:members]).each { |handle| conversation.memberships.create!(user: people[handle]) }

    created = c[:messages].map do |author, minutes, content|
      attrs = { author: people[author], created_at: now - minutes.minutes }
      if content.is_a?(Hash)
        conversation.messages.create!(attrs.merge(kind: "meetup", event: events[content[:meetup]]))
      else
        conversation.messages.create!(attrs.merge(kind: "text", body: content))
      end
    end

    # Groups count more members than the seeded people (the screens show 512)
    conversation.update_columns(members_count: c[:members_count]) if c[:members_count]

    # Read marker: just before the first unread message from someone else,
    # or right after the last message when everything has been read.
    from_others = created.reject { |m| m.author == me }
    unread = c[:unread].to_i
    last_read = unread.positive? ? from_others[-unread].created_at - 1.second : created.last.created_at
    conversation.memberships.find_by!(user: me).update!(last_read_at: last_read)
  end

  # ---- Deals (mocks/deals.ts) ------------------------------------------------
  deals = [
    { slug: "market", category: "groceries", name: "[Brazilian market]", mark: "BR", offer: "10% off",
      detail: "Pão de queijo, farofa, guaraná. Show the app at checkout on Tuesdays for 10% off.",
      place: "Lower Lonsdale", availability: "Tuesdays", shared_by: people[:camilla], confirmations_count: 14, checked_on: Date.new(2026, 11, 1) },
    { slug: "carrier", category: "phone", name: "[Phone carrier] newcomer plan", mark: "SIM", offer: "No credit check",
      detail: "Prepaid plan with no credit history needed. Ask for the newcomer offer in store and bring your passport.",
      place: "Park Royal", availability: "Until Dec 31", shared_by: people[:arfat], confirmations_count: 9, checked_on: Date.new(2026, 11, 1) },
    { slug: "thrift", category: "home", name: "[Thrift store]", mark: "TH", offer: "50% Mondays",
      detail: "Half price on furniture and kitchen things every Monday. Good for setting up a first apartment.",
      place: "Ambleside", availability: "Mondays", shared_by: people[:marcus], confirmations_count: 21, checked_on: Date.new(2026, 10, 1) }
  ].to_h do |attrs|
    deal = Deal.find_or_initialize_by(slug: attrs[:slug])
    deal.update!(attrs.merge(city: west_van))
    [ attrs[:slug].to_sym, deal ]
  end
  SavedDeal.find_or_create_by!(user: me, deal: deals[:market])

  # ---- Survival Hub checklist (mocks/checklist.ts) ---------------------------
  steps = [
    { slug: "phone", title: "Canadian phone plan", meta: "Needed for every form after this · checked Oct 2026", category: "Essentials",
      description: "Most forms ask for a Canadian number. Prepaid plans need no credit history.",
      source: "Checked Oct 2026 · neighbours", needs: [ "Passport", "Unlocked phone or a new one" ] },
    { slug: "sin", title: "Social Insurance Number", meta: "Service Canada · passport + permit · checked Oct 2026", category: "Paperwork",
      description: "You need a SIN to work and to get paid. Apply online or at a Service Canada office.",
      source: "Checked Oct 2026 · canada.ca", needs: [ "Passport", "Work or study permit", "Proof of address (if you have one)" ],
      link: "https://www.canada.ca" },
    { slug: "bank", title: "Bank account", meta: "Ask for a newcomer package · checked Sep 2026", category: "Money",
      description: "Big banks offer newcomer packages with no monthly fee for the first year.",
      source: "Checked Sep 2026 · neighbours", needs: [ "Passport", "Permit", "SIN (optional to open, needed for interest)" ] },
    { slug: "msp", title: "MSP & BC Services Card", meta: "Health Insurance BC · checked Oct 2026", category: "Healthcare",
      description: "Coverage starts after a wait: the rest of your arrival month plus two months. Apply now and get private insurance for the gap.",
      source: "Checked Oct 2026 · gov.bc.ca", needs: [ "Passport", "Permit valid for 6+ months", "BC address" ],
      link: "https://www2.gov.bc.ca" },
    { slug: "compass", title: "Compass Card", meta: "SkyTrain, SeaBus & Blue Bus · checked Oct 2026", category: "Transit",
      description: "One card for SkyTrain, SeaBus and buses. Buy it at any station vending machine and register it online.",
      source: "Checked Oct 2026 · compasscard.ca", needs: [ "$6 card deposit", "Credit or debit card to load it" ],
      link: "https://www.compasscard.ca" },
    { slug: "licence", title: "BC Driver’s Licence", meta: "ICBC · within 90 days of moving · checked Aug 2026", category: "Driving",
      description: "You can drive on your foreign licence for 90 days after moving. Then exchange it at ICBC.",
      source: "Checked Aug 2026 · icbc.com", needs: [ "Foreign licence", "Passport", "Permit" ], link: "https://www.icbc.com" },
    { slug: "permit", title: "Study or Work Permit", meta: "Keep it valid; store copies safely · checked Oct 2026", category: "Immigration",
      description: "Apply to extend before it expires, and keep a digital copy somewhere safe.",
      source: "Checked Oct 2026 · canada.ca", needs: [ "Current permit", "Passport" ], link: "https://www.canada.ca" }
  ]
  steps.each.with_index(1) do |attrs, position|
    step = ChecklistStep.find_or_initialize_by(slug: attrs[:slug])
    step.update!(attrs.merge(position: position))
  end

  # The web app starts with phone, SIN and bank done
  ChecklistStep.where(slug: %w[phone sin bank]).find_each do |step|
    ChecklistCompletion.find_or_create_by!(user: me, checklist_step: step)
  end
end

puts "Seeded: #{City.count} cities, #{User.count} people, #{Event.count} meetups, #{Question.count} questions, " \
     "#{Conversation.count} conversations, #{Message.count} messages, #{Deal.count} deals, #{ChecklistStep.count} checklist steps" unless Rails.env.test?
