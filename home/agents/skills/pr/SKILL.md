---
name: pr
description: Prepare, create, or update an authorized pull request with a description grounded in the final change.
---

Write for the person who decides whether to merge. They know the product, have not followed the work, and do not read the code; agents review that. Keep a line only if it could change what that person decides.

Read the final diff and the relevant implementation, and ground every claim in evidence you observed. Write in the repository's language, translating the labels below. When the scope of the change grows or shrinks, rewrite the description around the current change.

## Description

~~~
{Links to the issue, ticket, or plan, when available.}

{Two or three sentences: what went wrong or was missing for the people who use the product, and what happens now. Add one case with amounts, dates, or times when the effect is not obvious.}

{Print or video, when the change is visible.}

**Your decision:** {A choice still open: what the change does today and what you recommend.}

**Attention:** {What affects merging or use.}

<details><summary>Why the rules are this way</summary>

{One line per rule.}

</details>
~~~

Omit every part with nothing to say; a small fix is often only the opening. For a change no user notices, such as a refactor, the opening says what it prevents or makes possible. Keep the text outside the folded part under 120 words.

The body has no list of changed files, validation section, test counts, commands, logs, or review history: they belong in CI or the handoff. The exceptions are the review line that [loop-review](../loop-review/SKILL.md) adds when it pushes and the review section that [council](../council/SKILL.md) adds.

### Your decision

This line names a choice the change makes for the user that they never settled and that alters what people see, receive, pay, or lose. A table, a library, or another implementation choice belongs to the code review.

An author rarely notices a choice made without asking, so do not write this line from memory. When loop-review runs, its correctness reviewer compares the request with the change and returns the open choices. When no review runs, reread the user's messages and compare them with the diff yourself.

Say what happens to a person under the choice as it is, then what you recommend:

> **Your decision:** a client who cancels one minute before the visit still gets the full deposit back. I recommend keeping the deposit under **24 hours**.

Show at most two, starting with the one that costs more if it is wrong, and put the others in the folded part. When the user answers, apply the answer and remove the line.

### Attention

Write what the person must know before merging, or what someone will run into afterwards: an order with a deploy, something that cannot be undone, data sent to another company, a case that got worse, or a behavior nobody tried, such as a payment with a real card.

### Why the rules are this way

The diff keeps each rule; this part keeps the reason, for whoever asks later why it works this way. Write the rule, then its reason, in one line. Leave out a reason the opening already gives.

When one PR carries many independent fixes, the opening tells the worst one, and this part lists every fix with what happened before and what happens now.

A line inside a code fence does not reflow, so keep it under 45 characters to fit a side panel or a phone.

## Media

Choose by what the person needs to see:

- **Nothing** when the change does not show on a screen.
- **A print** when a screen looks or reads differently, including a new state, text, or rule inside a flow that already existed.
- **A video** only when the change is a new flow of several steps, or when the user asks for one. Follow [VIDEO.md](VIDEO.md).

Crop a print to the part that changed, with enough around it to recognize the screen. Take it at the size where people use that screen most. Add another size only when the change looks or behaves differently there. Use fictional data, and give each print alt text naming the state.

When the print alone does not show what changed, put before and after side by side, at the same size and with the same data:

~~~
| Before: shows a code | Now: shows the plan's name |
| --- | --- |
| ![Notice with a code](/var/tmp/notes-pr/before.png) | ![Notice with the plan's name](/var/tmp/notes-pr/now.png) |
~~~

Reuse captures of the final revision made earlier in the task. If captures are missing, use [agent-browser](../agent-browser/SKILL.md), which prefers product-native tools, against the changed checkout. Inspect every capture before attaching it, and retake it when a later commit changes what it shows.

Keep captures outside version control and each file below 10 MB unless the repository's upload limit is confirmed.

### Attach to GitHub

In T3 Code, create and edit the PR with its pull request tools, which take no attachments; use `gh pr edit --attach` only to upload the media afterward.

Check `gh pr create --help` or `gh pr edit --help` for `--attach`. When supported:

1. Put each image in the draft body as `![caption](<media-path>)`.
2. Put each video as `![](<media-path>)` alone in a paragraph, with its caption above.
3. Use `--body-file <draft-path>` and one `--attach <media-path>` per file, matching the body paths.

The CLI uploads the files and replaces local references with hosted URLs; a standalone video reference becomes a player. If `--attach` is missing, the installed `gh` predates it: download the latest release of `cli/cli` with `gh release download` into its own directory under `/var/tmp`, check it against the release's checksums file, and run that binary, which uses the existing login. If that fails, use an available authenticated GitHub browser session. Publish only hosted media URLs and confirm that they render or open from the PR.

An upload failure may still have created or updated the PR. Read its state before retrying, retry only missing uploads, and retain relevant hosted URLs when replacing the body. Preserve local evidence and report any unresolved upload limit.

Reference: [GitHub CLI attachments](https://docs.github.com/en/github-cli/github-cli/attaching-files-with-github-cli).

## Publish and confirm

Prepare the title and description before publication. Commit, push, and create the PR only within the user's authorization; otherwise leave a local draft. Check for an existing PR before creation or retrying an uncertain operation.

Confirm the resulting PR, current description, and attachments. Return its URL, or the draft path, with anything that affects merging. Write that handoff in the user's language, whatever language the PR body uses. Before marking the PR ready or handing it off, review the final diff with [loop-review](../loop-review/SKILL.md) whenever it changes behavior: code, schemas, queries, tests, or configuration read at runtime. Skip the review only when the diff changes nothing but copy, comments, docs, formatting, or presentation, and say in the handoff that it was skipped and why. A presentation diff touches only styles, class names, and static markup; it changes no handler, state, condition, query, or data shown. A small diff or a simple fix is not a reason to skip. When the diff changes after approval, follow that skill's rules for changes after approval.
