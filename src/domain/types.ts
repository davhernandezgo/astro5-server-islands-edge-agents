export type AgentStatus =
  | 'IDLE'
  | 'ANALYZING'
  | 'EXECUTING'
  | 'COMPLETED'
  | 'DEGRADED'
  | 'BLOCKED';

export type AgentRole =
  | 'SENTINEL_SECURITY'
  | 'MODEL_ROUTER'
  | 'TASK_ORCHESTRATOR'
  | 'CACHE_TELEMETRY';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type ThreatCategory =
  | 'PROMPT_INJECTION'
  | 'JAILBREAK_ATTEMPT'
  | 'TOKEN_SMUGGLING'
  | 'RATE_SPIKE'
  | 'BENIGN';

export type ThreatAction = 'ALLOW' | 'SANITIZE' | 'QUARANTINE' | 'BLOCK';

export type ModelTier =
  | 'EDGE_LOCAL_SLM'
  | 'REGIONAL_FAST_LLM'
  | 'CLOUD_DEEP_REASONING';

export type EdgeRegionCode = 'iad' | 'fra' | 'sfo' | 'sin' | 'gru' | 'nrt';

export interface EdgeRegionMeta {
  code: EdgeRegionCode;
  name: string;
  country: string;
  flag: string;
}

export const REGION_METADATA: Record<EdgeRegionCode, EdgeRegionMeta> = {
  iad: { code: 'iad', name: 'US-East (Virginia)', country: 'USA', flag: '🇺🇸' },
  fra: { code: 'fra', name: 'EU-Central (Frankfurt)', country: 'Germany', flag: '🇩🇪' },
  sfo: { code: 'sfo', name: 'US-West (San Francisco)', country: 'USA', flag: '🇺🇸' },
  sin: { code: 'sin', name: 'AP-Southeast (Singapore)', country: 'Singapore', flag: '🇸🇬' },
  gru: { code: 'gru', name: 'SA-East (São Paulo)', country: 'Brazil', flag: '🇧🇷' },
  nrt: { code: 'nrt', name: 'AP-Northeast (Tokyo)', country: 'Japan', flag: '🇯🇵' }
};
