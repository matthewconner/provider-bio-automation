import { BioRun, GeneratedDraftRecord, ReferenceJob, ReviewArtifact } from "../types/provider";

export const bioRunStore = new Map<string, BioRun>();
export const generatedDraftStore = new Map<string, GeneratedDraftRecord>();
export const reviewArtifactStore = new Map<string, ReviewArtifact>();
export const referenceJobStore = new Map<string, ReferenceJob>();
