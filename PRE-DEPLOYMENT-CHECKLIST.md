# 📋 Pre-Deployment Checklist

Complete this checklist before deploying to production to ensure everything works correctly.

## ✅ Security Verification

- [ ] `.env` file created with all credentials
- [ ] `.env` file is in `.gitignore`
- [ ] No credentials visible in `config.json`
- [ ] No credentials visible in `package.json`
- [ ] No credentials visible in any `.js` files
- [ ] `.env` file is NOT committed to Git
- [ ] Test: Run `git status` and ensure `.env` is not listed

## ✅ Local Setup

- [ ] Node.js v16+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] Run `npm install` successfully
- [ ] All dependencies installed in `node_modules/`
- [ ] No installation errors or warnings

## ✅ Environment Variables

### WhatsApp Credentials
- [ ] `WHATSAPP_ACCESS_TOKEN` obtained from Meta dashboard
- [ ] `WHATSAPP_PHONE_NUMBER_ID` obtained from Meta dashboard
- [ ] `WHATSAPP_BUSINESS_ACCOUNT_ID` obtained from Meta dashboard
- [ ] `WHATSAPP_VERIFY_TOKEN` set to: `AuraIA2025`

### Meta App
- [ ] `META_APP_ID` obtained from Meta
- [ ] `META_APP_SECRET` obtained from Meta

### Mercado Pago
- [ ] `MERCADO_PAGO_ACCESS_TOKEN` obtained from Mercado Pago
- [ ] Token is from production environment (not sandbox)

### Server Config
- [ ] `PORT` set (default: 3000)
- [ ] `NODE_ENV` set to `development` for testing

## ✅ Local Testing

### Server Startup
- [ ] Run `npm start`
- [ ] Server starts without errors
- [ ] Console shows: "✅ Server listening on port 3000"
- [ ] No crashes or warnings

### API Health Checks
```bash
# In another terminal:
```
- [ ] `curl http://localhost:3000/api/status` returns `{"status":"online"}`
- [ ] `curl http://localhost:3000/api/metricas` returns metrics object
- [ ] `curl http://localhost:3000/api/leads` returns leads array
- [ ] `curl http://localhost:3000/api/pedidos` returns orders array

### Webhook Endpoint
- [ ] `GET /webhook` responds to validation
- [ ] `POST /webhook` accepts POST requests

## ✅ Meta Configuration

### App Setup
- [ ] App created on Meta Developers
- [ ] WhatsApp product added to app
- [ ] Access token generated
- [ ] Token has correct scope (whatsapp_business_messaging)
- [ ] Token doesn't expire soon

### Phone Number
- [ ] Phone number added to WhatsApp Business Account
- [ ] Phone number verified
- [ ] Phone Number ID recorded
- [ ] Can send test messages

### Webhook Configuration (Will do after deployment)
- [ ] [ ] Webhook URL will be set after deploying (e.g., https://your-app.onrender.com/webhook)
- [ ] [ ] Verify Token will be: AuraIA2025
- [ ] [ ] Subscribe to: `messages`, `message_status`

## ✅ Mercado Pago Setup

### Account
- [ ] Mercado Pago account created
- [ ] Account verified
- [ ] Pix enabled in account
- [ ] Access token generated

### API Keys
- [ ] Access token is in `.env`
- [ ] Token works (can test with API)
- [ ] Webhook URL will be set after deployment

## ✅ GitHub Preparation

- [ ] GitHub account has access to: `studioauraia-star/studio-aura-ia`
- [ ] Have GitHub username/password or Personal Access Token ready
- [ ] Personal Access Token has `repo` scope (if using token)
- [ ] Ready to push code

## ✅ Code Review

### Critical Files
- [ ] `index-cloud-api.js` - Main server file looks correct
- [ ] `bot/flow.js` - Conversation flow is customized for your business
- [ ] `bot/payment.js` - Reads token from `process.env`
- [ ] `bot/state.js` - Database will store customer data
- [ ] `config.json` - Business settings are correct

### Configuration
- [ ] `config.json` has your business name
- [ ] Messages in `config.json` are in Portuguese (or your language)
- [ ] Services list matches your offerings
- [ ] Pricing plans are correct
- [ ] Payment settings are correct

### Security Files
- [ ] `.gitignore` exists
- [ ] `.gitignore` includes `.env`, `node_modules/`, `data/`
- [ ] `push-to-github.sh` script is available

## ✅ Ready for Render.com Deployment

Once local testing passes:

- [ ] All checklist items above are complete
- [ ] Code is committed to GitHub
- [ ] Render.com account created
- [ ] GitHub account connected to Render
- [ ] Ready to create Web Service on Render

### Render.com Specific
- [ ] Repository URL is correct: `github.com/studioauraia-star/studio-aura-ia`
- [ ] Environment variables will be set in Render dashboard
- [ ] Build command: `npm install`
- [ ] Start command: `node index-cloud-api.js`
- [ ] Auto-deploy on push: ☑ enabled (optional)

## ✅ Final Verification Before Going Live

- [ ] Server deploys successfully on Render
- [ ] All environment variables are set in Render dashboard
- [ ] Health check: `curl https://your-app.onrender.com/api/status`
- [ ] Webhook URL updated in Meta dashboard
- [ ] Webhook validation passes in Meta dashboard
- [ ] Test message sent to your WhatsApp number
- [ ] Bot responds correctly to test message
- [ ] Order flow works end-to-end
- [ ] Payment processing works
- [ ] Photos can be uploaded

## 🚨 Common Issues & Fixes

### "Cannot find module"
- Run `npm install` again
- Check Node.js version: `node --version` (need 16+)

### "Port already in use"
- Change `PORT` in `.env`
- Or kill existing process on port 3000

### "Invalid credentials"
- Double-check `.env` values match exactly from dashboards
- Regenerate tokens if unsure

### "Webhook validation fails"
- Ensure `WHATSAPP_VERIFY_TOKEN` is exactly: `AuraIA2025`
- Ensure webhook URL is publicly accessible
- Try validation again from Meta dashboard

### "Cannot send messages"
- Check `WHATSAPP_ACCESS_TOKEN` is valid
- Check `WHATSAPP_PHONE_NUMBER_ID` is correct
- Verify API response in console logs

## 📞 Support Resources

- Meta Developers: https://developers.facebook.com
- Render.com Docs: https://render.com/docs
- Node.js Docs: https://nodejs.org/docs
- Mercado Pago API: https://developers.mercadopago.com

---

**Status**: ⏳ Ready for deployment when all items are checked!

Once you've completed all items, you can proceed with:
1. `git push` to GitHub
2. Deploy to Render.com
3. Update Meta webhook configuration
4. Test with real WhatsApp messages
