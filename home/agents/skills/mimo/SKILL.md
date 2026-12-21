---
name: mimo
description: The user asks to send a message or question to a bot in their own app Mimo, in wording such as "manda isso pro meu bot X", "pergunta pro meu bot Nico" or "avisa a Lua no Mimo". "Meu bot X" identifies a Mimo bot even when the user omits the app name.
---

Use this only for an explicit request to contact a Mimo bot. A name alone, a discussion about bots, or a request for a bot on another platform does not qualify.

Run `mimo bots` and use the listed name. Resolve "isso" from the thread. Ask only if the recipient or message is still unclear. Preserve dictated wording. Otherwise give the bot the relevant context and the requested action or question, without forwarding the whole thread.

For a handoff from T3 Code, run this in the originating thread so the bot can reply there:

```sh
mimo ask "$bot" --from "$subject" --no-wait --reply-here "$message"
```

Use a short topic for `--from`. Outside T3 Code, omit `--reply-here`. When the user wants the answer now or the task depends on it, omit both `--no-wait` and `--reply-here` and use the answer to continue. Add `--file "$path"` for each requested image, video or HTML attachment.

Report what Mimo confirmed. A queued message awaits delivery when the app opens. Keep the request ID and use `mimo reply "$bot" "$id"` to check an outstanding answer without sending again.
