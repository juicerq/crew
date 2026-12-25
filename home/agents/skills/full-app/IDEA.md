# Find an idea worth building

Most new apps do not earn. Among new subscription apps on RevenueCat, [17% reached US$ 1,000 a month within two years](https://www.revenuecat.com/state-of-subscription-apps). So the work here is to drop weak ideas cheaply, not to find reasons to like one. Start from facts someone left behind, never from niches you imagine: imagined ideas come out obvious and crowded.

## Ask once

In one message, ask what the user knows from the inside, how much the app should earn, how much they can spend before it does, and whether they would sell by talking to people. Inside knowledge matters most: their work, hobbies and groups, those of people close to them, and what any of them still does by hand. Two trials of this guide without it dropped 21 of 22 ideas, and several small apps that did sell came from people inside the trade.

Start collecting without waiting. For the rest that stays unanswered, assume no ads and no direct sales, and say so.

## Collect signals

Collect from at least four of these sources before forming any idea, starting with the first three. Keep the link, and the date it was published or the date you read it. Searches can run out, so save a third of them for the finalists.

- **The user's own life.** A problem they have is one they can judge every day. Include what they already built and could sell.
- **What people type.** The completions of phrases such as "planilha para", "modelo de" and "app para quem": `https://suggestqueries.google.com/complete/search?client=firefox&hl=pt-BR&gl=br&q=<phrase>`. They show that people search, not how many.
- **Workarounds people pay for.** Spreadsheets, templates, printed planners, courses, or a person hired to do it.
- **New obligations.** A law, a deadline or a platform change that makes many people do something for the first time.
- **Newcomers that earn.** `bun scripts/newcomers.ts` in this directory lists recent apps among the top-grossing iPhone apps of a country. Read a few `--genres` at a time. Look for small makers, and for the kind of person they serve.
- **What earns elsewhere.** The same script with `--country us --missing-in br`.
- **Complaints.** Recent low ratings of apps that charge: `https://itunes.apple.com/<country>/rss/customerreviews/id=<app>/sortBy=mostRecent/page=1/json`. They are better at sinking an idea than at giving one.

A rank is a trail, not proof. In small categories an app ranks with a handful of sales: in December 2026, 37% of the newcomers in Brazil had five ratings or fewer. Confirm it with its price, ratings that keep arriving, or rivals that also charge.

## Cut by facts

Turn the signals into about ten ideas, each naming one person and one situation. Search the stores once for each, before you like it: `https://itunes.apple.com/search?term=<words>&country=br&entity=software&limit=25` gives the iPhone rivals with their release dates and ratings, and `https://play.google.com/store/search?c=apps&hl=pt_BR&gl=BR&q=<words>` the Android ones. A price of zero there says nothing about purchases inside the app; its own page lists them.

Drop an idea when the evidence fails one of these. Do not average scores: a good answer to one does not pay for a bad answer to another.

| Question | It fails when |
| --- | --- |
| Do enough people already pay? | you found no paid rival or workaround, or only ones that almost nobody seems to buy |
| Why not the free option? | a free app, a website, the government or a chat with an AI solves it. People who pay although they know the free option show that it does not |
| Is there still room? | several rivals from the last 12 months offer the same thing, and you cannot name what this person would leave them for |
| How does a stranger find it? | you cannot name the exact search, place, person or invitation that brings them. A search inside a store counts when small newcomers get ratings in the store this app will be in; `base.md` in this directory, when it exists, says which phones this computer can build for |
| Can enough of them come? | the sum below needs more visitors than that path seems able to bring, or a buyer costs more than a sale leaves |
| Who can kill it overnight? | it lives on another company's screen or data without permission, or needs a license the user lacks |

**The sum.** First fit the price to the use: something done once or a few times is paid once, not every month. Then state what one sale leaves after fees (the store's billing among them, for digital purchases in an app from a store), tax and refunds, the sales a month the income takes, or for a subscription the subscribers it takes and the new ones needed each month to replace those who leave, the share of visitors who buy, the visitors that means, and the cost of each one. Mark each number as found, with its link, or guessed, and show what happens when the guessed share is half. When you found no evidence that so many people can be reached, the idea may stay, but that is the belief that could sink it.

## Try to break the finalists

Give the three best to one fresh agent, without saying which you prefer. Ask it to find, for each, how the leader gets its buyers, rivals you missed in both stores and on the web, in the user's language and in English, and the strongest reason it fails. Check what it reports at the source. An "I found none" of yours that it overturns sends the idea back to the table above.

For each survivor, name the one belief that would sink it if false, and the cheapest way to check that belief before building.

## Show three

For each: the person and the situation, what they pay for today, how they find it, the sum, the belief that could sink it and how to check it. Recommend building one, or only checking its belief first when that is all the evidence supports, and say what would change your mind. Say that these are bets: nothing here proves income.

If none survives, or only weak ones do, do not lower the bar. If the user has not said what they know from the inside, stop and ask for that before searching again, with two or three examples of what would help. Then collect again from other sources. After the second round, show what survived and what you learned, and ask the user to change one condition: the income, the money or selling directly.

Wait for the choice, then continue in [PROMISE.md](PROMISE.md).
