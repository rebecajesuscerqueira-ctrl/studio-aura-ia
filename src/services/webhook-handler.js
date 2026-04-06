const state = require('../../bot/state');
const flow = require('../../bot/flow');
const whatsappApi = require('./whatsapp-cloud-api');

/**
 * Processa webhook de mensagens recebidas do Meta
 * @param {Object} entry - Entrada do webhook
 */
async function processarWebhook(entry) {
  try {
    // Extrair informações da mensagem
    const changes = entry.changes?.[0];
    if (!changes) return;

    const value = changes.value;
    const messages = value.messages || [];
    const contacts = value.contacts || [];

    // Se não houver mensagens, sair
    if (messages.length === 0) return;

    // Processar cada mensagem
    for (const message of messages) {
      await processarMensagem(message, contacts, value);
    }
  } catch (erro) {
    console.error('❌ Erro ao processar webhook:', erro);
  }
}

/**
 * Processa uma mensagem individual
 * @param {Object} message - Objeto da mensagem
 * @param {Array} contacts - Array de contatos
 * @param {Object} value - Valor completo do webhook
 */
async function processarMensagem(message, contacts, value) {
  try {
    const messageId = message.id;
    const timestamp = message.timestamp;
    const phoneId = message.from;
    const type = message.type;

    console.log(`📨 Mensagem recebida de ${phoneId}: tipo=${type}`);

    // Marcar como lido
    await whatsappApi.marcarComoLido(messageId);

    // Extrair texto da mensagem
    let textoMensagem = '';

    if (type === 'text') {
      textoMensagem = message.text?.body || '';
    } else if (type === 'button') {
      textoMensagem = message.button?.text || '';
    } else if (type === 'interactive') {
      // Resposta de botão ou lista
      const interactive = message.interactive;
      if (interactive?.type === 'button_reply') {
        textoMensagem = interactive.button_reply?.title || '';
      } else if (interactive?.type === 'list_reply') {
        textoMensagem = interactive.list_reply?.title || '';
      }
    } else {
      console.log(`⚠️ Tipo de mensagem não suportado: ${type}`);
      return;
    }

    if (!textoMensagem) {
      console.log('⚠️ Mensagem vazia recebida');
      return;
    }

    console.log(`📝 Texto: "${textoMensagem}"`);

    // Obter nome do contato
    const contact = contacts.find(c => c.wa_id === phoneId);
    const nomeCliente = contact?.profile?.name || phoneId;

    // Processar com a máquina de estados
    const resposta = await flow.processarMensagem(phoneId, textoMensagem, nomeCliente);

    // Enviar resposta
    if (resposta) {
      if (Array.isArray(resposta)) {
        // Múltiplas mensagens com delay
        for (const msg of resposta) {
          await enviarResposta(phoneId, msg);
          await new Promise(resolve => setTimeout(resolve, 800));
        }
      } else {
        await enviarResposta(phoneId, resposta);
      }
    }

    console.log('✅ Mensagem processada com sucesso\n');
  } catch (erro) {
    console.error('❌ Erro ao processar mensagem:', erro);
  }
}

/**
 * Envia resposta via WhatsApp Cloud API
 * @param {string} phoneId - ID do telefone
 * @param {Object} msg - Objeto da mensagem {tipo, conteudo, ...}
 */
async function enviarResposta(phoneId, msg) {
  try {
    switch (msg.tipo) {
      case 'texto':
        await whatsappApi.enviarMensagemTexto(phoneId, msg.conteudo);
        break;

      case 'imagem':
        await whatsappApi.enviarImagem(phoneId, msg.url, msg.caption);
        break;

      case 'botoes':
        await whatsappApi.enviarBotoes(phoneId, msg.texto, msg.botoes);
        break;

      case 'lista':
        await whatsappApi.enviarLista(phoneId, msg.texto, msg.botao, msg.secoes);
        break;

      default:
        console.warn(`Tipo de resposta desconhecido: ${msg.tipo}`);
    }
  } catch (erro) {
    console.error(`❌ Erro ao enviar resposta: ${erro.message}`);
  }
}

/**
 * Verifica a integridade do webhook (validação inicial do Meta)
 * @param {string} mode - 'subscribe' vindo do Meta
 * @param {string} verifyToken - Token de verificação do Meta
 * @returns {string|null} - Challenge se válido, null se inválido
 */
function verificarWebhook(mode, verifyToken) {
  if (mode === 'subscribe' && verifyToken === process.env.WHATSAPP_VERIFY_TOKEN) {
    console.log('✅ Webhook verificado com sucesso');
    return verifyToken;
  }
  console.log('❌ Webhook falhou na verificação');
  return null;
}

module.exports = {
  processarWebhook,
  processarMensagem,
  enviarResposta,
  verificarWebhook
};
