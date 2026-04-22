import { Request } from "express";

export function verifyWebhookAuthenticity(req: Request): boolean {
  const expected = process.env.JOTFORM_WEBHOOK_SHARED_SECRET;
  if (!expected) {
    throw new Error("JOTFORM_WEBHOOK_SHARED_SECRET must be configured");
  }

  const actual = req.header("x-jotform-secret") ?? "";
  return actual.length > 0 && actual === expected;
}

export function verifyOperatorAuth(req: Request): boolean {
  const expected = process.env.OPERATOR_API_TOKEN;
  if (!expected) return false;
  const provided = req.header("authorization")?.replace("Bearer ", "") ?? "";
  return provided === expected;
}
