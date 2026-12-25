# Lay the foundation

Follow `base.md` in this directory, a machine-specific note, never committed, that names the codebase to start from and what to take from it. Take only what this app needs. If the note is missing, use [new-project](../new-project/SKILL.md) when it has a template for this kind of app; otherwise ask the user which project to start from.

## Settle what is expensive to change

Decide these before the second screen exists:

- **Phone app.** When the app has one, use [NitroUI](https://nitro-ui.com/docs), which builds Android and iPhone from the same screens. Even when only one ships first, keep the other possible: declare each native module for both, and list in `PROGRESS.md` the side still to be written. If NitroUI cannot do something the promise needs, show the user what is missing and the alternative before leaving it.
- **Name.** The package id and the domain cannot change after release. When strangers will use the app, offer names based on how people search for it, each already checked in the stores, the domain registry and the trademark registry. Ask before the demand page is published or, without one, in the first lap's report, and work under a provisional name until the user picks.
- **Ownership.** Where each fact lives and who may change it.
- **Access.** How the person signs in, and how they recover their data on a new phone.
- **Time.** Whose clock and time zone decide what "today" means.
- **Conflicts.** What happens when two people or devices change the same thing, and when a request arrives twice because its answer was lost. [Check the event order with TLA-ts](../standards/verification.md#check-event-order-with-tla-ts).
- **Recovery.** How the data comes back if the machine is lost. An Android app also needs its signing key kept outside the repository and backed up, because an app signed with another key cannot update the one people installed.
- **Speed.** The app opens from what the device already has and asks the network after. Measure the opening on a slow phone and a slow network in the first lap.

## Build the rehearsal mode

It is the real app, its server if it has one, a clock you can move, and fake outside services that record what they receive and can fail. For an alarm the phone keeps, the clock is the Android emulator's. An iPhone simulator has no clock of its own, so check what the app scheduled and let a near one arrive. Every walk happens here.

## Write the documents

- `AGENTS.md`: add the commands.
- `CODE_STANDARDS.md`.

Beyond these, `DESIGN.md`, `PROGRESS.md` and what the scaffold brings, create no other document.
