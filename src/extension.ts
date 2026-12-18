import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';
import {
  LanguageClient,
  LanguageClientOptions,
  ServerOptions,
  TransportKind,
} from 'vscode-languageclient/node';

let client: LanguageClient | undefined;

function resolveServerCommand(context: vscode.ExtensionContext): string {
  const configured = vscode.workspace
    .getConfiguration('sibe')
    .get<string>('server.path', '')
    .trim();
  if (configured.length > 0) {
    return configured;
  }

  const binName = process.platform === 'win32' ? 'whisker-ls.exe' : 'whisker-ls';
  const candidates = [
    context.asAbsolutePath(path.join('bin', binName)),
    path.resolve(context.extensionPath, '..', 'whisker-ls', binName),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return binName;
}

function resolveStdPath(context: vscode.ExtensionContext): string | undefined {
  if (process.env.SIBE_STD && process.env.SIBE_STD.trim().length > 0) {
    return process.env.SIBE_STD;
  }
  const siblingStd = path.resolve(context.extensionPath, '..', 'sibe', 'std');
  if (fs.existsSync(siblingStd)) {
    return siblingStd;
  }
  return undefined;
}

export function activate(context: vscode.ExtensionContext): void {
  const command = resolveServerCommand(context);
  const env: Record<string, string> = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (v !== undefined) {
      env[k] = v;
    }
  }
  const stdPath = resolveStdPath(context);
  if (stdPath) {
    env.SIBE_STD = stdPath;
  }

  const serverOptions: ServerOptions = {
    run: {
      command,
      transport: TransportKind.stdio,
      options: { env },
    },
    debug: {
      command,
      transport: TransportKind.stdio,
      options: { env },
    },
  };

  const watcher = vscode.workspace.createFileSystemWatcher('**/*.{sib,gtt}');
  context.subscriptions.push(watcher);

  const clientOptions: LanguageClientOptions = {
    documentSelector: [
      { scheme: 'file', language: 'sibe' },
      { scheme: 'untitled', language: 'sibe' },
    ],
    synchronize: {
      fileEvents: watcher,
    },
    outputChannelName: 'The Sibe Programming Language (whisker-ls)',
  };

  client = new LanguageClient(
    'sibe',
    'The Sibe Programming Language',
    serverOptions,
    clientOptions
  );

  void client.start();

  context.subscriptions.push({
    dispose: () => {
      if (client) {
        void client.stop();
      }
    },
  });
}

export function deactivate(): Thenable<void> | undefined {
  if (!client) {
    return undefined;
  }
  return client.stop();
}
