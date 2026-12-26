#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
export CREW_HOME
CREW_HOME=$(mktemp -d /var/tmp/crew-test.XXXXXXXX)
trap 'rm -rf -- "$CREW_HOME"' EXIT

account="$CREW_HOME/.claude-extra"
primary="$CREW_HOME/.claude"
mkdir -p "$primary" "$account/skills/pr"
touch "$account/.claude.json" "$account/CLAUDE.md" "$account/skills/pr/SKILL.md"
ln -s "$CREW_HOME/.agents/skills/project-docs" "$account/skills/project-docs"
printf 'personal\n' > "$primary/CLAUDE.md"
printf '%s\n' '{"language":"Italian"}' > "$CREW_HOME/original"
for dir in "$primary" "$account"; do
  cp "$CREW_HOME/original" "$dir/settings.json"
  printf '%s\n' '{"effortLevel":"high"}' > "$dir/settings.conta.json"
done
if ./install.sh --sync >/dev/null 2>&1; then exit 1; fi
./install.sh >/dev/null
./install.sh >/dev/null
grep -qx personal "$primary/CLAUDE.md"
for dir in "$primary" "$account"; do
  jq -e '.effortLevel == "high"' "$dir/settings.json" >/dev/null
  printf '%s\n' '{"effortLevel":"medium"}' > "$dir/settings.conta.json"
  rm "$dir/skills/standards" "$dir/skills/full-stop" "$dir/skills/taste" "$dir/skills/improve-codebase"
  for name in full-takecare improve-codebase-architecture; do
    ln -s "$CREW_HOME/.agents/skills/$name" "$dir/skills/$name"
  done
done
./install.sh --sync >/dev/null
for dir in "$primary" "$account"; do
  jq -e '
    .effortLevel == "medium" and (.skillOverrides |
      .taste == "on" and .["full-stop"] == "on" and .["full-yolo"] == "on"
      and .["improve-codebase"] == "on" and .growth == "on"
      and (has("full-takecare") or has("improve-codebase-architecture") | not))
  ' "$dir/settings.json" >/dev/null
  test ! -L "$dir/skills/full-takecare"
  test ! -L "$dir/skills/improve-codebase-architecture"
  for name in taste full-stop full-yolo improve-codebase; do
    test "$dir/skills/$name/SKILL.md" -ef "home/agents/skills/$name/SKILL.md"
  done
  backups=("$dir"/settings.json.bak-*)
  test "${#backups[@]}" -eq 1
  cmp "$CREW_HOME/original" "${backups[0]}"
