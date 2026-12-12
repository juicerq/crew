#!/usr/bin/env bash
set -euo pipefail

repo="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
target_home="${CREW_HOME:-$HOME}"
backup="$target_home/.crew-backup-$(date +%Y%m%d-%H%M%S)"

for dep in jq flock; do
  if ! command -v "$dep" >/dev/null; then
    printf 'Install %s before running install.sh\n' "$dep" >&2
    exit 1
  fi
done

links=(
  agents/AGENTS.md
  agents/skills
)

link() {
  local src="$1" dst="$2" backup_target
  mkdir -p "$(dirname "$dst")"
  if [ -L "$dst" ] && [ "$(readlink -f "$dst")" = "$(readlink -f "$src")" ]; then
    printf 'ok      %s\n' "$dst"
    return
  fi
  if [ -e "$dst" ] || [ -L "$dst" ]; then
    backup_target="$backup${dst#$target_home}"
    mkdir -p "$(dirname "$backup_target")"
    mv "$dst" "$backup_target"
    printf 'backup  %s -> %s\n' "$dst" "$backup_target"
  fi
  ln -s "$src" "$dst"
  printf 'link    %s -> %s\n' "$dst" "$src"
}

for path in "${links[@]}"; do
  link "$repo/home/$path" "$target_home/.$path"
done

source "$repo/home/claude/scripts/account-links.sh"

accounts=("$target_home/.claude")
for dir in "$target_home"/.claude-*/; do
  [ -f "$dir.claude.json" ] && accounts+=("${dir%/}")
done

for account in "${accounts[@]}"; do
  for path in "${claude_links[@]}"; do
    link "$repo/home/claude/$path" "$account/$path"
  done
  CREW_HOME="$target_home" "$repo/home/claude/scripts/sync-account.sh" "$account"
  printf 'sync    %s\n' "$account"
done

link "$repo/home/agents/AGENTS.md" "$target_home/.claude/CLAUDE.md"
link "$repo/home/agents/AGENTS.md" "$target_home/.codex/AGENTS.md"

missing=""
for dep in rg secret-tool python3 firecrawl-local; do
  command -v "$dep" >/dev/null || missing="$missing $dep"
done
if [ -n "$missing" ]; then
  printf '\nmissing dependencies:%s\n' "$missing"
  printf 'the setup still works; the features that need them degrade until installed.\n'
  case "$missing" in
    *firecrawl-local*) printf 'install firecrawl-local with: cargo install firecrawl-local --root ~/.local\n' ;;
  esac
fi
