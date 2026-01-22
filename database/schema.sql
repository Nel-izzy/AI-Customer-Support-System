-- Create support tickets table
CREATE TABLE IF NOT EXISTS support_tickets (
    id SERIAL PRIMARY KEY,
    ticket_id VARCHAR(50) UNIQUE NOT NULL,
    customer_name VARCHAR(255),
    customer_email VARCHAR(255),
    issue_description TEXT,
    category VARCHAR(50),
    urgency VARCHAR(20),
    ai_analysis TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_ticket_id ON support_tickets(ticket_id);
CREATE INDEX IF NOT EXISTS idx_created_at ON support_tickets(created_at DESC);