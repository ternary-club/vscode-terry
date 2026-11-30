import * as vscode from "vscode";
import { registerCommands } from "./commands";
import { TerryDiagnostics } from "./diagnosticsProvider";

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(new TerryDiagnostics(), ...registerCommands());
}

export function deactivate(): void {}
