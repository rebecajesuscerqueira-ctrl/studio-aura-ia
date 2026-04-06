# 🚀 Guia de Configuração - WhatsApp Cloud API

## Resumo da Migração

Você está migrando de:
- ❌ **Baileys** (não-oficial, sem botões, sem fees)
- ✅ **WhatsApp Cloud API** (oficial, com botões, com fees)

## ✅ O que você já tem:

```
✅ Access Token: EAAaJYi1BplioRRK3EdflOjRpvOi1lON3TWes9D914wkyZARd2Mi65UZCbRB62CBpwl1YLws9r2BOEaWwyNkpxo2jNH2BQj1bdQCFnZCYHqV5org5nJXC5WrYtSHB2CGe0s1AhAD3g4QFoQvIAi3dP13c2AXTs4Kh1OghjhnUVVo1N7fcj79jcsrUFCKPQzQQ6dhsNTiurBQZDZD
✅ Phone Number ID: 1040775919114637
✅ App ID: 206763377045252
✅ Verify Token: AuraIA2025
✅ .env configurado
```

## 📋 Próximos passos:

### 1️⃣ Instalar dependências (se precisar de novas)

```bash
npm install dotenv axios
```

### 2️⃣ Atualizar estrutura de pastas

Você agora tem:

```
projeto/
├── .env                              (novo)
├── index-cloud-api.js               (novo - usar este!)
├── index.js                          (antigo - manter como backup)
├── src/
│   ├── services/
│   │   ├── whatsapp-cloud-api.js    (novo)
│   │   └── webhook-handler.js       (novo)
│   └── routes/
│       └── webhook.js               (novo)
├── bot/
│   ├── state.js                     (existente - manter)
│   ├── payment.js                   (existente - manter)
│   └── flow.js                      (existente - PRECISA ADAPTAR)
└── public/
    └── index.html                   (existente - funciona igual)
```

### 3️⃣ Adaptar flow.js para Cloud API

**IMPORTANTE:** O `flow.js` ainda usa `enviarMensagem()` do Baileys. Você precisa adaptar para usar os novos métodos da Cloud API.

Mudanças necessárias em `bot/flow.js`:

```javascript
// ANTES (Baileys):
const whatsapp = require('../bot/whatsapp');
await whatsapp.enviarMensagem(remoteJid, "Olá!");

// DEPOIS (Cloud API):
const whatsappApi = require('../src/services/whatsapp-cloud-api');
await whatsappApi.enviarMensagemTexto(telefone, "Olá!");
```

Novo padrão de resposta em `flow.js`:

```javascript
// ANTES:
return "Texto simples";

// DEPOIS (array de objetos):
return [
  { tipo: 'texto', conteudo: 'Primeira mensagem' },
  { tipo: 'texto', conteudo: 'Segunda mensagem' },
  { tipo: 'imagem', url: 'https://...', caption: 'Legenda' }
];
```

### 4️⃣ Configurar webhook no Meta

**Acesse:** https://developers.facebook.com/apps/206763377045252/webhooks/

1. Clique em **"Editar"** ou **"Configurar"**
2. Configure com:
   - **URL de callback:** `https://sua_url.com/webhook` (ou ngrok)
   - **Verify token:** `AuraIA2025`
   - **Webhook fields:** selecione `messages` e `message_status`

3. Clique em **"Verificar"** (o servidor vai responder com o token)

4. Se passar, clique em **"Salvar"**

### 5️⃣ Iniciar o novo servidor

```bash
# Para substituir o antigo:
mv index.js index-baileys-backup.js
mv index-cloud-api.js index.js

# Ou rodar o novo diretamente:
node index-cloud-api.js
```

### 6️⃣ Testar

Envie uma mensagem via WhatsApp para o número de teste (`+1 555-173-6090` ou seu número real)

Você deve ver:

```
📥 Webhook POST recebido
📝 Texto: "oi"
✅ Mensagem processada com sucesso
```

## ⚠️ Diferenças importantes:

| Baileys | Cloud API |
|---------|-----------|
| Simples + rápido | Mais robusto |
| Sem botões | COM BOTÕES ✨ |
| WhatsApp bloqueia | Oficial - nunca bloqueia |
| Sem custo | R$0.04-0.10/msg após 1000/mês |
| Sempre conectado | Webhooks = stateless |
| Simula WhatsApp Web | API real |

## 🆘 Troubleshooting:

### Webhook não verifica?
- ✅ Verifique se .env está correto
- ✅ Verifique URL está acessível de fora (use ngrok se local)
- ✅ Verify token deve estar EXATAMENTE igual em Meta e .env

### Mensagens não chegam?
- ✅ Verifique Access Token está válido
- ✅ Verifique Phone Number ID
- ✅ Teste com curl:

```bash
curl -X POST "https://graph.instagram.com/v18.0/1040775919114637/messages" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messaging_product": "whatsapp",
    "to": "PHONE_NUMBER",
    "type": "text",
    "text": { "body": "Teste" }
  }'
```

## 📚 Próxima fase:

Depois que tudo funcionar:

1. ✅ Testar fluxo de mensagens
2. ✅ Adaptar flow.js completamente
3. ✅ Implementar BOTÕES interativos
4. ✅ Implementar LISTAS interativas
5. ✅ Deploy em VPS (não ngrok)

---

**Status:** ⏳ Aguardando configuração do webhook no Meta

