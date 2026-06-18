<div align="center">
  <img src="images/screenshot.png" alt="Screenshot">
</div>

# Codex Trigger

A VS Code extension that adds a button to open your current project in [Codex](https://github.com/openai/codex) desktop app with one click.

> 🌟 **Recommended**: [OllaMan](https://ollaman.com/) - Powerful Ollama AI Model Manager.

## Features

- One-click button in editor title bar
- Automatically activates Codex window (even when the app is not running)
- Works on macOS, Windows, and Linux
- No configuration needed

## Installation

### From Marketplace

Search **"Codex Trigger"** in VS Code Extensions marketplace, or click:

- [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=kevineulenberg.codex-trigger)
- [Open VSX Registry](https://open-vsx.org/extension/kevineulenberg/codex-trigger)

### From Releases

Download the latest `.vsix` file from [Releases](https://github.com/kevineulenberg/codex-trigger/releases) and install:

```bash
code --install-extension codex-trigger-*.vsix
```

## Requirements

- [Codex CLI](https://github.com/openai/codex) installed
- [Codex Desktop](https://github.com/openai/codex) installed

## Usage

1. Open a folder/workspace in VS Code
2. Click the Codex icon in the editor title bar (top right)
3. Your project opens in Codex Desktop

## Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| `codexTrigger.codexPath` | `codex` | Path to codex CLI executable |

For security, `codexTrigger.codexPath` is read only from user settings. Workspace and workspace folder values are ignored so untrusted projects cannot override the executable that is launched.

## License

MIT
