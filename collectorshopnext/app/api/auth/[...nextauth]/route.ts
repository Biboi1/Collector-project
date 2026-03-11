import NextAuth from "next-auth";

const handler = NextAuth({
    providers: [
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
        }
    ],
    debug: true,
    callbacks: {
        async jwt({ token, account }) {
            if (account) {
                token.accessToken = account.access_token;
            }
            return token;
        },
        async session({ session, token }) {
            // @ts-ignore
            session.accessToken = token.accessToken;
            return session;
        },
    },
});

export { handler as GET, handler as POST };