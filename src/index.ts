#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { JiraClient } from "./jira-client.js";
import { registerTools } from "./tools.js";

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    console.error(`Missing required environment variable: ${name}`);
    process.exit(1);
  }
  return value;
}

const client = new JiraClient({
  baseUrl: requiredEnv("JIRA_URL"),
  email: requiredEnv("JIRA_USERNAME"),
  apiToken: requiredEnv("JIRA_API_TOKEN"),
});

const server = new McpServer({
  name: "jira-mcp-server",
  version: "1.0.0",
});

registerTools(server, client);

const transport = new StdioServerTransport();
await server.connect(transport);
