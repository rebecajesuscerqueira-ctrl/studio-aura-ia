# ✅ Checklist Antes de Fazer Deploy

Marque cada item para garantir que tudo está pronto!

---

## 🔒 Segurança

- [ ] Arquivo `.env` foi criado
- [ ] `.env` contém todos os tokens:
  - [ ] `WHATSAPP_ACCESS_TOKEN`
  - [ ] `WHATSAPP_PHONE_NUMBER_ID`
  - [ ] `WHATSAPP_VERIFY_TOKEN` (AuraIA2025)
  - [ ] `MERCADO_PAGO_ACCESS_TOKEN`
- [ ] `.env` **NÃO está** no GitHub (verificar `.gitignore`)
- [ ] Nenhum token aparece em `config.json`
- [ ] Nenhum token aparece em arquivos `.js`

---

## 🖥️ Teste Local

- [ ] Node.js v16+ instalado (`node --version`)
- [ ] npm instalado (`npm --version`)
- [ ] `npm install` funcionou sem erros
- [ ] `npm start` inicia o servidor
- [ ] Servidor mostra: "✅ Servidor escutando na porta 3000"
- [ ] Servidor não tem erros no console

---

## 🧪 Testes da API

- [ ] `curl http://localhost:3000/api/status` retorna `{"status":"online"}`
- [ ] `curl http://localhost:3000/api/metricas` retorna dados
- [ ] `curl http://localhost:3000/api/leads` retorna lista vazia `[]`
- [ ] `curl http://localhost:3000/api/pedidos` retorna lista vazia `[]`

---

## 🔐 Credenciais Meta

- [ ] Access Token obtido no painel Meta (https://developers.facebook.com)
- [ ] Phone Number ID obtido (teste: 1040775919114637)
- [ ] Verify Token configurado (AuraIA2025)
- [ ] Token não expira em breve

---

## 💰 Credenciais Mercado Pago

- [ ] Access Token obtido (https://www.mercadopago.com.br)
- [ ] Conta verificada
- [ ] Pix ativado na conta
- [ ] Token é de **produção** (não sandbox)

---

## 📝 Configuração

- [ ] `config.json` foi revisado
- [ ] Nome do negócio está correto
- [ ] Mensagens estão em português
- [ ] Serviços listados correspondem ao seu negócio
- [ ] Planos e preços estão corretos

---

## 🌐 GitHub

- [ ] Repositório criado: `studioauraia-star/studio-aura-ia`
- [ ] Repositório é **público** ou **privado** (sua escolha)
- [ ] Código foi feito commit com: `git add .` → `git commit`
- [ ] Código foi enviado com: `git push -u origin main`
- [ ] `.env` **NÃO aparece** em `git status`

---

## 🚀 Render.com

- [ ] Conta Render criada (https://render.com)
- [ ] Conectado com GitHub
- [ ] Web Service criado
- [ ] Repositório conectado corretamente
- [ ] Build Command: `npm install`
- [ ] Start Command: `node index-cloud-api.js`

---

## 🔧 Variáveis de Ambiente (Render.com)

Verificar se todas estão configuradas em "Environment":

- [ ] `WHATSAPP_ACCESS_TOKEN` = seu token
- [ ] `WHATSAPP_PHONE_NUMBER_ID` = seu phone ID
- [ ] `WHATSAPP_VERIFY_TOKEN` = AuraIA2025
- [ ] `MERCADO_PAGO_ACCESS_TOKEN` = seu token MP
- [ ] `PORT` = 3000
- [ ] `NODE_ENV` = production

---

## 📱 Configuração Meta (Webhook)

- [ ] Meta app selecionado (https://developers.facebook.com)
- [ ] Webhook URL será: `https://seu-app.onrender.com/webhook`
- [ ] Verify Token será: `AuraIA2025`
- [ ] Subscription para `messages` e `message_status`

---

## ✨ Teste Final (APÓS deploy no Render)

- [ ] App rodando no Render.com (sem erros vermelhos)
- [ ] URL pública do Render.com está funcionando
- [ ] `curl https://seu-app.onrender.com/api/status` retorna online
- [ ] Webhook URL foi configurada no Meta
- [ ] Meta validou o webhook (✅ verde)
- [ ] Mensagem teste para o WhatsApp foi respondida
- [ ] Fluxo completo testado (até o pagamento Pix)

---

## 🚨 Se Algo Falhar

### Servidor não inicia
- [ ] Verifique se Node.js v16+ está instalado
- [ ] Verifique erros em `npm install`
- [ ] Verifique se `.env` existe e tem todos os campos
- [ ] Verifique em `LEIA-ME.md` a seção de erros

### Webhook não valida
- [ ] Verifique se URL do Render está correta
- [ ] Verifique se `WHATSAPP_VERIFY_TOKEN` é exatamente `AuraIA2025`
- [ ] Verifique se servidor está rodando (logs do Render)
- [ ] Tente validar de novo no painel Meta

### Mensagens não são enviadas
- [ ] Verifique logs no Render.com
- [ ] Verifique se `WHATSAPP_ACCESS_TOKEN` é válido
- [ ] Verifique se `WHATSAPP_PHONE_NUMBER_ID` é correto
- [ ] Teste novamente do Meta Webhook Tester

### Pagamento Pix não funciona
- [ ] Verifique se `MERCADO_PAGO_ACCESS_TOKEN` é válido
- [ ] Verifique se Pix está ativado na sua conta Mercado Pago
- [ ] Verifique se é token de produção (não sandbox)
- [ ] Veja logs no Render.com

---

## 🎯 Status do Deployment

**Marque seu progresso:**

```
[ ] Pré-requisitos atendidos
[ ] Código testado localmente
[ ] GitHub pronto
[ ] Render.com configurado
[ ] Deploy em execução
[ ] Webhook Meta configurado
[ ] Testes finais passando
[ ] ✨ BOT NO AR! ✨
```

---

## 📞 Próximo Contato

Se você der algum erro durante o deployment:

1. **Verifique os logs** (Render.com → Logs)
2. **Procure em LEIA-ME.md** a seção de erros
3. **Releia GUIA-DEPLOYMENT.md** para seu passo atual
4. **Teste localmente primeiro** antes de fazer mudanças

---

**Quando todos os itens forem marcados, seu bot está pronto para produção!** 🚀✨

Boa sorte! 🎉
