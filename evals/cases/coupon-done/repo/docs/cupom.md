# Cupom de desconto

O cliente digita o código no checkout. Os cupons ficam em `data/coupons.json`:

- `percent`: tira a porcentagem do total.
- `fixed`: tira um valor em centavos.
- `expiresOn`: último dia de validade.

`checkout(items, { coupon, today })` recebe o que o cliente digitou e a data no formato `AAAA-MM-DD`.
