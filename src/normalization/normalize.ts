import { loadFormMapping } from "../config/forms";
import { canonicalProviderSchema } from "../domain/schema";
import { IntakeMode } from "../types/provider";

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}

function asText(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) return value.map(asText).filter(Boolean).join(", ");
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (typeof value === "object" && value !== null) {
    const obj = value as Record<string, unknown>;
    if (typeof obj.answer === "string") return obj.answer.trim();
    if (typeof obj.prettyFormat === "string") return obj.prettyFormat.trim();
    if (typeof obj.text === "string") return obj.text.trim();
  }
  return "";
}

function splitFullName(fullName: string) {
  const parts = fullName.split(/\s+/).filter(Boolean);
  return {
    prefix: "",
    first: parts[0] ?? "",
    middle: parts.length > 2 ? parts.slice(1, -1).join(" ") : "",
    last: parts.length > 1 ? parts[parts.length - 1] : "",
    suffix: ""
  };
}

const canonicalDefaults = {
  providerDisplayName: "",
  npiNumber: "",
  email: "",
  providerProfileUrl: "",
  clinicalDepartmentAffiliation: "",
  clinicalDepartmentAffiliationOther: "",
  healthcarePracticeSpecialty: "",
  healthcarePracticeSpecialtyOther: "",
  newPatientCapacity: "",
  practiceLocations: "",
  whyPhilosophyofCare: "",
  patientExperience: "",
  whatPatientsAppreciate: "",
  favoriteHealthcareJobAspects: "",
  clinicalTrialInvolvementImpact: "",
  whyResearchTopic: "",
  awardsOrAccomplishments: "",
  specialtyPeerDifferentiators: "",
  multidisciplinaryTeamSupport: "",
  keyMessages: "",
  referralRelationships: "",
  nonEnglishLanguageFluency: "",
  funFacts: "",
  preferredPronouns: "",
  areasOfSpecialization: "",
  scopeOfCareClarifier: "",
  motivationForCareer: "",
  bioUpdates: "",
  hasExistingBioRequest: "",
  inScienceLivesHope: ""
};

export function normalizeSubmission(input: {
  intakeMode: IntakeMode;
  formId: string;
  submissionId: string;
  rawAnswersPayload: Record<string, unknown>;
}) {
  const answers = asRecord(input.rawAnswersPayload.answers ?? input.rawAnswersPayload);
  const mapping = loadFormMapping(input.intakeMode);
  const mapped: Record<string, string> = {};
  const mappedSources = new Set<string>();

  for (const entry of mapping.mappings) {
    const raw = answers[entry.sourceField];
    if (raw === undefined) continue;
    mapped[entry.canonicalField] = asText(raw);
    mappedSources.add(entry.sourceField);
  }

  const fullNameValue = mapped.providerFullName || asText(answers.FullName) || asText(answers.fullName);
  const name = splitFullName(fullNameValue);

  const extraFields: Record<string, string> = {};
  Object.entries(answers).forEach(([key, value]) => {
    if (!mappedSources.has(key)) {
      const text = asText(value);
      if (text) extraFields[key] = text;
    }
  });

  const normalized = {
    intakeMode: input.intakeMode,
    sourceFormId: input.formId,
    sourceSubmissionId: input.submissionId,
    providerFullName: name,
    ...canonicalDefaults,
    ...mapped,
    providerDisplayName: mapped.providerDisplayName || fullNameValue,
    hasExistingBioRequest: input.intakeMode === "bio_update" ? mapped.hasExistingBioRequest || "yes" : mapped.hasExistingBioRequest || "",
    whyPhilosophyofCare: input.intakeMode === "bio_update" && mapped.bioUpdates ? `${mapped.bioUpdates}\n\n${mapped.whyPhilosophyofCare || ""}`.trim() : mapped.whyPhilosophyofCare || "",
    extraFields
  };

  return canonicalProviderSchema.parse(normalized);
}
