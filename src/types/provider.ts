export type IntakeMode = "new_provider" | "bio_update";

export type BioRunStatus =
  | "draft_generated"
  | "sent_for_review"
  | "awaiting_review_artifact"
  | "review_artifact_received"
  | "reference_generation_pending"
  | "reference_generated"
  | "manual_review_needed";

export type MappingStatus = "provisional" | "confirmed" | "deprecated";

export interface ProviderFullName {
  prefix: string;
  first: string;
  middle: string;
  last: string;
  suffix: string;
}

export interface CanonicalProviderBioPayload {
  intakeMode: IntakeMode;
  sourceFormId: string;
  sourceSubmissionId: string;
  providerFullName: ProviderFullName;
  providerDisplayName: string;
  npiNumber: string;
  email: string;
  providerProfileUrl: string;
  clinicalDepartmentAffiliation: string;
  clinicalDepartmentAffiliationOther: string;
  healthcarePracticeSpecialty: string;
  healthcarePracticeSpecialtyOther: string;
  newPatientCapacity: string;
  practiceLocations: string;
  whyPhilosophyofCare: string;
  patientExperience: string;
  whatPatientsAppreciate: string;
  favoriteHealthcareJobAspects: string;
  clinicalTrialInvolvementImpact: string;
  whyResearchTopic: string;
  awardsOrAccomplishments: string;
  specialtyPeerDifferentiators: string;
  multidisciplinaryTeamSupport: string;
  keyMessages: string;
  referralRelationships: string;
  nonEnglishLanguageFluency: string;
  funFacts: string;
  preferredPronouns: string;
  areasOfSpecialization: string;
  scopeOfCareClarifier: string;
  motivationForCareer: string;
  bioUpdates: string;
  hasExistingBioRequest: string;
  inScienceLivesHope: string;
  extraFields: Record<string, string>;
}

export interface DraftSet {
  epicFindAProviderBio: string;
  googleBusinessProfileBio: string;
}

export interface BioRun {
  id: string;
  intakeMode: IntakeMode;
  formId: string;
  submissionId: string;
  providerDisplayName: string;
  status: BioRunStatus;
  promptVersion: string;
  referenceVersion: string;
  createdAt: string;
  updatedAt: string;
}

export interface GeneratedDraftRecord {
  id: string;
  bioRunId: string;
  epicDraft: string;
  epicCharCount: number;
  gbpDraft: string;
  gbpCharCount: number;
  docUrl: string | null;
  reviewSurfaceType: "google_doc" | "none";
  createdAt: string;
}

export type ReviewArtifactSourceType = "google_doc" | "docx" | "markdown" | "pasted_text" | "unknown";
export type ExtractionStatus = "pending" | "parsed" | "failed" | "manual_review_needed";

export interface ReviewArtifact {
  id: string;
  bioRunId: string;
  sourceType: ReviewArtifactSourceType;
  sourceUrl: string | null;
  sourceFilePath: string | null;
  uploadedBy: string | null;
  uploadedAt: string | null;
  rawReviewText: string | null;
  parsedFinalEpic: string | null;
  parsedFinalGbp: string | null;
  editorNotes: string | null;
  extractionStatus: ExtractionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ReferenceJob {
  id: string;
  bioRunId: string;
  status: "pending" | "skipped" | "ready" | "generated" | "failed";
  reason: string;
  createdAt: string;
  updatedAt: string;
}

export interface MappingEntry {
  sourceField: string;
  canonicalField: keyof CanonicalProviderBioPayload | string;
  status: MappingStatus;
  notes?: string;
  lastReviewedAt?: string;
}

export interface FormMappingConfig {
  formType: IntakeMode;
  version: string;
  mappings: MappingEntry[];
}
