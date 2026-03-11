import NextAuth from "next-auth";

const handler = NextAuth({
    providers: [
        // Keycloak Provider
        {
            id: "keycloak",
            name: "Keycloak",
            type: "oauth",
            version: "2.0",
            clientId: process.env.KEYCLOAK_CLIENT_ID!,
            clientSecret: process.env.KEYCLOAK_CLIENT_SECRET!,

            authorization: {
                url: "http://localhost:8081/realms/collector-realm/protocol/openid-connect/auth",
                params: { scope: "openid email profile" }
            },

            token: "http://keycloak:8080/realms/collector-realm/protocol/openid-connect/token",
            userinfo: "http://keycloak:8080/realms/collector-realm/protocol/openid-connect/userinfo",
            jwks_endpoint: "http://keycloak:8080/realms/collector-realm/protocol/openid-connect/certs",

            issuer: "http://localhost:8081/realms/collector-realm",
            idToken: true,
            checks: ["pkce", "state"],

            profile(profile) {
                return {
                    id: profile.sub,
                    name: profile.name ?? profile.preferred_username,
                    email: profile.email,
                    image: profile.picture,
                };
            },
        },
        // Auth0 Provider
        {
            id: "auth0",
            name: "Auth0",
            type: "oauth",
            clientId: process.env.AUTH0_CLIENT_ID!,
            clientSecret: process.env.AUTH0_CLIENT_SECRET!,
            wellKnown: `${process.env.AUTH0_ISSUER}/.well-known/openid-configuration`,
            authorization: { params: { scope: "openid email profile" } },
            idToken: true,
            checks: ["pkce", "state"],
            profile(profile) {
                return {
                    id: profile.sub,
                    name: profile.name ?? profile.nickname,
                    email: profile.email,
                    image: profile.picture,
                };
            },
        }
    ],
    pages: {
        signIn: '/auth/signin',
    },
    debug: true,
    callbacks: {
        async jwt({ token, account }) {
            if (account) {
                token.accessToken = account.access_token;
                token.provider = account.provider;
            }
            return token;
        },
        async session({ session, token }) {
            // @ts-ignore
            session.accessToken = token.accessToken;
            // @ts-ignore
            session.provider = token.provider;
            return session;
        },
    },
});

export { handler as GET, handler as POST };