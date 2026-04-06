# 🎨 Studio Aura IA - WhatsApp Cloud API Bot

Professional AI photography automation system for WhatsApp using Meta's official Cloud API.

## 🚀 What's Included

### Core Features
- ✅ **WhatsApp Cloud API** - Official Meta integration (no monthly fees after free tier)
- ✅ **Mercado Pago Pix** - Brazilian payment integration
- ✅ **State Machine** - 10-step conversation flow (NOVO → PAGO)
- ✅ **CRM Dashboard** - Real-time Kanban board for order tracking
- ✅ **Auto-Reply System** - Instant text, image, button, and list messages
- ✅ **Photo Upload Handling** - Customers send photos via WhatsApp
- ✅ **Payment Verification** - Automatic order completion on Pix payment

### Technology Stack
- **Runtime**: Node.js 16+
- **Framework**: Express.js
- **Database**: lowdb (JSON-based, no external DB needed)
- **Payment**: Mercado Pago API
- **Hosting**: Render.com (free) or VPS (Contabo, DigitalOcean)

## 📁 Project Structure

```
studio-aura-ia/
├── index-cloud-api.js          # Main server file (Express + SSE)
├── package.json                # Dependencies
├── config.json                 # Business configuration (no credentials!)
├── .env                        # Credentials (NEVER commit this!)
├── .gitignore                  # Git ignore rules
├── DEPLOYMENT_GUIDE.md         # Complete deployment instructions
├── push-to-github.sh           # Helper script for GitHub push
│
├── src/
│   ├── services/
│   │   ├── whatsapp-cloud-api.js    # WhatsApp API wrapper
│   │   └── webhook-handler.js       # Webhook processing
│   └── routes/
│       └── webhook.js               # Express webhook routes
│
├── bot/
│   ├── flow.js                 # State machine + conversation flow
│   ├── payment.js              # Mercado Pago integration
│   └── state.js                # Customer state + CRM database
│
├── data/
│   └── clients.json            # Persistent customer database
│
└── whatsapp-bot/               # Old Baileys-based version (reference only)
```

## ⚡ Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables

Create `.env` file:
```env
# WhatsApp Cloud API
WHATSAPP_ACCESS_TOKEN=your_meta_access_token
WHATSAPP_PHONE_NUMBER_ID=1040775919114637
WHATSAPP_VERIFY_TOKEN=AuraIA2025

# Mercado Pago
MERCADO_PAGO_ACCESS_TOKEN=your_mercado_pago_token

# Server
PORT=3000
NODE_ENV=development
```

### 3. Run Locally
```bash
npm start
```

Server starts on `http://localhost:3000`

### 4. Test Webhook
```bash
# Check server is running
curl http://localhost:3000/api/status

# View metrics
curl http://localhost:3000/api/metricas

# View leads/customers
curl http://localhost:3000/api/leads

# View orders
curl http://localhost:3000/api/pedidos
```

## 🔐 Security

### What's Secure
- ✅ No credentials in source code
- ✅ All sensitive data in `.env` (not committed)
- ✅ `.gitignore` prevents `.env` leaks
- ✅ Credentials read from environment at runtime
- ✅ Safe for public GitHub repository

### Credentials Location
- **Code files**: Access via `process.env.VARIABLE_NAME`
- **Config files**: Only non-sensitive settings
- **.env file**: Local only, never committed (prevent via `.gitignore`)

## 📊 API Endpoints

### Status
- `GET /api/status` - Server health check

### Dashboard Data
- `GET /api/metricas` - Key metrics and stats
- `GET /api/leads` - List of customers
- `GET /api/pedidos` - List of orders
- `GET /api/revisoes` - List of photo revisions
- `GET /api/events` - Server-Sent Events (SSE) for real-time updates

### CRM Updates
- `PATCH /api/leads/:id` - Update customer
- `PATCH /api/pedidos/:id` - Update order status
- `PATCH /api/revisoes/:id` - Update revision

### Webhooks
- `GET /webhook` - Meta webhook validation
- `POST /webhook` - Receive customer messages
- `POST /webhook/pagamento` - Mercado Pago payment notifications

## 🤖 Conversation Flow (10 ETAPAS)

1. **NOVO** - New customer
2. **AGUARDANDO_TIPO** - Asking service type (Professional, Birthday, etc.)
3. **AGUARDANDO_PROFISSAO** - Asking profession/area
4. **AGUARDANDO_NUM_PESSOAS** - How many people
5. **AGUARDANDO_REFERENCIA** - Style reference selection
6. **AGUARDANDO_PLANO** - Photo count selection (3, 5, 10, 20 photos)
7. **AGUARDANDO_CONFIRMACAO** - Order confirmation
8. **AGUARDANDO_PAGAMENTO** - Pix QR code sent, waiting for payment
9. **AGUARDANDO_FOTOS** - Photos received, production started
10. **PAGO** - Order complete

## 💰 Pricing Plans

| Plan | Photos | Price | Revisions |
|------|--------|-------|-----------|
| Essencial | 3 | R$ 19.90 | 1 |
| Premium | 5 | R$ 29.90 | 2 |
| Completo | 10 | R$ 49.90 | 3 |
| Pro | 20 | R$ 89.90 | 5 |

