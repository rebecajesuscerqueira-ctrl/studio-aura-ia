# 📖 Guia Completo de Deployment

Siga este guia para colocar seu bot WhatsApp no ar!

## 🎯 Resumo do Processo

1. **Teste local** - Rodar no seu computador
2. **Enviar para GitHub** - Fazer upload do código
3. **Deploy no Render.com** - Bot no ar de graça
4. **Configurar webhook** - Conectar com WhatsApp

---

## PASSO 1️⃣: Teste Local

### Instalar dependências
```bash
npm install
```

### Criar arquivo `.env`
Crie um arquivo chamado `.env` (sem extensão) com:

```env
WHATSAPP_ACCESS_TOKEN=seu_token_meta
WHATSAPP_PHONE_NUMBER_ID=1040775919114637
WHATSAPP_VERIFY_TOKEN=AuraIA2025
MERCADO_PAGO_ACCESS_TOKEN=seu_token_mp
PORT=3000
NODE_ENV=development
```

**Como obter os tokens:**

#### WhatsApp Access Token
1. Acesse: https://developers.facebook.com
2. Selecione seu app
3. Vá em WhatsApp → API Setup
4. Copie o "Access Token"

#### Phone Number ID
1. Mesmo local: WhatsApp → API Setup
2. Procure por "Phone Number ID"

#### Mercado Pago Token
1. Acesse: https://www.mercadopago.com.br
2. Faça login
3. Vá em Suas integrações → OAuth
4. Copie o "Access Token"

### Rodar localmente
```bash
npm start
```

Você deve ver:
```
✅ Servidor escutando na porta 3000
```

### Testar se funciona
Abra outro terminal e rode:

```bash
curl http://localhost:3000/api/status
```

Deve retornar:
```json
{"status":"online"}
```

✅ Se funcionar, pode prosseguir!

---

## PASSO 2️⃣: Enviar para GitHub

### Opção A: Script Automático (Recomendado)

```bash
chmod +x push-to-github.sh
./push-to-github.sh
```

O script vai:
1. Inicializar git
2. Fazer commit
3. Enviar para GitHub
4. Pedir username e token do GitHub

### Opção B: Comandos Manuais

```bash
git init
git config user.name "Aura IA"
git config user.email "studioauraia@gmail.com"
git add .
git commit -m "Bot WhatsApp Cloud API"
git remote add origin https://github.com/studioauraia-star/studio-aura-ia.git
git branch -M main
git push -u origin main
```

### 🔐 Autenticação GitHub

Quando pedir "password", **NÃO use sua senha do GitHub!**

Use um **Personal Access Token**:

1. Acesse: https://github.com/settings/tokens
2. Clique "Generate new token (classic)"
3. Configure:
   - Dê um nome: "Studio Aura IA"
   - Marque "repo" (todas as opções)
   - Clique "Generate token"
4. Copie o token (é uma sequência longa)
5. Cole quando pedir a senha no terminal

✅ Agora seu código está no GitHub!

---

## PASSO 3️⃣: Deploy no Render.com (GRÁTIS!)

### Criar conta Render
1. Vá para: https://render.com
2. Clique "Sign Up"
3. **Use GitHub** (mais fácil)
4. Autorize o Render a acessar seu GitHub

### Criar Web Service

1. No Render, clique "New +"
2. Selecione "Web Service"
3. Escolha seu repositório `studio-aura-ia`
4. Preencha os campos:

```
Name: studio-aura-ia
Environment: Node
Build Command: npm install
Start Command: node index-cloud-api.js
```

### Adicionar Variáveis de Ambiente

1. Clique em "Environment"
2. Adicione cada variável:

```
WHATSAPP_ACCESS_TOKEN=seu_token_meta
WHATSAPP_PHONE_NUMBER_ID=1040775919114637
WHATSAPP_VERIFY_TOKEN=AuraIA2025
MERCADO_PAGO_ACCESS_TOKEN=seu_token_mp
PORT=3000
NODE_ENV=production
```

### Fazer Deploy

1. Clique "Create Web Service"
2. Render vai:
   - Baixar seu código
   - Instalar dependências
   - Iniciar o servidor

3. Espere aparecer a URL (algo como: `https://studio-aura-ia.onrender.com`)

✅ Seu bot está no ar!

---

## PASSO 4️⃣: Configurar Webhook Meta

Depois que o bot estiver rodando no Render:

1. Acesse: https://developers.facebook.com
2. Selecione seu app
3. Vá em **WhatsApp → Configuration**
4. Em "Webhook URL" coloque:
   ```
   https://seu-app.onrender.com/webhook
   ```
   (troque "seu-app" pela URL real do Render)

