#!/usr/bin/env bash
set -euo pipefail

repo="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")/../../.." && pwd)"
home="${CREW_HOME:-$HOME}"
account="${1:-${CLAUDE_CONFIG_DIR:-$home/.claude}}"
skills_src="$home/.agents/skills"
base="$repo/home/claude/settings.json"
overlay="$account/settings.conta.json"
settings="$account/settings.json"
stamp="$account/.crew-settings.sha256"

sync_links() {
  local path link target="$account/CLAUDE.md"
  source "$repo/home/claude/scripts/account-links.sh"
  for path in "${claude_links[@]}"; do
    if [[ ! -e "$account/$path" ]]; then
      link=$(readlink "$account/$path" || true)
      if [[ -z "$link" || "$link" == */home/claude/"$path" ]]; then
        ln -sfn "$repo/home/claude/$path" "$account/$path"
      fi
    fi
  done
  if [[ -L "$target" ]]; then
    link=$(readlink "$target")
    if [[ "$link" == */home/agents/AGENTS.md &&
          ( ! -e "$target" || "$link" == "${CREW_PREVIOUS_INSTRUCTIONS:-}" ) ]]; then
      ln -sfn "$home/.agents/AGENTS.md" "$target"
    fi
  elif [[ ! -e "$target" ]]; then
    ln -s "$home/.agents/AGENTS.md" "$target"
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

backup_personal_settings() {
  local backup
  if [[ -L "$settings" || ! -f "$settings" ]]; then
    return
  fi
  if [[ -f "$stamp" && "$(<"$stamp")" == "$(sha256sum < "$settings")" ]]; then
    return
  fi
  backup=$(mktemp "$settings.bak-$(date +%Y%m%d-%H%M%S)-XXXXXXXX")
  cat "$settings" > "$backup"
  printf 'Saved previous settings to %s\n' "$backup" >&2
}

sync_settings() {
  local merged temp signature exclude='' inputs=("$base")
  if ! [ "$account" -ef "$home/.claude" ]; then
    exclude="$home/.claude/CLAUDE.md"
  elif [ ! -f "$overlay" ]; then
    [ "$(readlink "$settings" 2>/dev/null)" = "$base" ] && return
    backup_personal_settings
    ln -sfnT "$base" "$settings"
    rm -f "$stamp"
    return
  fi
  if [ -f "$overlay" ]; then
    inputs+=("$overlay")
  fi
  merged="$(jq -es --arg exclude "$exclude" --argjson count "${#inputs[@]}" '
    if length != $count or any(.[]; type != "object") then
      error("Expected one JSON object per settings file")
    else reduce .[] as $settings ({}; . * $settings) end
    | if $exclude == "" or (.claudeMdExcludes // [] | index($exclude)) != null
      then . else .claudeMdExcludes += [$exclude] end
  ' "${inputs[@]}")"
  if [[ ! -L "$settings" && -f "$settings" && "$(<"$settings")" == "$merged" ]]; then
    return
  fi
  backup_personal_settings
  temp=$(mktemp "$account/.settings.XXXXXXXX")
  printf '%s\n' "$merged" > "$temp"
  signature=$(sha256sum < "$temp")
  mv -fT "$temp" "$settings"
  printf '%s\n' "$signature" > "$stamp"
}

mkdir -p "$account"
exec 9< "$account"
flock 9
sync_links
sync_skills
sync_settings
