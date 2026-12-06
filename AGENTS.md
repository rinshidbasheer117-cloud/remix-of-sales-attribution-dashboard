# Architecture rules
- Centralize interface theme surfaces and motion in semantic CSS tokens and shared controls; keep navigation widths stable and modal photos in normal flow to prevent collisions.
- Use TanStack file routes for each operations view and a shared bicycle shell; keep reusable workflow UI outside route files to preserve route discovery.
- Persist inventory and ledger records in Lovable Cloud; advance stages and calculate immutable sale allocations in transactional database functions to prevent concurrent edits and client-side tampering.
- Link authenticated profiles to staff through administrator-only assignment; never grant staff permissions from signup metadata or self-selected employee names.
- Serve private bike photos through authenticated, no-store requests with current role or portal-token checks; never issue reusable storage links.
- Keep pure commission calculations independently tested against the database calculation for boundary and attribution consistency.
- Round preview allocations in fils with the database's primary/remainder split so estimates match the immutable ledger.
- Import spreadsheets through one transactional database function after client-side preview; reject the entire import on a bad row to avoid partial history.
- Personal earnings require the authenticated employee identity plus a hashed passcode and a short-lived server-validated unlock token; never store unlock tokens in browser storage.
- Route all action notifications through the shared notification adapter and mount one global Sileo host so updates stay consistent across navigation.
- Keep workflow form glass surfaces and peeking photo previews scoped to the intake/stage dialogs; preview local files with revocable object URLs so other dialogs and private photo access are unchanged.

- Enforce administrator-only financial and payout attribution writes in public guarded database functions; revoke direct access to internal implementations so imports and direct calls cannot bypass guards.
- Verify the current passcode before replacement and bind every portal read to the current employee profile; serialize profile changes and revoke sessions during reassignment.
- Keep employee-specific contribution defaults in server-only modules and return them only to authorized operators.
- Map database failures through an approved message allowlist so malformed records never disclose internal details.
- Render private photos through one stable placeholder frame so loading and failed access never shift card or dialog layouts.
- Resolve dependency advisories through supported package ranges, not overrides, so framework compatibility stays enforceable.
