# Meus padrões de engenharia

Comece pela decisão que está em aberto. Se o projeto já tem uma regra, siga a regra local. Para rever essa escolha, compare o problema que ela resolve com a alternativa.

Para consultar ou rever um projeto, use `$standards` no Codex ou `/standards` no Claude Code. Para criar um projeto, chame `new-project`.

## Por assunto

| O que quero decidir | Onde procurar |
| --- | --- |
| Como evitar um erro recorrente ou decidir se vale criar uma regra no CI? | [Princípios e qualidade](principles.md) |
| Como escrever a função, representar estados, validar dados e tratar erros? | [Código](code.md) |
| Quem decide a regra? Vale criar outra camada ou caminho? | [Arquitetura](architecture.md) |
| Quando usar tipos, TLA-ts, testes de integração, E2E ou unitários? O que manter na suíte? | [Verificação](verification.md) |
| Como reduzir a espera sem perder funcionalidades? | [Desempenho](performance.md) |
| Como reduzir filas, preparar worktrees e tirar atrito das ferramentas? | [Trabalho dos agentes](agent-experience.md) |
| Como mostrar o que já aconteceu e o que a pessoa pode fazer? | [Produto e interface](design.md) |
| Como entregar o trabalho, explicar o que mudou e respeitar o fluxo de PR? | [Entrega](agent-experience.md#hand-off-the-result) |
| O que entra no AGENTS.md, no README ou em um guia? | [Documentação](documentation.md) |
| Quando uma skill deve ser acionada e como escrever sua `description`? | [Gatilhos de skills](documentation.md#write-a-skill-trigger) |
| Como achar o conceito pelo termo que eu uso e chegar ao código? | [Domínio e glossário](domain.md) |

## Por tecnologia

| Quando se aplica | Referência |
| --- | --- |
| Bun 1.5, TypeScript, dependências, lint, formatação, testes e CI | [Bun e ferramentas](technologies/bun.md) |
| Quando vale compilar um comando que roda muitas vezes? | [Medir AOT no Bun](technologies/bun-aot.md) |
| TLA-ts para verificar invariantes sob concorrência, reenvios e reinícios | [Verificação de estados](verification.md#check-event-order-with-tla-ts) |
| Effect, serviços, contratos, RPC e testes | [Effect](technologies/effect.md) |
| Desktop, Electron, processos, effect/ui e distribuição | [Electron](technologies/electron.md) |
| Abertura do app, chamadas entre processos e listas grandes | [Medições no Electron](technologies/electron-performance.md) |

A [base de desktop](templates/desktop) é o ponto de partida da `new-project`. Para medir um app compatível, use o [teste de abertura](scripts/electron-smoke.ts) ou a [comparação de renderização](scripts/ui-bench). Um projeto existente mantém suas próprias ferramentas e tecnologias.

## Quando eu gostar de uma solução

“Gostei disso, incorpora nos meus padrões” significa [guardar a decisão reutilizável](principles.md#record-a-preference). O comportamento específico do produto fica no próprio projeto. A preferência vale nas próximas consultas. Os outros repositórios só mudam quando você pedir.
