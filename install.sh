#!/usr/bin/env bash
set -euo pipefail

repo="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
target_home="${CREW_HOME:-$HOME}"
backup=""

mode="${1:-install}"
if [[ $# -gt 1 || ( $# -eq 1 && "$mode" != --sync ) ]]; then
  echo 'Usage: ./install.sh [--sync]' >&2
  exit 2
fi

for dep in jq flock sha256sum; do
  if ! command -v "$dep" >/dev/null; then
    printf 'Install %s before running install.sh\n' "$dep" >&2
    exit 1
  fi
done

install_link() {
  local src="$1" dst="$2" backup_target
  mkdir -p "$(dirname "$dst")"
  if [ -L "$dst" ] && [ "$(readlink -f "$dst")" = "$(readlink -f "$src")" ]; then
    printf 'ok      %s\n' "$dst"
    return
  fi
  if [ -e "$dst" ] || [ -L "$dst" ]; then
    if [[ -z "$backup" ]]; then
      backup=$(mktemp -d "$target_home/.crew-backup-$(date +%Y%m%d-%H%M%S)-XXXXXXXX")
    fi
    backup_target="$backup${dst#"$target_home"}"
    mkdir -p "$(dirname "$backup_target")"
    mv "$dst" "$backup_target"
    printf 'backup  %s -> %s\n' "$dst" "$backup_target"
  fi
  ln -s "$src" "$dst"
  printf 'link    %s -> %s\n' "$dst" "$src"
}

previous_instructions=$(readlink "$target_home/.agents/AGENTS.md" || true)
if [[ "$mode" == install ]]; then
  install_link "$repo/home/agents/AGENTS.md" "$target_home/.agents/AGENTS.md"
  install_link "$repo/home/agents/skills" "$target_home/.agents/skills"
  install_link "$repo/home/agents/AGENTS.md" "$target_home/.codex/AGENTS.md"
elif [[ ! "$target_home/.agents/skills" -ef "$repo/home/agents/skills" ||
        ! "$target_home/.agents/AGENTS.md" -ef "$repo/home/agents/AGENTS.md" ]]; then
  echo 'This checkout is not installed. Run ./install.sh first.' >&2
  exit 1
fi

source "$repo/home/claude/scripts/account-links.sh"

accounts=("$target_home/.claude")
for dir in "$target_home"/.claude-*/; do
  [ -f "$dir.claude.json" ] && accounts+=("${dir%/}")
done

for account in "${accounts[@]}"; do
  if [[ "$mode" == install ]]; then
    for path in "${claude_links[@]}"; do
      install_link "$repo/home/claude/$path" "$account/$path"
    done
  fi
  CREW_HOME="$target_home" CREW_PREVIOUS_INSTRUCTIONS="$previous_instructions" \
    "$repo/home/claude/scripts/sync-account.sh" "$account"
  printf 'sync    %s\n' "$account"
done

if [[ "$mode" == --sync ]]; then
  exit 0
fi

missing=""
for dep in rg secret-tool python3 tocaia uv ffmpeg firecrawl-local; do
  command -v "$dep" >/dev/null || missing="$missing $dep"
done
if [ -n "$missing" ]; then
  printf '\nmissing dependencies:%s\n' "$missing"
  printf 'the setup still works; the features that need them degrade until installed.\n'
  case "$missing" in
    *firecrawl-local*) printf 'install firecrawl-local with: cargo install firecrawl-local --root ~/.local\n' ;;
  esac
fi
