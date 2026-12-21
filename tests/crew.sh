#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
export CREW_HOME
CREW_HOME=$(mktemp -d /var/tmp/crew-test.XXXXXXXX)
trap 'rm -rf -- "$CREW_HOME"' EXIT

account="$CREW_HOME/.claude-extra"
mkdir -p "$account/skills/pr"
touch "$account/.claude.json" "$account/CLAUDE.md" "$account/skills/pr/SKILL.md"
ln -s "$CREW_HOME/.agents/skills/project-docs" "$account/skills/project-docs"
./install.sh >/dev/null
test ! -L "$account/skills/project-docs"
test "$account/skills/standards/INDEX.md" -ef standards/INDEX.md
test "$account/skills/new-project/scripts/electron-smoke.ts" -ef standards/scripts/electron-smoke.ts
test "$account/skills/new-project/templates/desktop/package.json" -ef standards/templates/desktop/package.json
for skill in home/agents/skills/*/SKILL.md; do
  path="${skill#home/agents/}"
  test "$CREW_HOME/.agents/$path" -ef "$skill"
  test "$CREW_HOME/.claude/$path" -ef "$skill"
done
rm "$CREW_HOME/.claude/CLAUDE.md"
home/claude/scripts/sync-account.sh "$CREW_HOME/.claude"
test "$CREW_HOME/.claude/CLAUDE.md" -ef home/agents/AGENTS.md
rm "$account/output-styles"
printf '%s\n' '{"claudeMdExcludes":["local"],"skillOverrides":{"pr":"off"}}' > "$account/settings.conta.json"
for i in {1..8}; do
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

cat > "$CREW_HOME/session.jsonl" <<'EOF'
{"type":"user","message":{"content":"request"}}
{"type":"last-prompt","lastPrompt":"request"}
{"type":"assistant","message":{"content":[{"type":"tool_use","id":"1","name":"Edit","input":{"file_path":"failed"}},{"type":"tool_use","id":"2","name":"Write","input":{"file_path":"saved"}}]}}
{"type":"user","message":{"content":[{"type":"tool_result","tool_use_id":"2","content":"private output"},{"type":"tool_result","tool_use_id":"1","is_error":true,"content":"failed"}]}}
{"type":"user","isCompactSummary":true,"message":{"content":"summary"}}
EOF
python3 home/claude/scripts/cc-digest.py "$CREW_HOME/session.jsonl" > "$CREW_HOME/digest"
grep -qx 'request' < <(grep -A1 '^## Primeira mensagem' "$CREW_HOME/digest")
grep -qx -- '- 1x saved' "$CREW_HOME/digest"
if grep -E 'failed|private output|summary' "$CREW_HOME/digest"; then exit 1; fi

if command -v bun >/dev/null; then
  bun test tests/standards.test.ts
else
  printf 'Skipped standards tests. Install Bun 1.5 to run them.\n' >&2
fi
