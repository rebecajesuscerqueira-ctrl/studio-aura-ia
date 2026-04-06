const express = require('express');
const webhookHandler = require('../services/webhook-handler');

const router = express.Router();

/**
 * GET /webhook
 * Validação inicial do webhook pelo Meta
 * Meta enviará: ?mode=subscribe&challenge=CHALLENGE_ACCEPTED_BY_SERVER&verify_token=YOUR_VERIFY_TOKEN
 */
router.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  console.log('\n🔍 Recebido GET /webhook:');
  console.log(`   Mode: ${mode}`);
  console.log(`   Token: ${token}`);
  console.log(`   Challenge: ${challenge}`);

  // Verificar webhook
  const isValid = webhookHandler.verificarWebhook(mode, token);

  if (isValid) {
    console.log('✅ Webhook validado! Respondendo com challenge...\n');
    res.status(200).send(challenge);
  } else {
    console.log('❌ Falha na validação do webhook\n');
    res.sendStatus(403);
  }
});

/**
 * POST /webhook
 * Recebe mensagens/eventos do Meta WhatsApp
 */
router.post('/webhook', express.json(), async (req, res) => {
  console.log('\n📥 Webhook POST recebido');
  console.log('Body:', JSON.stringify(req.body, null, 2));

  // Responder imediatamente ao Meta (importante!)
  res.status(200).json({ received: true });

  try {
    const body = req.body;

    // Validar estrutura básica
    if (body.object !== 'whatsapp_business_account') {
      console.log('⚠️ Objeto não é whatsapp_business_account, ignorando');
      return;
    }

    // Processar cada entry
    if (body.entry && Array.isArray(body.entry)) {
      for (const entry of body.entry) {
        await webhookHandler.processarWebhook(entry);
      }
    }
  } catch (erro) {
    console.error('❌ Erro ao processar webhook POST:', erro);
  }
});

module.exports = router;
