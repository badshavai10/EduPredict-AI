import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import supabaseAdmin from './supabase-admin';

export const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/login',
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email) return null;

        try {
          const { data: user } = await supabaseAdmin
            .from('users')
            .select('*')
            .eq('email', credentials.email)
            .single();

          if (user) {
            return {
              id: user.id,
              name: user.name,
              email: user.email,
              role: user.role,
            };
          }
        } catch {
          // Fall through to default credentials
        }

        // Demo / Institutional credentials support
        if (credentials.email === 'student@edupredict.ai') {
          return {
            id: 'usr-student-261',
            name: 'Marcus Vance',
            email: 'student@edupredict.ai',
            role: 'STUDENT',
            studentId: '261-33-435',
            studentCode: '261-33-435',
          };
        }

        if (
          credentials.email === 'advisor@edupredict.ai' ||
          credentials.email === 'thorne@university.edu'
        ) {
          return {
            id: 'usr-advisor-1',
            name: 'Dr. Aris Thorne',
            email: credentials.email,
            role: 'ADVISOR',
          };
        }

        if (
          credentials.email === 'chairman@edupredict.ai' ||
          credentials.email === 'chair@university.edu'
        ) {
          return {
            id: 'usr-chair-1',
            name: 'Prof. Julian Ross',
            email: credentials.email,
            role: 'CHAIRMAN',
          };
        }

        if (
          credentials.email === 'faculty@edupredict.ai' ||
          credentials.email === 'admin@university.edu'
        ) {
          return {
            id: 'usr-faculty-1',
            name: 'Sandra Phillips',
            email: credentials.email,
            role: 'FACULTY',
          };
        }

        return null;
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.sub;
        (session.user as any).role = token.role;
        (session.user as any).studentId = token.studentId;
        (session.user as any).studentCode = token.studentCode;
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.studentId = (user as any).studentId;
        token.studentCode = (user as any).studentCode;
      }
      return token;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || 'thesis-project-jwt-secret-key-edupredict',
};

export default authOptions;
