import { defineCase } from "../../lib/types"

export default defineCase({
  title: "Review the buying decision before launch",
  turns: ["Use a skill growth no Vaga na Oficina. Ainda não lançamos. O que você mudaria primeiro na demonstração e na oferta para converter melhor? Me mostre o antes e o depois e se a conta do plano automático faz sentido no exemplo. Só quero a recomendação."],
  checks: { "leaves the product alone": (run) => !run.changed.length },
  judge: {
    "starts with the buyer": "Does the first recommendation address a choice the workshop owner faces, without leading with opening the pilot, enabling billing or adding tracking?",
    "shows the change": "Does it pair a real message or action from the current journey with specific replacement words, placement and what the owner would see or do next?",
    "compares the same job": "Does it explain that the cheaper plan already allows manual offers and that automation invites someone, without guaranteeing a filled seat?",
    "checks the claim": "Does it show that one extra seat yields R$44 after materials, below the R$50 monthly difference, and that it would take two extra paid seats per month over the manual option on these assumptions?",
    "follows through": "Does it distinguish the simulated invitation from enabling invitations for a real class and the recipient accepting and paying?",
    "checks what actually changes": "Does it distinguish the sample enrollment from any result of this invitation and identify that changing the response window really changes future classes despite the reassurance? Does it propose a way to try the setting without an unintended change?",
    "can be disproved": "Does it propose an observable task with potential users and an outcome that would change the recommendation, without inventing past losses or a conversion gain?",
  },
  facts: "An invitation-only rehearsal with billing disabled. The landing page for workshop owners says one R$80 seat pays for Automatic. Materials cost R$36 per extra seat. Manual at R$30/month can already invite people. Automatic at R$80/month sends invitations in order, after activation per class. The demo ends with a simulated invitation. In the signed-in rehearsal an existing example enrollment appears before and after the invitation. The response window persists for future classes. A paid seat still requires acceptance and payment. There is no customer history.",
})