done
cp "$primary/settings.json" "$CREW_HOME/generated"
printf '{' > "$primary/settings.conta.json"
if ./install.sh --sync >/dev/null 2>&1; then exit 1; fi
cmp "$primary/settings.json" "$CREW_HOME/generated"
printf '%s\n' '{"language":"Dutch"}' > "$primary/settings.json"
rm "$primary/settings.conta.json"
./install.sh --sync >/dev/null
test "$primary/settings.json" -ef home/claude/settings.json
grep -q Dutch "$primary"/settings.json.bak-*
test ! -L "$account/skills/project-docs"
test "$account/skills/standards/INDEX.md" -ef standards/INDEX.md
test "$account/skills/new-project/scripts/electron-smoke.ts" -ef standards/scripts/electron-smoke.ts
test "$account/skills/new-project/templates/desktop/package.json" -ef standards/templates/desktop/package.json
for skill in home/agents/skills/*/SKILL.md; do
  path="${skill#home/agents/}"
  test "$CREW_HOME/.agents/$path" -ef "$skill"
  test "$CREW_HOME/.claude/$path" -ef "$skill"
done
rm "$primary/CLAUDE.md"
home/claude/scripts/sync-account.sh "$primary"
test "$primary/CLAUDE.md" -ef home/agents/AGENTS.md
rm "$account/output-styles"
printf '%s\n' '{"claudeMdExcludes":["local"],"skillOverrides":{"pr":"off"}}' > "$account/settings.conta.json"
for _ in {1..8}; do
  CLAUDE_CONFIG_DIR="$account" home/claude/scripts/sync-account.sh &
  jobs+=($!)
done
for pid in "${jobs[@]}"; do wait "$pid"; done
test "$account/output-styles/human.md" -ef home/claude/output-styles/human.md
test ! -L "$account/CLAUDE.md"
test ! -L "$account/skills/pr"
jq -e --arg path "$CREW_HOME/.claude/CLAUDE.md" '
  .claudeMdExcludes == ["local", $path] and .skillOverrides.pr == "off"
  and .skillOverrides.standards == "on" and (.skillOverrides | has("project-docs") | not)
' "$account/settings.json" >/dev/null
rm "$account/CLAUDE.md"
ln -s "$CREW_HOME/old/home/agents/AGENTS.md" "$account/CLAUDE.md"
./install.sh >/dev/null
test "$account/CLAUDE.md" -ef home/agents/AGENTS.md
rm "$account/CLAUDE.md"
ln -s "$CREW_HOME/personal.md" "$account/CLAUDE.md"
./install.sh >/dev/null
test "$(readlink "$account/CLAUDE.md")" = "$CREW_HOME/personal.md"

repo="$CREW_HOME/test repo"
git init -q -b main "$repo"
echo initial > "$repo/file"
git -C "$repo" add file
git -C "$repo" commit -qm fixture

create_worktree() {
  jq -n --arg name "$1" --arg cwd "$repo" '{name:$name,cwd:$cwd}' |
    HOME="$CREW_HOME" home/claude/hooks/worktree_create.sh
}

remove_worktree() {
  jq -n --arg path "$path" '{worktree_path:$path}' |
    home/claude/hooks/worktree_remove.sh
}

path=$(create_worktree feature/test)
test "$path" = "$(create_worktree feature/test)"
if create_worktree feature-test 2>/dev/null; then exit 1; fi
test "$(git -C "$path" branch --show-current)" = feature/test
echo local >> "$path/file"
if remove_worktree 2>/dev/null; then exit 1; fi
grep -qx local "$path/file"
git -C "$path" restore file
touch "$path/new"
if remove_worktree 2>/dev/null; then exit 1; fi
broken="$CREW_HOME/worktrees/broken/old"
mkdir -p "$broken"
printf 'gitdir: %s\n' "$CREW_HOME/missing" > "$broken/.git"
HOME="$CREW_HOME" tools/worktree-space.sh > "$CREW_HOME/space" 2>"$CREW_HOME/space-errors"
grep -F $'\t?\t?\t?\t?\t'"$broken" "$CREW_HOME/space" >/dev/null
grep -F $'\tyes\tno\t?\t?\t'"$path" "$CREW_HOME/space" >/dev/null
rm "$path/new"
remove_worktree
test ! -e "$path"

remote="$CREW_HOME/origin.git"
git clone -q --bare "$repo" "$remote"
git -C "$repo" remote add origin "$remote"
git -C "$repo" fetch -q origin
git -C "$repo" remote set-head origin main
git -C "$repo" switch -qc previous
git -C "$repo" commit --allow-empty -qm unrelated
mv "$remote" "$remote.offline"
if create_worktree offline 2>/dev/null; then exit 1; fi
test ! -e "$CREW_HOME/worktrees/test repo/offline"
if git -C "$repo" show-ref --verify --quiet refs/heads/offline; then exit 1; fi
mv "$remote.offline" "$remote"
path=$(create_worktree online)
test "$(git -C "$path" rev-parse HEAD)" = "$(git -C "$repo" rev-parse origin/main)"
remove_worktree
git -C "$repo" remote set-head origin -d
path=$(create_worktree discovered)
test "$(git -C "$path" rev-parse HEAD)" = "$(git -C "$repo" rev-parse origin/main)"
remove_worktree

honest_exit() {
  jq -n --arg command "$1" '{tool_input:{command:$command,description:"kept"}}' | home/claude/hooks/honest_exit.sh
}

mkdir "$CREW_HOME/broken"
printf '#!/bin/sh\necho broken\nexit 1\n' > "$CREW_HOME/broken/bun"
chmod +x "$CREW_HOME/broken/bun"
rewritten=$(honest_exit 'bun run check 2>&1 | tail -2 && echo committed')
test "$(jq -r .hookSpecificOutput.updatedInput.description <<<"$rewritten")" = kept
if (cd "$CREW_HOME/broken" && PATH="$PWD:$PATH" bash -c "$(jq -r .hookSpecificOutput.updatedInput.command <<<"$rewritten")") | grep committed; then exit 1; fi
test -n "$(honest_exit 'cd app && bun run test src/a.test.ts | grep -v noise | tail -20')"
test -z "$(honest_exit 'git log | head -3')"
test -z "$(honest_exit 'bun test | head -20')"
test -z "$(honest_exit 'rg -n test src | tail -3')"
test -z "$(honest_exit 'set -o pipefail; bun test | tail -3')"

cat > "$CREW_HOME/session.jsonl" <<'EOF'
{"type":"user","message":{"content":"<command-name>/internal</command-name>"}}
{"type":"user","message":{"content":"<button>Ok</button> does not receive focus"}}
{"type":"user","message":{"content":[{"type":"text","text":"<local-command-stdout>internal</local-command-stdout>"},{"type":"text","text":"<item/> also matters"}]}}
{"type":"user","message":{"content":"request"}}
{"type":"attachment","attachment":{"type":"queued_command","commandMode":"prompt","prompt":[{"type":"text","text":"queued request"}]}}
{"type":"attachment","attachment":{"type":"queued_command","commandMode":"task-notification","prompt":"internal"}}
{"type":"attachment","attachment":{"type":"queued_command","commandMode":"prompt","prompt":"Delegated task node:internal"}}
{"type":"user","message":{"content":"Update on pull request #12 (https://example.org/internal)"}}
{"type":"last-prompt","lastPrompt":"request"}
{"type":"last-prompt","lastPrompt":"[T3 Code: internal]"}
{"type":"assistant","message":{"content":[{"type":"tool_use","id":"1","name":"Edit","input":{"file_path":"failed"}},{"type":"tool_use","id":"2","name":"Write","input":{"file_path":"saved"}}]}}
{"type":"user","message":{"content":[{"type":"tool_result","tool_use_id":"2","content":"private output"},{"type":"tool_result","tool_use_id":"1","is_error":true,"content":"failed"}]}}
{"type":"user","isCompactSummary":true,"message":{"content":"summary"}}
EOF
python3 home/claude/scripts/cc-digest.py "$CREW_HOME/session.jsonl" > "$CREW_HOME/digest"
grep -qx '<button>Ok</button> does not receive focus' < <(grep -A1 '^## Primeira mensagem' "$CREW_HOME/digest")
grep -qx -- '- <item/> also matters' "$CREW_HOME/digest"
grep -qx -- '- request' "$CREW_HOME/digest"
grep -qx -- '- queued request' "$CREW_HOME/digest"
grep -qx 'request' < <(grep -A1 '^## Último prompt registrado' "$CREW_HOME/digest")
grep -qx -- '- 1x saved' "$CREW_HOME/digest"
if grep -E 'failed|private output|summary|internal' "$CREW_HOME/digest"; then exit 1; fi

if command -v bun >/dev/null; then
  bun test tests/standards.test.ts
else
  printf 'Skipped standards tests. Install Bun 1.5 to run them.\n' >&2
fi
