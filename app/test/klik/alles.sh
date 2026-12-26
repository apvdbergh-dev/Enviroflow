#!/bin/bash
# Klikt de hele app na. Eerst: node app/build.mjs. Daarna: app/test/klik/alles.sh <pieter|jan> <telefoon|laptop|tablet> [aantal delen, standaard 10]
# Start een lege app op poort 8791, vult die met verzonnen gegevens en loopt alles na (ongeveer een minuut per deel). Uitkomst in $UIT.
set -e; H="$(cd "$(dirname "$0")" && pwd)"; UIT="${UIT:-/tmp/klikrobot}"; mkdir -p "$UIT"; cd "$UIT"; export U=http://localhost:8791
DB="$UIT/app.sqlite"; rm -f "$DB"; DB="$DB" PORT=8791 node --no-warnings "$H/../../dev.mjs" > server.log 2>&1 & S=$!; trap 'kill $S' EXIT; sleep 2
ST="$UIT/in.json" node "$H/proefdata.mjs"; WIE=in; [ "$1" = jan ] && WIE=in-jan; export ST="$UIT/$WIE.json" LIJST="$UIT/lijst-$1-$2.json" W="${W:-4}"; rm -f "$LIJST"
node "$H/robot.mjs" "$2" "$1-$2-0.json" 1/1; for i in $(seq 1 "${3:-10}"); do MAX="${MAX:-55000}" node "$H/robot.mjs" "$2" "$1-$2-$i.json" "$i/${3:-10}"; done
node -e "const fs=require('fs');for(const f of fs.readdirSync('.').filter(f=>f.startsWith('$1-$2-')))for(const x of JSON.parse(fs.readFileSync(f)).fouten)console.log([x.wat,x.route||'vandaag',x.el,x.extra].filter(Boolean).join(' | '))" | sort | uniq
