# What can the next shift rely on?

A dispatcher records a delivery exception in Atlas. A supervisor expects to find it on a dashboard tomorrow. Can the team promise that?

## Review without an API key

1. Open the [code draft](../samples/hld/atlas/HLD-Atlas.md) in Markdown preview. Trace a report from the dispatcher to storage. Follow a source link to [the service](../samples/hld/atlas/server.py).
2. Compare the [project description](../samples/hld/atlas/README.md) with the [operating notes](../samples/hld/atlas/docs/operations.md). Which capability is planned? What could a disk failure destroy?
3. Read the [enhanced draft](../samples/hld/atlas/HLD-Atlas-final-draft.md). Look for the distinction between what the code does and what the documentation promises.

The dashboard is planned. The service stores reports in SQLite. Ask the engineer where the backup lives and the tester to demonstrate a restore before promising the next shift access.

## Repeat with your team

Right-click a trusted project folder and choose **C4X Diagrams → Generate HLD (Beta)**. Review the provider and coverage. Open the saved draft, choose **Enhance HLD with documentation**, select the relevant notes and review the differences before saving a separate final draft.

Try [changing the outline](../docs/onboarding.md#choose-the-final-hld-layout) before the second pass. Give the team one question to resolve and link the answer to a test.

Atlas uses synthetic data and prepared responses. Your provider may produce a different draft.
