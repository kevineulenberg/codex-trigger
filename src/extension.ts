import * as vscode from 'vscode';
import { execFile } from 'child_process';

/**
 * 执行命令并返回 Promise
 */
function execFileAsync(file: string, args: string[] = []): Promise<{ stdout: string; stderr: string }> {
    return new Promise((resolve, reject) => {
        execFile(file, args, (error, stdout, stderr) => {
            if (error) {
                reject(error);
            } else {
                resolve({ stdout, stderr });
            }
        });
    });
}

function getCodexPath(): string {
    const config = vscode.workspace.getConfiguration('codexTrigger');
    const inspected = config.inspect<string>('codexPath');
    const userValue = inspected?.globalValue?.trim();

    return userValue || 'codex';
}

/**
 * 激活 Codex 应用窗口（包括从最小化状态恢复）
 * @returns 是否需要等待（应用刚启动时需要等待）
 */
async function activateCodexWindow(): Promise<boolean> {
    const platform = process.platform;

    if (platform === 'darwin') {
        // macOS: 检查 Codex 是否正在运行
        let isRunning = false;
        try {
            const { stdout } = await execFileAsync('pgrep', ['-x', 'Codex']);
            isRunning = stdout.trim().length > 0;
        } catch {
            isRunning = false;
        }

        // 使用 open 命令激活应用（能恢复最小化窗口，速度也快）
        try {
            await execFileAsync('open', ['-a', 'Codex']);
        } catch (error) {
            console.log('Failed to activate Codex:', error);
        }

        // 只有应用刚启动时才需要等待
        return !isRunning;
    } else if (platform === 'win32') {
        // Windows: 检查 Codex 是否正在运行
        let isRunning = false;
        try {
            const { stdout } = await execFileAsync('powershell', [
                '-NoProfile',
                '-NonInteractive',
                '-Command',
                'Get-Process -Name Codex -ErrorAction SilentlyContinue'
            ]);
            isRunning = stdout.trim().length > 0;
        } catch {
            isRunning = false;
        }

        const activateScript = `
$process = Get-Process -Name 'Codex' -ErrorAction SilentlyContinue
if ($process) {
    (New-Object -ComObject WScript.Shell).AppActivate('Codex')
} else {
    Start-Process 'Codex'
}
`;
        try {
            await execFileAsync('powershell', [
                '-NoProfile',
                '-NonInteractive',
                '-Command',
                activateScript
            ]);
        } catch (error) {
            console.log('Failed to activate Codex window on Windows');
        }

        return !isRunning;
    } else {
        // Linux
        let isRunning = false;
        try {
            const { stdout } = await execFileAsync('pgrep', ['-x', 'codex']);
            isRunning = stdout.trim().length > 0;
        } catch {
            isRunning = false;
        }

        try {
            await execFileAsync('wmctrl', ['-a', 'Codex']);
        } catch (error) {
            console.log('wmctrl not available or Codex window not found');
        }

        return !isRunning;
    }
}

export function activate(context: vscode.ExtensionContext) {
    console.log('Codex Trigger extension is now active');

    const disposable = vscode.commands.registerCommand('codexTrigger.openProject', async () => {
        // 获取当前工作区文件夹
        const workspaceFolders = vscode.workspace.workspaceFolders;

        if (!workspaceFolders || workspaceFolders.length === 0) {
            vscode.window.showErrorMessage('No workspace folder found. Please open a folder first.');
            return;
        }

        // 获取第一个工作区路径
        const workspacePath = workspaceFolders[0].uri.fsPath;

        // 获取用户配置中的 codex 路径
        const codexPath = getCodexPath();

        try {
            // 1. 先激活 Codex 窗口（包括从最小化状态恢复）
            const needsWait = await activateCodexWindow();

            // 2. 只有应用刚启动时才等待
            if (needsWait) {
                console.log('Codex was not running, waiting for it to start...');
                await new Promise(resolve => setTimeout(resolve, 2500));
            }

            // 3. 执行 codex app 命令打开项目
            const { stdout, stderr } = await execFileAsync(codexPath, ['app', workspacePath]);

            if (stderr) {
                console.error(`stderr: ${stderr}`);
            }

            console.log(`stdout: ${stdout}`);

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            console.error(`Error: ${errorMessage}`);
            vscode.window.showErrorMessage(`Failed to open Codex: ${errorMessage}`);
        }
    });

    context.subscriptions.push(disposable);
}

export function deactivate() {}
