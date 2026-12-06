# Bicycle operations app
- [ ] Refine the shared interface using Hairline, Hallmark, and the design-tool references; verify populated screens in both themes.
- [ ] Run basic, dependency, and deep security audits; address confirmed dependency risks and report remaining findings.
- [x] Apply the uploaded Botblox/Nothing references to typography, cards, controls, and restrained motion without changing data or workflows.
- [x] Standardize repeated element sizing and check text/component clearance on mobile and desktop in both themes. Verified all nine pages plus the 27 populated workshop cards, team roster, intake and listing forms with a temporary operations account; no browser errors or horizontal overflow.
- [x] Review the four requested external skillsets and extract relevant audit guidance.
- [ ] Audit application code, security posture, and every operations screen in both themes.
- [x] Redesign confirmed visual inconsistencies without changing business data or workflows.
- [ ] Fix confirmed code-quality issues and run focused regression checks. Theme storage/session recovery, password-reset recovery and commission rounding fixed; 19 tests pass. Remaining fixes await available credits.
- [x] Verify the redesigned app on desktop and mobile, then commit the changes.
- [x] Replace existing bikes and related history/commissions with the uploaded 27-bike demo set and 54 private photos.
- [x] Move the day/night switch to the marked top-right edge of the main photo.
- [x] Restyle intake and stage-update forms as frosted glass with a half-peeking bike photo; verify both themes.
- [x] Use Sileo for all bike-stage, account, import, and error notifications; verify desktop and mobile display.
- [x] Apply confirmed eight-person roster and deal-level role mapping.
- [x] Build inventory intake, guarded lifecycle, available bikes, and sold history with two photos.
- [x] Implement opposite commission rates and private employee earnings.
- [x] Add secure accounts, staff access management, and photo storage; link verified owner account.
- [x] Add spreadsheet import with preview and duplicate checks.
- [x] Verify signed-in lifecycle and saved commission ledger; run commission and import tests.
- [ ] Verify private PIN statement with an employee-selected passcode (awaiting owner's passcode setup).
- [x] Restyle pipeline cards (dark glass, violet glow) + glowing pill menu
- [x] Swirling colour inside glass cards
- [x] Liquid glass design on all buttons
- [x] Moving gradient background on all cards, different colour per card
- [x] Sold history: milk glass folder with sold-date picker; expand shows only that date's bikes in a uniform row

- [x] Day/night switch on the top-right corner of the home cover, animated like the reference video
- [x] Every card and section readable in both day and night
- [x] Sold folder: pick a date range (e.g. Nov 10 – Dec 20) or quick periods

## Audit continuation
- All three independent reports received. The newer uploaded reference redesign is verified on populated operations screens in both themes; remaining security audit fixes are a separate task.
- Administrator-only financial entry is now enforced in forms, server actions, and database guards as part of the selected security fixes.
- Passcode replacement requires the current passcode; account changes revoke statement sessions; nullable account unlinking is corrected.

## Selected security fixes
- [x] Fix and verify only the fourteen selected findings: financial authorization, passcode replacement, session/photo revocation, error disclosure, and private contribution defaults. All 42 tests pass; signed-in staff/admin workflows and direct-call denials verified; basic scan clear. Other audit work is outside this selected-only request.
