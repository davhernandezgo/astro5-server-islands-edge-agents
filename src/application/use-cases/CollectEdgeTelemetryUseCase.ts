import type { IEdgeTelemetryCollector } from '../../domain/ports/IEdgeTelemetryCollector.js';
import type { EdgeTelemetryViewDto } from '../dto/AgentDto.js';

export class CollectEdgeTelemetryUseCase {
  constructor(private readonly telemetryCollector: IEdgeTelemetryCollector) {}

  public async execute(): Promise<EdgeTelemetryViewDto> {
    const nodes = await this.telemetryCollector.sampleAllNodes();
    const globalAverages = await this.telemetryCollector.getGlobalAverages();

    return {
      nodes: nodes.map((n) => n.toJSON()),
      globalAverages
    };
  }
}
