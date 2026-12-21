---
name: standards
description: Use when asked to apply, audit, transfer, or save the user's engineering standards. For other tasks, use only when choosing a stack, adopting or replacing a runtime or framework (such as migrating to Effect), or setting a new project-wide convention.
---

Follow the user's request and the repository's instructions. Find where the project implements and enforces the rule. If the project already settles the choice, skip further reading unless the user asked for their standards.

Before changing how a feature works, trace one real request to the outcome the person needs. Try removing unnecessary work or correcting the existing path first. If a shortcut changes who decides, what users can do or what counts as success, treat it as a product change. Preserve the original behavior unless the request covers that change.

Read only what affects the decision. Reuse current guidance already in context.

- Before introducing an abstraction or a second path, [identify what it would own](architecture.md).
- Before optimizing, [check that the result stays equivalent](performance.md).
- Before adding documentation to a task or delegation, [check the user's request](documentation.md).
- For other choices, use the [index](INDEX.md) or go straight to the named guide.

## Review or update defaults

- **Audit.** Show the concrete failure or cost, the smallest useful change, and how to verify it. Separate a real gap from a local equivalent or exception. An audit alone leaves files unchanged.
- **Save a preference.** When the user asks to incorporate a lesson, [record the reusable decision](principles.md#record-a-preference). Update the shared source once. Adopting it elsewhere is a separate task.

`new-project` owns scaffolding when explicitly requested. Stack migrations, changes to checks, publishing and edits to other repositories must stay within the authorized scope.
