import { spawn } from "node:child_process";
import { parseDiagnostics, type TerrycDiagnostic } from "./diagnostics";

export class ExecutableNotFound extends Error {}

export function checkSource(executable: string, source: string): Promise<TerrycDiagnostic[]> {
  return new Promise((resolve, reject) => {
    const child = spawn(executable, ["--json", "--check", "-"]);
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => (stdout += chunk));
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => (stderr += chunk));
    child.stdin.on("error", () => undefined);
    child.on("error", (error: NodeJS.ErrnoException) =>
      reject(error.code === "ENOENT" ? new ExecutableNotFound(executable) : error),
    );
    child.on("close", () => {
      try {
        resolve(parseDiagnostics(stdout));
      } catch {
        reject(new Error(stderr.trim() || `${executable} produced no diagnostics output`));
      }
    });
    child.stdin.end(source);
  });
}
