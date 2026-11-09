import type { IAgentRepository } from '../../domain/ports/IAgentRepository.js';
import type { FleetSummaryDto } from '../dto/AgentDto.js';

export class GetAgentFleetStatusUseCase {
  constructor(private readonly agentRepo: IAgentRepository) {}

  public async execute(): Promise<FleetSummaryDto> {
    const agents = await this.agentRepo.getAgents();
    const recentTasks = await this.agentRepo.getRecentTasks();

    const totalAgents = agents.length;
    const activeAgents = agents.filter((a) => a.status === 'EXECUTING' || a.status === 'ANALYZING').length;
    const idleAgents = agents.filter((a) => a.status === 'IDLE').length;
    const degradedAgents = agents.filter((a) => a.status === 'DEGRADED' || a.status === 'BLOCKED').length;

    const averageHealthScore =
      totalAgents > 0
        ? Math.round(agents.reduce((acc, a) => acc + a.healthScore, 0) / totalAgents)
        : 100;

    const averageP99LatencyMs =
      totalAgents > 0
        ? Math.round(agents.reduce((acc, a) => acc + a.p99LatencyMs, 0) / totalAgents)
        : 0;

    return {
      totalAgents,
      activeAgents,
      idleAgents,
      degradedAgents,
      averageHealthScore,
      averageP99LatencyMs,
      agents: agents.map((a) => a.toJSON()),
      recentTasks: recentTasks.map((t) => t.toJSON())
    };
  }
}
