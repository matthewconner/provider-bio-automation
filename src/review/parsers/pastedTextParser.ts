import { ReviewArtifactParser } from "./types";

export const pastedTextParser: ReviewArtifactParser = {
  canParse(input) {
    return input.sourceType === "pasted_text" && Boolean(input.rawReviewText || input.parsedFinalEpic || input.parsedFinalGbp);
  },
  async parse(input) {
    if (input.parsedFinalEpic || input.parsedFinalGbp) {
      return {
        parsedFinalEpic: input.parsedFinalEpic,
        parsedFinalGbp: input.parsedFinalGbp,
        extractionStatus: input.parsedFinalEpic && input.parsedFinalGbp ? "parsed" : "manual_review_needed"
      };
    }

    // Minimal stub parser:
    // expected labels: "Epic:" and "GBP:" in pasted text.
    const text = input.rawReviewText ?? "";
    const epicMatch = text.match(/Epic:\s*([\s\S]*?)\nGBP:/i);
    const gbpMatch = text.match(/GBP:\s*([\s\S]*)$/i);

    return {
      parsedFinalEpic: epicMatch?.[1]?.trim() ?? null,
      parsedFinalGbp: gbpMatch?.[1]?.trim() ?? null,
      extractionStatus: epicMatch?.[1] && gbpMatch?.[1] ? "parsed" : "manual_review_needed"
    };
  }
};
