# Architecture

## Who owns the decision?

Trace a real operation from its caller to its result. Put each rule, number, formula, and transition with the concept that owns it. Have the owner answer the caller's question. Let the simulation decide whether a hit counts and the screen draw its result.

If changing a rule would require editing two callers, have both ask its owner instead. When a query and in-memory code must both implement it, keep both forms under one owner and check that they agree.

## What earns a module?

Name the detail callers can stop knowing. Imagine deleting the proposed layer. Keep it if callers would have to reproduce a rule, coordinate a lifecycle or understand a third-party protocol. Drop it if callers would simply use the same arguments and result under another name.

For example, a retry scheduler can own cancellation and backoff even for one caller. A retry engine with interchangeable policies needs actual operations that retry differently. Similar-looking calculations that change for different reasons stay separate.

## Separate decisions from effects

Keep the rule callable with data. Read the clock, storage, network and user input at the edge. Give asynchronous work a clear owner for starting, cancellation and cleanup. Use [Effect](technologies/effect.md) for these boundaries in the Effect stack.

For a retry, the rule decides whether another attempt is permitted. Storage preserves the outcome across restarts. The transport performs the attempt. The screen shows the pending state and submits the gesture. [Verify each risk](verification.md) where it can actually fail.

When moving a boundary, check which side handles failure and recovery after a restart.
