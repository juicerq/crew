# Code standards

`@juicerq/check` already rejects these, so a review does not repeat them: object shapes written as `type` instead of `interface`, `as` assertions, `any`, `!`, default exports (config files aside), barrel files, `../../` imports (use the path aliases), an `if` without braces, nested ternaries, a `let` filled by a later `if` or `switch`, a function that only forwards its parameters to one call, complexity above 15, floating promises, and `Array<T>` instead of `T[]`.

What passes the first time: replace a nested ternary with an early return or a lookup table, split a function over complexity 15 at its decisions (a `switch` whose cases call helpers), and replace `as` with a type annotation, `satisfies`, a type guard, or a schema decode. A generator with no `yield`, such as an idle async iterable an SDK asks for, fails `require-yield`: write the iterator by hand. The lint step's `--fix` rewrites code on its own (it turned `x !== null && x.a === 0` into `x?.a === 0`), so read the diff.

What it does not catch:

## Boundaries and data

- Data from outside the process is `unknown` until a schema parses it: IPC, HTTP, files, environment, process output, and data your own code wrote earlier. Parse once, where it enters. A cast, or a generic such as `get<Sale>()`, checks nothing. Let the schema rename and normalize into the internal shape, so `snake_case` and similar stop at the border.
- Derive each type from its schema or owner. Do not write a parallel one.
- States that carry different data are one tagged union with an exhaustive check, not a boolean beside a nullable beside an optional id. `{ loading: boolean; error: string | null; result: R | null }` can express states that cannot exist. `{ status: "loading" } | { status: "failed"; message: string } | { status: "done"; result: R }` cannot.
- Required data that is missing fails where it is needed. An empty string or `[]` standing in for it hides where it went missing. If absence is valid, the type says so and the reader handles it. Omit absent optional fields and trailing arguments instead of passing `undefined`.

## Structure

- Each rule has one owner, chosen by the concept and not by who calls it. Callers ask the owner; they do not re-derive its rule.
- Prefer a deep module: a small interface in front of a lot of behavior. Apply the deletion test: if deleting the module makes the complexity disappear, it only forwarded calls; if the complexity spreads to the callers, it earns its place.
- A helper earns a place by owning a decision or a transformation, not by naming two lines. There is no `utils`, `helpers`, or `common`.
- Put a third-party library behind a local module when more than one caller would depend on it. Keep a module's dependencies private. Do not add adapters or extension points for futures nobody asked for.
- Return results instead of effects the caller has to discover.
- A class is for something that owns a lifecycle, plus Effect services, errors, schemas, RPC groups, and UI queries, which the library defines as classes. Everything else is a function.
- When a change makes a name, shape, route, or fixture obsolete, remove it in the same change. Keep compatibility only for a persisted or published contract.

## Failure and logging

- Never swallow a failure to keep going: no `.catch(() => null)` and no empty `catch`. Handle it where the code can do something about it, or let it reach the owner of the decision.
- Log only outcomes outside the expected contract. A lookup that finds nothing is not an error.
