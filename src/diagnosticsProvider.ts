import * as vscode from "vscode";
import type { TerrycDiagnostic } from "./diagnostics";
import { languageById, SOURCE_LANGUAGES, type SourceLanguage } from "./languages";
import { checkSource, ExecutableNotFound } from "./checker";

const DEBOUNCE_MS = 400;

const isSource = (document: vscode.TextDocument): boolean => languageById(document.languageId) !== undefined;

const toVsCodeDiagnostic = (
  document: vscode.TextDocument,
  { line, column, message }: TerrycDiagnostic,
): vscode.Diagnostic => {
  const lineIndex = Math.min(Math.max(line - 1, 0), document.lineCount - 1);
  const start = document.validatePosition(new vscode.Position(lineIndex, Math.max(column - 1, 0)));
  const wordEnd = document.getWordRangeAtPosition(start, /\S+/)?.end ?? start;
  return new vscode.Diagnostic(new vscode.Range(start, wordEnd), message, vscode.DiagnosticSeverity.Error);
};

export class TerryDiagnostics implements vscode.Disposable {
  private readonly collection = vscode.languages.createDiagnosticCollection("ternaryClub");
  private readonly timers = new Map<string, NodeJS.Timeout>();
  private readonly subscriptions: vscode.Disposable[];
  private readonly missingExecutableReported = new Set<string>();

  constructor() {
    this.subscriptions = [
      this.collection,
      vscode.workspace.onDidOpenTextDocument((document) => void this.check(document)),
      vscode.workspace.onDidSaveTextDocument((document) => void this.check(document)),
      vscode.workspace.onDidChangeTextDocument(({ document }) => this.schedule(document)),
      vscode.workspace.onDidCloseTextDocument((document) => this.clear(document)),
      vscode.workspace.onDidChangeConfiguration((event) => {
        const affected = SOURCE_LANGUAGES.filter((language) =>
          event.affectsConfiguration(`ternaryClub.${language.setting}`),
        );
        if (affected.length === 0) return;
        affected.forEach((language) => this.missingExecutableReported.delete(language.id));
        vscode.workspace.textDocuments.forEach((document) => void this.check(document));
      }),
    ];
    vscode.workspace.textDocuments.forEach((document) => void this.check(document));
  }

  dispose(): void {
    this.timers.forEach(clearTimeout);
    this.subscriptions.forEach((subscription) => subscription.dispose());
  }

  private schedule(document: vscode.TextDocument): void {
    if (!isSource(document)) return;
    const key = document.uri.toString();
    clearTimeout(this.timers.get(key));
    this.timers.set(
      key,
      setTimeout(() => {
        this.timers.delete(key);
        void this.check(document);
      }, DEBOUNCE_MS),
    );
  }

  private clear(document: vscode.TextDocument): void {
    const key = document.uri.toString();
    clearTimeout(this.timers.get(key));
    this.timers.delete(key);
    this.collection.delete(document.uri);
  }

  private async check(document: vscode.TextDocument): Promise<void> {
    const language = languageById(document.languageId);
    if (!language || this.missingExecutableReported.has(language.id)) return;
    const executable = vscode.workspace.getConfiguration("ternaryClub").get<string>(language.setting, language.compiler);
    const version = document.version;
    try {
      const diagnostics = await checkSource(executable, document.getText());
      if (document.version !== version || document.isClosed) return;
      this.collection.set(
        document.uri,
        diagnostics.map((diagnostic) => toVsCodeDiagnostic(document, diagnostic)),
      );
    } catch (error) {
      if (error instanceof ExecutableNotFound) {
        this.reportMissingExecutable(language, executable);
      } else {
        this.collection.delete(document.uri);
      }
    }
  }

  private reportMissingExecutable(language: SourceLanguage, executable: string): void {
    if (this.missingExecutableReported.has(language.id)) return;
    this.missingExecutableReported.add(language.id);
    void vscode.window
      .showErrorMessage(
        `Ternary Club: cannot run "${executable}". Install ${language.compiler} or set ternaryClub.${language.setting} to its location.`,
        "Open Settings",
      )
      .then((choice) => {
        if (choice) void vscode.commands.executeCommand("workbench.action.openSettings", `ternaryClub.${language.setting}`);
      });
  }
}
