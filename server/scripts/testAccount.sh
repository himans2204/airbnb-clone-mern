#!/bin/bash
# Checks the account API. The server must be running on port 5001 (npm run dev in another terminal).
# Creates three test users.

AUTH=http://localhost:5001/api/auth
STAMP=$(date +%s)
JSON_HEADER="Content-Type: application/json"

EMAIL="account$STAMP@example.com"
NEW_EMAIL="renamed$STAMP@example.com"
OTHER_EMAIL="accountother$STAMP@example.com"

request() {
  RESPONSE=$(curl -s -w "\n%{http_code}" "$@")
  CODE=$(echo "$RESPONSE" | tail -n 1)
  BODY=$(echo "$RESPONSE" | sed '$d')
}

check() {
  if [ "$CODE" = "$2" ]; then
    echo "PASS  $1 (status $CODE)"
  else
    echo "FAIL  $1 (expected $2, got $CODE)"
    echo "      server said: $BODY"
  fi
}

contains() {
  if echo "$BODY" | grep -q "$2"; then
    echo "PASS  $1"
  else
    echo "FAIL  $1 (response did not contain: $2)"
    echo "      server said: $BODY"
  fi
}

lacks() {
  if echo "$BODY" | grep -q "$2"; then
    echo "FAIL  $1 (response contained: $2)"
  else
    echo "PASS  $1"
  fi
}

register() {
  request -X POST "$AUTH/register" -H "$JSON_HEADER" -d '{"name":"'"$1"'","email":"'"$2"'","password":"secret123"}'
}

register "Account User" "$EMAIL"
TOKEN=$(echo "$BODY" | sed -E 's/.*"token":"([^"]+)".*/\1/')
register "Other User" "$OTHER_EMAIL"

request -X POST "$AUTH/register" -H "$JSON_HEADER" -d '{"name":"Bad Email","email":"not-an-email","password":"secret123"}'
check "Register with an invalid email" 400

request -X PUT "$AUTH/me" -H "$JSON_HEADER" -H "Authorization: Bearer $TOKEN" -d '{"name":"Changed Name"}'
check "Change the name" 200
contains "The new name is returned" '"name":"Changed Name"'
lacks "The password is not returned" "password"

request -X PUT "$AUTH/me" -H "$JSON_HEADER" -H "Authorization: Bearer $TOKEN" -d '{"name":"Changed Name","role":"host"}'
check "Sending a role is accepted but ignored" 200
contains "The role is unchanged" '"role":"guest"'

request -X PUT "$AUTH/me" -H "$JSON_HEADER" -H "Authorization: Bearer $TOKEN" -d '{"email":"'"$NEW_EMAIL"'"}'
check "Change the email" 200
contains "The new email is returned" "$NEW_EMAIL"

request -X POST "$AUTH/login" -H "$JSON_HEADER" -d '{"email":"'"$NEW_EMAIL"'","password":"secret123"}'
check "Log in with the new email" 200

request -X POST "$AUTH/login" -H "$JSON_HEADER" -d '{"email":"'"$EMAIL"'","password":"secret123"}'
check "The old email no longer works" 401

request -X PUT "$AUTH/me" -H "$JSON_HEADER" -H "Authorization: Bearer $TOKEN" -d '{"email":"'"$OTHER_EMAIL"'"}'
check "An email used by someone else is refused" 400

request -X PUT "$AUTH/me" -H "$JSON_HEADER" -H "Authorization: Bearer $TOKEN" -d '{"email":"not-an-email"}'
check "An invalid email is refused" 400

request -X PUT "$AUTH/me" -H "$JSON_HEADER" -H "Authorization: Bearer $TOKEN" -d '{"name":"   "}'
check "An empty name is refused" 400

request -X PUT "$AUTH/me" -H "$JSON_HEADER" -H "Authorization: Bearer $TOKEN" -d '{"name":{"a":1}}'
check "A name that is not text is refused" 400

request -X PUT "$AUTH/me" -H "$JSON_HEADER" -H "Authorization: Bearer $TOKEN" -d '{}'
check "Nothing to update is refused" 400

request -X PUT "$AUTH/me" -H "$JSON_HEADER" -d '{"name":"No Token"}'
check "Changing the name without logging in" 401

request -X PUT "$AUTH/password" -H "$JSON_HEADER" -H "Authorization: Bearer $TOKEN" -d '{"currentPassword":"wrongpass","newPassword":"newsecret456"}'
check "Wrong current password" 400

request -X PUT "$AUTH/password" -H "$JSON_HEADER" -H "Authorization: Bearer $TOKEN" -d '{"currentPassword":"secret123","newPassword":"abc"}'
check "New password too short" 400

request -X PUT "$AUTH/password" -H "$JSON_HEADER" -H "Authorization: Bearer $TOKEN" -d '{"currentPassword":"secret123","newPassword":"secret123"}'
check "New password the same as the old one" 400

request -X PUT "$AUTH/password" -H "$JSON_HEADER" -d '{"currentPassword":"secret123","newPassword":"newsecret456"}'
check "Changing the password without logging in" 401

request -X PUT "$AUTH/password" -H "$JSON_HEADER" -H "Authorization: Bearer $TOKEN" -d '{"currentPassword":"secret123","newPassword":"newsecret456"}'
check "Change the password" 200

request -X POST "$AUTH/login" -H "$JSON_HEADER" -d '{"email":"'"$NEW_EMAIL"'","password":"secret123"}'
check "The old password no longer works" 401

request -X POST "$AUTH/login" -H "$JSON_HEADER" -d '{"email":"'"$NEW_EMAIL"'","password":"newsecret456"}'
check "Log in with the new password" 200
