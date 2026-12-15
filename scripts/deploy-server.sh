#!/usr/bin/env bash
# Сборка и выкладка на сервер владельца: https://fassklad.kz/s/dalasignal/
# Статика кладётся в /var/www/s/dalasignal/ (раздел /s/ уже раздаёт Caddy — настройки сервера не меняются).
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
rsync -a --delete dist/ root@89.126.194.175:/var/www/s/dalasignal/
code=$(curl -s -o /dev/null -w "%{http_code}" https://fassklad.kz/s/dalasignal/)
echo "Выложено: https://fassklad.kz/s/dalasignal/ (ответ $code)"
