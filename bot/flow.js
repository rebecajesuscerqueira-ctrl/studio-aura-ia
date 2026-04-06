/**
 * flow.js — Máquina de estados com menus numerados
 * Adaptado para WhatsApp Cloud API
 */

const {
  ETAPAS, getCliente, salvarCliente, atualizarEtapa, resetarCliente,
  adicionarFotoAoPedido, criarRevisao, getPedidoPorTelefone,
} = require('./state');
const { criarCobrancaPix } = require('./payment');
const config = require('../config.json');

// ─── CLASSIFICADOR DE PROFISSÃO ─────────────────────────────────────
const CATEGORIAS = {
  juridico:    ['advogad','jurídic','direito','promotor','juiz','defensor','procurador','delegado'],
  saude:       ['médic','medic','enfermeir','fisioter','nutri','odontolog','dentist','farmac','psicolog','veterinár','fonoaud'],
  estetica:    ['esteticist','cabeleleir','maquiad','manicure','barbeiro','beauty','beleza','depila'],
  educacao:    ['professor','educat','pedagog','coach','mentor','palestrante','instrutor','tutor'],
  tech:        ['desenvolvedor','programad','tecnologia','analista','designer','ti ','software','dados'],
  corporativo: ['executiv','gerente','diretor','ceo','empresári','gestor','coordenador','administr','consul'],
};

function classificarProfissao(texto) {
  const t = texto.toLowerCase();
  for (const [cat, kws] of Object.entries(CATEGORIAS)) {
    if (kws.some(k => t.includes(k))) return cat;
  }
  return 'corporativo';
}

// ─── HELPERS ────────────────────────────────────────────────────────
// Formato de resposta para Cloud API
const msg = (text) => ({ tipo: 'texto', conteudo: text });
const img = (url, caption = '') => ({ tipo: 'imagem', url, caption });

function montarMenu(titulo, itens, rodape = 'Digite o número da opção 👇') {
  const linhas = itens.map((item, i) => {
    const num   = `${i + 1}️⃣`;
    const desc  = item.desc ? `\n    _${item.desc}_` : '';
    const dest  = item.featured ? ' ⭐' : '';
    return `${num} *${item.label}*${dest}${desc}`;
  }).join('\n\n');
  return msg(`${titulo}\n\n${linhas}\n\n${rodape}`);
}

// ─── PALAVRAS-CHAVE DE REINÍCIO ─────────────────────────────────────
const REINICIAR = ['menu','reiniciar','inicio','início','oi','olá','ola','hi','hello','começar','comecar'];

// ─── PROCESSADOR PRINCIPAL ──────────────────────────────────────────
/**
 * Processa mensagem recebida
 * @param {string} telefone - Número do telefone
 * @param {string} texto - Texto da mensagem
 * @param {string} nome - Nome do cliente
 * @returns {Array|Object} - Resposta(s) para enviar
 */