## 🌐 Deploy to Production

### Option 1: Render.com (Recommended - FREE)
See `DEPLOYMENT_GUIDE.md` for detailed steps.

Quick version:
1. Push code to GitHub
2. Sign up at https://render.com with GitHub
3. Create Web Service → Connect repository
4. Set environment variables
5. Deploy!

### Option 2: VPS (Contabo, DigitalOcean, Linode)
See `DEPLOYMENT_GUIDE.md` for full VPS setup guide.

Estimated cost: €3-4/month (Contabo) or $5-7/month (DigitalOcean)

## 📱 WhatsApp Setup

### Get Meta Credentials
1. Go to https://developers.facebook.com
2. Create an app (type: Business)
3. Add WhatsApp product
4. Get:
   - Phone Number ID
   - Access Token
   - App ID / App Secret

### Configure Webhook
1. In Meta dashboard → WhatsApp → Configuration
2. Set **Webhook URL** to your deployment URL: `https://yourserver.com/webhook`
3. Set **Verify Token** to: `AuraIA2025`
4. Subscribe to `messages` and `message_status` events

### Test in Sandbox
1. Meta provides test number (1040775919114637 by default)
2. Message it from your WhatsApp to start conversation
3. Test full flow before going live

## 🔄 How It Works

### Message Flow
1. Customer sends WhatsApp message
2. Meta sends webhook to `/webhook`
3. `webhook-handler.js` processes message
4. `flow.js` routes through state machine
5. Response generated based on current ETAPA
6. `whatsapp-cloud-api.js` sends reply
7. Message appears in customer's WhatsApp

### Payment Flow
1. Customer selects plan → gets Pix QR code
2. QR code generated by `payment.js` (Mercado Pago)
3. Customer scans and pays
4. Mercado Pago sends webhook to `/webhook/pagamento`
5. Payment verified → order marked as PAGO
6. Customer asked to upload photos

### Photo Upload
1. Customer sends photos via WhatsApp
2. Webhook processes media
3. Photos stored in `data/clients.json`
4. Order moved to AGUARDANDO_FOTOS
5. Business notified via dashboard

## 📈 Metrics Tracked

- Total customers
- Conversion rate (Novo → Pago)
- Average order value
- Photos received vs pending
- Revisions in progress
- Daily/weekly/monthly metrics

## 🆘 Troubleshooting

### Server Won't Start
```bash
# Check port 3000 is free
netstat -ano | findstr :3000

# Or change PORT in .env
```

### Messages Not Sending
- Check `WHATSAPP_ACCESS_TOKEN` is valid
- Verify `WHATSAPP_PHONE_NUMBER_ID` is correct
- Check API response in console

### Webhook Not Validating
- Confirm `WHATSAPP_VERIFY_TOKEN` matches Meta dashboard
- Verify webhook URL is publicly accessible
- Check server logs for validation errors

### Payment Not Processing
- Confirm `MERCADO_PAGO_ACCESS_TOKEN` is valid
- Check Mercado Pago account has Pix enabled
- Verify mode (sandbox vs production) matches

## 📚 Documentation

- `DEPLOYMENT_GUIDE.md` - Detailed deployment instructions
- `SETUP_CLOUD_API.md` - Meta Cloud API setup guide
- `config.json` - Customize business messages and services
- `bot/state.js` - Database schema and state management

## 🔑 Environment Variables Reference

```env
# WhatsApp Cloud API (REQUIRED)
WHATSAPP_ACCESS_TOKEN=          # From Meta dashboard
WHATSAPP_PHONE_NUMBER_ID=       # From Meta dashboard
WHATSAPP_BUSINESS_ACCOUNT_ID=   # From Meta dashboard
WHATSAPP_VERIFY_TOKEN=          # Your custom token (AuraIA2025)

# Meta App (REQUIRED)
META_APP_ID=                    # From Meta dashboard
META_APP_SECRET=                # From Meta dashboard

# Mercado Pago (REQUIRED)
MERCADO_PAGO_ACCESS_TOKEN=      # From Mercado Pago

# Server (OPTIONAL)
PORT=3000                       # Default: 3000
NODE_ENV=production             # development or production
DATABASE_PATH=./db.json         # Default: ./db.json
WEBHOOK_URL=https://your.url    # For reference only
```

## 💡 Tips

- Keep `.env` file locally, never commit to Git
- Use strong `WHATSAPP_VERIFY_TOKEN` (not "verify" or "token")
- Test in sandbox mode before going live
- Monitor API usage on Meta dashboard (free tier: 1000 messages/month)
- Back up `data/clients.json` regularly
- Review conversation flow in `bot/flow.js` to customize messages

## 📞 Support

Check logs for error messages:
- Local: Console output
- Render.com: Dashboard → Logs
- VPS: `pm2 logs` or systemd logs

## 📄 License

MIT - Use freely for your business

---

**Made with ❤️ for Studio Aura IA**

Ready to deploy? See `DEPLOYMENT_GUIDE.md`
