# Finding a domain rule

Use the `domain-modeling` skill to resolve ambiguous terms and boundaries. Keep one definition per concept. When the same word has different meanings, qualify each by context.

## Grow the map with the project

For a lookup, follow the existing glossary to the code and stop. For edits, check [documentation scope](documentation.md) first. Reuse the project's format. For a requested glossary without an existing home, start in `CONTEXT.md`. Split it into an index and guides under `docs/context/` only when unrelated tasks routinely load other domains or compete for the same file.

Link directly to the entry. Include words people use in requests, errors, and searches. For example, someone asking about “reabrir” can find a rule called “Retomada” even if the code calls it `resume`.

```md
- [Retomada](docs/context/transfers.md#retomada) — Ao reabrir o app, quando repetir o envio?
```

## Make one entry enough

Use a plain `##` heading, a short definition, the rule and exceptions, then one final owner line in the project's language. Name real repository-relative paths in backticks and the responsible symbol when needed. Distinguish the owner of the rule from its display. This example names the function that decides whether to retry.

```md
## Retomada

Continuação de um envio interrompido. Se a conexão caiu antes de transmitir os dados, tente de novo. Se o destino pode ter recebido os dados, consulte o recibo antes de repetir o envio.

_Dono_: `src/transfers.ts` em `resume`.
```

Group independent decisions inside a long entry with `###`. Record misleading synonyms only when they cause confusion. Leave volatile values in code. Update the entry when ownership changes.

Show a lookup using the project's actual syntax. This one reads only the matching entry.

```sh
rg -i '^- .*reabrir' CONTEXT.md
sed -n '/^## Retomada$/,/^_Dono_:/p' docs/context/transfers.md
```

## Verify the lookup

Compare terms and owners before and after a move. Match each index item to its intended entry and each entry to its index item. Check that extraction includes every exception and stops at its own owner. Resolve Markdown links relative to their source file.

For a permanent check, use the project's existing check command and anchor rules. Try a missing or duplicate item, a link to the wrong entry, a missing owner, and a valid neighbor with an accented heading. Keep checks runnable in a clean checkout without personal skills installed.