async function processarMensagem(telefone, texto, nome) {
  const entrada = (texto || '').trim();
  const num     = parseInt(entrada);

  let cliente = getCliente(telefone);
  const etapa = cliente?.etapa || ETAPAS.NOVO;

  // Reinício forçado
  if (REINICIAR.includes(entrada.toLowerCase())) {
    resetarCliente(telefone, nome);
    atualizarEtapa(telefone, ETAPAS.AGUARDANDO_TIPO); // ← garante que o próximo número seja processado
    return boasVindas(telefone, nome);
  }

  // ── NOVO ──────────────────────────────────────────────────────────
  if (!cliente || etapa === ETAPAS.NOVO) {
    salvarCliente(telefone, { telefone, nome, etapa: ETAPAS.AGUARDANDO_TIPO, num_pessoas: 1, pessoas_extras: 0 });
    return boasVindas(telefone, nome);
  }

  // ── AGUARDANDO_TIPO ───────────────────────────────────────────────
  if (etapa === ETAPAS.AGUARDANDO_TIPO) {
    if (isNaN(num) || num < 1 || num > config.services.length) {
      return [msg('Por favor, digite o *número* da opção desejada. 👆')];
    }
    const svc = config.services[num - 1];
    atualizarEtapa(telefone, null, { tipo_ensaio: svc.id, tipo_nome: svc.name });

    if (svc.type === 'professional') {
      atualizarEtapa(telefone, ETAPAS.AGUARDANDO_PROFISSAO);
      return [msg(`Ótimo! Ensaio *${svc.name}* selecionado. 💼\n\n${config.messages.askProfession}`)];
    }
    if (svc.type === 'group') {
      atualizarEtapa(telefone, ETAPAS.AGUARDANDO_NUM_PESSOAS);
      return [msg(`${svc.emoji} *${svc.name}* selecionado!\n\n${config.messages.askPeople}`)];
    }
    atualizarEtapa(telefone, ETAPAS.AGUARDANDO_REFERENCIA, { num_pessoas: 1, pessoas_extras: 0 });
    return menuReferencias(svc.id);
  }

  // ── AGUARDANDO_PROFISSAO ──────────────────────────────────────────
  if (etapa === ETAPAS.AGUARDANDO_PROFISSAO) {
    if (!entrada || entrada.length < 2) return [msg('Por favor, me diga sua profissão. 😊')];
    const cat = classificarProfissao(entrada);
    atualizarEtapa(telefone, ETAPAS.AGUARDANDO_REFERENCIA, {
      profissao: entrada, categoria_profissional: cat, num_pessoas: 1, pessoas_extras: 0,
    });
    cliente = getCliente(telefone);
    return [
      msg(`Entendido! Área: *${entrada}* ✅\n\n${config.messages.askReference}`),
      ...menuReferencias(cliente.tipo_ensaio),
    ];
  }

  // ── AGUARDANDO_NUM_PESSOAS ────────────────────────────────────────
  if (etapa === ETAPAS.AGUARDANDO_NUM_PESSOAS) {
    if (isNaN(num) || num < 1) return [msg('Digite o *número de pessoas* que vão participar (ex: 2, 3, 4...).')];
    const extras     = Math.max(0, num - 1);
    const valorExtras = extras * (config.extraPersonPrice || 5);
    atualizarEtapa(telefone, ETAPAS.AGUARDANDO_REFERENCIA, { num_pessoas: num, pessoas_extras: extras, valor_extras: valorExtras });
    cliente = getCliente(telefone);
    const avisoExtras = extras > 0 ? `\n\n_(${num} pessoas = +R$${valorExtras.toFixed(2)} no valor final)_` : '';
    return [
      msg(`*${num} pessoa(s)* confirmado! ${avisoExtras}\n\n${config.messages.askReference}`),
      ...menuReferencias(cliente.tipo_ensaio),
    ];
  }

  // ── AGUARDANDO_REFERENCIA ─────────────────────────────────────────
  if (etapa === ETAPAS.AGUARDANDO_REFERENCIA) {
    const refs = getRefs(cliente?.tipo_ensaio);
    if (isNaN(num) || num < 1 || num > refs.length) {
      return [msg(`Digite o número da referência (1 a ${refs.length}). 👆`)];
    }
    const ref = refs[num - 1];
    atualizarEtapa(telefone, ETAPAS.AGUARDANDO_PLANO, { referencia_id: ref.id, referencia_titulo: ref.name });
    cliente = getCliente(telefone);
    return menuPlanos(cliente);
  }

  // ── AGUARDANDO_PLANO ──────────────────────────────────────────────
  if (etapa === ETAPAS.AGUARDANDO_PLANO) {
    const planosVisiveis = config.plans.filter(p => !p.hidden);

    // Cliente pediu o plano oculto (1 foto) — detecta por texto
    if (entrada.toLowerCase().includes('1 foto') || entrada === '0' || entrada.toLowerCase().includes('avulso')) {
      const planoOculto = config.plans.find(p => p.hidden);
      if (planoOculto) {
        return processarEscolhaPlano(telefone, planoOculto);
      }
    }

    if (isNaN(num) || num < 1 || num > planosVisiveis.length) {
      return [msg(`Digite o número do plano (1 a ${planosVisiveis.length}). 👆`)];
    }
    return processarEscolhaPlano(telefone, planosVisiveis[num - 1]);
  }

  // ── AGUARDANDO_CONFIRMACAO ────────────────────────────────────────
  if (etapa === ETAPAS.AGUARDANDO_CONFIRMACAO) {
    if (num === 1 || entrada.toLowerCase().includes('gerar') || entrada.toLowerCase().includes('pix')) {
      return gerarPagamento(telefone, nome);
    }
    if (num === 2 || entrada.toLowerCase().includes('alter')) {
      resetarCliente(telefone, nome);
      return [msg('Sem problema! Vamos recomeçar. 😊'), ...boasVindas(telefone, nome)];
    }
    if (num === 3 || entrada.toLowerCase().includes('dúvida') || entrada.toLowerCase().includes('duvida')) {
      return [msg('Claro! Me conta sua dúvida e te respondo. 😊')];
    }
    return [msg('Digite:\n*1* para gerar o Pix\n*2* para alterar o pedido\n*3* para tirar uma dúvida')];
  }

  // ── AGUARDANDO_PAGAMENTO ──────────────────────────────────────────
  if (etapa === ETAPAS.AGUARDANDO_PAGAMENTO) {
    if (entrada.toLowerCase().includes('código') || entrada.toLowerCase().includes('codigo') || entrada.toLowerCase() === 'pix') {
      cliente = getCliente(telefone);
      if (cliente?.codigo_pix) {
        return [msg(`Aqui está o código Pix novamente:\n\n\`${cliente.codigo_pix}\`\n\n⏰ Pode expirar — se não funcionar, me manda *"reiniciar"* para gerar um novo.`)];
      }
    }
    return [msg('⏳ Seu pagamento ainda não foi confirmado.\n\nSe precisar do código Pix novamente, digite *"código"*.\n\nAguardando confirmação... 🕐')];
  }

  // ── AGUARDANDO_FOTOS ──────────────────────────────────────────────
  if (etapa === ETAPAS.AGUARDANDO_FOTOS) {
    return [msg('📸 Recebi suas fotos! Já estou trabalhando no seu ensaio. Em breve você recebe o resultado! ✨\n\nCaso queira adicionar mais fotos, é só enviar.')];
  }

  // ── PAGO / PÓS-ENTREGA ───────────────────────────────────────────
  if (etapa === ETAPAS.PAGO) {
    // Verificar se quer revisão
    if (entrada.toLowerCase().includes('revis') || entrada.toLowerCase().includes('ajust') || entrada.toLowerCase().includes('corri')) {
      const pedido = getPedidoPorTelefone(telefone);
      if (!pedido) return [msg('Não encontrei seu pedido. Me fala mais detalhes. 😊')];
      const result = criarRevisao(pedido.id, telefone, entrada);
      if (!result.ok && result.erro === 'limite_atingido') {
        return [msg(`⚠️ Você já usou todas as *${result.max} revisões* do seu plano.\n\nPara mais alterações, entre em contato conosco. 💬`)];
      }
      if (result.ok) {
        return [msg(`✅ Revisão *${result.revisao.numero}/${result.revisao.max}* registrada!\n\nDescrição: _${result.revisao.descricao}_\n\nEm breve você recebe o arquivo revisado. ✨`)];
      }
    }
    return [msg('Seu ensaio já está em produção! ✨\n\nSe precisar de ajustes, é só me dizer o que deseja mudar.\n\nDigite *"menu"* para novo pedido.')];
  }

  return [msg('Digite *"menu"* para ver as opções. 😊')];
}

