import { CanonicalProviderBioPayload, DraftSet } from "../types/provider";

interface RuleViolation {
  field: string;
  reason: string;
}

function joinSentences(parts: string[]): string {
  return parts
    .map((p) => p.trim())
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function providerName(payload: CanonicalProviderBioPayload): string {
  return (
    payload.providerDisplayName ||
    [payload.providerFullName.prefix, payload.providerFullName.first, payload.providerFullName.middle, payload.providerFullName.last, payload.providerFullName.suffix]
      .filter(Boolean)
      .join(" ")
      .trim() ||
    "UC Health Provider"
  );
}

export function validatePayloadForDrafting(payload: CanonicalProviderBioPayload): RuleViolation[] {
  const violations: RuleViolation[] = [];
  if (!providerName(payload)) violations.push({ field: "providerDisplayName", reason: "Provider name is required" });
  if (payload.npiNumber && !/^\d{10}$/.test(payload.npiNumber)) violations.push({ field: "npiNumber", reason: "NPI must be 10 digits" });
  if (payload.intakeMode === "bio_update" && !payload.bioUpdates) {
    violations.push({ field: "bioUpdates", reason: "bio_update requires bioUpdates for deterministic delta handling" });
  }
  return violations;
}

function buildEpic(payload: CanonicalProviderBioPayload): string {
  const name = providerName(payload);
  const sections: string[] = [];
  const pushSection = (title: string, body: string) => {
    if (!body.trim()) return;
    sections.push(`### ${title}\n${body.trim()}`);
  };

  pushSection("Approach to Care", joinSentences([payload.whyPhilosophyofCare, payload.patientExperience, payload.whatPatientsAppreciate]));
  pushSection("Areas of Expertise", joinSentences([payload.healthcarePracticeSpecialty, payload.areasOfSpecialization, payload.scopeOfCareClarifier]));
  pushSection("Research and Innovation", joinSentences([payload.clinicalTrialInvolvementImpact, payload.whyResearchTopic]));
  pushSection("Awards and Accomplishments", payload.awardsOrAccomplishments);
  pushSection("Availability and Languages", joinSentences([payload.newPatientCapacity, payload.practiceLocations, payload.nonEnglishLanguageFluency ? `Languages: ${payload.nonEnglishLanguageFluency}.` : ""]));
  pushSection("Get to Know This Provider", joinSentences([payload.favoriteHealthcareJobAspects, payload.funFacts, payload.inScienceLivesHope]));

  const subtitle = `## UC Health Provider Biography`;
  const cta = payload.providerProfileUrl ? `\n\n[Discover more about this provider.](${payload.providerProfileUrl})` : "";
  const markdown = `# ${name}\n${subtitle}\n\n${sections.join("\n\n")}${cta}`.trim();

  return markdown.length > 1850 ? markdown.slice(0, 1849).trimEnd() : markdown;
}

function buildGbp(payload: CanonicalProviderBioPayload): string {
  const specialty = payload.healthcarePracticeSpecialty || payload.areasOfSpecialization || "specialty care";
  const paragraph = joinSentences([
    `This provider sees patients at UC Health for ${specialty}.`,
    payload.whyPhilosophyofCare || payload.patientExperience,
    payload.whatPatientsAppreciate || payload.keyMessages,
    payload.newPatientCapacity,
    payload.nonEnglishLanguageFluency ? `Languages spoken include ${payload.nonEnglishLanguageFluency}.` : ""
  ])
    .replace(/\[(.*?)\]\((.*?)\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .trim();

  return paragraph.length > 750 ? paragraph.slice(0, 749).trimEnd() : paragraph;
}

export function generateDeterministicDrafts(payload: CanonicalProviderBioPayload): DraftSet {
  return {
    epicFindAProviderBio: buildEpic(payload),
    googleBusinessProfileBio: buildGbp(payload)
  };
}
