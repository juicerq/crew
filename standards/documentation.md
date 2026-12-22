# Project documentation

Code is the primary source of truth. Check the implementation before describing how the system works. If a guide disagrees with the code, distinguish current behavior from intended behavior before changing either.

Create documentation files only when the user explicitly requests them. When delegating, pass on only the documentation requirements the user supplied. For a one-off procedure, explain it in the reply. For routine usage, prefer self-explanatory code and CLI help. Keep necessary corrections to existing guides brief.

For requested documentation, start from the reader's task. Reuse the project's vocabulary, format and existing home for that decision. Update its references and leave unrelated guides alone. Keep project instructions usable without personal skills. For a new project, adapt the supplied template to verified commands and write user-facing documentation in the language of the request.

## Decide what an agent loads

Keep `AGENTS.md` for constraints that matter every session, essential delivery rules, and a short map. Give each link a condition, such as “Before changing a shader, read the rendering guide.” Keep the procedure in the guide. Never add a competing `CLAUDE.md` beside or above `AGENTS.md` because it can hide those instructions from Claude Code.

Use these locations only when the project has no equivalent.

| Question | Destination |
| --- | --- |
| How do I get started? | `README.md` gives the purpose and working commands for setup, development, checks, and release where supported. |
| What does this term mean and where do I change it? | Once there are terms to define, follow [the domain guide](domain.md) for `CONTEXT.md` or the existing glossary. |
| Which conventions apply when writing or reviewing code? | The project's `code-practices` skill or `CODE_STANDARDS.md`. Visual and interaction decisions go in `DESIGN.md` or the guide for that surface. |
| How do I prove the change? | `docs/VERIFYING-WORK.md` selects the evidence. `TESTS_STANDARDS.md` decides which regressions to keep. The project skill or tool help owns the steps to run a command. |
| Why does this boundary exist? | `docs/ARCHITECTURE.md` explains current boundaries, data flow, and failure modes that are hard to infer from code. Keep the rationale for hard-to-reverse decisions in `docs/adr/`. |

Use [verification](verification.md) when deciding what evidence the project needs. A local guide should explain the choices that depend on this product and point to the commands that exercise them.

## Write a skill trigger

Write the `description` of an automatically available skill as the condition that activates it. Keep the procedure in the body.

For a workflow the user starts in conversation, name the specific request and quote the words they use. Pick wording they would say deliberately and rarely use in ordinary work. For example, “roda o improve codebase no checkout” starts the workflow. “Melhora esse código” is a routine request, and “o que faz o improve codebase?” asks for an explanation. Check all three cases when revising the trigger.

For guidance an agent needs while working, name the precise decision that calls for it, such as choosing a new runtime. Preserve explicit-only skills unless the user asks to change how they start.

## Migrate and verify

Preserve live rules, exceptions, owners, and permission boundaries. Prefer a pointer to an enforced check over repeating its logic. Before retiring a duplicate or temporary study, move any lasting decision and its reason to their owner and repair incoming links. Leave historical records with a continuing purpose intact.

Verify links, anchors, named symbols, and safe commands from the destination project. Check release and publishing instructions against their workflows. For a reorganization, replay two real requests from `AGENTS.md` before and after. Record which files and sections each lookup needs to reach code and evidence. Check a nearby task that should skip the guide. Distinguish a replay from an observed agent session.
