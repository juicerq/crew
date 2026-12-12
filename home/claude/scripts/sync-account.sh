#!/usr/bin/env bash
set -euo pipefail

repo="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")/../../.." && pwd)"
home="${CREW_HOME:-$HOME}"
account="${1:-${CLAUDE_CONFIG_DIR:-$home/.claude}}"
skills_src="$home/.agents/skills"
base="$repo/home/claude/settings.json"
overlay="$account/settings.conta.json"
settings="$account/settings.json"

sync_links() {
  local path target="$account/CLAUDE.md"
  source "$repo/home/claude/scripts/account-links.sh"
  for path in "${claude_links[@]}"; do
    if [ ! -e "$account/$path" ] && [ ! -L "$account/$path" ]; then
      ln -s "$repo/home/claude/$path" "$account/$path"
    fi
  done
  if [ ! -e "$target" ] && [ ! -L "$target" ]; then
    ln -s "$repo/home/agents/AGENTS.md" "$target"
  fi
}

sync_skills() {
  local skills="$account/skills" old entry name target
  if [ -L "$skills" ]; then
    old="$(readlink -f "$skills")"
    rm "$skills"
    mkdir -p "$skills"
    if [ -d "$old/synced" ]; then
      mv "$old/synced" "$skills/synced"
    fi
  fi
  mkdir -p "$skills"
  for entry in "$skills_src"/*/; do
    entry="${entry%/}"
    [ -f "$entry/SKILL.md" ] || continue
    name="${entry##*/}"
    target="$skills/$name"
    if [ -e "$target" ] && [ ! -L "$target" ]; then
      continue
    fi
    if ! [ "$target" -ef "$entry" ]; then
      ln -sfn "$entry" "$target"
    fi
  done
  for target in "$skills"/*; do
    [ -L "$target" ] || continue
    [ ! -f "$target/SKILL.md" ] || continue
    case "$(readlink "$target")" in
      "$skills_src"/*) rm "$target" ;;
    esac
  done
}

sync_settings() {
  local merged exclude='' inputs=("$base")
  if ! [ "$account" -ef "$home/.claude" ]; then
    exclude="$home/.claude/CLAUDE.md"
    if [ -f "$settings" ] && [ ! -L "$settings" ] && [ ! -f "$overlay" ] &&
      ! jq -e --arg path "$exclude" '.claudeMdExcludes // [] | index($path) != null' "$settings" >/dev/null 2>&1; then
      mv "$settings" "$settings.bak-$(date +%Y%m%d-%H%M%S)"
    fi
  elif [ ! -f "$overlay" ]; then
    [ "$(readlink "$settings" 2>/dev/null)" = "$base" ] && return
    if [ -e "$settings" ] && [ ! -L "$settings" ]; then
      mv "$settings" "$settings.bak-$(date +%Y%m%d-%H%M%S)"
    fi
    ln -sfn "$base" "$settings"
    return
  fi
  if [ -f "$overlay" ]; then
    inputs+=("$overlay")
  fi
  merged="$(jq -es --arg exclude "$exclude" '
    reduce .[] as $settings ({}; . * $settings)
    | if $exclude == "" or (.claudeMdExcludes // [] | index($exclude)) != null
      then . else .claudeMdExcludes += [$exclude] end
  ' "${inputs[@]}")"
  if [ ! -L "$settings" ] && [ -f "$settings" ] && [ "$(cat "$settings")" = "$merged" ]; then
    return
  fi
  local temp
  temp=$(mktemp "$account/.settings.XXXXXXXX")
  printf '%s\n' "$merged" > "$temp"
  mv -f "$temp" "$settings"
}

mkdir -p "$account"
exec 9< "$account"
flock 9
sync_links
sync_skills
sync_settings
