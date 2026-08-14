import { z } from "zod";

// ── Create Issue ──
export const CreateIssueSchema = z.object({
  projectKey: z.string().describe("Jira project key, e.g. 'PROJ'"),
  summary: z.string().describe("Issue title / summary"),
  issueType: z
    .string()
    .default("Task")
    .describe("Issue type: Epic, Story, Task, Bug, Sub-task, etc."),
  description: z.string().optional().describe("Issue description (plain text)"),
  assignee: z
    .string()
    .optional()
    .describe("Assignee Atlassian account ID"),
  labels: z.array(z.string()).optional().describe("Labels to apply"),
  priority: z
    .string()
    .optional()
    .describe("Priority name: Highest, High, Medium, Low, Lowest"),
  parentKey: z
    .string()
    .optional()
    .describe("Parent issue key (for sub-tasks or stories under an epic)"),
  customFields: z
    .record(z.string(), z.unknown())
    .optional()
    .describe("Custom field values as { fieldId: value }"),
});

// ── Update Issue ──
export const UpdateIssueSchema = z.object({
  issueKey: z.string().describe("Issue key to update, e.g. 'PROJ-123'"),
  summary: z.string().optional().describe("New summary"),
  description: z.string().optional().describe("New description (plain text)"),
  assignee: z.string().optional().describe("New assignee account ID"),
  labels: z.array(z.string()).optional().describe("Replace labels"),
  priority: z.string().optional().describe("New priority name"),
  customFields: z
    .record(z.string(), z.unknown())
    .optional()
    .describe("Custom field values to update"),
});

// ── Get Issue ──
export const GetIssueSchema = z.object({
  issueKey: z.string().describe("Issue key, e.g. 'PROJ-123'"),
});

// ── Delete Issue ──
export const DeleteIssueSchema = z.object({
  issueKey: z.string().describe("Issue key to delete"),
});

// ── Search Issues ──
export const SearchIssuesSchema = z.object({
  jql: z.string().describe("JQL query string"),
  maxResults: z.number().default(50).describe("Max results to return"),
  startAt: z.number().default(0).describe("Pagination offset"),
});

// ── Transition Issue ──
export const TransitionIssueSchema = z.object({
  issueKey: z.string().describe("Issue key to transition"),
  transitionName: z
    .string()
    .optional()
    .describe("Transition name (e.g. 'In Progress', 'Done'). Either this or transitionId is required."),
  transitionId: z
    .string()
    .optional()
    .describe("Transition ID. Either this or transitionName is required."),
});

// ── Add Comment ──
export const AddCommentSchema = z.object({
  issueKey: z.string().describe("Issue key"),
  body: z.string().describe("Comment text"),
});

// ── Get Comments ──
export const GetCommentsSchema = z.object({
  issueKey: z.string().describe("Issue key"),
});

// ── List Projects ──
export const ListProjectsSchema = z.object({});

// ── Find Users ──
export const FindUsersSchema = z.object({
  query: z.string().describe("Search query (name, email, etc.)"),
});

// ── Sprints ──
export const GetSprintsSchema = z.object({
  boardId: z.number().describe("Jira board ID"),
  state: z
    .string()
    .optional()
    .describe("Filter by state: active, future, closed"),
});

export const MoveToSprintSchema = z.object({
  sprintId: z.number().describe("Target sprint ID"),
  issueKeys: z.array(z.string()).describe("Issue keys to move"),
});

// ── Link Issues ──
export const LinkIssuesSchema = z.object({
  inwardKey: z.string().describe("Inward issue key"),
  outwardKey: z.string().describe("Outward issue key"),
  linkType: z
    .string()
    .default("Blocks")
    .describe("Link type name, e.g. 'Blocks', 'Relates', 'Cloners'"),
});
