import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { connectDB } from './db';
import User from './models/User';
import bcrypt from 'bcryptjs';
import { userLoginSchema } from './validation';
import logger from './logger.js';

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        try {
          // Validate input
          const validatedFields = userLoginSchema.safeParse(credentials);
          if (!validatedFields.success) {
            logger.warn('Invalid login attempt with malformed credentials', {
              errors: validatedFields.error.issues
            });
            return null;
          }

          const { email, password } = validatedFields.data;

          await connectDB();
          const user = await User.findOne({ 
            email: email.toLowerCase().trim() 
          }).select('+password'); // Explicitly select password field

          if (!user) {
            logger.warn('Login attempt with non-existent email', { email });
            return null;
          }

          const isValidPassword = await bcrypt.compare(password, user.password);
          if (!isValidPassword) {
            logger.warn('Invalid password attempt', { 
              email,
              userId: user._id.toString()
            });
            return null;
          }

          // Log successful login
          logger.logAuth('login_success', user, {
            loginMethod: 'credentials'
          });

          return {
            id: user._id.toString(),
            email: user.email,
            name: user.name,
            role: user.role,
            phone: user.phone,
          };
        } catch (error) {
          logger.logError(error, {
            context: 'user_authentication',
            email: credentials?.email
          });
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.name = user.name;
        token.email = user.email;
        token.phone = user.phone;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub;
        session.user.role = token.role;
        session.user.name = token.name;
        session.user.email = token.email;
        session.user.phone = token.phone;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Allows relative callback URLs
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      // Allows callback URLs on the same origin
      else if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },
    async signIn({ user, account, profile }) {
      // Additional sign-in validation can be added here
      // For example: check if user account is active, not banned, etc.
      if (!user?.email) {
        logger.error('Sign-in attempt without email', {
          account: account?.provider,
          userId: user?.id
        });
        return false;
      }
      
      logger.logAuth('sign_in_callback', user, {
        provider: account?.provider,
        accountId: account?.id
      });
      
      return true;
    },
  },
  pages: {
    signIn: '/login',
    signUp: '/sign-up',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 24 * 60 * 60, // 24 hours
  },
  jwt: {
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
});
