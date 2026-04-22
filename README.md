# provider-bio-automation

Unified UC Health provider bio drafting service with deferred review-learning support.

## What this version supports

- Shared ingestion for two Jotform modes:
  - `new_provider`
  - `bio_update`
- Canonical normalization with provisional mapping configs
- Deterministic generation for Epic and GBP outputs
- Review handoff state tracking even when review artifacts are missing
- Manual review upload and manual finalize flows
- Conditional `reference.md` generation (deferred when approved text is unavailable)

## Deferred review-learning states

Runs support these statuses:

- `draft_generated`
- `sent_for_review`
- `awaiting_review_artifact`
- `review_artifact_received`
- `reference_generation_pending`
- `reference_generated`
- `manual_review_needed`

Absence of approved docs does **not** block draft generation.

## Field mapping configuration

Mappings are editable JSON files:

- `config/forms/new_provider.mapping.json`
- `config/forms/bio_update.mapping.json`

Each entry supports:

- `sourceField`
- `canonicalField`
- `status` (`provisional | confirmed | deprecated`)
- `notes`
- `lastReviewedAt`

Unmapped form fields are preserved in canonical `extraFields`.

## Endpoints

### Webhook intake
- `POST /webhooks/jotform`
  - Requires `x-jotform-secret`
  - Uses exact `submission_id` from webhook payload
  - No latest-submission logic

### Review flows
- `POST /reviews/upload`
  - Inputs: `bioRunId`, optional `googleDocUrl`, optional `sourceFilePath`, optional `rawReviewText`, optional parsed finals
  - Stores artifact even when parsing fails
- `POST /reviews/finalize`
  - Inputs: `bioRunId`, `finalEpicBio`, `finalGbpBio`, optional editor metadata
  - Diffs machine vs approved output
  - Generates/updates `reference.md`

### Admin mapping update
- `POST /admin/form-mappings/:formId`
  - Updates mapping JSON for corresponding intake mode

### Utility
- `GET /runs`
- `GET /health`

## Security defaults

- `JOTFORM_WEBHOOK_SHARED_SECRET` is mandatory
- Operator endpoints require `Authorization: Bearer <token>` using `OPERATOR_API_TOKEN`
- Credentials must come from environment variables

## Postgres durability scaffolding

`sql/schema.sql` includes placeholder production tables:

- `bio_runs`
- `generated_drafts`
- `review_artifacts`
- `reference_jobs`

Current runtime storage remains in-memory; schema is ready for DB repository wiring.

## Review-comment resolutions

Inline PR review comments were not available in supplied materials.
A placeholder section exists in generated `reference.md` and can be updated comment-by-comment when comments are provided.
