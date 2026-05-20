import { NextApiRequest, NextApiResponse } from 'next';

declare const jest: any;

export function createMockRequest({
  method = 'GET',
  body = undefined,
  query = {},
  headers = {},
}: {
  method?: string;
  body?: unknown;
  query?: Record<string, unknown>;
  headers?: Record<string, string>;
}): Partial<NextApiRequest> {
  return {
    method,
    body,
    query,
    headers,
  } as Partial<NextApiRequest>;
}

export function createMockResponse() {
  const res: Partial<NextApiResponse> = {};
  res.status = jest.fn().mockReturnValue(res as NextApiResponse);
  res.json = jest.fn().mockReturnValue(res as NextApiResponse);
  res.setHeader = jest.fn();
  res.end = jest.fn().mockReturnValue(res as NextApiResponse);
  return res as NextApiResponse;
}
