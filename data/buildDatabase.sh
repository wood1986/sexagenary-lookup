#!/usr/bin/env bash
SCRIPT_DIR="$(dirname "$(realpath "$0")")"
curl -Lo "$SCRIPT_DIR/TDBtimes.txt" https://raw.githubusercontent.com/ytliu0/ChineseCalendar/refs/heads/master/src/TDBtimes.txt 
node "$SCRIPT_DIR/buildDatabase.ts" > "$SCRIPT_DIR/../app/public/calendar.json"
