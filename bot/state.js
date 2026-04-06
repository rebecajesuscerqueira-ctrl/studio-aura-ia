/**
 * state.js — Gerenciador de estado, CRM e leads
 */

const low      = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path     = require('path');
const fs       = require('fs');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = low(new FileSync(path.join(dataDir, 'db.json')));

db.defaults({
  clientes:  [],   // todos que iniciaram conversa (leads)
  pedidos:   [],   // apenas pedidos pagos (CRM)
  revisoes:  [],   // solicitações de revisão
  metricas:  [],   // eventos para dashboard
}).write();

// ─── ETAPAS ────────────────────────────────────────────────────────
const ETAPAS = {
  NOVO:                   'NOVO',
  AGUARDANDO_TIPO:        'AGUARDANDO_TIPO',
  AGUARDANDO_PROFISSAO:   'AGUARDANDO_PROFISSAO',
  AGUARDANDO_NUM_PESSOAS: 'AGUARDANDO_NUM_PESSOAS',
  AGUARDANDO_REFERENCIA:  'AGUARDANDO_REFERENCIA',
  AGUARDANDO_PLANO:       'AGUARDANDO_PLANO',
  AGUARDANDO_CONFIRMACAO: 'AGUARDANDO_CONFIRMACAO',
  AGUARDANDO_PAGAMENTO:   'AGUARDANDO_PAGAMENTO',
  AGUARDANDO_FOTOS:       'AGUARDANDO_FOTOS',
  PAGO:                   'PAGO',
};

// ─── STATUS DO CRM ─────────────────────────────────────────────────
const STATUS_CRM = {
  PAGO:          'pago',
  EM_PRODUCAO:   'em_producao',
  ENTREGUE:      'entregue',
};

// ─── CLIENTES (LEADS) ───────────────────────────────────────────────
function getCliente(telefone) {
  return db.get('clientes').find({ telefone }).value() || null;
}

function salvarCliente(telefone, dados) {
  const agora = new Date().toISOString();
  const existe = db.get('clientes').find({ telefone }).value();
  if (existe) {
    db.get('clientes').find({ telefone }).assign({ ...dados, atualizadoEm: agora }).write();
  } else {
    db.get('clientes').push({ telefone, ...dados, criadoEm: agora, atualizadoEm: agora }).write();
    registrarMetrica('novo_lead', { telefone });
  }
}

function atualizarEtapa(telefone, etapa, extras = {}) {
  const cliente = getCliente(telefone) || { telefone };
  salvarCliente(telefone, { ...cliente, ...(etapa ? { etapa } : {}), ...extras });
}

function resetarCliente(telefone, nome) {
  const agora = new Date().toISOString();
  const cliente = getCliente(telefone) || {};
  salvarCliente(telefone, {
    ...cliente,
    telefone, nome,
    etapa: ETAPAS.NOVO,
    num_pessoas: 1, pessoas_extras: 0,
    tipo_ensaio: null, tipo_nome: null,
    profissao: null, categoria_profissional: null,
    referencia_id: null, referencia_titulo: null,
    plano_id: null, plano_label: null,
    valor_plano: null, valor_extras: 0, valor_total: null,
    pagamento_id: null,
    reiniciadoEm: agora,
  });
}

function listarLeads() {
  return db.get('clientes').value();
}

function marcarComoPago(telefone, pagamentoId) {
  atualizarEtapa(telefone, ETAPAS.PAGO, { pagamento_id: pagamentoId, pago_em: new Date().toISOString() });
  registrarMetrica('venda', { telefone, pagamento_id: pagamentoId });
}

// ─── PEDIDOS (CRM — só pagos) ──────────────────────────────────────
function criarPedido(telefone, dadosCliente, planoConfig) {
  const agora   = new Date();
  const deadline = new Date(agora.getTime() + 24 * 60 * 60 * 1000); // +24h

  const pedidoId = `PED-${Date.now()}`;
  const pedido = {
    id: pedidoId,
    telefone,
    nome:          dadosCliente.nome,
    tipo_ensaio:   dadosCliente.tipo_nome,
    profissao:     dadosCliente.profissao || null,
    categoria:     dadosCliente.categoria_profissional || null,
    referencia:    dadosCliente.referencia_titulo,
    plano_id:      dadosCliente.plano_id,
    plano_label:   dadosCliente.plano_label,
    num_fotos:     planoConfig?.photos || 0,
    num_pessoas:   dadosCliente.num_pessoas || 1,
    valor_total:   dadosCliente.valor_total,
    revisoes_max:  planoConfig?.revisions || 0,
    revisoes_usadas: 0,
    status:        STATUS_CRM.PAGO,
    fotos_cliente: [],
    pago_em:       agora.toISOString(),
    deadline:      deadline.toISOString(),
    criado_em:     agora.toISOString(),
    atualizado_em: agora.toISOString(),
  };

  db.get('pedidos').push(pedido).write();
  return pedido;
}

