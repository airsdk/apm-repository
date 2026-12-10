import type { NextApiHandler, NextApiRequest, NextApiResponse } from "next";

export interface MockRequestOptions {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  headers?: Record<string, string | undefined>;
  body?: unknown;
}

export interface MockResponseResult<T = any> {
  statusCode: number;
  body: T;
  headers: Record<string, string | string[]>;
  ended: boolean;
}

export function createMockReqRes<T = any>(options: MockRequestOptions = {}) {
  const normalizedHeaders: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(options.headers ?? {})) {
    normalizedHeaders[k.toLowerCase()] = v;
  }

  const req = {
    method: options.method ?? "GET",
    query: options.query ?? {},
    headers: normalizedHeaders,
    body: options.body ?? {},
  } as unknown as NextApiRequest;

  const state: MockResponseResult<T> = {
    statusCode: 200,
    body: undefined as T,
    headers: {},
    ended: false,
  };

  const res = {
    status(code: number) {
      state.statusCode = code;
      return res;
    },
    json(payload: T) {
      state.body = payload;
      state.ended = true;
      return res;
    },
    send(payload: T) {
      state.body = payload;
      state.ended = true;
      return res;
    },
    end(payload?: T) {
      if (payload !== undefined) {
        state.body = payload;
      }
      state.ended = true;
      return res;
    },
    setHeader(name: string, value: string | string[]) {
      state.headers[name.toLowerCase()] = value;
      return res;
    },
    getHeader(name: string) {
      return state.headers[name.toLowerCase()];
    },
  } as unknown as NextApiResponse<T>;

  return { req, res, state };
}

export async function invokeApiHandler<T = any>(
  handler: NextApiHandler,
  options: MockRequestOptions = {}
): Promise<MockResponseResult<T>> {
  const { req, res, state } = createMockReqRes<T>(options);
  await handler(req, res);
  return state;
}
