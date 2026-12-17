---
name: pr-review
description: Checks the changes in the code, flags the files with the most changes, and suggests a clearer commit message. Use when the user says "do the change check-list", "check the changes", or "review the changes".
---

Review the current changes in the repository. Use read-only git commands only; do not stage, commit, or modify anything.

1. **Which files changed and what changed.** Run `git status --short` and `git diff --stat` (add `git diff --cached --stat` if anything is staged). If the working tree is clean, review the latest commit with `git show --stat HEAD` instead. For each changed file, give one line saying what changed, based on the actual diff.

2. **Files with the most changes.** Rank the files by lines added plus deleted. Flag the top ones (any file that stands out from the rest) for a closer look. For each flagged file, read its diff and say briefly what deserves attention, such as a large rewrite or logic changes mixed with styling.

3. **Commit message.** Find the current message (`git log -1 --format=%B`, or the one the user supplied). Only if it is vague (for example "update", "fix stuff", "changes"), suggest a clearer one: a short imperative summary line that says what changed and why. If the message is already clear, say so and suggest nothing.

Keep the report short: three sections matching the three checks above.
