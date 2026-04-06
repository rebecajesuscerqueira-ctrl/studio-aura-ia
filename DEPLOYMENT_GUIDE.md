# Studio Aura IA - WhatsApp Cloud API Deployment Guide

## ✅ Security Fixed

Your code is now **secure and ready for production**:
- ✅ No hardcoded credentials in config files
- ✅ All sensitive data read from `.env` file
- ✅ `.gitignore` prevents `.env` from being committed
- ✅ Credentials safely isolated from version control

## 📋 Pre-Deployment Checklist

### Local Testing
```bash
npm install
node index-cloud-api.js
```

Server should start on http://localhost:3000

### Environment Variables Required

Create a `.env` file with these values (KEEP THIS FILE PRIVATE - NEVER COMMIT):
```
# WhatsApp Cloud API
WHATSAPP_ACCESS_TOKEN=your_token_here
WHATSAPP_PHONE_NUMBER_ID=your_phone_id
WHATSAPP_VERIFY_TOKEN=AuraIA2025

# Mercado Pago
MERCADO_PAGO_ACCESS_TOKEN=your_mp_token_here

# Server
PORT=3000
NODE_ENV=production
```

## 🚀 Deploy to Render.com (FREE)

### Step 1: Push Code to GitHub

```bash
# Clone this repository or recreate it:
git clone https://github.com/studioauraia-star/studio-aura-ia.git
cd studio-aura-ia

# Or initialize fresh:
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/studioauraia-star/studio-aura-ia.git
git branch -M main
git push -u origin main
```

### Step 2: Connect to Render.com

1. Go to https://render.com
2. Sign up / Sign in with GitHub
3. Click "New +" → "Web Service"
4. Select your GitHub repository `studio-aura-ia`
5. Configuration:
   - **Name**: `studio-aura-ia`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node index-cloud-api.js`

### Step 3: Set Environment Variables in Render

In Render Dashboard → Environment:

```
WHATSAPP_ACCESS_TOKEN=xxx
WHATSAPP_PHONE_NUMBER_ID=xxx
WHATSAPP_VERIFY_TOKEN=AuraIA2025
MERCADO_PAGO_ACCESS_TOKEN=xxx
PORT=3000
NODE_ENV=production
```

### Step 4: Configure Meta Webhook

1. In your Meta app dashboard
2. Go to WhatsApp → Configuration
3. Update **Webhook URL** to: `https://your-render-url.onrender.com/webhook`
4. Update **Verify Token** to: `AuraIA2025`

### Step 5: Test

```bash
curl https://your-render-url.onrender.com/api/status
```

Should return: `{"status":"online"}`

## 📦 Deployment to VPS (Contabo, DigitalOcean, etc.)

### Option A: Render.com → Paid VPS Later

Start free with Render.com (steps above), then migrate later if needed.

### Option B: Direct VPS Deployment

1. Purchase VPS (Contabo €3-4/month or DigitalOcean $5-7/month)
2. SSH into server
3. Install Node.js v16+
4. Clone repository
5. Create `.env` file with production credentials
6. Install dependencies: `npm install`
7. Use PM2 to run as service:
   ```bash
   npm install -g pm2
   pm2 start index-cloud-api.js --name "aura-ia"
   pm2 startup
   pm2 save
   ```
8. Use Nginx as reverse proxy on port 80/443
9. Use SSL certificate from Let's Encrypt

## 🔒 Security Best Practices

- **NEVER** commit `.env` file
- **NEVER** share `.env` contents
- Regenerate tokens if exposed
- Use strong `WHATSAPP_VERIFY_TOKEN`
- Keep Node.js updated
- Monitor API usage and costs

## 📊 Monitoring

### Check Server Status
```bash
curl https://your-deployment-url/api/status
```

### View Logs
- **Render.com**: Dashboard → Logs
- **VPS**: `pm2 logs`

### Debug API
```bash
curl https://your-deployment-url/api/metricas
curl https://your-deployment-url/api/leads
curl https://your-deployment-url/api/pedidos
```

## 🆘 Troubleshooting

### Webhook Not Validating

1. Check `.env` file has correct `WHATSAPP_VERIFY_TOKEN`
2. Confirm webhook URL is publicly accessible
3. Verify POST endpoint returns `{received: true}`

### Messages Not Sending

1. Check `WHATSAPP_ACCESS_TOKEN` is valid
2. Verify `WHATSAPP_PHONE_NUMBER_ID` is correct
3. Check API response in logs for errors

### Mercado Pago Issues

1. Confirm `MERCADO_PAGO_ACCESS_TOKEN` is valid
2. Check payment mode (sandbox vs production)
3. Verify Pix is enabled in your Mercado Pago account

## 📈 Next Steps

1. ✅ Code is security-hardened
2. 🚀 Deploy to Render.com or VPS
3. 🧪 Test with Meta webhook
4. 📱 Test with real WhatsApp messages
5. 💰 Monitor payment processing
6. 📊 Track metrics and leads

## 📞 Support

If you need help:
- Check logs for error messages
- Verify all environment variables are set
- Ensure webhook URL is publicly accessible
- Test each API endpoint individually
