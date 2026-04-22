/**
 * Optional exact-submission fetch support. This intentionally does NOT expose any latest-submission method.
 */
export async function fetchSubmissionById(formId: string, submissionId: string): Promise<Record<string, unknown>> {
  const apiKey = process.env.JOTFORM_API_KEY;
  if (!apiKey) {
    throw new Error("JOTFORM_API_KEY not configured for exact-submission fetch");
  }

  const url = `https://api.jotform.com/submission/${encodeURIComponent(submissionId)}?apiKey=${encodeURIComponent(apiKey)}`;
  const response = await fetch(url, { method: "GET" });

  if (!response.ok) {
    throw new Error(`Failed to fetch submission ${submissionId} for form ${formId}: ${response.status}`);
  }

  const data = (await response.json()) as { content?: Record<string, unknown> };
  return data.content ?? {};
}
