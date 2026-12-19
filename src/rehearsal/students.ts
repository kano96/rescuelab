export type Student = "Alex" | "Sam";
export type Summary = Readonly<{
  id: string;
  scenario: string;
  version: string;
  engineVersion: string;
  completedAt: string;
  durationMs: number;
  reason: "manual" | "timeout" | "limit";
}>;

export const sessionMs = 15 * 60 * 1000;
