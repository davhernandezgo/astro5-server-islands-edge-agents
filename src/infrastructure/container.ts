import { InMemoryAgentRepository } from './repositories/InMemoryAgentRepository.js';
import { EdgeHeuristicSecuritySentinel } from './adapters/EdgeHeuristicSecuritySentinel.js';
import { EdgeModelRouterAdapter } from './adapters/EdgeModelRouterAdapter.js';
import { EdgeTelemetryCollectorAdapter } from './adapters/EdgeTelemetryCollectorAdapter.js';
import { EventStreamPublisher } from './streaming/EventStreamPublisher.js';

import { GetAgentFleetStatusUseCase } from '../application/use-cases/GetAgentFleetStatusUseCase.js';
import { EvaluateSecurityThreatUseCase } from '../application/use-cases/EvaluateSecurityThreatUseCase.js';
import { RouteModelInferenceUseCase } from '../application/use-cases/RouteModelInferenceUseCase.js';
import { CollectEdgeTelemetryUseCase } from '../application/use-cases/CollectEdgeTelemetryUseCase.js';
import { DispatchAutonomousTaskUseCase } from '../application/use-cases/DispatchAutonomousTaskUseCase.js';

class Container {
  // Repositories & Adapters (Singletons)
  public readonly agentRepo = new InMemoryAgentRepository();
  public readonly securitySentinel = new EdgeHeuristicSecuritySentinel();
  public readonly modelRouter = new EdgeModelRouterAdapter();
  public readonly telemetryCollector = new EdgeTelemetryCollectorAdapter();
  public readonly eventPublisher = new EventStreamPublisher();

  // Use Cases
  public readonly getAgentFleetStatusUseCase = new GetAgentFleetStatusUseCase(this.agentRepo);
  public readonly evaluateSecurityThreatUseCase = new EvaluateSecurityThreatUseCase(
    this.securitySentinel,
    this.eventPublisher
  );
  public readonly routeModelInferenceUseCase = new RouteModelInferenceUseCase(
    this.modelRouter,
    this.eventPublisher
  );
  public readonly collectEdgeTelemetryUseCase = new CollectEdgeTelemetryUseCase(this.telemetryCollector);
  public readonly dispatchAutonomousTaskUseCase = new DispatchAutonomousTaskUseCase(
    this.agentRepo,
    this.eventPublisher
  );
}

// Global singleton container instance for SSR runtime
export const container = new Container();
