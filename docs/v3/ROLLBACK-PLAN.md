# Restore procedure · rehearsal outstanding

The release owner must identify the last known good immutable deployment and obtain restore authorization before promotion. Neither the development base nor main is automatically a known good deployment.

1. Halt promotion for customer data exposure, unexpected third-party requests, unreadable downloads, persistent worker failure, broken navigation, widespread 5xx or incorrect indexing headers. Restrict affected shared sessions immediately. Notify the owner privately with synthetic evidence only.
2. Record current and prior deployment IDs, project, environment, header and redirect versions, build and SW identifiers. Verify the previous assets are retrievable. Restore that complete prior deployment through the confirmed hosting provider's rollback control. Keep ad and analytics configuration off. Avoid force-pushing or changing repository history.
3. Confirm both fresh and previously controlled browsers receive matching HTML, chunks and SW. Check stale HTML and worker responses before targeted cache invalidation. Compare shell caches before and after a normal update and reload. Do not delete user drafts or clear unrelated storage. Rollback does not remove already stored profiles. Isolate affected devices and coordinate consented cleanup and incident response separately.
4. Repeat deployment smoke tests including the Tamil pilot, unknown URL, consent denial, session reset and sample downloads. If the old release is also unsafe, keep affected access restricted and escalate. Record times, evidence and owner approval before reopening.
5. Rehearse with two synthetic deployments on an authorized nonproduction host before release. No deployed version, restore time or successful rehearsal was verified here.
