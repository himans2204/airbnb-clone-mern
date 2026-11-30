#!/bin/bash
# Checks the booking API. The server must be running on port 5001 (npm run dev in another terminal).
# Creates one host, two guests and one property with bookings, and deletes the property at the end.

AUTH=http://localhost:5001/api/auth
PROPERTIES=http://localhost:5001/api/properties
BOOKINGS=http://localhost:5001/api/bookings
STAMP=$(date +%s)
JSON_HEADER="Content-Type: application/json"
TITLE="Booking Test Cottage $STAMP"

HOST_BODY='{"name":"Booking Host","email":"bookhost'"$STAMP"'@example.com","password":"secret123","role":"host"}'
GUEST_BODY='{"name":"First Guest","email":"bookguest'"$STAMP"'@example.com","password":"secret123","role":"guest"}'
OTHER_BODY='{"name":"Second Guest","email":"bookother'"$STAMP"'@example.com","password":"secret123","role":"guest"}'
STRANGER_BODY='{"name":"Stranger","email":"bookstranger'"$STAMP"'@example.com","password":"secret123","role":"guest"}'
PROPERTY_BODY='{"title":"'"$TITLE"'","description":"A cottage used for the booking test.","location":"Booking City '"$STAMP"'","propertyType":"Cottage","pricePerNight":1000,"maxGuests":2}'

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

get_token() {
  echo "$BODY" | sed -E 's/.*"token":"([^"]+)".*/\1/'
}

get_id() {
  echo "$BODY" | sed -E 's/.*"_id":"([^"]+)".*/\1/'
}

book() {
  # book TOKEN PROPERTY_ID CHECKIN CHECKOUT GUESTS
  request -X POST "$BOOKINGS" -H "$JSON_HEADER" -H "Authorization: Bearer $1" \
    -d '{"propertyId":"'"$2"'","checkIn":"'"$3"'","checkOut":"'"$4"'","guests":'"$5"'}'
}

request -X POST "$AUTH/register" -H "$JSON_HEADER" -d "$HOST_BODY"
HOST_TOKEN=$(get_token)
request -X POST "$AUTH/register" -H "$JSON_HEADER" -d "$GUEST_BODY"
GUEST_TOKEN=$(get_token)
request -X POST "$AUTH/register" -H "$JSON_HEADER" -d "$OTHER_BODY"
OTHER_TOKEN=$(get_token)
request -X POST "$AUTH/register" -H "$JSON_HEADER" -d "$STRANGER_BODY"
STRANGER_TOKEN=$(get_token)

request -X POST "$PROPERTIES" -H "$JSON_HEADER" -H "Authorization: Bearer $HOST_TOKEN" -d "$PROPERTY_BODY"
check "Test property created" 201
PROPERTY_ID=$(get_id)

book "$GUEST_TOKEN" "$PROPERTY_ID" 2030-03-10 2030-03-13 2
check "Guest books 3 nights" 201
contains "Total price is 3 nights x 1000" '"totalPrice":3000'
contains "Booking is confirmed straight away" '"status":"confirmed"'
BOOKING_ID=$(get_id)

book "$OTHER_TOKEN" "$PROPERTY_ID" 2030-03-12 2030-03-15 1
check "Overlapping dates are refused" 409

book "$OTHER_TOKEN" "$PROPERTY_ID" 2030-03-13 2030-03-15 1
check "Checking in on the day the other booking ends" 201
SECOND_ID=$(get_id)

book "$OTHER_TOKEN" "$PROPERTY_ID" 2030-03-08 2030-03-10 1
check "Checking out on the day the other booking starts" 201
THIRD_ID=$(get_id)

request -X POST "$BOOKINGS" -H "$JSON_HEADER" -d '{"propertyId":"'"$PROPERTY_ID"'","checkIn":"2030-05-01","checkOut":"2030-05-03","guests":1}'
check "Booking without logging in" 401

book "$GUEST_TOKEN" "$PROPERTY_ID" 2030-06-01 2030-06-03 3
check "More guests than the property allows" 400

book "$HOST_TOKEN" "$PROPERTY_ID" 2030-06-01 2030-06-03 1
check "A host cannot book their own property" 400

book "$GUEST_TOKEN" "$PROPERTY_ID" 2020-06-01 2020-06-03 1
check "Dates in the past" 400

book "$GUEST_TOKEN" "$PROPERTY_ID" 2030-06-05 2030-06-03 1
check "Check-out before check-in" 400

book "$GUEST_TOKEN" "$PROPERTY_ID" 2030-02-31 2030-03-02 1
check "A date that does not exist" 400

book "$GUEST_TOKEN" "not-a-real-id" 2030-06-01 2030-06-03 1
check "Unknown property id" 404

request -X POST "$BOOKINGS" -H "$JSON_HEADER" -H "Authorization: Bearer $GUEST_TOKEN" -d '{"propertyId":"'"$PROPERTY_ID"'"}'
check "Missing dates" 400

request "$BOOKINGS/mine" -H "Authorization: Bearer $GUEST_TOKEN"
check "Guest lists their bookings" 200
contains "My bookings shows the property" "$TITLE"

request "$BOOKINGS/host" -H "Authorization: Bearer $HOST_TOKEN"
check "Host lists bookings on their properties" 200
contains "Host list shows the guest's name" "First Guest"

request "$BOOKINGS/host" -H "Authorization: Bearer $GUEST_TOKEN"
check "A guest cannot use the host list" 403

request -G "$PROPERTIES" --data-urlencode "location=$STAMP" --data-urlencode "checkIn=2030-03-11" --data-urlencode "checkOut=2030-03-12"
lacks "Search hides the booked property for those dates" "$TITLE"

request -G "$PROPERTIES" --data-urlencode "location=$STAMP" --data-urlencode "checkIn=2030-04-01" --data-urlencode "checkOut=2030-04-02"
contains "Search shows the property for free dates" "$TITLE"

request -X PATCH "$BOOKINGS/$BOOKING_ID/cancel" -H "Authorization: Bearer $STRANGER_TOKEN"
check "Someone else cannot cancel the booking" 403

request -X PATCH "$BOOKINGS/$BOOKING_ID/cancel" -H "Authorization: Bearer $GUEST_TOKEN"
check "Guest cancels their booking" 200
contains "The booking is marked cancelled" '"status":"cancelled"'

request -X PATCH "$BOOKINGS/$BOOKING_ID/cancel" -H "Authorization: Bearer $GUEST_TOKEN"
check "Cancelling twice" 400

book "$STRANGER_TOKEN" "$PROPERTY_ID" 2030-03-11 2030-03-12 1
check "Dates are free again after the cancellation" 201
FOURTH_ID=$(get_id)

request -X DELETE "$PROPERTIES/$PROPERTY_ID" -H "Authorization: Bearer $HOST_TOKEN"
check "Property with upcoming bookings cannot be deleted" 400

for ID in $SECOND_ID $THIRD_ID $FOURTH_ID; do
  request -X PATCH "$BOOKINGS/$ID/cancel" -H "Authorization: Bearer $HOST_TOKEN"
done
check "Host cancels a guest's booking" 200

request -X DELETE "$PROPERTIES/$PROPERTY_ID" -H "Authorization: Bearer $HOST_TOKEN"
check "Property can be deleted once bookings are cancelled" 200
