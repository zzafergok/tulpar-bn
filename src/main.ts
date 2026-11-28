import { startTracing } from '@core/observability/tracing.js';

// Load OpenTelemetry SDK before importing application modules
startTracing();

const { buildApp } = await import('./app.js');
const { startServer } = await import('./server.js');

const app = await buildApp();
await startServer(app);
