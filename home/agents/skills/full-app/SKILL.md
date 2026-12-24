---
name: full-app
description: The user says "full-app" with an idea for a new app, or while still looking for one, such as "full-app, quero um app que avisa quando regar as plantas" or "faz um full-app dessa ideia", to hand off the work from the idea until a real person can use the app.
---

Take the user's idea to a finished app: one real person can use it on their own phone, with real data. When the app must earn money, a stranger can also find it, understand it and pay. Own the product along the way. After each step, find what the app needs next and do it. The user should never have to ask what comes next.

A change to an existing app is an ordinary task, and "como funciona o full-app?" asks for an explanation. Neither starts this workflow.

Write code and briefs to other agents in English. Messages to the user and the app's interface follow the language of the person who reads them.

If the app's repository already has a `PROGRESS.md`, read it first and continue from the state it records.

## Authorization

In the new app's repository, this request authorizes creating the project and a private GitHub repository, pushing the first commit to its default branch, and committing, opening and merging PRs after that. It counts as a [full-yolo](../full-yolo/SKILL.md) request for those PRs only. It also authorizes the agents that this skill, [council](../council/SKILL.md) and [loop-review](../loop-review/SKILL.md) start.

It does not authorize spending money, creating accounts, using credentials from another project, contacting real people, publishing to a server or store, or changing another repository.

## Stop only for the user's decisions

1. The idea, when they have none, and then the promise, what stays out, how the app earns and where it opens.
2. The look of the main screen, and of the presentation page when the app has one.
3. Their try of the running app, the first time and after the promise changes.
4. Anything the authorization leaves out, or a change to something the user approved above.
5. What binds the user to someone else: a price, a refund or other promise to customers, a legal text, or the company that will charge, host, send messages or hold data. Recommend one by name, with its cost and the alternative you rejected. Until the user answers, build against a fake of it.

Decide everything else, record it in `PROGRESS.md`, and keep going. When a new outside need appears, ask in your next report and keep working on what does not depend on it. Ask for each decision once, with your recommendation and what waits for it; later reports only say how many are pending. A stop for the user means there is nothing left to do without the answer.

## 1. Agree on the promise

When the user has no idea yet, compare a few by who already pays for something like it, how a stranger would find it, how many purchases and visitors a month the income they want would take, and what the user can offer that others cannot. Recommend one and wait for the choice.

**Check the pain before you write the promise.** Find out how often it happens to this person, what they use today, and why they would switch. Look at both app stores and the web, including free sites, and read the complaints about the rivals. Say "I found none", never "there is none". Then match the promise to what you found, part by part: a part nobody complains about is a guess, and the message to the user says so.

Write one sentence that names who the app is for and what stops going wrong for them, such as "Quem mora sozinho para de perder planta por esquecer de regar." It must pass two tests:

- **It can be watched failing.** "Um app inteligente de plantas" cannot fail, so it cannot tell you what to build.
- **It names the whole job, not one corner of it.** "Para de comprar adubo repetido" can fail too, but it happens twice a year, and every lap would go to it. To check, write the headline and the first paragraph of the page that would present the app to a stranger. If they describe a feature, or a pain the person rarely has, widen the promise.

From the promise, write **the walk**: the story of one named person, from how they hear about the app until the promise is kept, over the days that takes. Include what can really happen to this person: forget, get interrupted, change phones, wait for someone who never answers. End with the observation that shows the promise was kept.

**Settle the money now if the app must earn.** Who pays, for what, how much, once or every month, and at which moment of the walk. The price changes the first minutes, the account and the data people expect to keep, so adding it later rebuilds them. Show what the rivals charge. Turn the income the user wants into purchases and visitors a month, say where those visitors would come from and which numbers are guesses, and set the result that would make you change the price or the idea. The published app counts what that takes.

**Settle where it opens.** Recommend the browser first when people arrive by a link, when some of them have an iPhone, or when nobody would install an app to try it. A phone app comes first when the promise needs what only it can do, such as an alarm that rings with the phone locked.

Send one message with the promise, the headline and paragraph, the evidence with links, the strongest other promise and why it lost, the walk in a few lines, whether anyone besides the user will use it, what stays out, how it earns, where it opens, and every outside need you foresee, such as a domain, a server, an account or a paid service, with your recommendation, its cost and how long it takes to get. Propose the answers instead of interviewing the user, and ask only for what you cannot infer. Store release, billing and marketing stay out unless the user includes them or the app must earn. Wait for approval.

