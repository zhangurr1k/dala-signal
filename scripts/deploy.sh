#!/usr/bin/env bash
# Сборка и публикация на GitHub Pages: содержимое dist/ уходит в ветку gh-pages.
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
touch dist/.nojekyll
REMOTE=$(git remote get-url origin)
SHA=$(git rev-parse --short HEAD)
NAME=$(git config user.name)
MAIL=$(git config user.email)
TMP=$(mktemp -d)
cp -r dist/. "$TMP"/
git -C "$TMP" init -q -b gh-pages
git -C "$TMP" add -A
git -C "$TMP" -c user.name="$NAME" -c user.email="$MAIL" commit -q -m "Сборка из main @ $SHA"
git -C "$TMP" push -q -f "$REMOTE" gh-pages
echo "Опубликовано: сборка $SHA → ветка gh-pages ($TMP можно удалить)"
