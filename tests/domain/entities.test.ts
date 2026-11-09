import { describe, it, expect } from 'vitest';
import { Agent } from '../../src/domain/entities/Agent.js';
import { ThreatVector } from '../../src/domain/entities/ThreatVector.js';
import { ModelRoutingDecision } from '../../src/domain/entities/ModelRoutingDecision.js';
import { AutonomousTask } from '../../src/domain/entities/AutonomousTask.js';

describe('Domain Entities', () => {
  describe('Agent', () => {
    it('creates agent with valid properties', () => {
      const agent = new Agent({
        id: 'agent-01',
        name: 'Test Sentinel',
        role: 'SENTINEL_SECURITY',
        status: 'IDLE',
        region: 'iad',
        healthScore: 95,
        activeTasksCount: 0,
        processedEventsTotal: 100,
        p99LatencyMs: 10,
        lastActiveTimestamp: new Date().toISOString()
      });

      expect(agent.id).toBe('agent-01');
      expect(agent.healthScore).toBe(95);
      expect(agent.status).toBe('IDLE');
    });

    it('rejects invalid agent parameters', () => {
      expect(() => {
        new Agent({
          id: '',
          name: 'Invalid',
          role: 'SENTINEL_SECURITY',
          status: 'IDLE',
          region: 'iad',
          healthScore: 100,
          activeTasksCount: 0,
          processedEventsTotal: 0,
          p99LatencyMs: 5,
          lastActiveTimestamp: new Date().toISOString()
        });
      }).toThrow('Agent id cannot be empty.');

      expect(() => {
        new Agent({
          id: 'valid-id',
          name: 'Valid Name',
          role: 'SENTINEL_SECURITY',
          status: 'IDLE',
          region: 'iad',
          healthScore: 150,
          activeTasksCount: 0,
          processedEventsTotal: 0,
          p99LatencyMs: 5,
          lastActiveTimestamp: new Date().toISOString()
        });
      }).toThrow('Health score must be between 0 and 100.');
    });

    it('manages task lifecycle and health decay on failure', () => {
      const agent = new Agent({
        id: 'agent-02',
        name: 'Worker',
        role: 'TASK_ORCHESTRATOR',
        status: 'IDLE',
        region: 'sfo',
        healthScore: 45,
        activeTasksCount: 0,
        processedEventsTotal: 10,
        p99LatencyMs: 20,
        lastActiveTimestamp: new Date().toISOString()
      });

      agent.assignTask();
      expect(agent.status).toBe('EXECUTING');
      expect(agent.activeTasksCount).toBe(1);

      // Failed execution drops health score and sets DEGRADED when < 40
      agent.recordExecution(50, false);
      expect(agent.healthScore).toBe(33);
      expect(agent.status).toBe('DEGRADED');

      agent.completeTask();
      expect(agent.activeTasksCount).toBe(0);
    });
  });

  describe('ThreatVector', () => {
    it('accurately identifies blocked threats', () => {
      const blockedThreat = new ThreatVector({
        id: 'tv-1',
        sourceIpHash: 'hash-123',
        timestamp: new Date().toISOString(),
        category: 'JAILBREAK_ATTEMPT',
        riskLevel: 'CRITICAL',
        confidenceScore: 0.99,
        tokenEntropy: 5.4,
        matchedPatterns: ['dan mode'],
        actionTaken: 'BLOCK',
        payloadFingerprint: 'sha256:abc'
      });

      expect(blockedThreat.isBlocked()).toBe(true);
      expect(blockedThreat.riskLevel).toBe('CRITICAL');
    });

    it('allows benign traffic with low risk', () => {
      const benign = new ThreatVector({
        id: 'tv-2',
        sourceIpHash: 'hash-456',
        timestamp: new Date().toISOString(),
        category: 'BENIGN',
        riskLevel: 'LOW',
        confidenceScore: 0.05,
        tokenEntropy: 3.2,
        matchedPatterns: [],
        actionTaken: 'ALLOW',
        payloadFingerprint: 'sha256:def'
      });

      expect(benign.isBlocked()).toBe(false);
      expect(benign.actionTaken).toBe('ALLOW');
    });
  });

  describe('ModelRoutingDecision', () => {
    it('correctly reports edge execution tier', () => {
      const decision = new ModelRoutingDecision({
        decisionId: 'route-1',
        taskComplexity: 0.25,
        latencyBudgetMs: 40,
        contextTokenCount: 150,
        selectedTier: 'EDGE_LOCAL_SLM',
        modelTarget: 'Llama-3.2-1B-Edge',
        estimatedLatencyMs: 18,
        estimatedCostUsd: 0.00002,
        reasoningSummary: 'Local edge model',
        timestamp: new Date().toISOString()
      });

      expect(decision.isEdgeExecution()).toBe(true);
      expect(decision.estimatedLatencyMs).toBe(18);
    });
  });

  describe('AutonomousTask', () => {
    it('tracks step progression until completion', () => {
      const task = new AutonomousTask({
        taskId: 't-100',
        title: 'Distributed Invariant Audit',
        initiator: 'TestInitiator',
        assignedAgentId: 'agent-01',
        status: 'PENDING',
        startedAt: new Date().toISOString(),
        steps: [
          { stepNumber: 1, description: 'Step One', status: 'PENDING' },
          { stepNumber: 2, description: 'Step Two', status: 'PENDING' }
        ]
      });

      expect(task.status).toBe('PENDING');
      task.completeStep(1, 10);
      expect(task.status).toBe('IN_PROGRESS');

      task.completeStep(2, 15);
      expect(task.status).toBe('COMPLETED');
      expect(task.completedAt).toBeDefined();
    });
  });
});
