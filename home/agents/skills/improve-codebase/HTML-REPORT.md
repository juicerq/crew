# Preview one refactor

Build a compact HTML document in the user's language. Lead with the change and why it is worth its migration cost and risk. Use the same real caller and concrete file paths in both views.

- **Before** Show what forces the caller to compensate or coordinate rules today.
- **After** Show which steps disappear, what makes them unnecessary and who owns any remaining rules.
- **Verification** Name the behavior to preserve and how you will exercise the affected path.

For example, show a quantity change that also writes a cached cart total. In the new design the caller only updates the quantity. Pricing derives the total from the items and applies the discount rules. Make the missing write and the rule owner visible.

Use static HTML and CSS with a transparent background and T3 theme colors. Put the two views side by side on wide screens and stack them on narrow screens. Wrap long paths.

In T3 Code, pass the document to `html_preview`. Check the rendered views at desktop and mobile widths for clipping, overlaps, and horizontal scrolling. Fix any issues, then publish with `html_render` using the same HTML, a short title, and the preview's `contentHeight` capped at 2000. Elsewhere, use the host's inline preview if available. If you cannot display the result inline, show the before and after directly in chat.
