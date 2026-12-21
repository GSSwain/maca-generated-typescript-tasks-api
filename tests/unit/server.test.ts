import { describe, it, expect, afterEach, vi } from 'vitest';
import { createServer, type Server } from 'node:http';
import { parsePort, startServer } from '../../src/server.js';

/** Resolve once the given server is listening (or immediately if already listening). */
function waitForListening(server: Server): Promise<void> {
  return new Promise<void>((resolve) => {
    if (server.listening) {
      resolve();
      return;
    }
    server.once('listening', () => resolve());
  });
}

/** Best-effort close that never throws, used for deterministic teardown. */
function closeQuietly(server: Server | undefined): Promise<void> {
  return new Promise<void>((resolve) => {
    if (!server) {
      resolve();
      return;
    }
    if (!server.listening) {
      resolve();
      return;
    }
    server.close(() => resolve());
  });
}

describe('parsePort', () => {
  it('defaults to 3000 when PORT is unset', () => {
    expect(parsePort(undefined)).toBe(3000);
  });

  it('parses a valid PORT value', () => {
    expect(parsePort('8080')).toBe(8080);
  });

  it('accepts the lower bound of the valid range', () => {
    expect(parsePort('1')).toBe(1);
  });

  it('accepts the upper bound of the valid range', () => {
    expect(parsePort('65535')).toBe(65535);
  });

  it('trims whitespace around the value', () => {
    expect(parsePort(' 3000 ')).toBe(3000);
  });

  it('throws for an empty value', () => {
    expect(() => parsePort('')).toThrow(/Invalid PORT environment variable/);
  });

  it('throws for a whitespace-only value', () => {
    expect(() => parsePort('   ')).toThrow(/Invalid PORT environment variable/);
  });

  it('throws for a non-numeric value', () => {
    expect(() => parsePort('abc')).toThrow(/Invalid PORT environment variable/);
  });

  it('throws for zero', () => {
    expect(() => parsePort('0')).toThrow(/Invalid PORT environment variable/);
  });

  it('throws for a value above the valid range', () => {
    expect(() => parsePort('70000')).toThrow(/Invalid PORT environment variable/);
  });

  it('throws for a non-integer value', () => {
    expect(() => parsePort('30.5')).toThrow(/Invalid PORT environment variable/);
  });

  it('throws for a hex literal', () => {
    expect(() => parsePort('0x10')).toThrow(/Invalid PORT environment variable/);
  });

  it('throws for scientific notation', () => {
    expect(() => parsePort('1e3')).toThrow(/Invalid PORT environment variable/);
  });

  it('throws for a negative value', () => {
    expect(() => parsePort('-1')).toThrow(/Invalid PORT environment variable/);
  });

  it('throws for a value with a leading plus sign', () => {
    expect(() => parsePort('+3000')).toThrow(/Invalid PORT environment variable/);
  });
});

describe('startServer', () => {
  const servers: Server[] = [];

  afterEach(async () => {
    // Close every socket created by this test so nothing leaks between tests.
    while (servers.length > 0) {
      const server = servers.pop();
      await closeQuietly(server);
    }
    vi.restoreAllMocks();
  });

  it('starts the server on an ephemeral port and returns a listening Server', async () => {
    // Port 0 lets the OS assign an available ephemeral port.
    const server = startServer({ port: 0 });
    servers.push(server);

    await waitForListening(server);

    expect(server.listening).toBe(true);

    const address = server.address();
    expect(address).not.toBeNull();
    // When listening on a TCP port, address() returns a SocketAddress object.
    expect(typeof (address as { port: number }).port).toBe('number');
    expect((address as { port: number }).port).toBeGreaterThan(0);
  });

  it('serves the health endpoint on the assigned ephemeral port', async () => {
    const server = startServer({ port: 0, logger: { log: () => {}, error: () => {} } });
    servers.push(server);

    await waitForListening(server);

    const address = server.address();
    expect(address).not.toBeNull();
    const port = (address as { port: number }).port;

    const response = await fetch(`http://127.0.0.1:${port}/health`);
    const body = (await response.json()) as { status?: string };

    expect(response.status).toBe(200);
    expect(body.status).toBe('ok');
  });

  it('emits an error event when the port is already in use', async () => {
    // Occupy a port with a plain http server (no Express involved).
    const blocker = createServer((_req, res) => {
      res.statusCode = 200;
      res.end('occupied');
    });
    servers.push(blocker);

    await new Promise<void>((resolve) => blocker.listen(0, resolve));

    const blockerAddress = blocker.address();
    expect(blockerAddress).not.toBeNull();
    const occupiedPort = (blockerAddress as { port: number }).port;
    expect(occupiedPort).toBeGreaterThan(0);

    // Create a mock logger to capture error output
    const mockLogger = {
      log: vi.fn(),
      error: vi.fn(),
    };

    // Create an onError callback to verify it's invoked
    const onError = vi.fn();

    // The contending server must surface the failure as an 'error' event.
    const contending = startServer({
      port: occupiedPort,
      logger: mockLogger,
      onError,
    });
    servers.push(contending);

    // Race between 'error' and 'listening' to fail fast instead of timing out.
    const outcome = await new Promise<
      { kind: 'error'; err: Error } | { kind: 'listening' }
    >((resolve) => {
      contending.once('error', (err: Error) => resolve({ kind: 'error', err }));
      contending.once('listening', () => resolve({ kind: 'listening' }));
    });

    expect(outcome.kind).toBe('error');
    if (outcome.kind === 'error') {
      expect(outcome.err.message).toMatch(/EADDRINUSE|address already in use/i);
    }

    // Verify the logger was called with the appropriate message
    expect(mockLogger.error).toHaveBeenCalledWith(
      expect.stringContaining('already in use')
    );

    // Verify the onError callback was invoked
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(expect.any(Error));
  });

  it('invokes onError callback on bind failure', async () => {
    const blocker = createServer((_req, res) => {
      res.statusCode = 200;
      res.end('occupied');
    });
    servers.push(blocker);

    await new Promise<void>((resolve) => blocker.listen(0, resolve));

    const blockerAddress = blocker.address();
    expect(blockerAddress).not.toBeNull();
    const occupiedPort = (blockerAddress as { port: number }).port;

    const onError = vi.fn();

    const contending = startServer({
      port: occupiedPort,
      logger: { log: () => {}, error: () => {} },
      onError,
    });
    servers.push(contending);

    await new Promise<void>((resolve) => {
      contending.once('error', () => resolve());
    });

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(expect.any(Error));
  });

  it('logs the listening message on successful start', async () => {
    const mockLogger = {
      log: vi.fn(),
      error: vi.fn(),
    };

    const server = startServer({ port: 0, logger: mockLogger });
    servers.push(server);

    // Wait for the server to be listening AND give the event loop a tick
    // to ensure the 'listening' handler has fired.
    await waitForListening(server);
    // Allow any pending microtasks/macrotasks to flush
    await new Promise<void>((resolve) => setTimeout(resolve, 50));

    expect(mockLogger.log).toHaveBeenCalledWith(
      expect.stringContaining('Server listening on http://localhost:')
    );
    expect(mockLogger.error).not.toHaveBeenCalled();
  });
});