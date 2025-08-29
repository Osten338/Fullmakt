export interface User {
  id: string;
  email: string;
  role: 'PRINCIPAL' | 'AGENT' | 'ADMIN';
  createdAt: Date;
}

export interface POA {
  id: string;
  principalUserId: string;
  principalPersonnummer: string;
  agentPersonnummer: string;
  agentFullName: string;
  scopeJson: ScopeData;
  validFrom: Date;
  validTo?: Date;
  status: 'DRAFT' | 'ACTIVE' | 'REVOKED' | 'EXPIRED';
  docHash?: string;
  createdAt: Date;
  updatedAt: Date;
  principalUser?: User;
  events?: POAEvent[];
  tokens?: POAToken[];
}

export interface POAEvent {
  id: string;
  poaId: string;
  type: 'CREATED_DRAFT' | 'PRINCIPAL_BANKID_SIGNED_MOCK' | 'AGENT_ACK_MOCK' | 'ACTIVATED' | 'REVOKED' | 'EXPIRED';
  meta?: any;
  createdAt: Date;
  poa?: POA;
}

export interface POAToken {
  id: string;
  poaId: string;
  type: 'VERIFY' | 'REVOKE';
  token: string;
  createdAt: Date;
  poa?: POA;
}

export interface ScopeData {
  actions: ScopeAction[];
  notes?: string;
}

export interface ScopeAction {
  key: string;
  label: string;
  enabled: boolean;
  cap_sek?: number;
}

export interface CreatePOARequest {
  principalPersonnummer: string;
  agentPersonnummer: string;
  agentFullName: string;
  scopeJson: ScopeData;
  validFrom: string;
  validTo?: string;
}

export interface BankIDMockRequest {
  poaId: string;
  action: 'sign' | 'acknowledge' | 'revoke';
}
