import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";

function getAdminEmail() {
  return (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
}

export function isAdminEmail(email) {
  if (!email) {
    return false;
  }

  return email.toLowerCase() === getAdminEmail();
}

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    CredentialsProvider({
      name: "Admin access",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const adminEmail = getAdminEmail();
        const adminPassword = process.env.ADMIN_PASSWORD || "";
        const email = credentials?.email?.trim().toLowerCase() || "";
        const password = credentials?.password || "";

        if (!adminEmail || !adminPassword) {
          return null;
        }

        if (email !== adminEmail || password !== adminPassword) {
          return null;
        }

        return {
          id: "admin",
          name: "Administrator",
          email: adminEmail,
          role: "admin",
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, account, profile, user }) {
      if (account?.provider === "credentials") {
        token.role = "admin";
        token.name = user?.name || "Administrator";
        token.email = user?.email || getAdminEmail();
      } else if (account?.provider === "google" && profile?.email) {
        token.role = "user";
        token.email = profile.email;
      }

      if (!token.role) {
        token.role = isAdminEmail(token.email) ? "admin" : "user";
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role || "user";
        session.user.email = token.email || session.user.email;
        session.user.name = token.name || session.user.name;
      }

      return session;
    },
  },
  pages: {
    signIn: "/",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
