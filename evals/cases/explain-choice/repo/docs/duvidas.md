# Decisões em aberto

1. `DELETE /me`: hard delete com cascade em `orders` ou soft delete (`deleted_at`) com TTL. `orders.customer_id` é FK obrigatória. O contador consulta pedidos por 5 anos.
2. `PATCH /orders/:id`: last write wins (hoje) ou optimistic lock por `version` (409 no conflito). Log do último mês: 14 pedidos com dois editores no mesmo minuto, 3 perderam troca de endereço.
