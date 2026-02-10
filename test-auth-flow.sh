#!/bin/bash

API_URL="http://localhost:8080"

echo "🔐 Registering new user..."
REGISTER_RESPONSE=$(curl -s -X POST "$API_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"username":"flowuser","email":"flowuser@mail.com","password":"Test@1234"}')

echo "$REGISTER_RESPONSE"

echo "🔑 Logging in..."
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"flowuser","password":"Test@1234"}')

ACCESS_TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.access_token')
REFRESH_TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.refresh_token')

echo "Access Token received"
echo "Refresh Token received"

echo "👤 Accessing protected profile..."
curl -s -X GET "$API_URL/api/profile" \
  -H "Authorization: Bearer $ACCESS_TOKEN"

echo ""
echo "🔄 Refreshing access token..."
REFRESH_RESPONSE=$(curl -s -X POST "$API_URL/auth/refresh" \
  -H "Content-Type: application/json" \
  -d "{\"refresh_token\":\"$REFRESH_TOKEN\"}")

NEW_ACCESS_TOKEN=$(echo "$REFRESH_RESPONSE" | jq -r '.access_token')

echo "New access token received"

echo "🚪 Logging out..."
curl -s -X POST "$API_URL/auth/logout" \
  -H "Content-Type: application/json" \
  -d "{\"refresh_token\":\"$REFRESH_TOKEN\"}"

echo ""
echo "✅ Authentication flow completed successfully"
