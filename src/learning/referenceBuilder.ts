import { appendFileSync, existsSync, mkdirSync, writeFileSync } from "fs";
import { dirname } from "path";

const referencePath = process.env.REFERENCE_MD_PATH ?? "./reference.md";

function ensureReferenceFile(): void {
  const dir = dirname(referencePath);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  if (!existsSync(referencePath)) {
    writeFileSync(
      referencePath,
      "# Editorial Reference Guide\n\n## Overview\nGenerated from approved human edits.\n\n## Review-comment resolutions\n- Placeholder pending inline PR comment text.\n\n",
      "utf-8"
    );
  }
}

function sentenceDiff(before: string, after: string): { added: string[]; removed: string[] } {
  const split = (v: string) => v.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  const a = split(before);
  const b = split(after);
  return {
    added: b.filter((s) => !a.includes(s)),
    removed: a.filter((s) => !b.includes(s))
  };
}

export function generateReferenceEntry(input: {
  runId: string;
  promptVersion: string;
  reviewerName?: string;
  editorNotes?: string;
  machineEpic: string;
  finalEpic: string;
  machineGbp: string;
  finalGbp: string;
}) {
  const epicDiff = sentenceDiff(input.machineEpic, input.finalEpic);
  const gbpDiff = sentenceDiff(input.machineGbp, input.finalGbp);

  ensureReferenceFile();

  const entry = [
    `## Version ${new Date().toISOString()} (${input.runId})`,
    "",
    "### High-confidence editorial preferences",
    ...epicDiff.added.slice(0, 3).map((line) => `- Prefer: ${line}`),
    ...gbpDiff.added.slice(0, 3).map((line) => `- Prefer (GBP): ${line}`),
    "",
    "### Discouraged patterns",
    ...epicDiff.removed.slice(0, 3).map((line) => `- Avoid: ${line}`),
    ...gbpDiff.removed.slice(0, 3).map((line) => `- Avoid (GBP): ${line}`),
    "",
    "### Epic-specific guidance",
    "- Keep ATX heading structure and section order constraints.",
    "",
    "### GBP-specific guidance",
    "- Keep one paragraph, 3-5 sentences, and mention UC Health once.",
    "",
    "### Before/after examples",
    `- Epic before: ${input.machineEpic.slice(0, 250)}`,
    `- Epic after: ${input.finalEpic.slice(0, 250)}`,
    `- GBP before: ${input.machineGbp.slice(0, 250)}`,
    `- GBP after: ${input.finalGbp.slice(0, 250)}`,
    "",
    "### One-off changes excluded from reuse",
    "- Preserve provider-specific facts as one-off unless repeated across multiple reviews.",
    "",
    `### Metadata\n- Prompt version: ${input.promptVersion}\n- Reviewer: ${input.reviewerName ?? "unknown"}\n- Notes: ${input.editorNotes ?? "none"}`,
    ""
  ].join("\n");

  appendFileSync(referencePath, `${entry}\n`, "utf-8");
}
