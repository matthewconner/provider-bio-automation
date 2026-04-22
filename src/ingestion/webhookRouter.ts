import { Router } from "express";
import { resolveIntakeMode } from "../config/forms";
import { generateDeterministicDrafts, validatePayloadForDrafting } from "../generation/draftGenerator";
import { verifyWebhookAuthenticity } from "./auth";
import { normalizeSubmission } from "../normalization/normalize";
import { createRun, markSentForReview, queueReferenceJob } from "../review/reviewService";

export const webhookRouter = Router();

webhookRouter.post("/jotform", (req, res) => {
  try {
    if (!verifyWebhookAuthenticity(req)) {
      res.status(401).json({ error: "Unauthorized webhook signature" });
      return;
    }

    const formId = String(req.body?.form_id ?? req.body?.formID ?? "").trim();
    const submissionId = String(req.body?.submission_id ?? req.body?.submissionID ?? "").trim();

    if (!formId || !submissionId) {
      res.status(400).json({ error: "form_id and submission_id are required" });
      return;
    }

    const intakeMode = resolveIntakeMode(formId);
    const normalized = normalizeSubmission({ intakeMode, formId, submissionId, rawAnswersPayload: req.body });

    const violations = validatePayloadForDrafting(normalized);
    if (violations.length > 0) {
      res.status(422).json({ error: "Validation failed", violations });
      return;
    }

    const drafts = generateDeterministicDrafts(normalized);
    const created = createRun(normalized, drafts);
    markSentForReview(created.run.id, null as unknown as string);
    queueReferenceJob(created.run.id, "skipped", "awaiting_review_artifact");

    res.status(202).json({
      status: "sent_for_review",
      runId: created.run.id,
      source: { form_id: formId, submission_id: submissionId, intakeMode },
      drafts,
      learning: { status: "deferred", reason: "awaiting_review_artifact" }
    });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Unexpected error" });
  }
});
