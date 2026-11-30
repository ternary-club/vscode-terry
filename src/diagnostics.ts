export interface TerrycDiagnostic {
  line: number;
  column: number;
  message: string;
}

const isDiagnostic = (value: unknown): value is TerrycDiagnostic => {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    Number.isInteger(candidate.line) &&
    Number.isInteger(candidate.column) &&
    typeof candidate.message === "string"
  );
};

export function parseDiagnostics(output: string): TerrycDiagnostic[] {
  const parsed: unknown = JSON.parse(output);
  if (!Array.isArray(parsed) || !parsed.every(isDiagnostic)) {
    throw new Error("the compiler printed JSON that is not a diagnostic list");
  }
  return parsed;
}