function listarPedidos() {
  return db.get('pedidos').orderBy('criado_em', 'desc').value();
}

function getPedido(id) {
  return db.get('pedidos').find({ id }).value() || null;
}

function getPedidoPorTelefone(telefone) {
  return db.get('pedidos')
    .filter(p => p.telefone === telefone && p.status !== STATUS_CRM.ENTREGUE)
    .orderBy('criado_em', 'desc')
    .first()
    .value() || null;
}

function atualizarPedido(id, dados) {
  db.get('pedidos').find({ id }).assign({ ...dados, atualizado_em: new Date().toISOString() }).write();
}

function adicionarFotoAoPedido(telefone, urlFoto) {
  const pedido = getPedidoPorTelefone(telefone);
  if (!pedido) return;
  const fotos = [...(pedido.fotos_cliente || []), urlFoto];
  atualizarPedido(pedido.id, { fotos_cliente: fotos });
}

// ─── REVISÕES ───────────────────────────────────────────────────────
function criarRevisao(pedidoId, telefone, descricao) {
  const pedido = getPedido(pedidoId);
  if (!pedido) return { ok: false, erro: 'Pedido não encontrado' };

  if (pedido.revisoes_usadas >= pedido.revisoes_max) {
    return { ok: false, erro: 'limite_atingido', max: pedido.revisoes_max };
  }

  const revisaoNum = pedido.revisoes_usadas + 1;
  const revisao = {
    id:          `REV-${Date.now()}`,
    pedido_id:   pedidoId,
    telefone,
    nome:        pedido.nome,
    descricao:   descricao || 'Sem descrição',
    numero:      revisaoNum,
    max:         pedido.revisoes_max,
    status:      'pendente',
    criado_em:   new Date().toISOString(),
  };

  db.get('revisoes').push(revisao).write();
  atualizarPedido(pedidoId, { revisoes_usadas: revisaoNum });

  return { ok: true, revisao };
}

function listarRevisoes() {
  return db.get('revisoes').orderBy('criado_em', 'desc').value();
}

function atualizarRevisao(id, dados) {
  db.get('revisoes').find({ id }).assign({ ...dados }).write();
}

// ─── MÉTRICAS ───────────────────────────────────────────────────────
function registrarMetrica(tipo, dados = {}) {
  db.get('metricas').push({ tipo, dados, ts: new Date().toISOString() }).write();
}

function getMetricas() {
  const hoje      = new Date().toISOString().slice(0, 10);
  const metricas  = db.get('metricas').value();
  const pedidos   = db.get('pedidos').value();
  const leads     = db.get('clientes').value();

  const vendasHoje     = pedidos.filter(p => p.pago_em?.startsWith(hoje));
  const faturamentoHoje = vendasHoje.reduce((s, p) => s + (p.valor_total || 0), 0);
  const conversas      = leads.filter(l => l.criadoEm?.startsWith(hoje)).length;
  const conversao      = conversas > 0 ? ((vendasHoje.length / conversas) * 100).toFixed(1) : 0;

  return {
    vendasHoje:      vendasHoje.length,
    faturamentoHoje: faturamentoHoje.toFixed(2),
    conversasHoje:   conversas,
    taxaConversao:   conversao,
    totalLeads:      leads.length,
    totalVendas:     pedidos.length,
    faturamentoTotal: pedidos.reduce((s, p) => s + (p.valor_total || 0), 0).toFixed(2),
    emProducao:      pedidos.filter(p => p.status === STATUS_CRM.EM_PRODUCAO).length,
    atrasados:       pedidos.filter(p => p.status !== STATUS_CRM.ENTREGUE && new Date(p.deadline) < new Date()).length,
  };
}

module.exports = {
  ETAPAS, STATUS_CRM,
  getCliente, salvarCliente, atualizarEtapa, resetarCliente, listarLeads, marcarComoPago,
  criarPedido, listarPedidos, getPedido, getPedidoPorTelefone, atualizarPedido, adicionarFotoAoPedido,
  criarRevisao, listarRevisoes, atualizarRevisao,
  registrarMetrica, getMetricas,
};
