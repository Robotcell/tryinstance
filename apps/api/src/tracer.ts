import * as path from 'path';
import * as dotenv from 'dotenv';

// Preload root and local .env so DD_* env vars are available before tracer initialization
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });
dotenv.config();

import tracer from 'dd-trace';

// Datadog APM tracing initialization
// Activates if DD_API_KEY or DD_TRACE_ENABLED=true is present
if (process.env.DD_TRACE_ENABLED === 'true' || process.env.DD_API_KEY) {
  tracer.init({
    service: process.env.DD_SERVICE || 'instance-api',
    env: process.env.DD_ENV || process.env.NODE_ENV || 'production',
    version: process.env.DD_VERSION || '0.1.0',
    logInjection: true,
  });
}

export default tracer;


