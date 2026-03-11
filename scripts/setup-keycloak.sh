#!/bin/bash
# Script to setup Keycloak realm and client

KEYCLOAK_URL="http://localhost:8081"
ADMIN_USER="admin"
ADMIN_PASS="admin"
REALM_NAME="collector-realm"
CLIENT_ID="collector-app"

echo "Getting admin token..."
TOKEN=$(curl -s -X POST "$KEYCLOAK_URL/realms/master/protocol/openid-connect/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=$ADMIN_USER" \
  -d "password=$ADMIN_PASS" \
  -d "grant_type=password" \
  -d "client_id=admin-cli" | sed 's/.*"access_token":"\([^"]*\)".*/\1/')

if [ -z "$TOKEN" ]; then
  echo "Failed to get token"
  exit 1
fi

echo "Token obtained successfully"

echo "Creating realm '$REALM_NAME'..."
curl -s -X POST "$KEYCLOAK_URL/admin/realms" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "realm": "'$REALM_NAME'",
    "enabled": true,
    "registrationAllowed": true,
    "registrationEmailAsUsername": true,
    "loginWithEmailAllowed": true
  }'

echo ""
echo "Creating client '$CLIENT_ID'..."
curl -s -X POST "$KEYCLOAK_URL/admin/realms/$REALM_NAME/clients" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "clientId": "'$CLIENT_ID'",
    "enabled": true,
    "publicClient": false,
    "clientAuthenticatorType": "client-secret",
    "redirectUris": ["http://localhost:3000/*"],
    "webOrigins": ["http://localhost:3000"],
    "standardFlowEnabled": true,
    "directAccessGrantsEnabled": true,
    "protocol": "openid-connect"
  }'

echo ""
echo "Getting client UUID..."
CLIENT_UUID=$(curl -s "$KEYCLOAK_URL/admin/realms/$REALM_NAME/clients?clientId=$CLIENT_ID" \
  -H "Authorization: Bearer $TOKEN" | sed 's/.*"id":"\([^"]*\)".*/\1/')

echo "Client UUID: $CLIENT_UUID"

echo "Getting client secret..."
SECRET=$(curl -s "$KEYCLOAK_URL/admin/realms/$REALM_NAME/clients/$CLIENT_UUID/client-secret" \
  -H "Authorization: Bearer $TOKEN" | sed 's/.*"value":"\([^"]*\)".*/\1/')

echo ""
echo "=========================================="
echo "Keycloak setup complete!"
echo "=========================================="
echo "Realm: $REALM_NAME"
echo "Client ID: $CLIENT_ID"
echo "Client Secret: $SECRET"
echo ""
echo "Add these to your .env file:"
echo "KEYCLOAK_CLIENT_ID=$CLIENT_ID"
echo "KEYCLOAK_CLIENT_SECRET=$SECRET"
echo "NEXTAUTH_SECRET=your-nextauth-secret"
echo "NEXTAUTH_URL=http://localhost:3000"
echo ""
echo "Access Keycloak admin: $KEYCLOAK_URL"
echo "Credentials: $ADMIN_USER / $ADMIN_PASS"
