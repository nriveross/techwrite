import { NextRequest } from 'next/server';

export type DemoAuth = { userId: string; companyId: string; role: 'admin' | 'quality_manager' | 'operator' | 'auditor'; siteId?: string };

export function requireDemoAuth(request: NextRequest): DemoAuth {
  const raw = request.headers.get('x-demo-auth');
  if (!raw) {
    throw new Error('Unauthorized. Missing x-demo-auth header.');
  }
  return JSON.parse(raw) as DemoAuth;
}

export function canWrite(role: DemoAuth['role']) {
  return role !== 'auditor';
}
