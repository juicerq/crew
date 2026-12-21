# Code

Use the repository's code conventions when writing and reviewing. Keep each decision easy to find at a call site. For deciding which module owns it, use [architecture](architecture.md).

## Data and state

- Treat IPC, HTTP, files, environment, process output, and persisted values as unknown at the boundary. Decode once, normalize names and units there, and derive types from the schema or owner. A cast or a generic such as `get<Sale>()` checks nothing.
- Keep facts once. Derive a value when it should change with its inputs. Save it when it is a historical fact, such as the price charged at checkout.
- Use a tagged union when states carry different data. Replace `{ loading: boolean, error: string | null, result: R | null }` with loading, failed with a reason, or done with a result. Handle transitions exhaustively.
- Missing required data fails where it is needed. A fabricated empty string or empty array hides the failure. Represent valid absence explicitly. Omit absent optional fields and trailing arguments when the contract treats omission as absence.

## Functions

Name the operation in the domain's vocabulary. Put the normal path in reading order and handle exceptional cases early. Use a function for a calculation. Reserve a class for an owned lifecycle or a library contract such as an Effect service, error, schema, RPC group, or UI query.

Return the outcome a caller needs. Keep a one-caller helper beside its caller. Extract a decision or transformation when it clarifies the caller. Keep options tied to real callers. Name shared code for the concept it handles instead of collecting unrelated helpers in `utils`.

## Failures and change

Handle expected failures where recovery is possible. Let unexpected failures reach the owner. Preserve their cause. Empty catches and fallbacks like `.catch(() => null)` hide the difference between a failed lookup and a legitimate empty result. Log unexpected outcomes once where enough context is available to diagnose them.

When a name, route, type or fixture becomes obsolete, remove it in the same change. Trace stored formats and published interfaces to their readers before dropping compatibility. Keep code, identifiers and commit subjects in English by default. Follow the project's conventions for product language.
