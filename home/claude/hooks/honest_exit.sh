#!/usr/bin/env bash
set -euo pipefail

input=$(cat)
command=$(jq -r '.tool_input.command // empty' <<<"$input")

check='(bun|bunx|npm|npx|pnpm|yarn|cargo|blood)( run)?( --?[a-z-]+)* (test|check|lint|typecheck|build|tsc|vitest|oxlint|eslint)|pytest'
reads_all='tail|grep|rg|sed|awk|cut|sort'

[[ "$command" =~ ($check)[^\|\;]*(\|\&?[[:space:]]*($reads_all))[[:space:]] ]] || exit 0
[[ "$command" =~ pipefail|PIPESTATUS|pipestatus|\|[[:space:]]*head|grep\ -[a-zA-Z]*[qm] ]] && exit 0

jq '{hookSpecificOutput: {hookEventName: "PreToolUse", updatedInput: (.tool_input + {command: ("set -o pipefail; " + .tool_input.command)})}}' <<<"$input"
