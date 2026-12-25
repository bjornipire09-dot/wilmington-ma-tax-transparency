#!/bin/sh
# Adds the files of the last few versions to dist/, for the publishing workflow only.
# A phone can keep the previous page for up to 10 minutes. If its style file were already gone,
# the site would appear without any styling. Run after the normal build, on a clean checkout.
set -u
now=$(git rev-parse HEAD)
old=$(mktemp -d)
for commit in $(git rev-list --max-count=6 --skip=1 HEAD); do
  if git checkout -q "$commit" && npx vite build --outDir "$old/$commit" --logLevel error; then
    cp -n "$old/$commit"/assets/* dist/assets/ || true
  else
    echo "Skipped $commit"
  fi
done
git checkout -q "$now"
