import type {
  JiraConfig,
  JiraIssue,
  JiraSearchResult,
  JiraTransition,
  JiraProject,
  JiraSprint,
  JiraComment,
  JiraUser,
  CreateIssueParams,
  UpdateIssueParams,
} from "./types.js";

export class JiraClient {
  private baseUrl: string;
  private authHeader: string;

  constructor(config: JiraConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, "");
    this.authHeader =
      "Basic " +
      Buffer.from(`${config.email}:${config.apiToken}`).toString("base64");
  }

  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}/rest/api/3${path}`;
    const res = await fetch(url, {
      ...options,
      headers: {
        Authorization: this.authHeader,
        "Content-Type": "application/json",
        Accept: "application/json",
        ...((options.headers as Record<string, string>) ?? {}),
      },
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Jira API ${res.status}: ${body}`);
    }

    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  private async agileRequest<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}/rest/agile/1.0${path}`;
    const res = await fetch(url, {
      ...options,
      headers: {
        Authorization: this.authHeader,
        "Content-Type": "application/json",
        Accept: "application/json",
        ...((options.headers as Record<string, string>) ?? {}),
      },
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Jira Agile API ${res.status}: ${body}`);
    }

    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  // ── Issues ──

  async createIssue(params: CreateIssueParams): Promise<JiraIssue> {
    const fields: Record<string, unknown> = {
      project: { key: params.projectKey },
      summary: params.summary,
      issuetype: { name: params.issueType },
    };

    if (params.description) {
      fields.description = {
        type: "doc",
        version: 1,
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: params.description }],
          },
        ],
      };
    }
    if (params.assignee) fields.assignee = { accountId: params.assignee };
    if (params.labels) fields.labels = params.labels;
    if (params.priority) fields.priority = { name: params.priority };
    if (params.parentKey) fields.parent = { key: params.parentKey };
    if (params.customFields) Object.assign(fields, params.customFields);

    return this.request<JiraIssue>("/issue", {
      method: "POST",
      body: JSON.stringify({ fields }),
    });
  }

  async getIssue(issueKey: string): Promise<JiraIssue> {
    return this.request<JiraIssue>(`/issue/${encodeURIComponent(issueKey)}`);
  }

  async updateIssue(params: UpdateIssueParams): Promise<void> {
    const fields: Record<string, unknown> = {};
    if (params.summary) fields.summary = params.summary;
    if (params.description) {
      fields.description = {
        type: "doc",
        version: 1,
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: params.description }],
          },
        ],
      };
    }
    if (params.assignee) fields.assignee = { accountId: params.assignee };
    if (params.labels) fields.labels = params.labels;
    if (params.priority) fields.priority = { name: params.priority };
    if (params.customFields) Object.assign(fields, params.customFields);

    await this.request(`/issue/${encodeURIComponent(params.issueKey)}`, {
      method: "PUT",
      body: JSON.stringify({ fields }),
    });
  }

  async deleteIssue(issueKey: string): Promise<void> {
    await this.request(`/issue/${encodeURIComponent(issueKey)}`, {
      method: "DELETE",
    });
  }

  async searchIssues(
    jql: string,
    maxResults = 50,
    startAt = 0
  ): Promise<JiraSearchResult> {
    return this.request<JiraSearchResult>("/search", {
      method: "POST",
      body: JSON.stringify({ jql, maxResults, startAt }),
    });
  }

  // ── Transitions ──

  async getTransitions(
    issueKey: string
  ): Promise<{ transitions: JiraTransition[] }> {
    return this.request(`/issue/${encodeURIComponent(issueKey)}/transitions`);
  }

  async transitionIssue(
    issueKey: string,
    transitionId: string
  ): Promise<void> {
    await this.request(
      `/issue/${encodeURIComponent(issueKey)}/transitions`,
      {
        method: "POST",
        body: JSON.stringify({ transition: { id: transitionId } }),
      }
    );
  }

  // ── Comments ──

  async addComment(issueKey: string, body: string): Promise<JiraComment> {
    return this.request<JiraComment>(
      `/issue/${encodeURIComponent(issueKey)}/comment`,
      {
        method: "POST",
        body: JSON.stringify({
          body: {
            type: "doc",
            version: 1,
            content: [
              {
                type: "paragraph",
                content: [{ type: "text", text: body }],
              },
            ],
          },
        }),
      }
    );
  }

  async getComments(
    issueKey: string
  ): Promise<{ comments: JiraComment[]; total: number }> {
    return this.request(
      `/issue/${encodeURIComponent(issueKey)}/comment`
    );
  }

  // ── Projects ──

  async listProjects(): Promise<JiraProject[]> {
    return this.request<JiraProject[]>("/project");
  }

  async getProject(projectKey: string): Promise<JiraProject> {
    return this.request<JiraProject>(
      `/project/${encodeURIComponent(projectKey)}`
    );
  }

  // ── Users ──

  async findUsers(query: string): Promise<JiraUser[]> {
    return this.request<JiraUser[]>(
      `/user/search?query=${encodeURIComponent(query)}`
    );
  }

  // ── Sprints (Agile API) ──

  async getBoardSprints(
    boardId: number,
    state?: string
  ): Promise<{ values: JiraSprint[] }> {
    const qs = state ? `?state=${encodeURIComponent(state)}` : "";
    return this.agileRequest(`/board/${boardId}/sprint${qs}`);
  }

  async moveIssuesToSprint(
    sprintId: number,
    issueKeys: string[]
  ): Promise<void> {
    await this.agileRequest(`/sprint/${sprintId}/issue`, {
      method: "POST",
      body: JSON.stringify({ issues: issueKeys }),
    });
  }

  // ── Link Issues ──

  async linkIssues(
    inwardKey: string,
    outwardKey: string,
    linkType: string
  ): Promise<void> {
    await this.request("/issueLink", {
      method: "POST",
      body: JSON.stringify({
        type: { name: linkType },
        inwardIssue: { key: inwardKey },
        outwardIssue: { key: outwardKey },
      }),
    });
  }
}