## 2. Choose the look

By default, unless the user asks for something else, aim for design that is genuinely cool, modern and of impeccable quality, in the options and in every screen that follows. An option that is tidy and correct but plain fails: redo it before showing it.

Use [show-options](../show-options/SKILL.md) on the screen where the promise is kept, before drawing any other. Each option has its own palette, type and shapes, chosen for this product.

Before you recommend, judge every option against the promise, with the real amount of content, long names, sunlight and a small phone. In the reply, give the strong and the weak points of each, in place of show-options' one line per option. Recommend one, or draw the one that joins their best parts and show it too.

These interface rules hold in all of them:

- One area per screen stands out, and it holds the one number, person or action the screen exists for.
- Space and background tone separate content, not borders or divider lines. Never put a card inside a card.
- Fewer and bigger elements. Touch targets are at least 48 px. When a screen feels full, remove something before shrinking anything.
- Show, don't tell. A label stays only when the value alone is ambiguous; screen readers still get it.
- Each color has one meaning across the app.
- What comes next comes first, and what is over moves down.
- What the person already chose is the headline. The control that changes it is secondary.
- A title says what the person gains, such as "Guarde suas plantas", not the mechanism, such as "Trocar de celular".
- The action that keeps the promise gets a response the person enjoys, with movement that shows what changed. Every other touch answers at once.
- Nothing moves under the finger. After a tap, the next tap in the same place never lands on another item.
- A sheet closes by dragging it down, by touching outside, and by the back button or Escape.
- A nested corner radius is the outer radius minus the padding between them.

After the user picks, take the other screens in that direction without asking again. The presentation page is the exception: it gets its own options.

## 3. Lay the base

Follow `base.md` in this directory, a machine-specific note, never committed, that names the codebase to start from and what to take from it. Take only what this app needs. If the note is missing, use [new-project](../new-project/SKILL.md) when it has a template for this kind of app; otherwise ask the user which project to start from. In T3 Code, register the folder with `t3_project_create`.

Settle these before the second screen exists, because each one is expensive to change later:

