Rails.application.routes.draw do
  # Load balancers and uptime monitors: 200 if the app boots (HTML, no DB check)
  get "up" => "rails/health#show", as: :rails_health_check

  # Everything the React app calls lives under /api/v1 (ADR 0016).
  # The version in the path lets a future v2 change responses without
  # breaking an app that still expects v1.
  namespace :api do
    namespace :v1 do
      get "health", to: "health#show"

      # Who you are (ADR 0019)
      resource :session, only: %i[create destroy] # POST sign in, DELETE sign out
      resources :users, only: :create              # sign up
      resource :cable_token, only: :create         # ticket for the live-chat socket (ADR 0025)
      resource :me, only: %i[show update], controller: "me"

      resources :cities, only: :index

      # Q&A: ask, answer, delete your own, vote (Phase 4c-2)
      resources :questions, only: %i[index show create destroy] do
        resources :answers, only: :create
      end
      resources :answers, only: :destroy do
        resource :vote, only: %i[create destroy] # POST mark helpful, DELETE undo
      end

      # Meetups
      resources :events, only: %i[index show] do
        resource :join, only: %i[create destroy] # POST "I'm in", DELETE leave
      end

      # Chat
      resources :conversations, only: %i[index show] do
        resources :messages, only: :create
        resource :read, only: :update # PATCH: mark the chat as read
      end

      # Survival Hub
      resources :deals, only: :index do
        resource :save, only: %i[create destroy]
      end
      get "checklist", to: "checklist_steps#index"
      scope "checklist/:step_id", as: :checklist_step do
        resource :completion, only: %i[create destroy]
      end
    end
  end
end