// ─── FUNÇÕES AUXILIARES ──────────────────────────────────────────────

function boasVindas(telefone, nome) {
  const itens = config.services.map(s => ({ label: `${s.emoji} ${s.name}`, desc: s.description }));
  return [
    msg(`${config.business.emoji} *${config.business.name}*\n\nOlá, *${nome}*! 👋\n\n${config.messages.welcome}`),
    montarMenu('Qual tipo de ensaio você deseja?', itens),
  ];
}

function getRefs(serviceId) {
  return config.references.filter(r => r.serviceId === 'all' || r.serviceId === serviceId);
}

function menuReferencias(serviceId) {
  const refs = getRefs(serviceId);
  const itens = refs.map(r => ({ label: r.name, desc: r.description }));
  return [montarMenu(`🖼️ ${config.messages.askReference}`, itens)];
}

function menuPlanos(cliente) {
  const valorExtras = (cliente.pessoas_extras || 0) * (config.extraPersonPrice || 5);
  const planosVisiveis = config.plans.filter(p => !p.hidden);
  const itens = planosVisiveis.map(p => ({
    label:    `${p.label} — ${p.photos} fotos — R$${(p.price + valorExtras).toFixed(2)}`,
    desc:     `${p.revisions} revisão(ões) incluída(s)${valorExtras > 0 ? ` · +R$${valorExtras.toFixed(2)} extras` : ''}`,
    featured: p.featured,
  }));
  const rodape = 'Digite o número do plano 👇\n\n_💡 Quer apenas 1 foto? Digite "avulso"_';
  return [montarMenu(`💰 ${config.messages.askPlan}`, itens, rodape)];
}

