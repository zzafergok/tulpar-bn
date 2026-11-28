import { EventEmitter } from 'node:events';
import { logger } from '@core/logger/logger.js';

export type DomainEventHandler<TPayload = unknown> = (payload: TPayload) => void | Promise<void>;

export class EventBus {
  private readonly emitter = new EventEmitter({ captureRejections: true });

  emit<TPayload>(event: string, payload: TPayload): void {
    this.emitter.emit(event, payload);
  }

  on<TPayload>(event: string, handler: DomainEventHandler<TPayload>): () => void {
    const wrapped = (payload: TPayload) => {
      Promise.resolve(handler(payload)).catch((err) => {
        logger.error({ event, err }, 'Unhandled domain event listener error');
      });
    };
    this.emitter.on(event, wrapped);
    return () => {
      this.emitter.off(event, wrapped);
    };
  }
}
