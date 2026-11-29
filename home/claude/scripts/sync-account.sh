#!/usr/bin/env bash
set -euo pipefail

repo="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")/../../.." && pwd)"
home="${CREW_HOME:-$HOME}"
account="${1:-${CLAUDE_CONFIG_DIR:-$home/.claude}}"
skills_src="$home/.agents/skills"
base="$repo/home/claude/settings.json"
overlay="$account/settings.conta.json"
settings="$account/settings.json"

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
    name="$(basename "$entry")"
    target="$skills/$name"
    if [ -e "$target" ] && [ ! -L "$target" ]; then
      continue
    fi
    if [ "$(readlink "$target" 2>/dev/null)" != "$entry" ]; then
      ln -sfn "$entry" "$target"
    fi
  done
  for target in "$skills"/*; do
    [ -L "$target" ] || continue
    case "$(readlink "$target")" in
      "$skills_src"/*) [ -f "$target/SKILL.md" ] || rm "$target" ;;
    esac
  done
}

sync_settings() {
  local merged
  if [ ! -f "$overlay" ]; then
    [ "$(readlink "$settings" 2>/dev/null)" = "$base" ] && return
    if [ -e "$settings" ] && [ ! -L "$settings" ]; then
      mv "$settings" "$settings.bak-$(date +%Y%m%d-%H%M%S)"
    fi
    ln -sfn "$base" "$settings"
    return
  fi
  merged="$(jq -s '.[0] * .[1]' "$base" "$overlay")"
  if [ ! -L "$settings" ] && [ -f "$settings" ] && [ "$(cat "$settings")" = "$merged" ]; then
    return
  fi
  printf '%s\n' "$merged" > "$settings.tmp"
  mv -f "$settings.tmp" "$settings"
}

mkdir -p "$account"
sync_skills
sync_settings
