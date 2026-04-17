# FD Cleanup Agent — Demo

AI-powered Feature Flag (FD) dead code cleanup tool. This demo shows how an AI agent can scan a React codebase, identify feature flag wrappers, generate cleanup diffs, and let developers approve changes before committing.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev
```

Opens at **http://localhost:3000**

## How to Demo

1. **Select an FD** — Type an FD ID (F001–F007) or click one from the registry grid
2. **Watch the scan** — The agent scans the codebase and identifies affected files
3. **Review diffs** — Expand each file to see the GitHub-style diff. The agent keeps the correct branch based on the FD status (Enhancement → keep enhancement code, Control → keep control code)
4. **Approve or reject** — Per-file approval flow. Once all files are reviewed, the "Commit" button appears
5. **Commit** — Shows summary with git commit message

## Sample FDs

| FD   | Description                          | Status           | Files Affected              |
|------|--------------------------------------|------------------|-----------------------------|
| F001 | New Product Layout + Express Checkout| 100% Enhancement | ProductCard, Checkout       |
| F002 | PDP Chat Assistant                   | 100% Control     | PDP                         |
| F003 | Quick View + New Payment Flow        | 100% Enhancement | ProductCard, Checkout       |
| F004 | Mega Menu Navigation                 | 100% Control     | Header                      |
| F005 | AR Size Guide                        | 100% Enhancement | PDP                         |
| F006 | Visual Search                        | 100% Enhancement | Header                      |
| F007 | Urgency Badges                       | 100% Enhancement | ProductCard                 |

## Project Structure

```
fd-cleanup-agent/
├── src/
│   ├── components/         # UI components for each step
│   │   ├── SelectStep.jsx  # FD selection + registry
│   │   ├── ScanStep.jsx    # Terminal scanning animation
│   │   ├── ReviewStep.jsx  # Diff review + approve/reject
│   │   ├── CommitStep.jsx  # Success summary
│   │   └── DiffViewer.jsx  # Line-by-line diff renderer
│   ├── data/
│   │   ├── codebase.js     # Sample React files with FDs
│   │   └── registry.js     # FD registry (mirrors Confluence)
│   ├── engine/
│   │   ├── agent.js        # AI cleanup engine + scan logs
│   │   └── diff.js         # Diff computation
│   ├── App.jsx             # Main orchestrator
│   ├── main.jsx            # Entry point
│   └── index.css           # Global styles
├── index.html
├── vite.config.js
└── package.json
```

## Production Roadmap

To take this from demo to production:

1. **Real AST parsing** — Replace regex with Babel/SWC AST transforms for robust code modification
2. **Claude API integration** — Use Claude to analyze complex conditional patterns, nested FDs, and cross-file dependencies
3. **Git integration** — Auto-create branches and PRs with cleanup changes
4. **CI/CD hook** — Run as a GitHub Action triggered when FDs are marked 100% in the registry
5. **Test impact analysis** — Identify and update affected test files
# AI-Agent-for-FD-Cleanup
