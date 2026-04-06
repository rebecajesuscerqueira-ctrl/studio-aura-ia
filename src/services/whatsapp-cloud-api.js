const axios = require('axios');

const WHATSAPP_API_URL = 'https://graph.instagram.com/v18.0';
const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;

/**
 * Envia uma mensagem de texto via WhatsApp Cloud API
 * @param {string} recipientPhone - Número do destinatário (sem +, apenas dígitos)
 * @param {string} message - Texto da mensagem
 */
async function enviarMensagemTexto(recipientPhone, message) {
  try {
    const url = `${WHATSAPP_API_URL}/${phoneNumberId}/messages`;

    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: recipientPhone,
      type: 'text',
      text: {
        preview_url: false,
        body: message
      }
    };

    const response = await axios.post(url, payload, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`✅ Mensagem enviada para ${recipientPhone}:`, response.data);
    return response.data;
  } catch (error) {
    console.error(`❌ Erro ao enviar mensagem:`, error.response?.data || error.message);
    throw error;
  }
}

/**
 * Envia uma imagem via WhatsApp Cloud API
 * @param {string} recipientPhone - Número do destinatário
 * @param {string} imageUrl - URL da imagem
 * @param {string} caption - Legenda da imagem (opcional)
 */
async function enviarImagem(recipientPhone, imageUrl, caption = '') {
  try {
    const url = `${WHATSAPP_API_URL}/${phoneNumberId}/messages`;

    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: recipientPhone,
      type: 'image',
      image: {
        link: imageUrl,
        ...(caption && { caption })
      }
    };

    const response = await axios.post(url, payload, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`✅ Imagem enviada para ${recipientPhone}`);
    return response.data;
  } catch (error) {
    console.error(`❌ Erro ao enviar imagem:`, error.response?.data || error.message);
    throw error;
  }
}

/**
 * Envia mensagem com botões interativos
 * @param {string} recipientPhone - Número do destinatário
 * @param {string} bodyText - Texto da mensagem
 * @param {Array} buttons - Array de botões [{id, title}, ...]
 */
async function enviarBotoes(recipientPhone, bodyText, buttons) {
  try {
    const url = `${WHATSAPP_API_URL}/${phoneNumberId}/messages`;

    // Validar: máximo 3 botões
    if (buttons.length > 3) {
      throw new Error('Máximo de 3 botões permitidos');
    }

    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: recipientPhone,
      type: 'interactive',
      interactive: {
        type: 'button',
        body: {
          text: bodyText
        },
        action: {
          buttons: buttons.map((btn, index) => ({
            type: 'reply',
            reply: {
              id: btn.id || `btn_${index}`,
              title: btn.title
            }
          }))
        }
      }
    };

    const response = await axios.post(url, payload, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`✅ Mensagem com botões enviada para ${recipientPhone}`);
    return response.data;
  } catch (error) {
    console.error(`❌ Erro ao enviar botões:`, error.response?.data || error.message);
    throw error;
  }
}

/**
 * Envia uma lista interativa
 * @param {string} recipientPhone - Número do destinatário
 * @param {string} bodyText - Texto da mensagem
 * @param {string} buttonText - Texto do botão (ex: "Ver opções")
 * @param {Array} sections - Seções com opções [{title, rows: [{id, title, description}, ...]}]
 */
async function enviarLista(recipientPhone, bodyText, buttonText, sections) {
  try {
    const url = `${WHATSAPP_API_URL}/${phoneNumberId}/messages`;

    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: recipientPhone,
      type: 'interactive',
      interactive: {
        type: 'list',
        body: {
          text: bodyText
        },
        action: {
          button: buttonText,
          sections: sections
        }
      }
    };

    const response = await axios.post(url, payload, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`✅ Lista enviada para ${recipientPhone}`);
    return response.data;
  } catch (error) {
    console.error(`❌ Erro ao enviar lista:`, error.response?.data || error.message);
    throw error;
  }
}

/**
 * Marca uma mensagem como lida
 * @param {string} messageId - ID da mensagem recebida
 */
async function marcarComoLido(messageId) {
  try {
    const url = `${WHATSAPP_API_URL}/${phoneNumberId}/messages`;

    const payload = {
      messaging_product: 'whatsapp',
      status: 'read',
      message_id: messageId
    };

    const response = await axios.post(url, payload, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    return response.data;
  } catch (error) {
    console.error(`❌ Erro ao marcar como lido:`, error.response?.data || error.message);
  }
}

module.exports = {
  enviarMensagemTexto,
  enviarImagem,
  enviarBotoes,
  enviarLista,
  marcarComoLido
};
