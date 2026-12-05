/**
 * Minimal client for obs-websocket v5, the remote-control server built into
 * OBS Studio 28 and newer (Tools → WebSocket Server Settings). No dependencies:
 * it uses the WebSocket built into Node 22+.
 *
 * Protocol: https://github.com/obsproject/obs-websocket/blob/master/docs/generated/protocol.md
 */
import { createHash, randomUUID } from "node:crypto";

type Json = Record<string, unknown>;

export type ObsClient = {
  call<T extends Json = Json>(requestType: string, requestData?: Json): Promise<T>;
  close(): void;
};

export class ObsError extends Error {
  code: number;
  constructor(message: string, code: number) {
    super(message);
    this.name = "ObsError";
    this.code = code;
  }
}

/** obs-websocket status code for "that scene/source/input doesn't exist". */
export const RESOURCE_NOT_FOUND = 600;

/** The authentication string obs-websocket expects (protocol section "Creating an authentication string"). */
export function obsAuth(password: string, salt: string, challenge: string): string {
  const secret = createHash("sha256")
    .update(password + salt)
    .digest("base64");
  return createHash("sha256")
    .update(secret + challenge)
    .digest("base64");
}

const OP = { Hello: 0, Identify: 1, Identified: 2, Request: 6, RequestResponse: 7 } as const;

const CLOSE_REASONS: Record<number, string> = {
  4009: "OBS rejected the WebSocket password. Check Tools → WebSocket Server Settings → Show Connect Info.",
  4010: "This OBS WebSocket version is too old. Update OBS to version 28 or newer.",
};

export function connectObs(options: {
  url: string;
  password?: string | undefined;
  timeoutMs?: number;
}): Promise<ObsClient> {
  const { url, password, timeoutMs = 5000 } = options;
  return new Promise((resolve, reject) => {
    let identified = false;
    const pending = new Map<
      string,
      { resolve: (d: Json) => void; reject: (e: Error) => void; type: string }
    >();
    const ws = new WebSocket(url);
    const timer = setTimeout(() => {
      ws.close();
      reject(
        new Error(
          `Timed out connecting to OBS at ${url}. Is OBS open with the WebSocket server enabled?`,
        ),
      );
    }, timeoutMs);

    const fail = (error: Error) => {
      clearTimeout(timer);
      for (const p of pending.values()) p.reject(error);
      pending.clear();
      if (!identified) reject(error);
    };

    ws.onerror = () =>
      fail(
        new Error(
          `Couldn't connect to OBS at ${url}. Open OBS and turn on Tools → WebSocket Server Settings → Enable WebSocket server.`,
        ),
      );

    ws.onclose = (event) => {
      fail(
        new Error(CLOSE_REASONS[event.code] ?? `OBS closed the connection (code ${event.code}).`),
      );
    };

    ws.onmessage = (event) => {
      const msg = JSON.parse(String(event.data)) as { op: number; d: Json };
      if (msg.op === OP.Hello) {
        const auth = msg.d["authentication"] as { challenge: string; salt: string } | undefined;
        if (auth && !password) {
          ws.close();
          fail(
            new Error(
              "OBS asks for a WebSocket password. Set OBS_WEBSOCKET_PASSWORD in .env.local (see Tools → WebSocket Server Settings → Show Connect Info).",
            ),
          );
          return;
        }
        const identify: Json = { rpcVersion: 1, eventSubscriptions: 0 };
        if (auth && password)
          identify["authentication"] = obsAuth(password, auth.salt, auth.challenge);
        ws.send(JSON.stringify({ op: OP.Identify, d: identify }));
      } else if (msg.op === OP.Identified) {
        identified = true;
        clearTimeout(timer);
        resolve({
          call: <T extends Json = Json>(requestType: string, requestData?: Json) =>
            new Promise<T>((res, rej) => {
              const requestId = randomUUID();
              pending.set(requestId, {
                resolve: res as (d: Json) => void,
                reject: rej,
                type: requestType,
              });
              ws.send(
                JSON.stringify({ op: OP.Request, d: { requestType, requestId, requestData } }),
              );
            }),
          close: () => {
            ws.onclose = null;
            ws.close();
          },
        });
      } else if (msg.op === OP.RequestResponse) {
        const id = msg.d["requestId"] as string;
        const p = pending.get(id);
        if (!p) return;
        pending.delete(id);
        const status = msg.d["requestStatus"] as {
          result: boolean;
          code: number;
          comment?: string;
        };
        if (status.result) p.resolve((msg.d["responseData"] as Json | undefined) ?? {});
        else
          p.reject(
            new ObsError(
              `${p.type} failed: ${status.comment ?? `code ${status.code}`}`,
              status.code,
            ),
          );
      }
    };
  });
}
