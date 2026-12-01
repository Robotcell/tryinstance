"use client";

import { useEffect, useRef, useState, useCallback } from 'react';
import { logger } from '@/lib/logger';

export interface SalesChatStreamEvent {
  type: 'CONNECTED' | 'PING' | 'NEW_MESSAGE' | 'CONVERSATION_UPDATED' | 'MESSAGE_STATUS' | 'BULK_UPDATED';
  companyId: string;
  conversationId?: string;
  conversationIds?: string[];
  action?: string;
  assignedToUserId?: string | null;
  message?: any;
  conversation?: any;
  patch?: Record<string, any>;
  timestamp?: number;
}

export type RealtimeStatus = 'connected' | 'connecting' | 'disconnected';

interface UseSalesChatRealtimeOptions {
  enabled?: boolean;
  onEvent?: (event: SalesChatStreamEvent) => void;
}

const HEARTBEAT_TIMEOUT_MS = 45000;
const INITIAL_RETRY_DELAY_MS = 1000;
const MAX_RETRY_DELAY_MS = 15000;

export function useSalesChatRealtime({
  enabled = true,
  onEvent,
}: UseSalesChatRealtimeOptions = {}) {
  const [status, setStatus] = useState<RealtimeStatus>('connecting');
  const eventSourceRef = useRef<EventSource | null>(null);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const heartbeatWatchdogRef = useRef<NodeJS.Timeout | null>(null);
  const retryDelayRef = useRef<number>(INITIAL_RETRY_DELAY_MS);
  const onEventRef = useRef(onEvent);

  useEffect(() => {
    onEventRef.current = onEvent;
  }, [onEvent]);

  const resetHeartbeatWatchdog = useCallback(() => {
    if (heartbeatWatchdogRef.current) {
      clearTimeout(heartbeatWatchdogRef.current);
    }
    heartbeatWatchdogRef.current = setTimeout(() => {
      logger.warn('[SalesChatRealtime] Heartbeat timed out, reconnecting...');
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      setStatus('connecting');
      connect();
    }, HEARTBEAT_TIMEOUT_MS);
  }, []);

  const connect = useCallback(() => {
    if (!enabled || typeof window === 'undefined') return;

    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    try {
      setStatus('connecting');
      const es = new EventSource('/api/sales-chat/stream', { withCredentials: true });
      eventSourceRef.current = es;

      es.onopen = () => {
        setStatus('connected');
        retryDelayRef.current = INITIAL_RETRY_DELAY_MS;
        resetHeartbeatWatchdog();
      };

      es.onmessage = (e) => {
        resetHeartbeatWatchdog();
        try {
          if (!e.data) return;
          const data: SalesChatStreamEvent = JSON.parse(e.data);
          if (data.type === 'PING') return;
          if (data.type === 'CONNECTED') {
            setStatus('connected');
            return;
          }
          if (onEventRef.current) {
            onEventRef.current(data);
          }
        } catch (parseErr) {
          logger.warn('[SalesChatRealtime] Failed to parse SSE event data:', parseErr);
        }
      };

      es.onerror = () => {
        setStatus('disconnected');
        if (eventSourceRef.current) {
          eventSourceRef.current.close();
          eventSourceRef.current = null;
        }

        if (retryTimeoutRef.current) {
          clearTimeout(retryTimeoutRef.current);
        }

        const delay = Math.min(
          retryDelayRef.current * 1.5 + Math.random() * 500,
          MAX_RETRY_DELAY_MS,
        );
        retryDelayRef.current = delay;

        retryTimeoutRef.current = setTimeout(() => {
          connect();
        }, delay);
      };
    } catch (err) {
      setStatus('disconnected');
      logger.error('[SalesChatRealtime] Connection error:', err);
    }
  }, [enabled, resetHeartbeatWatchdog]);

  useEffect(() => {
    if (!enabled) {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      setStatus('disconnected');
      return;
    }

    connect();

    return () => {
      if (retryTimeoutRef.current) clearTimeout(retryTimeoutRef.current);
      if (heartbeatWatchdogRef.current) clearTimeout(heartbeatWatchdogRef.current);
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, [enabled, connect]);

  return {
    status,
    isConnected: status === 'connected',
    reconnect: connect,
  };
}
