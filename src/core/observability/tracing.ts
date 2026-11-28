import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { config } from '@config/index.js';

let sdk: NodeSDK | null = null;

export function startTracing(): void {
  if (!config.observability.otelEnabled || sdk) {
    return;
  }

  sdk = new NodeSDK({
    serviceName: config.observability.otelServiceName,
    instrumentations: [getNodeAutoInstrumentations()],
  });
  sdk.start();
}

export async function stopTracing(): Promise<void> {
  if (sdk) {
    await sdk.shutdown();
    sdk = null;
  }
}
