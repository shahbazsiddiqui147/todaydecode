import { PrismaAdapter } from "@auth/prisma-adapter";
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { configuredPublicOrigin, toRelativeCallback } from "@/lib/public-origin";

export const authOptions: NextAuthOptions = {
    adapter: PrismaAdapter(prisma) as any,
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email", placeholder: "you@example.com" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    return null;
                }

                const user = await prisma.user.findUnique({
                    where: { email: credentials.email },
                });

                if (!user || !user.password) {
                    return null;
                }

                const isPasswordValid = await bcrypt.compare(
                    credentials.password,
                    user.password
                );

                if (!isPasswordValid) {
                    return null;
                }

                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    isApproved: (user as any).isApproved,
                } as any;
            },
        }),
    ],
    callbacks: {
        async redirect({ url, baseUrl }) {
            const origin = configuredPublicOrigin();
            const fallback = origin || baseUrl;
            if (url.startsWith("/")) return `${fallback}${toRelativeCallback(url)}`;
            try {
                const parsed = new URL(url);
                const path = toRelativeCallback(url, "/");
                if (parsed.origin === fallback || parsed.origin === baseUrl) {
                    return `${fallback}${path}`;
                }
                // Never send the browser to a container bind address.
                return `${fallback}${path}`;
            } catch {
                return fallback;
            }
        },
        async signIn({ user }) {
            if (user && (user as any).isApproved === false) {
                throw new Error("ACCOUNT_PENDING_VERIFICATION");
            }
            return true;
        },
        async jwt({ token, user, trigger, session }) {
            if (user) {
                token.role = (user as any).role;
                token.isApproved = (user as any).isApproved;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                (session.user as any).role = token.role;
                (session.user as any).id = token.sub;
                (session.user as any).isApproved = token.isApproved;
            }
            return session;
        },
    },
    pages: {
        signIn: "/auth/signin/", // Trailing-slash requirement
    },
    // Keep NextAuth redirects on the public origin when the container host is 0.0.0.0.
    // The sign-in form itself uses a relative callback path.
    session: {
        strategy: "jwt",
    },
    secret: process.env.NEXTAUTH_SECRET,
};
