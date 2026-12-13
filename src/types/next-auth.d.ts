import type { DefaultSession } from 'next-auth';
import type { AppRole } from '@/lib/auth/permissions';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: AppRole | string;
    } & DefaultSession['user'];
  }

  interface User {
    id: string;
    role?: AppRole | string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    role?: AppRole | string;
  }
}
