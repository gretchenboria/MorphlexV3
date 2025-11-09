
export type PlanStep = {
  step: string;
  tool: 'git' | 'npm' | 'jscodeshift' | 'test' | 'fs';
  params: string[];
  description?: string;
};

export type LogLevel = 'stdout' | 'stderr' | 'info' | 'success' | 'error';

export interface LogMessage {
  level: LogLevel;
  message: string;
  timestamp: Date;
}

// FIX: Add missing type definitions for ConnectionStatus, JsonRpcRequest, and JsonRpcResponse.
export type ConnectionStatus = 'Connecting' | 'Connected' | 'Disconnected' | 'Error';

export interface JsonRpcRequest<T = any> {
  jsonrpc: '2.0';
  method: string;
  params: T;
  id: number;
}

export interface JsonRpcError {
  code: number;
  message: string;
  data?: any;
}

export interface JsonRpcResponse<T = any> {
  jsonrpc: '2.0';
  result?: T;
  error?: JsonRpcError;
  id: number | null;
}
