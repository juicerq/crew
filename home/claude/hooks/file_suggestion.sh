#!/usr/bin/env bash
set -uo pipefail

query=$(jq -r '.query // ""')
root=$(git rev-parse --show-toplevel 2>/dev/null) || root=$PWD
prefix=$(git rev-parse --show-prefix 2>/dev/null)

query=${query#"$root"/}
query=${query#./}

if [[ -z "$query" ]]; then
  exit 0
fi

fuzzy_regex() {
  printf '%s' "$1" | sed 's/[^^]/[&].*/g; s/\^/\\^.*/g'
}

list_entries() {
  rg --files --follow --hidden --glob '!.git' "$@" 2>/dev/null | awk '{
    print
    n = split($0, a, "/")
    p = ""
    for (i = 1; i < n; i++) {
      p = (i > 1 ? p "/" : "") a[i]
      if (!d[p]++) print p
    }
  }'
}

cd "$root" || exit 0

results=$(
  {
    if [[ -n "$prefix" ]]; then
      list_entries "$prefix"
    fi
    list_entries
  } | grep -iE -e "$(fuzzy_regex "$query")" | awk '!seen[$0]++ {print length, $0}' | sort -n | cut -d' ' -f2- | head -20
)

printf '%s\n' "$results"
