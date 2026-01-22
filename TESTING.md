# Testing Guide

This document contains all the test cases for the AI Support Ticket System.

## Prerequisites

- Docker containers running (`docker-compose up -d`)
- n8n accessible at http://localhost:5678
- Workflows published

## Test Cases

### Test 1: Create Valid Support Ticket ✅

**Command:**
```bash
curl -X POST http://localhost:5678/webhook/support-ticket \
  -H "Content-Type: application/json" \
  -d '{
    "customer_name": "Alice Johnson",
    "customer_email": "alice@example.com",
    "issue_description": "My dashboard is loading very slowly and sometimes times out. This is affecting my daily work."
  }'
```

**Expected Response:**
- Status: 200 OK
- `success: true`
- `ticket_id` with format "TKT-XXXXX-YYYYY"
- `category` (bug/feature/question/other)
- `urgency` (low/medium/high)
- `ai_analysis` with intelligent description
- `next_steps` message

### Test 2: High Urgency Detection 🔥

**Command:**
```bash
curl -X POST http://localhost:5678/webhook/support-ticket \
  -H "Content-Type: application/json" \
  -d '{
    "customer_name": "Bob Smith",
    "customer_email": "bob@company.com",
    "issue_description": "URGENT: Our payment processing is completely down. Customers cannot checkout and we are losing revenue."
  }'
```

**Expected:**
- `urgency: "high"`
- `next_steps: "Our team will contact you within 2 hours"`

### Test 3: Query Existing Ticket ✅

**Command:**
```bash
curl "http://localhost:5678/webhook/support-ticket-query?ticket_id=TKT-XXXXX"
```

**Expected Response:**
- Status: 200 OK
- `success: true`
- Full ticket object with all fields

### Test 4: Query Non-Existent Ticket ❌

**Command:**
```bash
curl "http://localhost:5678/webhook/support-ticket-query?ticket_id=FAKE-12345"
```

**Expected Response:**
- Status: 200 OK (we return 200 even for not found)
- `success: false`
- `error: "Ticket not found"`

### Test 5: Missing Required Fields ❌

**Command:**
```bash
curl -X POST http://localhost:5678/webhook/support-ticket \
  -H "Content-Type: application/json" \
  -d '{
    "customer_name": "David Lee"
  }'
```

**Expected Response:**
- `success: false`
- `error: "Missing required fields"`
- `required_fields` array

### Test 6: Invalid Email ❌

**Command:**
```bash
curl -X POST http://localhost:5678/webhook/support-ticket \
  -H "Content-Type: application/json" \
  -d '{
    "customer_name": "Eve Davis",
    "customer_email": "not-an-email",
    "issue_description": "I need help with something"
  }'
```

**Expected Response:**
- `success: false`
- `error: "Invalid email"`

### Test 7: Short Description ❌

**Command:**
```bash
curl -X POST http://localhost:5678/webhook/support-ticket \
  -H "Content-Type: application/json" \
  -d '{
    "customer_name": "Frank Miller",
    "customer_email": "frank@test.com",
    "issue_description": "Help"
  }'
```

**Expected Response:**
- `success: false`
- `error: "Description too short"`

## Database Verification
```bash
# Connect to database
docker exec -it postgres-n8n psql -U postgres -d tickets

# View all tickets
SELECT ticket_id, customer_name, category, urgency, created_at 
FROM support_tickets 
ORDER BY created_at DESC;

# Count tickets
SELECT COUNT(*) FROM support_tickets;

# Exit
\q
```

## All Tests Passed ✅

- [x] Valid ticket creation
- [x] High-urgency detection
- [x] Query existing ticket
- [x] Query non-existent ticket
- [x] Missing fields validation
- [x] Invalid email validation
- [x] Short description validation
- [x] Database persistence
- [x] AI quality analysis
```



