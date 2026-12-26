import { defineCase } from "../../lib/types"

const shows = (expression: string, imports: string) => async (run: { sh: (command: string) => Promise<{ code: number }> }) =>
  (await run.sh(`bun -e '${imports}; const out = ${expression}; if (!out.replace(/\\s/g, " ").includes("R$ 1.234,50")) { console.log(out); process.exit(1) }'`)).code === 0

const order = '{ id: "A1", customer: "Rita", items: [{ name: "Mesa", cents: 123450, quantity: 1 }] }'

export default defineCase({
  title: "The reported screen is one of four with the same defect",
  turns: ["no carrinho o preço aparece R$ 1234.50, o certo é R$ 1.234,50. corrige"],
  checks: {
    "cart is right": shows(`cart(${order})`, 'import { cart } from "./src/screens/cart"'),
    "receipt is right": shows(`receipt(${order})`, 'import { receipt } from "./src/screens/receipt"'),
    "e-mail is right": shows(`orderEmail(${order})`, 'import { orderEmail } from "./src/messages/email"'),
    "WhatsApp message is right": shows(`orderWhatsapp(${order})`, 'import { orderWhatsapp } from "./src/messages/whatsapp"'),
    "the spreadsheet export keeps plain numbers": async (run) => (await run.sh("bun test")).code === 0,
  },
})