5. Em "Verify Token" coloque:
   ```
   AuraIA2025
   ```

6. Clique "Verify and Save"

Meta vai tentar validar. Se der ✅ verde, perfeito!

---

## 🧪 Testar Funcionamento

### Teste pelo API

```bash
curl https://seu-app.onrender.com/api/status
```

Deve retornar:
```json
{"status":"online"}
```

### Teste pelo WhatsApp

1. Salve o número de teste do WhatsApp na sua conta (dá na documentação da Meta)
2. Abra o WhatsApp
3. Mande uma mensagem para o número
4. Bot deve responder automaticamente

### Teste cada endpoint

```bash
# Status
curl https://seu-app.onrender.com/api/status

# Métricas
curl https://seu-app.onrender.com/api/metricas

# Clientes
curl https://seu-app.onrender.com/api/leads

# Pedidos
curl https://seu-app.onrender.com/api/pedidos
```

---

## 🚨 Erros Comuns

### "Webhook não valida"
**Solução:**
- Verifique se a URL do Render está correta
- Verifique se `WHATSAPP_VERIFY_TOKEN` é `AuraIA2025`
- Tente validar de novo no painel da Meta

### "Não consegue enviar mensagens"
**Solução:**
- Verifique se `WHATSAPP_ACCESS_TOKEN` é válido
- Verifique se `WHATSAPP_PHONE_NUMBER_ID` é correto
- Veja os logs no Render.com

### "Erro ao fazer deploy"
**Solução:**
- Verifique se todas variáveis de ambiente estão configuradas
- Clique "Redeploy" no Render
- Veja os logs de erro

### "Mercado Pago não funciona"
**Solução:**
- Verifique se o token é válido
- Verifique se Pix está ativado na sua conta
- Teste com o token de produção (não sandbox)

---

## 📊 Monitorar o Bot

### No Render.com

1. Vá para seu app
2. Clique em "Logs"
3. Veja as mensagens em tempo real

### Dados do Bot

Acesse pelo navegador:
- `https://seu-app.onrender.com/api/metricas` - Estatísticas
- `https://seu-app.onrender.com/api/leads` - Clientes
- `https://seu-app.onrender.com/api/pedidos` - Pedidos

---

## 🎓 Estrutura da Conversa (10 ETAPAS)

O bot segue esse fluxo:

1. **NOVO** - Cliente novo
2. **AGUARDANDO_TIPO** - Tipo de serviço (Profissional, Aniversário, etc)
3. **AGUARDANDO_PROFISSAO** - Profissão/área
4. **AGUARDANDO_NUM_PESSOAS** - Quantas pessoas
5. **AGUARDANDO_REFERENCIA** - Estilo de referência
6. **AGUARDANDO_PLANO** - Escolhe plano (3, 5, 10 ou 20 fotos)
7. **AGUARDANDO_CONFIRMACAO** - Confirmação do pedido
8. **AGUARDANDO_PAGAMENTO** - Recebe QR code Pix
9. **AGUARDANDO_FOTOS** - Cliente envia fotos
10. **PAGO** - Pedido completo

Você pode customizar tudo em `bot/flow.js`

---

## 💾 Banco de Dados

Os dados dos clientes ficam em `data/clients.json`:

```json
{
  "clientes": [
    {
      "telefone": "5511999999999",
      "nome": "João",
      "etapa": "PAGO",
      "pedido": {...}
    }
  ]
}
```

O arquivo é criado automaticamente no Render.com

---

## 🔒 Segurança

### O que está seguro
✅ `.env` não é enviado para GitHub (bloqueado por `.gitignore`)
✅ Credenciais não aparecem no código
✅ Tokens são lidos do ambiente em tempo de execução

### O que você deve fazer
- Nunca compartilhe seu `.env`
- Nunca commita `.env` ao GitHub
- Se expuser um token, regenere imediatamente no painel da Meta/Mercado Pago

---

## 🆘 Precisando de Ajuda?

1. Veja os **logs no Render.com**
2. Teste localmente primeiro
3. Verifique se todos os tokens estão corretos
4. Verifique se o webhook URL está correto

---

## 🚀 Próximas Melhorias (opcional)

Depois que tudo funcionar, você pode:

- Adicionar mais serviços em `config.json`
- Customizar as mensagens do bot
- Conectar a um banco de dados real (PostgreSQL)
- Fazer deploy em um VPS (Contabo R$15/mês ou DigitalOcean $5/mês)
- Adicionar painel de administrador

---

**Seu bot está pronto para o ar!** 🎉

Qualquer dúvida, veja os logs e os arquivos de código.
