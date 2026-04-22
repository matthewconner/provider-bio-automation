import { randomUUID } from "crypto";
import { BioRun, CanonicalProviderBioPayload, DraftSet, GeneratedDraftRecord, ReferenceJob, ReviewArtifact } from "../types/provider";
import { bioRunStore, generatedDraftStore, referenceJobStore, reviewArtifactStore } from "../storage/inMemoryStores";

export function createRun(payload: CanonicalProviderBioPayload, drafts: DraftSet): { run: BioRun; generatedDraft: GeneratedDraftRecord; referenceJob: ReferenceJob } {
  const now = new Date().toISOString();
  const runId = randomUUID();

  const run: BioRun = {
    id: runId,
    intakeMode: payload.intakeMode,
    formId: payload.sourceFormId,
    submissionId: payload.sourceSubmissionId,
    providerDisplayName: payload.providerDisplayName,
    status: "draft_generated",
    promptVersion: "v1",
    referenceVersion: "v1",
    createdAt: now,
    updatedAt: now
  };

  const generatedDraft: GeneratedDraftRecord = {
    id: randomUUID(),
    bioRunId: runId,
    epicDraft: drafts.epicFindAProviderBio,
    epicCharCount: drafts.epicFindAProviderBio.length,
    gbpDraft: drafts.googleBusinessProfileBio,
    gbpCharCount: drafts.googleBusinessProfileBio.length,
    docUrl: null,
    reviewSurfaceType: "google_doc",
    createdAt: now
  };

  const referenceJob: ReferenceJob = {
    id: randomUUID(),
    bioRunId: runId,
    status: "skipped",
    reason: "awaiting_review_artifact",
    createdAt: now,
    updatedAt: now
  };

  bioRunStore.set(runId, run);
  generatedDraftStore.set(generatedDraft.id, generatedDraft);
  referenceJobStore.set(referenceJob.id, referenceJob);

  return { run, generatedDraft, referenceJob };
}

export function markSentForReview(runId: string, docUrl?: string): BioRun {
  const run = bioRunStore.get(runId);
  if (!run) throw new Error("Unknown run");
  const updated: BioRun = { ...run, status: "sent_for_review", updatedAt: new Date().toISOString() };
  bioRunStore.set(runId, updated);

  const draft = [...generatedDraftStore.values()].find((d) => d.bioRunId === runId);
  if (draft && docUrl) {
    generatedDraftStore.set(draft.id, { ...draft, docUrl });
  }
  return updated;
}

export function listRuns(): BioRun[] {
  return [...bioRunStore.values()];
}

export function getRunBundle(runId: string): { run: BioRun; draft?: GeneratedDraftRecord; artifacts: ReviewArtifact[]; referenceJob?: ReferenceJob } {
  const run = bioRunStore.get(runId);
  if (!run) throw new Error("Unknown run");
  return {
    run,
    draft: [...generatedDraftStore.values()].find((d) => d.bioRunId === runId),
    artifacts: [...reviewArtifactStore.values()].filter((a) => a.bioRunId === runId),
    referenceJob: [...referenceJobStore.values()].find((j) => j.bioRunId === runId)
  };
}

export function addReviewArtifact(artifact: Omit<ReviewArtifact, "id" | "createdAt" | "updatedAt">): ReviewArtifact {
  const now = new Date().toISOString();
  const next: ReviewArtifact = { ...artifact, id: randomUUID(), createdAt: now, updatedAt: now };
  reviewArtifactStore.set(next.id, next);

  const run = bioRunStore.get(artifact.bioRunId);
  if (run) {
    bioRunStore.set(run.id, {
      ...run,
      status: artifact.extractionStatus === "manual_review_needed" ? "manual_review_needed" : "review_artifact_received",
      updatedAt: now
    });
  }
  return next;
}

export function queueReferenceJob(runId: string, status: ReferenceJob["status"], reason: string): ReferenceJob {
  const now = new Date().toISOString();
  const existing = [...referenceJobStore.values()].find((j) => j.bioRunId === runId);
  if (existing) {
    const updated = { ...existing, status, reason, updatedAt: now };
    referenceJobStore.set(updated.id, updated);
    return updated;
  }
  const created: ReferenceJob = { id: randomUUID(), bioRunId: runId, status, reason, createdAt: now, updatedAt: now };
  referenceJobStore.set(created.id, created);
  return created;
}