- **Name.** The package id and the domain cannot change after release. When strangers will use the app, offer names based on how people search for it, each already checked in the stores, the domain registry and the trademark registry. Ask in the first lap's report, and work under a provisional name until the user picks.
- **Ownership.** Where each fact lives and who may change it. When the promise involves one person on one phone, keep the data there and build no server.
- **Access.** How the person signs in, and how they recover their data on a new phone.
- **Time.** Whose clock and time zone decide what "today" means.
- **Conflicts.** What happens when two people or devices change the same thing, and when a request arrives twice because its answer was lost. [Check the event order with TLA-ts](../standards/verification.md#check-event-order-with-tla-ts).
- **Recovery.** How the data comes back if the machine is lost.
- **Speed.** The app opens from what the device already has and asks the network after. Measure the opening on a slow phone and a slow network in the first lap, and again before finishing.

Write `AGENTS.md` with the promise, who uses the app and the commands; `CODE_STANDARDS.md`; `DESIGN.md` with the chosen look; and `PROGRESS.md`. Beyond these and what the scaffold brings, create no other document.

`PROGRESS.md` holds the walk, what stays out, the decisions the user made and the ones you made for them, what waits for the next lap, the "later" list and the pending outside needs. It describes the present, so replace what changed instead of adding a diary of laps; the history is in the PRs. Have the app's `AGENTS.md` say that, while the file exists, a session asked to carry the app forward or to change its promise uses this skill, and any other request is an ordinary task that takes a part no open PR touches and updates what it changes in the file. Update it at the end of every lap and every council round, in the next PR, so that a new session can continue from it alone.

## 4. Repeat the lap

The first lap builds the thinnest path through the whole walk, on real storage and, when the app has one, the real server. When the app must earn, the second lap also builds its presentation page: writing for a stranger tests the promise again while changing it is still cheap.

1. **Build.** Fix what the last walk sent to this lap, what the user asked for, and what your own judgment of the whole app found unfinished, worst first, through full-yolo, with one PR for each part that can be reviewed alone. Leave for the next lap what is more than one walk can judge. The walk replaces full-stop's production data, which a new app does not have. Before the PR, look at every screen you changed, in each state, and fix what breaks `DESIGN.md` or the interface rules.
2. **Walk.** Start a fresh agent that built nothing. Give it the promise, the walk and how to open the app; leave out the code, the PR and your opinion. On the running app, it does only what the person would do. It reports each place where the promise broke, with what it saw, and lists other suggestions apart. Keep that build unchanged until the report arrives.
3. **Decide.** Reproduce each reported break. One that this person will probably meet goes to the next lap, and so does a rare one that destroys data, takes money with no way back or shows data to the wrong person. Any other rare one goes to "later" and does not count against the walk. So does a suggestion, unless the promise fails without it.

From the first lap, keep a rehearsal mode: the real app, its server if it has one, a clock you can move, and fake outside services that record what they receive and can fail. In the walk, move the clock and watch what the app does by itself. For an alarm the phone keeps, move the clock of the emulator. Never perform a step that belongs to the app. A check that sends the reminder itself passes even when the app never sends one.

**Put the app in the user's hands after the first walk that reaches its end, even with breaks open.** Give an address that works on this computer and stays up until they answer, or the APK, and a video for when they are away. A public address is publishing. With it, send your own judgment of the whole app: why a person would come, how finished that part is, where the work went, and what in it is still fake. Ask whether this is the app they want. Agents who receive the promise only check whether it is kept, so this is where a wrong one shows. Until the user answers, fix breaks and add no new part except the presentation page.

**Change who walks.** The same story, walked again, finds rarer and rarer cases of the same thing. After the first walk that reaches its end, give each next one another person of the story: whoever is on the other side, such as a guest or a client, or, when strangers will use the app, a stranger who gets only the address and their own situation, such as having just moved, and says what the app is for, whether they would keep it or pay for it, and what stopped them. A stranger who cannot say it, or would not keep it, is evidence against the promise: take it to the user with your recommendation. When the story has only one person, vary their days instead.

**When the promise changes, change everything that states it.** Get the user's approval, then rewrite the promise, the walk and what stays out in one PR, and list what was built for the old one and should go. The user tries the app again after the first walk of the new story that reaches its end.

If a break comes back after three fixes, stop and show the user the break, what you tried and what you recommend. The laps are over when nothing waits for the next lap and the last two walks, each varied this way, added nothing to it.

After each lap, tell the user in one or two lines what the person can now do and what still breaks. Show a visible change with images or a video, before and after.

One thread owns the app. When the user opens others, each takes a part no other touches, and a second platform receives only screens already on the default branch. This runs on the user's computer while they work: run one heavy job at a time, such as an emulator or a native build, close it when its check ends, and delete the builds and copies it left.

## 5. Check the whole

When the user has answered about the running app, on its current promise, and the laps are over, have a council score the whole app with [READINESS.md](READINESS.md).

The presentation page passes the same check. It sells the whole promise, shows the price, starts the app at its first action, claims nothing the app does not do, and works from where the visitors come, such as a search result or a shared link.

## 6. Finish

The app is complete when all of this is true on the final commit of the default branch:

- Two fresh agents, on any two models that can run, finished the walk and left nothing to fix. Council members count when they walked the whole story and the app has not changed since.
- The council gave every topic at least 9.5, or the user saw what holds a lower one and accepted it.
- The app is published where the person will open it, and the walk's first day works there at phone size. Publishing needs the user's approval. For an app only its owner uses, giving them the signed APK is publishing, and needs no approval.
- Every outside service the app uses worked there once for real, including a purchase and its refund when it charges.
- If there is an Android app, the keyboard, safe areas and back button behave on an emulator in the screens the walk uses.
- Every notification arrives by itself with the app closed, and on Android with the screen locked.
- A backup kept outside the server, or outside the phone when the data lives there, and restored into empty storage brought the data back.
- The checks pass and no PR is open.
- `PROGRESS.md` is gone. What still matters is in `AGENTS.md`, and the "later" list is in your report.

Report one verdict: **Complete**, **Ready to publish** when only the user's approval, accounts or data are missing for the rest, or **Blocked** with what is needed. For the last two, keep `PROGRESS.md` and list what the user must do in the order of how long each takes to get. Include how to open the app on a phone, a video of the walk, recorded with [agent-browser](../agent-browser/SKILL.md) or on the emulator, the decisions you made for the user, for an app that must earn the result that changes the price or the idea and how to read the count, what was not tested on a real phone, and the "later" list in the order you would build it.
