import { createServer, type Server } from 'node:http';
import { createApp } from './app.js';

/**
 * Minimal logger contract used by the server bootstrap.
 */
export interface ServerLogger {
  log: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
}

/**
 * Options for configuring the server startup.
 */
export interface StartServerOptions {
  /** Port to listen on (0 for an ephemeral port). */
  port: number;
  /** Logger for diagnostic messages. Defaults to console. */
  logger?: ServerLogger;
  /** Callback invoked when the server fails to start. */
  onError?: (err: Error) => void;
}

/**
 * Parses and validates the PORT environment variable.
 *
 * @param portValue - The raw port value from environment.
 * @returns A valid port number.
 * @throws {Error} When the port is invalid.
 */
export function parsePort(portValue: string | undefined): number {
  if (portValue === undefined) {
    return 3000;
  }

  const trimmed = portValue.trim();
  if (trimmed === '') {
    throw new Error('Invalid PORT environment variable: empty value');
  }

  // Only allow plain integer strings (no hex, scientific notation, etc.)
  if (!/^\d+$/.test(trimmed)) {
    throw new Error(`Invalid PORT environment variable: '${portValue}'`);
  }

  const port = parseInt(trimmed, 10);

  if (port < 1 || port > 65535) {
    throw new Error(`Invalid PORT environment variable: '${portValue}'`);
  }

  return port;
}

/**
 * Resolves the port the server is actually bound to.
 *
 * @param server - The listening server.
 * @param fallbackPort - The requested port, used when the address is unknown.
 * @returns The bound port number.
 */
function resolveBoundPort(server: Server, fallbackPort: number): number {
  const address = server.address();
  if (typeof address === 'object' && address !== null) {
    return address.port;
  }
  return fallbackPort;
}

/**
 * Starts the HTTP server on the specified port.
 *
 * The success message is emitted synchronously from the 'listening' handler so
 * that it is observable as soon as the server reports it is listening.
 *
 * @param options - Server startup options including port, logger, and error callback.
 * @returns The created server instance.
 */
export function startServer(options: StartServerOptions): Server {
  const { port, onError } = options;
  const logger: ServerLogger = options.logger ?? console;

  const app = createApp();
  const server = createServer(app);

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      logger.error(`Port ${port} is already in use`);
    } else {
      logger.error('Server error:', err.message);
    }
    if (onError) {
      onError(err);
    }
  });

  // Registered synchronously before listen() so the message is logged in the
  // same tick the server transitions to the listening state.
  server.on('listening', () => {
    const boundPort = resolveBoundPort(server, port);
    logger.log(`Server listening on http://localhost:${boundPort}`);
  });

  server.listen(port);

  return server;
}