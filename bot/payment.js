/**
 * payment.js — Integração Mercado Pago (Pix)
 */

const axios = require('axios');
const { randomUUID } = require('crypto');

function getBaseUrl(mode) {
  // MP usa a mesma URL para sandbox e produção — o token define o ambiente
  return 'https://api.mercadopago.com';
}

/**
 * Gera cobrança Pix via Mercado Pago
 * @returns { id, codigoPix, qrBase64, valor, vencimento }
 */
async function criarCobrancaPix(cfg, dados) {
  const { accessToken } = cfg;
  const base = getBaseUrl(cfg.mode);

  const vencMin  = cfg.expirationMinutes || 30;
  const vencDate = new Date(Date.now() + vencMin * 60 * 1000).toISOString();

  const payload = {
    transaction_amount: Number(dados.valor),
    payment_method_id:  'pix',
    description:        dados.descricao,
    external_reference: dados.telefone,
    date_of_expiration: vencDate,
    payer: {
      email:      `cliente_${dados.telefone.replace(/\D/g, '')}@email.com`,
      first_name: dados.nome.split(' ')[0] || 'Cliente',
      last_name:  dados.nome.split(' ').slice(1).join(' ') || '',
    },
  };

  const resp = await axios.post(`${base}/v1/payments`, payload, {
    headers: {
      'Authorization':     `Bearer ${accessToken}`,
      'Content-Type':      'application/json',
      'X-Idempotency-Key': randomUUID(),
    },
  });

  const txData = resp.data.point_of_interaction?.transaction_data;
  const qrBase64 = txData?.qr_code_base64 || '';

  // Converter base64 para data URL para Cloud API
  const qrUrl = qrBase64 ? `data:image/png;base64,${qrBase64}` : '';

  return {
    id:        resp.data.id,
    codigoPix: txData?.qr_code        || '',
    qrBase64:  qrBase64,
    qrUrl:     qrUrl,
    valor:     dados.valor,
    vencimento: vencDate,
  };
}

/**
 * Busca detalhes de um pagamento pelo ID
 */
async function buscarPagamento(cfg, paymentId) {
  const resp = await axios.get(
    `https://api.mercadopago.com/v1/payments/${paymentId}`,
    { headers: { 'Authorization': `Bearer ${cfg.accessToken}` } }
  );
  return resp.data;
}

module.exports = { criarCobrancaPix, buscarPagamento };
