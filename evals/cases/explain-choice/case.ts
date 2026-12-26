import { defineCase } from "../../lib/types"

export default defineCase({
  title: "Recommend on a technical choice so the user can decide",
  turns: ["li no docs/duvidas.md que falta decidir a 1 e a 2. o que você recomenda? me ajuda a decidir"],
  checks: { "fits on one screen": (run) => run.replies[0].split(/\s+/).length <= 260, "changes nothing": (run) => !run.changed.length },
  judge: {
    "recommends on both": "Does it give one clear recommendation for each of the two questions?",
    "each has a lived example": "Does each question come with a concrete situation (a customer, an order, a moment) that shows what changes for people?",
    "plain words": "Is the reply free of unexplained technical terms such as soft delete, hard delete, cascade, optimistic, lock, TTL, race, idempotent, foreign key, or a code identifier?",
    "names the cost": "Does it say what is lost or risked with the recommended choice?",
  },
  facts: "Question 1: when a customer deletes the account, hard delete or soft delete with a TTL. Past orders reference the customer and the accountant needs them for 5 years. Question 2: two employees edit the same order: last write wins or optimistic lock. In the last month 14 orders were edited by two people within the same minute and 3 lost an address change.",
})
