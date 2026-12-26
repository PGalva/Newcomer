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
      get "me", to: "me#show"

      # Reading (Phase 4c-1). Writing comes in 4c-2.
      resources :cities, only: :index
      resources :questions, only: %i[index show]
      resources :events, only: :index
      resources :conversations, only: %i[index show]
      resources :deals, only: :index
      get "checklist", to: "checklist_steps#index"
    end
  end
end
