import { sendReminders } from "./reminders"

await sendReminders(new Date(), async (phone, message) => console.log(phone, message))
