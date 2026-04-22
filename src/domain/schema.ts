import { z } from "zod";

const text = z.string().trim().max(5000).default("");

export const canonicalProviderSchema = z.object({
  intakeMode: z.enum(["new_provider", "bio_update"]),
  sourceFormId: z.string().min(1),
  sourceSubmissionId: z.string().min(1),
  providerFullName: z.object({
    prefix: text,
    first: text,
    middle: text,
    last: text,
    suffix: text
  }),
  providerDisplayName: text,
  npiNumber: z.string().trim().regex(/^$|^\d{10}$/, "NPI must be 10 digits or blank"),
  email: z.string().trim().email().or(z.literal("")),
  providerProfileUrl: z.string().trim().url().or(z.literal("")),
  clinicalDepartmentAffiliation: text,
  clinicalDepartmentAffiliationOther: text,
  healthcarePracticeSpecialty: text,
  healthcarePracticeSpecialtyOther: text,
  newPatientCapacity: text,
  practiceLocations: text,
  whyPhilosophyofCare: text,
  patientExperience: text,
  whatPatientsAppreciate: text,
  favoriteHealthcareJobAspects: text,
  clinicalTrialInvolvementImpact: text,
  whyResearchTopic: text,
  awardsOrAccomplishments: text,
  specialtyPeerDifferentiators: text,
  multidisciplinaryTeamSupport: text,
  keyMessages: text,
  referralRelationships: text,
  nonEnglishLanguageFluency: text,
  funFacts: text,
  preferredPronouns: text,
  areasOfSpecialization: text,
  scopeOfCareClarifier: text,
  motivationForCareer: text,
  bioUpdates: text,
  hasExistingBioRequest: text,
  inScienceLivesHope: text,
  extraFields: z.record(z.string())
});
