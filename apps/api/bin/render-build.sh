#!/usr/bin/env bash
# Render runs this on every deploy (render.yaml). Phase 5a, ADR 0025.
# exit on the first error, so a failed migration stops the deploy
set -o errexit

bundle install
bin/rails db:migrate

# The free plan has no shell, so the demo content is loaded here. Seeds are
# idempotent: re-running only refreshes dates ("next Saturday") and the demo
# password; nothing is duplicated. Turn off by setting SEED_DEMO=0.
if [ "${SEED_DEMO:-0}" = "1" ]; then
  bin/rails db:seed
fi
