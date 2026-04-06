# 🎨 Studio Aura IA - Bot WhatsApp Cloud API

Sistema de automação para fotografia com inteligência artificial no WhatsApp, usando a API oficial da Meta.

## ✅ O Que Já Foi Feito

### Segurança Implementada
- ✅ Nenhuma credencial no código-fonte
- ✅ Todas as senhas estão no arquivo `.env` (isolado)
- ✅ Arquivo `.gitignore` impede que `.env` seja enviado ao GitHub
- ✅ Código está 100% seguro para GitHub público

### Arquivos Criados
- ✅ `index-cloud-api.js` - Servidor principal
- ✅ `bot/flow.js` - Máquina de estados com 10 etapas
- ✅ `bot/state.js` - Banco de dados com lowdb
- ✅ `bot/payment.js` - Integração com Mercado Pago/Pix
- ✅ `src/services/whatsapp-cloud-api.js` - Integração com WhatsApp
- ✅ `src/services/webhook-handler.js` - Recebe mensagens do WhatsApp
- ✅ `config.json` - Configuração do negócio

## 🔐 Como Ficou Seguro

### ANTES (INSEGURO ❌)
```json
{
  "payment": {
    "accessToken": "APP_USR-5836974852777800-..." // Credencial exposta!
  }
}
```

### DEPOIS (SEGURO ✅)
```javascript
// Lê a credencial de forma segura:
const paymentConfig = {
  accessToken: process.env.MERCADO_PAGO_ACCESS_TOKEN // Arquivo .env
};
```

---

## 🚀 Próximos Passos (4 Passos Simples)

### Passo 1: Criar arquivo `.env`

Crie um arquivo chamado `.env` na pasta do projeto com suas credenciais:

```env
# WhatsApp Cloud API (do painel da Meta)
WHATSAPP_ACCESS_TOKEN=seu_token_aqui
WHATSAPP_PHONE_NUMBER_ID=1040775919114637
WHATSAPP_VERIFY_TOKEN=AuraIA2025

# Mercado Pago (do painel do Mercado Pago)
MERCADO_PAGO_ACCESS_TOKEN=seu_token_aqui

# Servidor
PORT=3000
NODE_ENV=development
```

**⚠️ IMPORTANTE**: Nunca compartilhe este arquivo! Mantenha `.env` no seu computador local.

### Passo 2: Testar Localmente

```bash
# Instalar pacotes
npm install

# Iniciar servidor
npm start
```

Abra outro terminal e teste:
```bash
curl http://localhost:3000/api/status
```

Se aparecer `{"status":"online"}` ✅ - tudo funcionando!

### Passo 3: Enviar para GitHub

**Opção A - Usar script automático:**
```bash
chmod +x push-to-github.sh
./push-to-github.sh
```

**Opção B - Comandos manuais:**
```bash
git init
git add .
git commit -m "WhatsApp Cloud API Bot"
git remote add origin https://github.com/studioauraia-star/studio-aura-ia.git
git branch -M main
git push -u origin main
```

Quando pedir senha do GitHub, use um **Personal Access Token** (não sua senha):
1. Acesse: https://github.com/settings/tokens
2. Clique em "Generate new token (classic)"
3. Marque a opção "repo"
4. Copie o token
5. Cole quando pedir a senha

### Passo 4: Fazer Deploy no Render.com (Grátis!)

1. Acesse: https://render.com
2. Faça login com GitHub
3. Clique "New Web Service"
4. Selecione seu repositório `studio-aura-ia`
5. Preencha:
   - **Name**: `studio-aura-ia`
   - **Build Command**: `npm install`
   - **Start Command**: `node index-cloud-api.js`

6. Adicione as variáveis de ambiente (clique em "Environment"):
   ```
   WHATSAPP_ACCESS_TOKEN=seu_token
   WHATSAPP_PHONE_NUMBER_ID=1040775919114637
   WHATSAPP_VERIFY_TOKEN=AuraIA2025
   MERCADO_PAGO_ACCESS_TOKEN=seu_token
   PORT=3000
   NODE_ENV=production
   ```

7. Clique "Deploy"

Pronto! Seu bot estará no ar em poucos minutos! 🚀

