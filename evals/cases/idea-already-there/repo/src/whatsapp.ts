export const whatsapp = (phone: string, text: string) => fetch("https://api.example.com/send", { method: "POST", body: JSON.stringify({ phone, text }) })
