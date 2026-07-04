import '@testing-library/jest-dom';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from './mocks/server';

// Give happy-dom a real origin so axios can resolve relative URLs on XHR retry
// (axiosClient retries use the original config.url which is e.g. '/api/auth/me').
// Without an origin, new URL('/api/auth/me') throws "Invalid URL".
if (typeof window !== 'undefined' && (window as any).happyDOM) {
  (window as any).happyDOM.setURL('http://localhost:5173');
}

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
