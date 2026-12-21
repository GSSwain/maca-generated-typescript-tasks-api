import { parsePort, startServer } from './server.js';

/**
 * Application entry point.
 * Parses the PORT environment variable and starts the HTTP server.
 */
try {
  const port = parsePort(process.env.PORT);
  const server = startServer({
    port,
    onError: () => {
      process.exit(1);
    },
  });

  // Ensure clean shutdown on SIGTERM/SIGINT.
  // Uses closeAllConnections() (available in Node 18+) to forcibly close
  // any lingering keep-alive sockets, then applies a forced-exit timeout
  // as a safety net in case the close callback never fires.
  const shutdown = () => {
    const forceExit = setTimeout(() => {
      console.error('Forced shutdown after timeout');
      process.exit(1);
    }, 5000);
    forceExit.unref();

    server.closeAllConnections();
    server.close(() => {
      clearTimeout(forceExit);
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
} catch (err) {
  console.error(err instanceof Error ? err.message : 'Failed to start server');
  process.exit(1);
}