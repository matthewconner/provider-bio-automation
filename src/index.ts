import express from "express";
import { listConfiguredForms, loadFormMapping, resolveIntakeMode, updateFormMapping } from "./config/forms";
import { webhookRouter } from "./ingestion/webhookRouter";
import { verifyOperatorAuth } from "./ingestion/auth";
import { generateReferenceEntry } from "./learning/referenceBuilder";
import { parseArtifact } from "./review/parsers";
import { addReviewArtifact, getRunBundle, listRuns, queueReferenceJob } from "./review/reviewService";
import { FormMappingConfig, ReviewArtifact } from "./types/provider";

const app = express();
app.use(express.json({ limit: "5mb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", configuredForms: listConfiguredForms() });
});

app.use("/webhooks", webhookRouter);

app.get("/runs", (req, res) => {
  if (!verifyOperatorAuth(req)) return res.status(401).json({ error: "Unauthorized" });
  res.json({ items: listRuns() });
});

app.post("/reviews/upload", async (req, res) => {
  if (!verifyOperatorAuth(req)) return res.status(401).json({ error: "Unauthorized" });

  try {
    const bioRunId = String(req.body?.bioRunId ?? "").trim();
    if (!bioRunId) return res.status(400).json({ error: "bioRunId is required" });

    const rawArtifact: Omit<ReviewArtifact, "id" | "createdAt" | "updatedAt"> = {
      bioRunId,
      sourceType: req.body?.googleDocUrl ? "google_doc" : req.body?.rawReviewText ? "pasted_text" : "unknown",
      sourceUrl: req.body?.googleDocUrl ?? null,
      sourceFilePath: req.body?.sourceFilePath ?? null,
      uploadedBy: req.body?.uploadedBy ?? null,
      uploadedAt: new Date().toISOString(),
      rawReviewText: req.body?.rawReviewText ?? null,
      parsedFinalEpic: req.body?.parsedFinalEpic ?? null,
      parsedFinalGbp: req.body?.parsedFinalGbp ?? null,
      editorNotes: req.body?.editorNotes ?? null,
      extractionStatus: "pending"
    };

    const parsed = await parseArtifact(rawArtifact as ReviewArtifact);
    rawArtifact.parsedFinalEpic = parsed.parsedFinalEpic;
    rawArtifact.parsedFinalGbp = parsed.parsedFinalGbp;
    rawArtifact.extractionStatus = parsed.extractionStatus;

    const saved = addReviewArtifact(rawArtifact);

    if (saved.parsedFinalEpic && saved.parsedFinalGbp) {
      queueReferenceJob(bioRunId, "ready", "approved_text_available");
    } else {
      queueReferenceJob(bioRunId, "skipped", "awaiting_review_artifact");
    }

    res.json({ reviewArtifact: saved, referenceJobStatus: saved.parsedFinalEpic && saved.parsedFinalGbp ? "ready" : "skipped" });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Unexpected error" });
  }
});

app.post("/reviews/finalize", (req, res) => {
  if (!verifyOperatorAuth(req)) return res.status(401).json({ error: "Unauthorized" });

  try {
    const bioRunId = String(req.body?.bioRunId ?? "").trim();
    const finalEpicBio = String(req.body?.finalEpicBio ?? "").trim();
    const finalGbpBio = String(req.body?.finalGbpBio ?? "").trim();

    if (!bioRunId || !finalEpicBio || !finalGbpBio) {
      return res.status(400).json({ error: "bioRunId, finalEpicBio, finalGbpBio are required" });
    }

    const bundle = getRunBundle(bioRunId);
    if (!bundle.draft) return res.status(404).json({ error: "Generated draft not found for run" });

    queueReferenceJob(bioRunId, "pending", "finalize_received");
    generateReferenceEntry({
      runId: bioRunId,
      promptVersion: bundle.run.promptVersion,
      reviewerName: req.body?.reviewerName,
      editorNotes: req.body?.editorNotes,
      machineEpic: bundle.draft.epicDraft,
      finalEpic: finalEpicBio,
      machineGbp: bundle.draft.gbpDraft,
      finalGbp: finalGbpBio
    });
    const referenceJob = queueReferenceJob(bioRunId, "generated", "reference_md_updated");

    res.json({ status: "review_complete", bioRunId, referenceJob });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Unexpected error" });
  }
});

app.post("/admin/form-mappings/:formId", (req, res) => {
  if (!verifyOperatorAuth(req)) return res.status(401).json({ error: "Unauthorized" });

  try {
    const formId = req.params.formId;
    const intakeMode = resolveIntakeMode(formId);
    const next = req.body as FormMappingConfig;
    updateFormMapping(intakeMode, next);
    res.json({ status: "updated", intakeMode, mapping: loadFormMapping(intakeMode) });
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : "Invalid mapping update" });
  }
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => {
  console.log(`Provider bio automation service listening on :${port}`);
});
