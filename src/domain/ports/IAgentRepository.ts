import type { Agent } from '../entities/Agent.js';
import type { AutonomousTask } from '../entities/AutonomousTask.js';

export interface IAgentRepository {
  getAgents(): Promise<Agent[]>;
  getAgentById(id: string): Promise<Agent | null>;
  saveAgent(agent: Agent): Promise<void>;
  getRecentTasks(): Promise<AutonomousTask[]>;
  createTask(task: AutonomousTask): Promise<void>;
  updateTask(task: AutonomousTask): Promise<void>;
}
