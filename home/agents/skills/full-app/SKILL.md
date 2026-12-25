---
name: full-app
description: The user says "full-app" with an idea for a new app, or while still looking for one, such as "full-app, quero um app que avisa quando regar as plantas" or "faz um full-app dessa ideia", to hand off the work from the idea until a real person can use the app.
---

Take the user's idea to a finished app: one real person can use it on their own phone, with real data. When the app must earn money, a stranger can also find it, understand it and pay. Own the product along the way. After each step, find what the app needs next and do it. The user should never have to ask what comes next.

A change to an existing app is an ordinary task, and "como funciona o full-app?" asks for an explanation. Neither starts this workflow.

Write code and briefs to other agents in English. Messages to the user and the app's interface follow the language of the person who reads them.

## The path

If the app's repository already has a `PROGRESS.md`, read it first, in the open PR that last changed it when there is one, and continue from the step it records. Read each guide when its step begins, and again when you resume in the middle of one.

| Step | Guide | It ends when |
| --- | --- | --- |
| 1. Promise | [IDEA.md](IDEA.md) when the user has no idea yet, then [PROMISE.md](PROMISE.md) | the user approved the promise and the kind of app, and the repository records them |
| 2. Look | [LOOK.md](LOOK.md) | the user picked the look of the main screen |
| 3. Demand, when it must earn from strangers | [DEMAND.md](DEMAND.md) | the result passed the bar, or the user chose to continue without it |
| 4. Foundation | [FOUNDATION.md](FOUNDATION.md) | the app opens on real storage and its documents exist |
| 5. Laps | [LAP.md](LAP.md) | the user answered about the running app, on its current promise, and the laps are over |
| 6. Whole check | [READINESS.md](READINESS.md) | every topic has at least 9.5, or the user saw what holds a lower one and accepted it |
| 7. Finish | [below](#finish) | every condition there is true |

## Authorization

In the new app's repository, this request authorizes creating the project and a private GitHub repository, pushing the first commit to its default branch, and committing, opening and merging PRs after that. It counts as a [full-yolo](../full-yolo/SKILL.md) request for those PRs only. It also authorizes the agents that this skill, [council](../council/SKILL.md) and [loop-review](../loop-review/SKILL.md) start.

It does not authorize spending money, creating accounts, using credentials from another project, contacting real people, publishing to a server or store, or changing another repository.

## Stop only for the user's decisions

1. The idea, when they have none, and then the promise, what stays out and the kind of app.
2. The look of the main screen, and of the presentation page when the app has one.
3. Whether to test the demand, and what to do with a result that did not pass.
4. Their try of the running app, the first time and after the promise changes.
5. Anything the authorization leaves out, or a change to something the user approved above.
6. What binds the user to someone else: a price, a refund or other promise to customers, a legal text, or the company that will charge, host, send messages or hold data. Recommend one by name, with its cost and the alternative you rejected. Until the user answers, build against a fake of it.
7. The name when strangers will use the app, a break that came back after three fixes, and a topic left under 9.5.

Decide everything else, record it in `PROGRESS.md`, and keep going. When a new outside need appears, ask in your next report and keep working on what does not depend on it. Ask for each decision once, with your recommendation and what waits for it; later reports only say how many are pending. A stop for the user means there is nothing left to do without the answer.

## What kind of app

Settle this with the promise. More than one row can hold, and each adds only what it names.

| When | The app also needs |
| --- | --- |
| Someone else takes part, such as a guest or a client | a server, a walk as that person |
| Strangers will use it | names checked before the user picks one, a walk as a stranger, the trust topic |
| It must earn | a price, a presentation page (the store listing when buyers come from a store search), a test of the demand when strangers pay, a count of the result that keeps or drops the idea |
| It opens as a phone app | NitroUI, a check on an emulator or simulator, a signed release |

An app only its owner uses, on one phone, keeps its data there and has no server. Giving them the signed APK, or installing it on their iPhone, is publishing it, and needs no approval.

## What earns work

What the user asks for earns work. Anything else, from a walk, the council or your own judgment, earns it when one of these is true:

- The person in the walk will probably meet the problem.
- It destroys data, takes money with no way back or shows data to the wrong person, even if rarely.
- The promise fails without it.
- The app cannot be published responsibly without it, such as terms that say who sells.

The rest goes to "later" and does not count against a walk.

## Keep PROGRESS.md

It holds the current step, the kind of app, the walk, the evidence with its links, the strongest other promise, the sum when the app must earn, what stays out, the decisions the user made and the ones you made for them, what waits for the next lap, who did the last two walks and what each added, the "later" list and the pending outside needs. During the demand test, it also holds the address, the bars, the total cost and the end date; during the whole check, the round, the scores and the declined findings. It describes the present, so replace what changed instead of adding a diary of laps; the history is in the PRs. Update it as soon as a step, a build, a walk or a council round ends, or the user answers, so that a new session can continue from it alone. Use the open PR when there is one, and otherwise a PR that changes only this file.

## Finish

The app is complete when all of this is true on the final commit of the default branch:

- The whole check ended, and the app has not changed since. After a later change, two fresh agents on different models finish the walk and leave nothing that earns work.
- The app is published where the person will open it, and the walk's first day works there at phone size.
- Every outside service the app uses worked there once for real, including a purchase and its refund when it charges.
- In a phone app, the keyboard, safe areas and going back behave in the screens the walk uses, on an emulator or simulator of each system it ships on.
- Every notification arrives by itself with the app closed, and on a phone with the screen locked. When the promise depends on it, one arrived this way on a real phone, the user's own when the app is for them, because an emulator does not show how a phone's maker limits apps in the background.
- A backup kept outside the server, or outside the phone when the data lives there, and restored into empty storage brought the data back.
- The checks pass and no PR is open.
- `PROGRESS.md` is gone. What still matters is in `AGENTS.md`, and the "later" list is in your report.

Report one verdict: **Complete**, **Ready to publish** when only the user's approval, accounts, data or phone are missing for the rest, or **Blocked** with what is needed. For the last two, keep `PROGRESS.md` and list what the user must do in the order of how long each takes to get. Include:

- how to open the app on a phone, and a video of the walk, recorded with [agent-browser](../agent-browser/SKILL.md) or on the emulator or simulator
- the decisions you made for the user
- when the app must earn, the result that changes the price or the idea and how to read the count
- what was not tested on a real phone
- the "later" list in the order you would build it
