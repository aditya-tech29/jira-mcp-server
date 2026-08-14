import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { JiraClient } from "./jira-client.js";
import {
  CreateIssueSchema,
  UpdateIssueSchema,
  GetIssueSchema,
  DeleteIssueSchema,
  SearchIssuesSchema,
  TransitionIssueSchema,
  AddCommentSchema,
  GetCommentsSchema,
  ListProjectsSchema,
  FindUsersSchema,
  GetSprintsSchema,
  MoveToSprintSchema,
  LinkIssuesSchema,
} from "./schemas.js";

export function registerTools(server: McpServer, client: JiraClient) {
  // ── Create Issue / Epic ──
  server.tool(
    "create_issue",
    "Create a Jira issue (Task, Story, Bug, Epic, Sub-task, etc.)",
    CreateIssueSchema.shape,
    async (params) => {
      const issue = await client.createIssue(params);
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(
              { key: issue.key, id: issue.id, self: issue.self },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ── Get Issue ──
  server.tool(
    "get_issue",
    "Get full details of a Jira issue by key",
    GetIssueSchema.shape,
    async ({ issueKey }) => {
      const issue = await client.getIssue(issueKey);
      const f = issue.fields as Record<string, unknown>;
      const summary = {
        key: issue.key,
        summary: f.summary,
        status: (f.status as Record<string, unknown>)?.name,
        assignee: (f.assignee as Record<string, unknown>)?.displayName ?? "Unassigned",
        priority: (f.priority as Record<string, unknown>)?.name,
        issueType: (f.issuetype as Record<string, unknown>)?.name,
        labels: f.labels,
        created: f.created,
        updated: f.updated,
        description: f.description,
      };
      return {
        content: [{ type: "text" as const, text: JSON.stringify(summary, null, 2) }],
      };
    }
  );

  // ── Update Issue ──
  server.tool(
    "update_issue",
    "Update fields on an existing Jira issue",
    UpdateIssueSchema.shape,
    async (params) => {
      await client.updateIssue(params);
      return {
        content: [
          { type: "text" as const, text: `Issue ${params.issueKey} updated successfully.` },
        ],
      };
    }
  );

  // ── Delete Issue ──
  server.tool(
    "delete_issue",
    "Delete a Jira issue by key",
    DeleteIssueSchema.shape,
    async ({ issueKey }) => {
      await client.deleteIssue(issueKey);
      return {
        content: [{ type: "text" as const, text: `Issue ${issueKey} deleted.` }],
      };
    }
  );

  // ── Search (JQL) ──
  server.tool(
    "search_issues",
    "Search Jira issues using JQL",
    SearchIssuesSchema.shape,
    async ({ jql, maxResults, startAt }) => {
      const result = await client.searchIssues(jql, maxResults, startAt);
      const issues = result.issues.map((i) => {
        const f = i.fields as Record<string, unknown>;
        return {
          key: i.key,
          summary: f.summary,
          status: (f.status as Record<string, unknown>)?.name,
          assignee: (f.assignee as Record<string, unknown>)?.displayName ?? "Unassigned",
          issueType: (f.issuetype as Record<string, unknown>)?.name,
        };
      });
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify({ total: result.total, issues }, null, 2),
          },
        ],
      };
    }
  );

  // ── Transition Issue ──
  server.tool(
    "transition_issue",
    "Transition a Jira issue to a new status (e.g. In Progress, Done)",
    TransitionIssueSchema.shape,
    async ({ issueKey, transitionName, transitionId }) => {
      if (!transitionName && !transitionId) {
        // List available transitions
        const { transitions } = await client.getTransitions(issueKey);
        return {
          content: [
            {
              type: "text" as const,
              text:
                "No transition specified. Available transitions:\n" +
                JSON.stringify(
                  transitions.map((t) => ({ id: t.id, name: t.name, to: t.to.name })),
                  null,
                  2
                ),
            },
          ],
        };
      }

      let id = transitionId;
      if (!id && transitionName) {
        const { transitions } = await client.getTransitions(issueKey);
        const match = transitions.find(
          (t) => t.name.toLowerCase() === transitionName.toLowerCase()
        );
        if (!match) {
          return {
            content: [
              {
                type: "text" as const,
                text: `Transition "${transitionName}" not found. Available: ${transitions.map((t) => t.name).join(", ")}`,
              },
            ],
          };
        }
        id = match.id;
      }

      await client.transitionIssue(issueKey, id!);
      return {
        content: [
          {
            type: "text" as const,
            text: `Issue ${issueKey} transitioned successfully.`,
          },
        ],
      };
    }
  );

  // ── Add Comment ──
  server.tool(
    "add_comment",
    "Add a comment to a Jira issue",
    AddCommentSchema.shape,
    async ({ issueKey, body }) => {
      const comment = await client.addComment(issueKey, body);
      return {
        content: [
          { type: "text" as const, text: `Comment added (id: ${comment.id}) to ${issueKey}.` },
        ],
      };
    }
  );

  // ── Get Comments ──
  server.tool(
    "get_comments",
    "Get all comments on a Jira issue",
    GetCommentsSchema.shape,
    async ({ issueKey }) => {
      const result = await client.getComments(issueKey);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // ── List Projects ──
  server.tool(
    "list_projects",
    "List all Jira projects accessible to the authenticated user",
    ListProjectsSchema.shape,
    async () => {
      const projects = await client.listProjects();
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(
              projects.map((p) => ({ key: p.key, name: p.name, type: p.projectTypeKey })),
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ── Find Users ──
  server.tool(
    "find_users",
    "Search for Jira users by name or email",
    FindUsersSchema.shape,
    async ({ query }) => {
      const users = await client.findUsers(query);
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(
              users.map((u) => ({
                accountId: u.accountId,
                displayName: u.displayName,
                email: u.emailAddress,
                active: u.active,
              })),
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ── Get Sprints ──
  server.tool(
    "get_sprints",
    "List sprints for a Jira board",
    GetSprintsSchema.shape,
    async ({ boardId, state }) => {
      const result = await client.getBoardSprints(boardId, state);
      return {
        content: [{ type: "text" as const, text: JSON.stringify(result.values, null, 2) }],
      };
    }
  );

  // ── Move Issues to Sprint ──
  server.tool(
    "move_to_sprint",
    "Move issues to a sprint",
    MoveToSprintSchema.shape,
    async ({ sprintId, issueKeys }) => {
      await client.moveIssuesToSprint(sprintId, issueKeys);
      return {
        content: [
          {
            type: "text" as const,
            text: `Moved ${issueKeys.join(", ")} to sprint ${sprintId}.`,
          },
        ],
      };
    }
  );

  // ── Link Issues ──
  server.tool(
    "link_issues",
    "Create a link between two Jira issues",
    LinkIssuesSchema.shape,
    async ({ inwardKey, outwardKey, linkType }) => {
      await client.linkIssues(inwardKey, outwardKey, linkType);
      return {
        content: [
          {
            type: "text" as const,
            text: `Linked ${inwardKey} → ${outwardKey} (${linkType}).`,
          },
        ],
      };
    }
  );
}
