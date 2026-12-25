# Agree on the promise

When the app must earn, put the user's idea through the [questions that cut ideas](IDEA.md#cut-by-facts) before writing its promise. If it fails one, show the evidence and what would fix it. The choice stays with the user.

## Check the pain first

Find out how often it happens to this person, what they use today, and why they would switch. Look at both app stores and the web, including free sites, and read the complaints about the rivals. Say "I found none", never "there is none".

## Write the promise

Write one sentence that names who the app is for and what stops going wrong for them, such as "Quem mora sozinho para de perder planta por esquecer de regar." It must pass three tests:

- **It can be watched failing.** "Um app inteligente de plantas" cannot fail, so it cannot tell you what to build.
- **It names the whole job, not one corner of it.** "Para de comprar adubo repetido" can fail too, but it happens twice a year, and every lap would go to it. To check, write the headline and the first paragraph of the page that would present the app to a stranger. If they describe a feature, or a pain the person rarely has, widen the promise.
- **It matches what you found.** Compare it part by part with the complaints. A part nobody complains about is a guess, and the message to the user says so.

## Write the walk

The walk is the story of one named person, from how they hear about the app until the promise is kept, over the days that takes. Include what can really happen to this person: forget, get interrupted, change phones, wait for someone who never answers. End with the observation that shows the promise was kept.

## Settle the kind of app

- **Who uses it.** Only the user, people they know, or strangers.
- **Whether it must earn.** Then settle who pays, for what, how much, once or every month, and at which moment of the walk. The price changes the first minutes, the account and the data people expect to keep, so adding it later rebuilds them. Show what the rivals charge. Show [the sum](IDEA.md#cut-by-facts), and set the result that would make you change the price or the idea. The published app counts what that takes.
- **Where it opens.** Recommend the browser first when people arrive by a link, or when nobody would install an app to try it. A phone app comes first when the promise needs what only it can do, such as an alarm that rings with the phone locked. Build it for the phones these people have: Android, iPhone or both. Read `base.md` in this directory, when it exists, for what this computer can build. Building for the iPhone takes an Apple Silicon Mac with Xcode, owned or rented by the minute, and publishing there takes Apple's paid account. When the user lacks them, list them as outside needs. Until they arrive, people with an iPhone use the browser; if the browser cannot keep the promise, say so in the message.

## Send one message

Propose the answers instead of interviewing the user, and ask only for what you cannot infer. Send:

- the promise, with its headline and paragraph
- the evidence, with links, and the strongest other promise and why it lost
- the walk in a few lines
- the kind of app: who uses it, how it earns, where it opens
- what stays out; store release, billing and marketing do, unless the user includes them or the app must earn
- every outside need you foresee, such as a domain, a server, an account or a paid service, with your recommendation, its cost and how long it takes to get; a personal Google Play account created after November 2023, for example, needs [12 testers for 14 days in a row](https://support.google.com/googleplay/android-developer/answer/14151465) before the release

Wait for approval.

## Record it

Create the project's folder and private repository now, under a provisional name, so that every later decision has a place. In T3 Code, register the folder with `t3_project_create`. The app's code waits for the foundation. Commit two documents:

- `AGENTS.md`: the promise and who uses the app. It also says that, while `PROGRESS.md` exists, a session asked to carry the app forward or to change its promise uses this skill, and any other request is an ordinary task that takes a part no open PR touches and updates what it changes in that file.
- `PROGRESS.md`, with [what it holds](SKILL.md#keep-progressmd).

## When the promise changes

Get the user's approval, then rewrite the promise, the walk, the sum and what stays out in one PR, in every document that states them, and list what was built for the old one and should go. If the laps had begun, settle again what the change touches in the [foundation](FOUNDATION.md) and return to them with no walk counted; the user tries the app again after the first walk of the new story that reaches its end. When the person, the price or what the page offers changed, an earlier demand result no longer counts, so offer the test again.
