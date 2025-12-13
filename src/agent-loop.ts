import { LinearService } from './linear-service';
import { Issue } from '@linear/sdk';

export type AgentStatus = 'IDLE' | 'WORKING' | 'PAUSED' | 'ERROR';

export interface LogEntry {
  timestamp: string;
  message: string;
  type: 'info' | 'error' | 'success';
}

export class AgentLoop {
  private linear: LinearService;
  private status: AgentStatus = 'IDLE';
  private shouldRun: boolean = false;
  private logs: LogEntry[] = [];
  private currentTask: string | null = null;
  private loopIntervalMs: number = 5000; // Check every 5 seconds

  constructor(apiKey: string) {
    this.linear = new LinearService(apiKey);
  }

  public getStatus() {
    return {
      status: this.status,
      currentTask: this.currentTask,
      logs: this.logs.slice(-50) // Return last 50 logs
    };
  }

  public async getTasks() {
    try {
      return await this.linear.getAssignedIssues();
    } catch (error) {
      this.log(`Failed to fetch tasks: ${error}`, 'error');
      return [];
    }
  }

  public start() {
    if (this.shouldRun) return; // Already running
    this.shouldRun = true;
    this.log('Agent Loop Started', 'success');
    this.loop();
  }

  public stop() {
    this.shouldRun = false;
    this.status = 'IDLE';
    this.currentTask = null;
    this.log('Agent Loop Stopped', 'info');
  }

  private addLog(message: string, type: 'info' | 'error' | 'success' = 'info') {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      message,
      type
    };
    this.logs.push(entry);
    // Keep logs size manageable
    if (this.logs.length > 200) {
      this.logs.shift();
    }
  }

  // Alias for internal use
  private log(message: string, type: 'info' | 'error' | 'success' = 'info') {
    console.log(`[AgentLoop] ${message}`);
    this.addLog(message, type);
  }

  private async loop() {
    while (this.shouldRun) {
      try {
        this.status = 'WORKING';
        await this.processCycle();
        
        // Wait before next cycle if still running
        if (this.shouldRun) {
          this.status = 'IDLE';
          this.currentTask = 'Waiting for next cycle...';
          await new Promise(resolve => setTimeout(resolve, this.loopIntervalMs));
        }
      } catch (error: any) {
        this.status = 'ERROR';
        this.log(`Error in loop: ${error.message}`, 'error');
        // Wait a bit even on error to avoid rapid firing
        await new Promise(resolve => setTimeout(resolve, this.loopIntervalMs));
      }
    }
    this.status = 'IDLE';
  }

  private async processCycle() {
    this.log('Checking for assigned issues...');
    const issues = await this.linear.getAssignedIssues();

    if (issues.length === 0) {
      this.log('No issues assigned.', 'info');
      return;
    }

    // Filter to find issues that need action.
    // For this MVP, let's just pick the first one that is NOT 'In Progress' or 'Done'?
    // Or just pick the first one period? Use the existing logic: Pick one and process it.
    // But we need to be careful not to process the same issue forever.
    // Let's look for "Todo" status specifically?
    // The current LinearService.getAssignedIssues gets ALL assigned.
    // Let's filter for "Todo" or "Triage" in the loop.

    for (const issue of issues) {
      // Logic: If status is 'Todo', move to 'In Progress', work, then comment.
      // We need to know the status name. issue.state is a Promise.
      const state = await issue.state;
      if (!state) continue;

      if (state.name === 'Todo') {
        this.currentTask = `Processing ${issue.identifier}: ${issue.title}`;
        this.log(`Found task: ${issue.title} (${state.name})`, 'info');
        
        // 1. Update Status
        this.log(`Moving ${issue.identifier} to In Progress...`);
        await this.linear.updateIssueStatus(issue.id, 'In Progress');

        // 2. Simulate Work
        this.log(`Working on ${issue.identifier}...`);
        await new Promise(resolve => setTimeout(resolve, 3000)); // Simulate work

        // 3. Comment
        const comment = `[Auto-Agent] Work completed at ${new Date().toLocaleTimeString()}`;
        await this.linear.addComment(issue.id, comment);
        this.log(`Added completion comment to ${issue.identifier}`, 'success');

        // Stop after one task per cycle to reflect changes
        return; 
      }
    }
    
    this.log('No pending tasks found (Assign issues to "Todo" to trigger agent)', 'info');
  }
}
