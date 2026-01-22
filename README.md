# AI-Powered Support Ticket System

An intelligent customer support ticket management system built with n8n, PostgreSQL, and Google Gemini AI.

## 🌟 Features

- **Automated Ticket Creation**: Accept support requests via webhook API
- **AI-Powered Analysis**: Automatically categorize and prioritize tickets using Google Gemini
- **Smart Urgency Detection**: AI determines urgency level (low/medium/high)
- **Database Storage**: Persistent ticket storage in PostgreSQL
- **Query API**: Retrieve ticket information by ID
- **Input Validation**: Robust validation with helpful error messages
- **Error Handling**: Graceful error handling with retry logic

## 🛠 Tech Stack

- **Workflow Automation**: n8n
- **AI/LLM**: Google Gemini API
- **Database**: PostgreSQL 15
- **Containerization**: Docker & Docker Compose

## 📐 Architecture
```
User Request → Webhook → Validation → Generate Ticket ID → AI Analysis (Gemini) 
→ Parse AI Response → Store in PostgreSQL → Return Response
```

## 🚀 Setup Instructions

### Prerequisites

- Docker and Docker Compose installed
- Google Gemini API key ([Get one here](https://aistudio.google.com/app/apikey))

### Installation

1. **Clone the repository**
```bash
   git clone https://github.com/nel-izzy/n8n-ai-support-system.git
   cd n8n-ai-support-system
```

2. **Setup environment variables**
```bash
   # Copy the example environment file
   cp .env.example .env
   
   # Edit .env and add your credentials
   # IMPORTANT: Never commit the .env file!
   nano .env  # or use your preferred editor
```
   
   **Required environment variables:**
   - `POSTGRES_PASSWORD`: Set a strong database password
   - `GEMINI_API_KEY`: Your Google Gemini API key
   - `N8N_BASIC_AUTH_PASSWORD`: Set a strong password for n8n admin (if enabling auth)

3. **Start services**
```bash
   cd docker
   docker-compose up -d
```
   
   Wait for services to be healthy:
```bash
   docker-compose ps
```

4. **Setup database schema**
```bash
   docker exec -it postgres-n8n psql -U postgres -d tickets
```
   
   Then paste the SQL from `database/schema.sql` or run:
```bash
   cat ../database/schema.sql | docker exec -i postgres-n8n psql -U postgres -d tickets
```

5. **Import workflows into n8n**
   - Open http://localhost:5678
   - Click "Workflows" → "Import from File"
   - Import `workflows/ai-support-ticket-system.json`
   - Import `workflows/query-support-ticket.json`

6. **Configure n8n credentials**
   
   In n8n UI (http://localhost:5678):
   
   **PostgreSQL Credential:**
   - Go to Settings → Credentials → New Credential
   - Select "Postgres"
   - Host: `postgres`
   - Database: Value from `${POSTGRES_DB}` in your .env
   - User: Value from `${POSTGRES_USER}` in your .env
   - Password: Value from `${POSTGRES_PASSWORD}` in your .env
   - Port: Value from `${POSTGRES_PORT}` in your .env
   - SSL: `disable`
   
   **Google Gemini API Credential:**
   - New Credential → Search for HTTP Request or add custom headers
   - Or configure directly in HTTP Request node
   - API Key: Value from `${GEMINI_API_KEY}` in your .env

7. **Publish workflows**
   - Open each workflow
   - Click "Publish"

## 🔐 Security Best Practices

### Environment Variables

- ✅ **DO**: Store all credentials in `.env` file
- ✅ **DO**: Use strong passwords (minimum 16 characters, mixed case, numbers, symbols)
- ✅ **DO**: Keep `.env` file in `.gitignore`
- ❌ **DON'T**: Commit `.env` file to version control
- ❌ **DON'T**: Share credentials in public repositories
- ❌ **DON'T**: Use default passwords in production

### Credentials Management

All sensitive data should be stored as environment variables:
```bash
# Good ✅
POSTGRES_PASSWORD=${POSTGRES_PASSWORD}

# Bad ❌
POSTGRES_PASSWORD=mypassword
```

### Production Deployment

For production:
1. Enable n8n basic authentication (`N8N_BASIC_AUTH_ACTIVE=true`)
2. Use strong, unique passwords
3. Enable SSL/TLS for database connections
4. Use secrets management (AWS Secrets Manager, HashiCorp Vault, etc.)
5. Regularly rotate API keys and passwords
6. Implement network security (firewall rules, VPC, etc.)

## 📡 API Usage

### Create Support Ticket

**Endpoint**: `POST http://localhost:5678/webhook/support-ticket`

**Request Body**:
```json
{
  "customer_name": "John Doe",
  "customer_email": "john@example.com",
  "issue_description": "My login page is broken and I'm getting 500 errors."
}
```

**Success Response** (200):
```json
{
  "success": true,
  "ticket_id": "TKT-1768251740023-WQMH21UHR",
  "message": "Your support ticket has been received and analyzed",
  "details": {
    "category": "bug",
    "urgency": "high",
    "ai_analysis": "Critical login functionality failure requiring immediate attention."
  },
  "next_steps": "Our team will contact you within 2 hours"
}
```

**Error Response** (400):
```json
{
  "success": false,
  "error": "Missing required fields",
  "message": "Please provide customer_name, customer_email, and issue_description"
}
```

### Query Ticket by ID

**Endpoint**: `GET http://localhost:5678/webhook/support-ticket-query?ticket_id=TKT-XXX`

**Success Response** (200):
```json
{
  "success": true,
  "ticket": {
    "ticket_id": "TKT-1768251740023-WQMH21UHR",
    "customer_name": "John Doe",
    "customer_email": "john@example.com",
    "issue_description": "My login page is broken...",
    "category": "bug",
    "urgency": "high",
    "ai_analysis": "Critical login functionality failure...",
    "created_at": "2025-01-12T10:15:40.023Z",
    "status": "open"
  }
}
```

**Error Response** (404):
```json
{
  "success": false,
  "error": "Ticket not found",
  "message": "No ticket with this ID exists in our system",
  "ticket_id": "FAKE-123"
}
```

## 🧪 Testing
```bash
# Create a ticket
curl -X POST http://localhost:5678/webhook/support-ticket \
  -H "Content-Type: application/json" \
  -d '{
    "customer_name": "Jane Smith",
    "customer_email": "jane@example.com",
    "issue_description": "Cannot upload files larger than 5MB. Getting timeout errors."
  }'

# Query a ticket
curl "http://localhost:5678/webhook/support-ticket-query?ticket_id=TKT-XXX"

# Test validation (missing fields)
curl -X POST http://localhost:5678/webhook/support-ticket \
  -H "Content-Type: application/json" \
  -d '{"customer_name": "Test"}'
```

## 📁 Project Structure
```
n8n-ai-support-system/
├── workflows/                    # n8n workflow JSON files
│   ├── ai-support-ticket-system.json
│   └── query-support-ticket.json
├── database/                     # Database schemas
│   └── schema.sql
├── docker/                       # Docker configuration
│   └── docker-compose.yml
├── docs/                         # Documentation and diagrams
├── .env.example                  # Environment variables template (COMMITTED)
├── .env                          # Actual credentials (GITIGNORED - DO NOT COMMIT)
├── .gitignore                    # Git ignore rules
└── README.md                     # This file
```

## 🔄 Future Enhancements

- [ ] Next.js frontend dashboard
- [ ] Ticket status updates (open/in-progress/closed)
- [ ] Email notifications via SendGrid/AWS SES
- [ ] Multi-language support
- [ ] Analytics dashboard with charts
- [ ] Webhook authentication (API keys)
- [ ] Rate limiting
- [ ] Export tickets to CSV/PDF
- [ ] SLA tracking
- [ ] Team assignment and routing

## 💡 Skills Demonstrated

✅ Workflow automation with n8n  
✅ AI/LLM integration (Google Gemini)  
✅ RESTful API design  
✅ PostgreSQL database management  
✅ Docker containerization  
✅ Environment variables & secrets management  
✅ Error handling & validation  
✅ Webhook architecture  
✅ Security best practices  

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

**Note**: Never commit `.env` files or credentials!

## 📄 License

MIT License - see LICENSE file for details

## 👤 Author

**Your Name**  
- LinkedIn: https://linkedin.com/in/nelson-nelson
- GitHub: [@nel-izzy](https://github.com/nel-izzy)


## 🙏 Acknowledgments

- n8n community for excellent documentation
- Google for Gemini API
- PostgreSQL team

---

**⚠️ Security Reminder**: This project contains a `.env.example` template. You must create your own `.env` file with real credentials. Never commit the `.env` file to version control!