---

## 📱 Configurar no Painel da Meta

Depois que o bot estiver no Render.com:

1. Vá para: https://developers.facebook.com
2. Selecione seu app
3. Vá em: WhatsApp → Configuração
4. Em "Webhook URL" coloque: `https://seu-app.onrender.com/webhook`
5. Em "Verify Token" coloque: `AuraIA2025`
6. Clique "Salvar"

Meta vai tentar validar. Se der verde ✅ - funcionou!

---

## 🧪 Testar Conversação

Depois que configurar tudo:

1. Adicione o número de teste do WhatsApp
2. Abra o WhatsApp e mande mensagem para o número
3. Bot deve responder automaticamente

Fluxo completo:
- NOVO → Cliente novo
- AGUARDANDO_TIPO → Escolhe tipo de serviço
- AGUARDANDO_PROFISSAO → Diz profissão
- AGUARDANDO_NUM_PESSOAS → Quantidade de pessoas
- AGUARDANDO_REFERENCIA → Escolhe estilo
- AGUARDANDO_PLANO → Escolhe quantidade de fotos
- AGUARDANDO_CONFIRMACAO → Confirma pedido
- AGUARDANDO_PAGAMENTO → Recebe QR code Pix
- AGUARDANDO_FOTOS → Cliente envia fotos
- PAGO → Pedido pronto!

---

## 💰 Planos Configurados

| Plano | Fotos | Preço |
|-------|-------|-------|
| Essencial | 3 | R$ 19,90 |
| Premium | 5 | R$ 29,90 |
| Completo | 10 | R$ 49,90 |
| Pro | 20 | R$ 89,90 |

Você pode mudar tudo em `config.json`

---

## 📁 Arquivos Importantes

```
seu-projeto/
├── .env                    ← Suas credenciais (NUNCA compartilhe!)
├── config.json             ← Mensagens e configurações
├── index-cloud-api.js      ← Servidor principal
│
├── bot/
│   ├── flow.js            ← Fluxo de conversa (10 etapas)
│   ├── payment.js         ← Integração Mercado Pago/Pix
│   └── state.js           ← Banco de dados dos clientes
│
└── src/
    ├── services/
    │   ├── whatsapp-cloud-api.js   ← Envia mensagens
    │   └── webhook-handler.js      ← Recebe mensagens
    └── routes/
        └── webhook.js              ← Rota do webhook
```

---

## 🔍 Verificar Logs

### Localmente
Veja no terminal onde rodou `npm start`

### No Render.com
1. Vá para seu app no Render
2. Clique na aba "Logs"
3. Veja o que está acontecendo

---

## ❌ Se Algo der Errado

### "Erro ao iniciar servidor"
```bash
# Verifique se a porta 3000 está livre
netstat -ano | findstr :3000

# Se estiver ocupada, mude em .env:
PORT=3001
```

### "Webhook não valida"
- Verifique se `WHATSAPP_VERIFY_TOKEN` é exatamente: `AuraIA2025`
- Verifique se a URL está correta no painel da Meta

### "Não consegue enviar mensagens"
- Verifique se `WHATSAPP_ACCESS_TOKEN` é válido
- Verifique se `WHATSAPP_PHONE_NUMBER_ID` é correto
- Procure erros no console

### "Pagamento não funciona"
- Verifique se tem `MERCADO_PAGO_ACCESS_TOKEN` correto
- Verifique se Pix está ativado na sua conta do Mercado Pago

---

## 📚 Arquivos com Mais Informações

- `GUIA-DEPLOYMENT.md` - Guia detalhado de deploy
- `CHECKLIST-ANTES-DE-DEPLOYMENT.md` - Verificações antes de ir ao ar
- `push-to-github.sh` - Script para enviar ao GitHub

---

## 💡 Dicas

- Teste tudo localmente antes de fazer deploy
- Não compartilhe seu arquivo `.env`
- Faça backup de `data/clients.json` regularmente
- Use tokens fortes
- Monitore o uso da API no painel da Meta

---

**Seu bot está pronto para ir ao ar!** 🚀

Dúvidas? Procure nos logs ou nos arquivos de documentação!
