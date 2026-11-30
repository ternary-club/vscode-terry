import * as path from "node:path";
import * as vscode from "vscode";
import { languageById, languageOfFile, SOURCE_LANGUAGES, type SourceLanguage } from "./languages";

type TaskCommand = "build" | "run";

const shellArg = (value: string): vscode.ShellQuotedString => ({
  value,
  quoting: vscode.ShellQuoting.Strong,
});

const executable = (setting: SourceLanguage["setting"] | "taylorPath", fallback: string): string =>
  vscode.workspace.getConfiguration("ternaryClub").get<string>(setting, fallback);

export const assembledPath = (source: string): string => {
  const { dir, name } = path.parse(source);
  return path.join(dir, `${name}.ter`);
};

const createTask = (command: TaskCommand, file: string): vscode.Task => {
  const output = assembledPath(file);
  const language = languageOfFile(file) ?? SOURCE_LANGUAGES[0];
  const options = { cwd: path.dirname(file) };
  const execution =
    command === "build"
      ? new vscode.ShellExecution(shellArg(executable(language.setting, language.compiler)), [
          shellArg(file),
          "-o",
          shellArg(output),
        ], options)
      : new vscode.ShellExecution(
          shellArg(executable("taylorPath", "taylor")),
          ["run", shellArg(output)],
          options,
        );
  const label = command === "build" ? "Build" : "Run";
  const task = new vscode.Task(
    { type: "ternaryClub", command, file },
    vscode.workspace.getWorkspaceFolder(vscode.Uri.file(file)) ?? vscode.TaskScope.Global,
    `${label} ${path.basename(file)}`,
    "Ternary Club",
    execution,
    command === "build" ? language.problemMatcher : [],
  );
  task.presentationOptions = { reveal: vscode.TaskRevealKind.Always, clear: true };
  return task;
};

const exitCodeOf = (execution: vscode.TaskExecution): Promise<number | undefined> =>
  new Promise((resolve) => {
    const subscription = vscode.tasks.onDidEndTaskProcess((event) => {
      if (event.execution !== execution) return;
      subscription.dispose();
      resolve(event.exitCode);
    });
  });

async function activeSource(): Promise<string | undefined> {
  const document = vscode.window.activeTextEditor?.document;
  if (!document || !languageById(document.languageId)) {
    void vscode.window.showErrorMessage("Ternary Club: open a .try or .tru file first.");
    return undefined;
  }
  if (document.isUntitled) {
    void vscode.window.showErrorMessage("Ternary Club: save the file before building it.");
    return undefined;
  }
  if (!(await document.save())) return undefined;
  return document.uri.fsPath;
}

async function build(file: string): Promise<boolean> {
  const execution = await vscode.tasks.executeTask(createTask("build", file));
  return (await exitCodeOf(execution)) === 0;
}

export function registerCommands(): vscode.Disposable[] {
  return [
    vscode.commands.registerCommand("ternaryClub.build", async () => {
      const file = await activeSource();
      if (file) await build(file);
    }),
    vscode.commands.registerCommand("ternaryClub.run", async () => {
      const file = await activeSource();
      if (file && (await build(file))) await vscode.tasks.executeTask(createTask("run", file));
    }),
  ];
}
