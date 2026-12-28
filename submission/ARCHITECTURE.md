# Pguide architecture

```mermaid
flowchart LR
  UI[React routes] -->|drafts and saved results| LS[(Browser localStorage)]
  UI -->|POST /api/assessment via Vite| API[Express on loopback]
  API --> Guard[Validate and normalize]
  Guard -->|allowed categories and plant context| G[Gemini SDK]
  G -->|structured JSON| Check[Ajv and domain checks]
  Check -->|validated assessment| UI
  LS --> Garden[Garden and journal]
  Garden --> Care[Local care scheduler]
  Care -->|history and preferences| LS
```

## From questionnaire to guide

React Router connects discovery, assessment, results, garden and care. The eight-step form retains a draft per mode and plant. Shared input normalization and server checks restrict answers to known categories, recognized plants and limited seasonal information. City, country, unrestricted text and personal observations are excluded from the model prompt.

Express accepts limited JSON bodies (8 KB), throttles traffic (60 requests per minute per IP, five for assessments), rejects simultaneous duplicate profiles and counts AI attempts in server/usage.local by UTC day. The server reads its key through dotenv. The official Google SDK requests structured output with a timeout and no automatic retry. Invalid output and upstream failures return safe errors.

Catalog and recognized custom modes evaluate one plant. Recommendation mode returns up to five ranked matches. Schema and application checks cover identity, suitability, compatibility, safety and guide sections. Validation checks shape and constraints. It cannot verify horticultural accuracy. The submitted assessment is cached so refresh and recommendation switching avoid new calls.

## From guide to journal

The original storage prefixes remain stable across the Pguide rename.

| Browser key | Purpose |
| --- | --- |
| pguid.assessment.v1.draft.* | Questionnaire progress |
| pguid.assessment.v1.submitted | Submitted result and profile |
| pguid.garden.v1.&lt;id&gt; | Individual plant, assessment selection, nickname, date, condition, observations, revision and versioned care data |
| pguid.care.preferences.v1 | Local reminder settings |

Each saved instance has its own schedule. Older plants can initialize care from saved guidance. Availability sets initial check spacing to one, three or seven days. Weekly routines use seven days. Users can change intervals, disable tasks, snooze or reschedule. Local calendar dates control progress. A periodic refresh plus focus and storage events keep open tabs current.

Only one occurrence per routine stays overdue. Completion or skipping advances the schedule without replaying missed days. Watering requires explicit confirmation. Journal corrections can undo entries. No observation triggers an AI call.

## Deployment boundary

The Vite proxy and Express loopback listener support local use. Production hosting would need an HTTPS application server, protected secrets, trusted origin and proxy configuration, abuse controls and durable shared quota accounting. Keep the development server private.
