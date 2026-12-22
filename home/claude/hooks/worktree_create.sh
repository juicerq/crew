#!/usr/bin/env bash
set -euo pipefail

payload=$(cat)
name=$(jq -r '.name // ""' <<<"$payload")
cwd=$(jq -r '.cwd // ""' <<<"$payload")

if [[ -z "$name" ]]; then
  echo "WorktreeCreate: no name in hook payload" >&2
  exit 1
fi

[[ -n "$cwd" ]] || cwd=$PWD

repo_root=$(git -C "$cwd" rev-parse --show-toplevel 2>/dev/null) || {
  echo "WorktreeCreate: $cwd is not inside a git repository" >&2
  exit 1
}

repo=$(basename "$repo_root")
dir="$HOME/worktrees/$repo/${name//\//-}"

if [[ -e $dir || -L $dir ]]; then
  if [[ -f "$dir/.git" && ! -L "$dir" ]] &&
    git -C "$repo_root" worktree list --porcelain -z | grep -zxF "worktree $dir" >/dev/null &&
    [[ $(git -C "$dir" symbolic-ref --quiet HEAD) == "refs/heads/$name" ]] &&
    [[ $(git -C "$dir" rev-parse --path-format=absolute --git-common-dir) -ef $(git -C "$repo_root" rev-parse --path-format=absolute --git-common-dir) ]]; then
    echo "$dir"
    exit 0
  fi
  echo "WorktreeCreate: $dir is occupied. Expected a worktree of $repo_root on branch $name." >&2
  exit 1
fi

mkdir -p "$(dirname "$dir")"

if git -C "$repo_root" show-ref --verify --quiet "refs/heads/$name"; then
  git -C "$repo_root" worktree add "$dir" "$name" >&2
else
  if base=$(git -C "$repo_root" symbolic-ref --quiet refs/remotes/origin/HEAD); then
    git -C "$repo_root" fetch --quiet origin "+refs/heads/${base#refs/remotes/origin/}:$base" >&2
  elif git -C "$repo_root" remote get-url origin >/dev/null 2>&1; then
    git -C "$repo_root" fetch --quiet origin >&2
    git -C "$repo_root" remote set-head origin --auto >&2
    base=$(git -C "$repo_root" symbolic-ref refs/remotes/origin/HEAD)
  else
    base=HEAD
  fi
  git -C "$repo_root" worktree add "$dir" -b "$name" "$base" >&2
fi

echo "$dir"
