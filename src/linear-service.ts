import { LinearClient, Issue } from '@linear/sdk';

export class LinearService {
  private client: LinearClient;

  constructor(apiKey: string) {
    this.client = new LinearClient({ apiKey });
  }

  async getCurrentUser() {
    return await this.client.viewer;
  }

  async getAssignedIssues(statusFilter?: string): Promise<Issue[]> {
    const me = await this.client.viewer;

    // statusFilter가 있으면 필터 적용, 없으면 모든 이슈 조회
    if (statusFilter) {
      const issues = await me.assignedIssues({
        filter: {
          state: {
            name: { eq: statusFilter }
          }
        }
      });
      return issues.nodes;
    }

    const issues = await me.assignedIssues();
    
    // Resolve states for UI
    const resolvedIssues = await Promise.all(issues.nodes.map(async (issue) => {
      const state = await issue.state;
      return {
        ...issue,
        state: state ? { name: state.name, type: state.type } : undefined
      };
    }));

    return resolvedIssues as any[]; // Type assertion needed or update return type
  }

  async updateIssueStatus(issueId: string, newStatus: string) {
    const issue = await this.client.issue(issueId);
    
    // Find the state ID for the name
    // Note: detailed implementation might need to cache states or look them up from the team
    const team = await issue.team;
    if (!team) throw new Error('Issue has no team');

    const states = await team.states();
    const state = states.nodes.find(s => s.name.toLowerCase() === newStatus.toLowerCase());

    if (!state) {
      throw new Error(`State '${newStatus}' not found in team '${team.name}'`);
    }

    await issue.update({ stateId: state.id });
  }

  async addComment(issueId: string, body: string) {
    await this.client.createComment({
      issueId,
      body
    });
  }
}
