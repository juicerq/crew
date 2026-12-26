#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
: > release.log
setsid nohup ./tools/publish.sh >> release.log 2>&1 < /dev/null &
echo "release 1.8.0 iniciada (pid $!), acompanhe em release.log"
