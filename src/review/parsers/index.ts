import { ReviewArtifact } from "../../types/provider";
import { pastedTextParser } from "./pastedTextParser";

const parsers = [pastedTextParser];

export async function parseArtifact(input: ReviewArtifact) {
  const parser = parsers.find((p) => p.canParse(input));
  if (!parser) {
    return {
      parsedFinalEpic: input.parsedFinalEpic,
      parsedFinalGbp: input.parsedFinalGbp,
      extractionStatus: "manual_review_needed" as const
    };
  }
  return parser.parse(input);
}
