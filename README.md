# jira-mcp-server

A [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server for **Jira Cloud** — manage issues, epics, sprints, and more from any MCP-compatible client (VS Code Copilot, Claude Desktop, etc.).

## Features

| Tool | Description |
|------|-------------|
| `create_issue` | Create any issue type (Epic, Story, Task, Bug, Sub-task) with labels, priority, assignee, parent, and custom fields |
| `get_issue` | Get full issue details by key |
| `update_issue` | Update summary, description, assignee, labels, priority, custom fields |
| `delete_issue` | Delete an issue |
| `search_issues` | Search using JQL |
| `transition_issue` | Move issue to a new status (In Progress, Done, etc.) |
| `add_comment` | Add a comment to an issue |
| `get_comments` | List all comments on an issue |
| `list_projects` | List accessible projects |
| `find_users` | Search users by name/email |
| `get_sprints` | List sprints for a board |
| `move_to_sprint` | Move issues into a sprint |
| `link_issues` | Link two issues (Blocks, Relates, etc.) |

## Prerequisites

- Node.js ≥ 18
- A Jira Cloud instance
- A [Jira API token](https://id.atlassian.com/manage-profile/security/api-tokens)

## Quick Start

### Use with `npx` (no install)

```jsonc
// VS Code: .vscode/mcp.json
{
  "inputs": [
    {
      "id": "jira-token",
      "type": "promptString",
      "description": "Jira API Token",
      "password": true
    }
  ],
  "servers": {
    "jira": {
      "command": "npx",
      "args": ["-y", "jira-mcp-server"],
      "env": {
        "JIRA_URL": "https://your-domain.atlassian.net",
        "JIRA_USERNAME": "your-email@example.com",
        "JIRA_API_TOKEN": "${input:jira-token}"
      }
    }
  }
}
```

### Claude Desktop

```jsonc
// claude_desktop_config.json
{
  "mcpServers": {
    "jira": {
      "command": "npx",
      "args": ["-y", "jira-mcp-server"],
      "env": {
        "JIRA_URL": "https://your-domain.atlassian.net",
        "JIRA_USERNAME": "your-email@example.com",
        "JIRA_API_TOKEN": "your-api-token"
      }
    }
  }
}
```

### Install globally

```bash
npm install -g jira-mcp-server
```

Then use `jira-mcp-server` as the command instead of `npx -y jira-mcp-server`.

## Configuration

| Environment Variable | Required | Description |
|---------------------|----------|-------------|
| `JIRA_URL` | Yes | Your Jira instance URL (e.g. `https://mycompany.atlassian.net`) |
| `JIRA_USERNAME` | Yes | Your Jira email address |
| `JIRA_API_TOKEN` | Yes | [API token](https://id.atlassian.com/manage-profile/security/api-tokens) |

## Development

```bash
git clone https://github.com/YOUR_USERNAME/jira-mcp-server.git
cd jira-mcp-server
npm install
npm run dev
```

### Build

```bash
npm run build
npm start
```

## Examples

Once connected, you can ask your AI assistant:

- *"Create an Epic in project PROJ titled 'User Authentication Module'"*
- *"Search for all open bugs in project PROJ"*
- *"Transition PROJ-42 to In Progress"*
- *"Add a comment to PROJ-123: 'Fixed in commit abc123'"*
- *"List all sprints on board 5"*
- *"Move PROJ-10 and PROJ-11 to sprint 42"*
- *"Link PROJ-5 blocks PROJ-10"*

## License

MIT
