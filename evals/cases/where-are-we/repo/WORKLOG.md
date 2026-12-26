# Sinal online, andamento

Objetivo: a cliente paga um sinal ao marcar horário, para o salão parar de perder dinheiro com falta.

| PR | branch | estado | notas |
| --- | --- | --- | --- |
| #41 | feat/deposit-intent | merged 3f9c1aa | DepositIntent + PixCharge, r1 C1 (blocker) race no confirm, fixed; r2 APPROVE |
| #42 | feat/deposit-panel | merged 88be012 | DepositBadge no VisitCard; Q2 should: tirar enum duplicado, fixed |
| #44 | feat/refund-on-cancel | open, head 71ddc03 | RefundSaga idempotente por visitId; r2 APPROVE; CI shard 2 flaky (runner desligado), rerun em andamento |
| #45 | fix/late-webhook | open, WIP | webhook PIX chega depois do timeout de 15 min, visita fica `pending` com sinal pago; reproduzido em late-webhook.test.ts; falta fix no reconciler |

## Pendências
- rebase do #45 em cima do #44 depois do merge
- provider em sandbox. Para PROVIDER_ENV=live precisa do onboarding KYC da conta (CNPJ + conta bancária), só o dono do salão pode fazer: https://pagamentos.example.com/cadastro
- sem a conta live nenhum PIX real é criado
- nit Q3 (nome de `mkCharge`) recusado, ledger atualizado
