import { ReviewArtifact } from "../../types/provider";

export interface ParsedReviewArtifact {
  parsedFinalEpic: string | null;
  parsedFinalGbp: string | null;
  extractionStatus: ReviewArtifact["extractionStatus"];
}

export type ReviewArtifactParser = {
  canParse(input: ReviewArtifact): boolean;
  parse(input: ReviewArtifact): Promise<ParsedReviewArtifact>;
};
