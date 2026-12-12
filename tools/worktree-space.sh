#!/usr/bin/env bash
set -euo pipefail

export GIT_OPTIONAL_LOCKS=0 GIT_NO_LAZY_FETCH=1
shopt -s nullglob

printf 'MiB\tchanges\tignored\tcommits outside base\tbase\tworktree\n'
for path in "$HOME"/{.t3/worktrees,worktrees}/*/*; do
  [[ -f "$path/.git" && ! -L "$path" ]] || continue
  size=$(du -smx -- "$path") || size=?
  changes=?
  ignored=?
  if state=$(git -C "$path" status --porcelain --ignored=matching --untracked-files=normal); then
    changes=no
    ignored=no
    while IFS= read -r line; do
      case "$line" in
        '!! '*) ignored=yes ;;
        '') ;;
        *) changes=yes ;;
      esac
    done <<< "$state"
  fi
  ahead=?
  if base=$(git -C "$path" symbolic-ref --quiet --short refs/remotes/origin/HEAD 2>/dev/null); then
    ahead=$(git -C "$path" rev-list --count "$base..HEAD" 2>/dev/null) || ahead=?
  else
    base=?
  fi
  printf '%s\t%s\t%s\t%s\t%s\t%s\n' "${size%%$'\t'*}" "$changes" "$ignored" "$ahead" "$base" "$path"
done | sort -nr
