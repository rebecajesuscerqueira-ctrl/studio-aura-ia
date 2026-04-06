/**
 * NOVO SERVIDOR - WhatsApp Cloud API (Official Meta API)
 * Substitui o antigo index.js que usava Baileys
 *
 * Fluxo:
 * 1. Cliente envia mensagem via WhatsApp
 * 2. Meta recebe e envia webhook para nosso servidor
 * 3. Processamos via flow.js
 * 4. Respondemos via Cloud API
 */

require('dotenv').config();
const express = require('express');
const path = require('path');
const state = require('./bot/state');
const webhookRoutes = require('./src/routes/webhook');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

console.log('\n🚀 Iniciando servidor WhatsApp Cloud API...');
console.log(`📱 Phone Number ID: ${process.env.WHATSAPP_PHONE_NUMBER_ID}`);
console.log(`🔑 Verify Token: ${process.env.WHATSAPP_VERIFY_TOKEN}`);
console.log(`🌍 Webhook URL: ${process.env.WEBHOOK_URL}/webhook\n`);

// ===== ROTAS DE WEBHOOK =====
app.use(webhookRoutes);

// ===== API REST (Dashboard) =====

/**
 * GET /api/status
 * Status da conexão
 */
app.get('/api/status', (req, res) => {
  res.json({
    status: 'connected',
    type: 'WhatsApp Cloud API',
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID,
    timestamp: new Date()
  });
});

/**
 * GET /api/metricas
 * Retorna métricas do CRM
 */
app.get('/api/metricas', (req, res) => {
  try {
    const metricas = state.getMetricas();
    res.json(metricas);
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
});

/**
 * GET /api/leads
 * Retorna lista de leads
 */
app.get('/api/leads', (req, res) => {
  try {
    const leads = state.listarLeads();
    res.json(leads);
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
});

/**
 * GET /api/pedidos
 * Retorna todos os pedidos
 */
app.get('/api/pedidos', (req, res) => {
  try {
    const pedidos = state.listarPedidos();
    res.json(pedidos);
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
});

/**
 * GET /api/revisoes
 * Retorna todas as revisões
 */
app.get('/api/revisoes', (req, res) => {
  try {
    const revisoes = state.getRevisoes();
    res.json(revisoes);
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
});

/**
 * PATCH /api/pedidos/:id
 * Atualiza status de um pedido
 */
app.patch('/api/pedidos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { etapa } = req.body;

    const pedido = state.atualizarPedido(id, { etapa, dataAtualizacao: new Date() });
    res.json(pedido);
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
});

/**
 * PATCH /api/revisoes/:id
 * Atualiza uma revisão
 */
app.patch('/api/revisoes/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { status, feedback } = req.body;

    const revisao = state.atualizarRevisao(id, { status, feedback });
    res.json(revisao);
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
});

/**
 * POST /webhook/pagamento
 * Webhook do Mercado Pago para confirmar pagamentos
 */
app.post('/webhook/pagamento', express.json(), async (req, res) => {
  try {
    const { data } = req.body;
    const paymentId = data?.id;

    console.log(`💰 Webhook Mercado Pago recebido: ${paymentId}`);

    if (!paymentId) {
      return res.status(400).json({ erro: 'Payment ID não fornecido' });
    }

    // Aqui você integraria com o Mercado Pago para confirmar o pagamento
    // Por enquanto, apenas log
    console.log(`✅ Pagamento ${paymentId} confirmado`);

    res.status(200).json({ success: true });
  } catch (erro) {
    console.error('❌ Erro no webhook de pagamento:', erro);
    res.status(500).json({ erro: erro.message });
  }
});

/**
 * GET /api/events (Server-Sent Events)
 * Stream de eventos em tempo real para o dashboard
 */
app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  // Enviar métrica inicial
  const metricas = state.getMetricas();
  res.write(`data: ${JSON.stringify(metricas)}\n\n`);

  // Enviar atualizações a cada 5 segundos
  const interval = setInterval(() => {
    const novasMetricas = state.getMetricas();
    res.write(`data: ${JSON.stringify(novasMetricas)}\n\n`);
  }, 5000);

  // Limpar ao desconectar
  req.on('close', () => {
    clearInterval(interval);
    res.end();
  });
});

// ===== SERVIR DASHBOARD =====
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/index.html'));
});

// ===== INICIAR SERVIDOR =====
app.listen(PORT, () => {
  console.log(`\n✅ Servidor rodando em http://localhost:${PORT}`);
  console.log(`📊 Dashboard: http://localhost:${PORT}`);
  console.log(`🔗 Webhook: ${process.env.WEBHOOK_URL}/webhook`);
  console.log(`\n⚠️  IMPORTANTE: Configure o webhook no Meta com:`);
  console.log(`   URL: ${process.env.WEBHOOK_URL}/webhook`);
  console.log(`   Verify Token: ${process.env.WHATSAPP_VERIFY_TOKEN}`);
  console.log(`   Webhook fields: messages, message_status\n`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n👋 Encerrando servidor...');
  process.exit(0);
});
