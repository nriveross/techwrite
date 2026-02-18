import 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: 'admin' | 'quality_manager' | 'operator' | 'auditor';
      companyId: string;
      name?: string | null;
      email?: string | null;
    };
  }
}