function processarEscolhaPlano(telefone, plano) {
  const cliente      = getCliente(telefone);
  const valorExtras  = (cliente.pessoas_extras || 0) * (config.extraPersonPrice || 5);
  const valorTotal   = plano.price + valorExtras;

  atualizarEtapa(telefone, ETAPAS.AGUARDANDO_CONFIRMACAO, {
    plano_id: plano.id, plano_label: plano.label,
    valor_plano: plano.price, valor_extras: valorExtras, valor_total: valorTotal,
  });

  const c = getCliente(telefone);
  const linhaProfissao = c.profissao ? `\n👔 *Profissão:* ${c.profissao}` : '';
  const linhaPessoas   = c.num_pessoas > 1
    ? `\n👥 *Pessoas:* ${c.num_pessoas} (${c.pessoas_extras} extra × R$${config.extraPersonPrice} = R$${valorExtras.toFixed(2)})`
    : '';

  const resumo =
    `📋 *Resumo do seu pedido:*\n\n` +
    `🎨 *Serviço:* ${c.tipo_nome}${linhaProfissao}${linhaPessoas}\n` +
    `🖼️ *Referência:* ${c.referencia_titulo}\n` +
    `📦 *Plano:* ${plano.label} (${plano.photos} fotos | ${plano.revisions} revisão(ões))\n` +
    `💰 *Valor total: R$${valorTotal.toFixed(2)}*\n\n` +
    `O que deseja fazer?`;

  return [montarMenu(resumo,
    [{ label: '💳 Gerar Pix' }, { label: '🔄 Alterar pedido' }, { label: '❓ Tirar dúvida' }]
  )];
}

async function gerarPagamento(telefone, nome) {
  const cliente = getCliente(telefone);
  atualizarEtapa(telefone, ETAPAS.AGUARDANDO_PAGAMENTO);

  try {
    // Payment config com token do ambiente
    const paymentConfig = {
      ...config.payment,
      accessToken: process.env.MERCADO_PAGO_ACCESS_TOKEN
    };

    const pix = await criarCobrancaPix(paymentConfig, {
      nome, telefone,
      valor:    cliente.valor_total,
      descricao: `${cliente.tipo_nome} - ${cliente.plano_label}`,
    });

    atualizarEtapa(telefone, ETAPAS.AGUARDANDO_PAGAMENTO, { pagamento_id: pix.id, codigo_pix: pix.codigoPix });

    return [
      msg(`🎉 *Pedido confirmado!*\n\n💰 *Valor:* R$${Number(pix.valor).toFixed(2)}\n⏰ *Expira em:* ${config.payment.expirationMinutes || 30} minutos`),
      img(pix.qrUrl || '', ''),  // Usar URL em vez de buffer
      msg(`*Copie o Pix abaixo:*\n\n\`${pix.codigoPix}\``),
      msg(`✅ Assim que pagar, você recebe confirmação automática! 🎊`),
    ];
  } catch (e) {
    console.error('Erro ao gerar Pix:', e.response?.data || e.message);
    atualizarEtapa(telefone, ETAPAS.AGUARDANDO_CONFIRMACAO);
    return [msg('❌ Erro ao gerar a cobrança. Tente novamente digitando *1*.\n\nSe o erro persistir, entre em contato conosco.')];
  }
}

module.exports = { processarMensagem };
