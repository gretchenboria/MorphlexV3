
import { useState, useCallback, useEffect, useRef } from 'react';
import { ConnectionStatus, JsonRpcRequest, JsonRpcResponse } from '../types';

export const useMcp = (url: string) => {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('Disconnected');
  const [lastMessage, setLastMessage] = useState<JsonRpcRequest | JsonRpcResponse | null>(null);
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!url) return;

    setConnectionStatus('Connecting');
    ws.current = new WebSocket(url);

    ws.current.onopen = () => {
      console.log('MCP Server Connected to', url);
      setConnectionStatus('Connected');
    };

    ws.current.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data as string);
        setLastMessage(message);
      } catch (error) {
        console.error('Failed to parse message from server:', event.data, error);
      }
    };

    ws.current.onerror = (error) => {
      console.error('WebSocket error:', error);
      setConnectionStatus('Error');
    };

    ws.current.onclose = () => {
      console.log('MCP Server Disconnected');
      setConnectionStatus('Disconnected');
      ws.current = null;
    };

    // Cleanup function
    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, [url]);

  const sendMessage = useCallback(<T,>(method: string, params: T, id: number) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      const request: JsonRpcRequest<T> = {
        jsonrpc: '2.0',
        method,
        params,
        id,
      };
      ws.current.send(JSON.stringify(request));
    } else {
      console.error('Cannot send message, WebSocket is not open.');
    }
  }, []);

  return { connectionStatus, lastMessage, sendMessage };
};
