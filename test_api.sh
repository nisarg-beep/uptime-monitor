#!/bin/bash

# Start the server in background (already done)
SERVER_PID=$!
echo "Server started with PID $SERVER_PID"

# Give it a moment to start
sleep 2

# Test 1: Create a service (should return 201)
echo "Testing create service..."
CREATE_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:5000/api/services \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Service","url":"http://example.com","intervalSeconds":60,"failureThreshold":3,"isActive":true}')
echo "Create response code: $CREATE_RESPONSE"
if [ "$CREATE_RESPONSE" -eq 201 ]; then
  echo "✓ Create service test passed"
else
  echo "✗ Create service test failed"
fi

# Test 2: List services (should return 200)
echo "Testing list services..."
LIST_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:5000/api/services)
echo "List response code: $LIST_RESPONSE"
if [ "$LIST_RESPONSE" -eq 200 ]; then
  echo "✓ List services test passed"
else
  echo "✗ List services test failed"
fi

# Test 3: Create service with bad URL (should return 400)
echo "Testing bad URL..."
BAD_URL_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:5000/api/services \
  -H "Content-Type: application/json" \
  -d '{"name":"Bad URL Service","url":"example.com","intervalSeconds":60,"failureThreshold":3,"isActive":true}')
echo "Bad URL response code: $BAD_URL_RESPONSE"
if [ "$BAD_URL_RESPONSE" -eq 400 ]; then
  echo "✓ Bad URL test passed"
else
  echo "✗ Bad URL test failed"
fi

# Test 4: Create service with bad ID (should return 404)
echo "Testing bad ID..."
BAD_ID_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" -X GET http://localhost:5000/api/services/invalid-id
)
echo "Bad ID response code: $BAD_ID_RESPONSE"
if [ "$BAD_ID_RESPONSE" -eq 404 ]; then
  echo "✓ Bad ID test passed"
else
  echo "✗ Bad ID test failed"
fi

# Test 5: Delete a service (should return 200)
echo "Testing delete service..."
DELETE_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" -X DELETE http://localhost:5000/api/services/1
)
echo "Delete response code: $DELETE_RESPONSE"
if [ "$DELETE_RESPONSE" -eq 200 ]; then
  echo "✓ Delete service test passed"
else
  echo "✗ Delete service test failed"
fi

# Stop server
kill $SERVER_PID
echo "Server stopped."