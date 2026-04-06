# Automação Completa de Atendimento WhatsApp — Ensaios Fotográficos com IA
### Guia prático para iniciantes usando n8n + WhatsApp Business API + Pix

---

## ÍNDICE

1. [Visão Geral da Arquitetura](#1-visão-geral)
2. [Pré-requisitos e Configurações Iniciais](#2-pré-requisitos)
3. [Como o Controle de Estado Funciona](#3-controle-de-estado)
4. [Workflow 1 — Recebedor Central de Mensagens](#4-workflow-1)
5. [Workflow 2 — Boas-vindas + Seleção de Tipo](#5-workflow-2)
6. [Workflow 3 — Fluxo Profissional](#6-workflow-3)
7. [Workflow 4 — Fluxo Casal / Família](#7-workflow-4)
8. [Workflow 5 — Envio de Referências + Escolha](#8-workflow-5)
9. [Workflow 6 — Seleção de Plano + Resumo](#9-workflow-6)
10. [Workflow 7 — Geração de Pagamento Pix](#10-workflow-7)
11. [Workflow 8 — Webhook de Confirmação de Pagamento](#11-workflow-8)
12. [Workflow 9 — Fila de Produção + Instruções Finais](#12-workflow-9)
13. [Todos os Códigos JavaScript](#13-códigos)
14. [Exemplos de Payloads](#14-payloads)
15. [Checklist de Implementação](#15-checklist)

---

## 1. VISÃO GERAL

### Diagrama do fluxo completo

```
Cliente manda mensagem
         ↓
  [Webhook WhatsApp]
         ↓
  Ler estado do cliente (Data Store)
         ↓
  SWITCH → qual etapa está o cliente?
         ↓
  ┌──────────────────────────────────────┐
  │  ETAPA 0: Novo cliente               │
  │  → Boas-vindas + botões de tipo      │
  └──────────────────────────────────────┘
         ↓
  ┌──────────────────────────────────────┐
  │  ETAPA 1: Escolheu tipo              │
  │  ├── Profissional → pede profissão   │
  │  ├── Casal/Família → pede nº pessoas │
  │  └── Individual → vai pra referência │
  └──────────────────────────────────────┘
         ↓
  ┌──────────────────────────────────────┐
  │  ETAPA 2: Dados coletados            │
  │  → Envia referências visuais (3)     │
  └──────────────────────────────────────┘
         ↓
  ┌──────────────────────────────────────┐
  │  ETAPA 3: Referência escolhida       │
  │  → Mostra planos (1/3/5/10 fotos)    │
  └──────────────────────────────────────┘
         ↓
  ┌──────────────────────────────────────┐
  │  ETAPA 4: Plano escolhido            │
  │  → Calcula valor total               │
  │  → Mostra resumo completo            │
  │  → Botão confirmar                   │
  └──────────────────────────────────────┘
         ↓
  ┌──────────────────────────────────────┐
  │  ETAPA 5: Cliente confirmou          │
  │  → Gera cobrança Pix (Asaas)         │
  │  → Envia QR Code + código copia/cola │
  └──────────────────────────────────────┘
         ↓
  ┌──────────────────────────────────────┐
  │  WEBHOOK PAGAMENTO (separado)        │
  │  → Recebe confirmação Asaas          │
  │  → Marca como pago                   │
  │  → Adiciona no Google Sheets         │
  │  → Envia mensagem + instruções       │
  └──────────────────────────────────────┘
```

### Tecnologias usadas

| Ferramenta | Para quê |
|---|---|
| **n8n** (auto-hospedado ou cloud) | Motor de automação — controla tudo |
| **WhatsApp Business Cloud API** | Envio e recebimento de mensagens |
| **n8n Data Store** | Salvar estado e dados de cada cliente |
| **Asaas** ou **Mercado Pago** | Gerar cobrança Pix e receber webhook |
| **Google Sheets** | Fila de produção |

---

## 2. PRÉ-REQUISITOS

### 2.1 Contas que você precisa criar

**A) WhatsApp Business Cloud API (Meta)**
1. Acesse: https://developers.facebook.com
2. Crie um App do tipo "Business"
3. Adicione o produto "WhatsApp"
4. Anote:
   - `Phone Number ID` (ID do seu número)
   - `WhatsApp Business Account ID`
   - `Access Token` (Token de acesso permanente)
5. Verifique o número de telefone no painel

**B) n8n**
- Opção 1 (mais fácil): Conta no n8n Cloud → https://n8n.io (plano gratuito existe)
- Opção 2: Instalar no servidor próprio (Railway, Render, VPS)

**C) Asaas** (recomendado — API Pix mais simples que Mercado Pago)
1. Crie conta em: https://asaas.com
2. Vá em "Minha Conta" → "Integrações" → "API"
3. Copie a `API Key`

**D) Google Sheets**
- Crie uma planilha com as colunas: `Nome | Telefone | Tipo | Referência | Plano | Valor | Pessoas | Status | Data`
- Compartilhe com a conta de serviço do Google (veja no n8n como configurar Google Sheets)

---

### 2.2 Configurar o Webhook do WhatsApp no n8n

1. No n8n, crie um workflow novo
2. Adicione um node **Webhook** (tipo: POST)
3. Copie a URL gerada (ex: `https://sua-instancia.n8n.cloud/webhook/whatsapp`)
4. No painel da Meta (developers.facebook.com):
   - Vá em WhatsApp → Configuration
   - Cole a URL no campo **Callback URL**
   - No campo **Verify Token**, coloque qualquer palavra (ex: `meutoken123`)
   - Clique em "Verify and Save"
5. No n8n, configure o node Webhook para responder com o verify_token (detalhe no Workflow 1)

---

## 3. CONTROLE DE ESTADO

Este é o "cérebro" do sistema. Cada cliente fica em uma etapa diferente do fluxo, e precisamos lembrar onde cada um está.

### Como o Data Store funciona no n8n

O **n8n Data Store** é como uma tabela de banco de dados simples. Vamos salvar um registro por cliente (identificado pelo telefone).

### Estrutura do registro de cada cliente

```json
{
  "telefone": "5511999999999",
  "etapa": "AGUARDANDO_TIPO",
  "nome": "João Silva",
  "tipo_ensaio": "profissional",
  "profissao": "advogado",
  "categoria_profissional": "juridico",
  "num_pessoas": 1,
  "pessoas_extras": 0,
  "referencia_escolhida": "ref_2",
  "plano": "5_fotos",
  "valor_plano": 97,
  "valor_total": 97,
  "pagamento_id": "pay_abc123",
  "status_pagamento": "pendente"
}
```

### Tabela de etapas (ENUM de estados)

| Código da Etapa | Significado |
|---|---|
| `NOVO` | Primeiro contato — enviar boas-vindas |
| `AGUARDANDO_TIPO` | Aguardando escolha do tipo de ensaio |
| `AGUARDANDO_PROFISSAO` | (Profissional) Aguardando texto com profissão |
| `AGUARDANDO_NUM_PESSOAS` | (Casal/Família) Aguardando número de pessoas |
| `AGUARDANDO_REFERENCIA` | Aguardando escolha de referência |
| `AGUARDANDO_PLANO` | Aguardando escolha de plano |
| `AGUARDANDO_CONFIRMACAO` | Aguardando confirmação do resumo |
| `AGUARDANDO_PAGAMENTO` | Aguardando pagamento |
| `PAGO` | Pagamento confirmado |

---

## 4. WORKFLOW 1 — RECEBEDOR CENTRAL DE MENSAGENS

Este é o workflow principal. Ele recebe TODAS as mensagens e redireciona para o handler correto.

### Nodes neste workflow:

```
[Webhook] → [Verificar se é mensagem] → [Extrair dados] → [Ler estado] → [SWITCH por etapa] → [Chamar sub-workflow correto]
```

---

### Node 1: Webhook

**Tipo:** Webhook
**Método:** POST
**Path:** `whatsapp` (URL final: `.../webhook/whatsapp`)
**Authentication:** None

**Configuração especial para verificação da Meta:**
No campo "Response Mode", selecione "Last Node" e adicione este código no **Respond to Webhook** node:

```javascript
// Este trecho verifica o webhook da Meta
const query = $input.first().json.query;
if (query && query['hub.mode'] === 'subscribe') {
  return {
    statusCode: 200,
    body: query['hub.challenge']
  };
}
```

---

### Node 2: IF — Verificar se é mensagem real

**Tipo:** IF
**Condição:** `{{ $json.body.entry[0].changes[0].value.messages }}` existe e não é vazio

- **TRUE** → segue para extração
- **FALSE** → responder 200 OK e parar (são notificações de status, não mensagens)

---

### Node 3: Code — Extrair dados da mensagem

**Tipo:** Code (JavaScript)

```javascript
// Extrai os dados relevantes da mensagem do WhatsApp
const entry = $input.first().json.body.entry[0];
const change = entry.changes[0].value;
const message = change.messages[0];
const contact = change.contacts[0];

// Tipo de mensagem: text, interactive (botão/lista), image, etc.
const messageType = message.type;

let messageText = '';
let buttonId = '';
let listId = '';

if (messageType === 'text') {
  messageText = message.text.body;
} else if (messageType === 'interactive') {
  if (message.interactive.type === 'button_reply') {
    buttonId = message.interactive.button_reply.id;
    messageText = message.interactive.button_reply.title;
  } else if (message.interactive.type === 'list_reply') {
    listId = message.interactive.list_reply.id;
    messageText = message.interactive.list_reply.title;
  }
}

return {
  telefone: message.from,             // ex: "5511999999999"
  nome: contact.profile.name,         // Nome salvo no WhatsApp
  messageType,
  messageText,
  buttonId,
  listId,
  timestamp: message.timestamp,
  phoneNumberId: change.metadata.phone_number_id
};
```

---

### Node 4: n8n Data Store — Ler estado do cliente

**Tipo:** n8n nodes → Data Store (Get)
**Operation:** Get
**Key:** `{{ $json.telefone }}`
**Store Name:** `clientes_estado`

> Se não existir registro, retorna vazio — vamos tratar isso como "NOVO"

---

### Node 5: Code — Determinar etapa atual

**Tipo:** Code (JavaScript)

```javascript
const dadosMensagem = $input.first().json;
const storeData = $('Data Store - Ler').first().json; // ajuste o nome do node

// Se não tem estado salvo, é novo cliente
const etapaAtual = storeData?.etapa || 'NOVO';

return {
  ...dadosMensagem,
  etapa: etapaAtual,
  dadosCliente: storeData || {}
};
```

---

### Node 6: Switch — Redirecionar por etapa

**Tipo:** Switch
**Valor:** `{{ $json.etapa }}`

| Caso | Valor | Próximo node |
|---|---|---|
| Case 1 | `NOVO` | → Workflow Boas-vindas |
| Case 2 | `AGUARDANDO_TIPO` | → Processar escolha de tipo |
| Case 3 | `AGUARDANDO_PROFISSAO` | → Processar profissão |
| Case 4 | `AGUARDANDO_NUM_PESSOAS` | → Processar número de pessoas |
| Case 5 | `AGUARDANDO_REFERENCIA` | → Processar referência |
| Case 6 | `AGUARDANDO_PLANO` | → Processar plano |
| Case 7 | `AGUARDANDO_CONFIRMACAO` | → Processar confirmação |
| Case 8 | `AGUARDANDO_PAGAMENTO` | → Lembrar do pagamento |
| Default | (qualquer outro) | → Mensagem de ajuda |

---

### Node 7: HTTP Request — Responder 200 OK para a Meta

**Tipo:** Respond to Webhook
**Status Code:** 200
**Body:** `OK`

> A Meta exige resposta em menos de 5 segundos. Responda imediatamente e processe em paralelo.

---

## 5. WORKFLOW 2 — BOAS-VINDAS + SELEÇÃO DE TIPO

### Nodes:

```
[Trigger: Sub-workflow] → [Salvar cliente como NOVO] → [Enviar boas-vindas com botões]
```

---

### Node 1: Code — Montar mensagem de boas-vindas com Lista Interativa

**Tipo:** Code (JavaScript)

```javascript
const { telefone, nome, phoneNumberId } = $input.first().json;

// Mensagem interativa com lista (suporta mais de 3 opções)
const payload = {
  messaging_product: "whatsapp",
  recipient_type: "individual",
  to: telefone,
  type: "interactive",
  interactive: {
    type: "list",
    header: {
      type: "text",
      text: "✨ Studio Aura IA"
    },
    body: {
      text: `Olá, ${nome}! 👋\n\nSeja bem-vindo(a) ao nosso atendimento!\n\nSomos especializados em *ensaios fotográficos com IA* de alta qualidade.\n\nQual tipo de ensaio você deseja? 👇`
    },
    footer: {
      text: "Escolha uma opção abaixo"
    },
    action: {
      button: "Ver opções",
      sections: [
        {
          title: "Tipos de Ensaio",
          rows: [
            { id: "tipo_profissional", title: "💼 Profissional", description: "LinkedIn, currículo, site..." },
            { id: "tipo_aniversario", title: "🎂 Aniversário", description: "Ensaio comemorativo" },
            { id: "tipo_formatura", title: "🎓 Formatura", description: "Celebre sua conquista" },
            { id: "tipo_casal", title: "💑 Casal", description: "Ensaio romântico a dois" },
            { id: "tipo_familia", title: "👨‍👩‍👧 Família", description: "Para toda a família" },
            { id: "tipo_individual", title: "🌟 Individual", description: "Qualquer outro ensaio" }
          ]
        }
      ]
    }
  }
};

return { payload, phoneNumberId };
```

---

### Node 2: HTTP Request — Enviar mensagem via WhatsApp API

**Tipo:** HTTP Request
**Method:** POST
**URL:** `https://graph.facebook.com/v19.0/{{ $json.phoneNumberId }}/messages`

**Headers:**
```
Authorization: Bearer SEU_ACCESS_TOKEN_AQUI
Content-Type: application/json
```

**Body (JSON):** `{{ $json.payload }}`

---

### Node 3: Data Store — Salvar estado AGUARDANDO_TIPO

**Tipo:** Data Store (Set)
**Key:** `{{ $json.telefone }}`
**Data:**
```json
{
  "telefone": "{{ $json.telefone }}",
  "nome": "{{ $json.nome }}",
  "etapa": "AGUARDANDO_TIPO",
  "num_pessoas": 1,
  "pessoas_extras": 0
}
```

---

## 6. WORKFLOW 3 — FLUXO PROFISSIONAL

Ativado quando `etapa = AGUARDANDO_TIPO` e o cliente escolheu `tipo_profissional`.

### Sub-fluxo 3A: Perguntar profissão

```
[Receber escolha] → [IF: escolheu profissional?] → [Salvar tipo] → [Pedir profissão em texto]
```

### Node: Pedir profissão — Code

```javascript
const { telefone, nome, phoneNumberId } = $input.first().json;

const payload = {
  messaging_product: "whatsapp",
  to: telefone,
  type: "text",
  text: {
    body: `Ótimo! Para personalizar seu ensaio profissional, me conta:\n\n*Qual é a sua profissão ou área de atuação?*\n\nExemplos: advogado, médico, nutricionista, engenheiro, empresário...\n\nDigite aqui 👇`
  }
};

return { payload, phoneNumberId };
```

**Salvar estado:** `AGUARDANDO_PROFISSAO`

---

### Sub-fluxo 3B: Classificar profissão automaticamente

Quando `etapa = AGUARDANDO_PROFISSAO` e chega uma mensagem de texto:

### Node: Code — Classificar categoria profissional

```javascript
const profissao = $input.first().json.messageText.toLowerCase();

// Mapeamento de palavras-chave para categorias
const categorias = {
  juridico: ['advogad', 'jurídic', 'juridic', 'direito', 'promotor', 'juiz', 'defensor', 'procurador'],
  saude: ['médic', 'medic', 'enfermeir', 'fisioter', 'nutri', 'odontolog', 'dentist', 'farmac', 'psicolog', 'terapeut', 'veterinár'],
  estetica: ['esteticist', 'cabeleleir', 'maquiad', 'manicure', 'barbeiro', 'coach de beleza', 'beauty'],
  corporativo: ['executiv', 'gerente', 'diretor', 'ceo', 'empresári', 'gestor', 'coordenador', 'administr'],
  educacao: ['professor', 'educat', 'pedagog', 'couch', 'coach', 'mentor', 'palestrante'],
  tech: ['desenvolvedor', 'programad', 'ti ', 'tecnologia', 'analista', 'engenheiro de softw', 'designer'],
  criativo: ['fotograf', 'designer', 'arquitet', 'artist', 'produtor', 'redator', 'publicit'],
  saude_mental: ['psicólog', 'psiquiatr', 'terapeu', 'counselor']
};

let categoriaEncontrada = 'corporativo'; // padrão

for (const [categoria, palavras] of Object.entries(categorias)) {
  if (palavras.some(p => profissao.includes(p))) {
    categoriaEncontrada = categoria;
    break;
  }
}

// Referências por categoria (URLs das suas imagens)
const referencias = {
  juridico: [
    { id: 'ref_jur_1', titulo: 'Formal Clássico', url: 'https://SUA_URL/juridico_1.jpg', descricao: 'Fundo escuro, terno, postura formal' },
    { id: 'ref_jur_2', titulo: 'Moderno Executivo', url: 'https://SUA_URL/juridico_2.jpg', descricao: 'Fundo claro, blazer, expressão confiante' },
    { id: 'ref_jur_3', titulo: 'Ambiente de Escritório', url: 'https://SUA_URL/juridico_3.jpg', descricao: 'Posado com livros e mesa' }
  ],
  saude: [
    { id: 'ref_sau_1', titulo: 'Jaleco Profissional', url: 'https://SUA_URL/saude_1.jpg', descricao: 'Fundo claro, jaleco, sorriso acolhedor' },
    { id: 'ref_sau_2', titulo: 'Moderno Clínico', url: 'https://SUA_URL/saude_2.jpg', descricao: 'Fundo azul suave, look profissional' },
    { id: 'ref_sau_3', titulo: 'Humanizado', url: 'https://SUA_URL/saude_3.jpg', descricao: 'Expressão calorosa, postura aberta' }
  ],
  estetica: [
    { id: 'ref_est_1', titulo: 'Glamour Rosa', url: 'https://SUA_URL/estetica_1.jpg', descricao: 'Fundo rose gold, look elegante' },
    { id: 'ref_est_2', titulo: 'Minimalista Clean', url: 'https://SUA_URL/estetica_2.jpg', descricao: 'Fundo branco, look moderno' },
    { id: 'ref_est_3', titulo: 'Editorial Fashion', url: 'https://SUA_URL/estetica_3.jpg', descricao: 'Estilo fashion, cores vibrantes' }
  ],
  corporativo: [
    { id: 'ref_cor_1', titulo: 'Executivo Clássico', url: 'https://SUA_URL/corp_1.jpg', descricao: 'Fundo neutro, terno/blazer' },
    { id: 'ref_cor_2', titulo: 'Moderno Business', url: 'https://SUA_URL/corp_2.jpg', descricao: 'Visual contemporâneo, confiante' },
    { id: 'ref_cor_3', titulo: 'Casual Profissional', url: 'https://SUA_URL/corp_3.jpg', descricao: 'Smart casual, descontraído mas sério' }
  ],
  // Adicione mais categorias conforme necessário...
};

// Seleciona as referências da categoria (ou corporativo como fallback)
const refsEscolhidas = referencias[categoriaEncontrada] || referencias.corporativo;

return {
  ...$input.first().json,
  categoria_profissional: categoriaEncontrada,
  referencias: refsEscolhidas
};
```

---

### Node: Enviar referências como imagens + botões

Para cada referência, enviar como imagem com botão de seleção:

```javascript
// Envia mensagem com texto e depois as imagens individualmente
// Primeiro: texto introdutório
const { telefone, phoneNumberId, referencias, categoria_profissional } = $input.first().json;

const nomesCategoria = {
  juridico: 'Jurídico',
  saude: 'Saúde',
  estetica: 'Estética & Beleza',
  corporativo: 'Corporativo',
  educacao: 'Educação',
  tech: 'Tecnologia',
  criativo: 'Criativo'
};

// Monta payload de mensagem interativa com botões de referência
const payload = {
  messaging_product: "whatsapp",
  to: telefone,
  type: "interactive",
  interactive: {
    type: "list",
    header: { type: "text", text: "📸 Referências para você" },
    body: {
      text: `Baseado na sua área (*${nomesCategoria[categoria_profissional] || categoria_profissional}*), selecionei estas referências de estilo:\n\n*Qual delas combina mais com você?*`
    },
    footer: { text: "Você pode personalizar depois" },
    action: {
      button: "Ver referências",
      sections: [
        {
          title: "Escolha uma referência",
          rows: referencias.map(ref => ({
            id: ref.id,
            title: ref.titulo,
            description: ref.descricao
          }))
        }
      ]
    }
  }
};

return { payload, phoneNumberId, referencias };
```

> **Dica:** Envie as imagens separadamente antes dessa mensagem usando o tipo `image` do WhatsApp, para o cliente ver visualmente.

---

## 7. WORKFLOW 4 — FLUXO CASAL / FAMÍLIA

### Node: Perguntar número de pessoas

```javascript
const { telefone, phoneNumberId, tipo_ensaio } = $input.first().json;

const tipoTexto = tipo_ensaio === 'tipo_casal' ? 'casal' : 'família';

const payload = {
  messaging_product: "whatsapp",
  to: telefone,
  type: "interactive",
  interactive: {
    type: "button",
    body: {
      text: `Que lindo! 💕\n\nPara o ensaio de *${tipoTexto}*, quantas pessoas vão participar?\n\n_(A partir da 2ª pessoa, cada uma adiciona apenas R$5 no valor final)_`
    },
    action: {
      buttons: [
        { type: "reply", reply: { id: "pessoas_2", title: "2 pessoas" } },
        { type: "reply", reply: { id: "pessoas_3", title: "3 pessoas" } },
        { type: "reply", reply: { id: "pessoas_4", title: "4 ou mais" } }
      ]
    }
  }
};

return { payload, phoneNumberId };
```

**Salvar estado:** `AGUARDANDO_NUM_PESSOAS`

---

### Node: Processar número de pessoas e calcular extras

```javascript
const { buttonId, listId, dadosCliente } = $input.first().json;
const escolha = buttonId || listId;

let numPessoas = 1;

if (escolha === 'pessoas_2') numPessoas = 2;
else if (escolha === 'pessoas_3') numPessoas = 3;
else if (escolha === 'pessoas_4') numPessoas = 4;

// Se o cliente digitou um número (para "4 ou mais")
if (!escolha && $input.first().json.messageText) {
  const digitado = parseInt($input.first().json.messageText);
  if (!isNaN(digitado) && digitado > 0) numPessoas = digitado;
}

const pessoasExtras = Math.max(0, numPessoas - 1);
const valorExtras = pessoasExtras * 5;

return {
  ...$input.first().json,
  num_pessoas: numPessoas,
  pessoas_extras: pessoasExtras,
  valor_extras: valorExtras
};
```

---

## 8. WORKFLOW 5 — ENVIO DE REFERÊNCIAS + ESCOLHA

### Node: Enviar imagens de referência (antes da lista)

Para cada referência (loop), enviar uma imagem:

```javascript
// Executar em um loop (Split In Batches) para cada referência
const ref = $input.first().json; // cada item da lista de referências
const { telefone, phoneNumberId } = $input.first().json;

return {
  payload: {
    messaging_product: "whatsapp",
    to: telefone,
    type: "image",
    image: {
      link: ref.url,
      caption: `*${ref.titulo}*\n${ref.descricao}`
    }
  },
  phoneNumberId
};
```

**Salvar estado após escolha:** `AGUARDANDO_REFERENCIA` → ao receber a resposta → `AGUARDANDO_PLANO`

---

## 9. WORKFLOW 6 — SELEÇÃO DE PLANO + RESUMO

### Tabela de preços (configure conforme sua necessidade)

```javascript
const PLANOS = {
  'plano_1': { nome: '1 foto', preco: 37, descricao: 'Ideal para testes' },
  'plano_3': { nome: '3 fotos', preco: 67, descricao: 'Mais popular ⭐' },
  'plano_5': { nome: '5 fotos', preco: 97, descricao: 'Melhor custo-benefício' },
  'plano_10': { nome: '10 fotos', preco: 167, descricao: 'Pacote completo' }
};
```

### Node: Mostrar planos disponíveis

```javascript
const { telefone, phoneNumberId, num_pessoas, pessoas_extras } = $input.first().json;
const PLANOS = {
  'plano_1': { nome: '1 foto', preco: 37 },
  'plano_3': { nome: '3 fotos', preco: 67 },
  'plano_5': { nome: '5 fotos', preco: 97 },
  'plano_10': { nome: '10 fotos', preco: 167 }
};

const valorExtras = pessoas_extras * 5;

// Monta lista com valores calculados
const rows = Object.entries(PLANOS).map(([id, plano]) => {
  const total = plano.preco + valorExtras;
  const descExtras = pessoas_extras > 0 ? ` (+R$${valorExtras} por ${pessoas_extras} pessoa(s) extra)` : '';
  return {
    id,
    title: `${plano.nome} — R$${total}`,
    description: `Base R$${plano.preco}${descExtras}`
  };
});

const payload = {
  messaging_product: "whatsapp",
  to: telefone,
  type: "interactive",
  interactive: {
    type: "list",
    header: { type: "text", text: "📦 Escolha seu plano" },
    body: {
      text: `Quase lá! Agora escolha quantas fotos finalizadas você quer receber:\n\n${pessoas_extras > 0 ? `_(Já incluindo +R$${valorExtras} para ${pessoas_extras} pessoa(s) extra)_\n\n` : ''}`
    },
    footer: { text: "Todas as fotos são editadas com IA" },
    action: {
      button: "Ver planos",
      sections: [{ title: "Planos disponíveis", rows }]
    }
  }
};

return { payload, phoneNumberId };
```

---

### Node: Gerar resumo e pedir confirmação

```javascript
const dados = $input.first().json.dadosCliente;
const planoEscolhido = $input.first().json.listId; // ex: 'plano_5'

const PLANOS = {
  'plano_1': { nome: '1 foto', preco: 37 },
  'plano_3': { nome: '3 fotos', preco: 67 },
  'plano_5': { nome: '5 fotos', preco: 97 },
  'plano_10': { nome: '10 fotos', preco: 167 }
};

const TIPOS = {
  'tipo_profissional': '💼 Profissional',
  'tipo_aniversario': '🎂 Aniversário',
  'tipo_formatura': '🎓 Formatura',
  'tipo_casal': '💑 Casal',
  'tipo_familia': '👨‍👩‍👧 Família',
  'tipo_individual': '🌟 Individual'
};

const plano = PLANOS[planoEscolhido];
const valorExtras = (dados.pessoas_extras || 0) * 5;
const valorTotal = plano.preco + valorExtras;

// Linha de profissão (só aparece se for profissional)
const linhaProfissao = dados.profissao
  ? `\n👔 *Profissão:* ${dados.profissao}`
  : '';

// Linha de pessoas (só aparece se for casal/família)
const linhaPessoas = dados.num_pessoas > 1
  ? `\n👥 *Pessoas:* ${dados.num_pessoas} (${dados.pessoas_extras} extra × R$5 = R$${valorExtras})`
  : '';

const resumo = `✅ *Resumo do seu pedido:*

🎨 *Tipo de ensaio:* ${TIPOS[dados.tipo_ensaio] || dados.tipo_ensaio}${linhaProfissao}${linhaPessoas}
🖼️ *Referência:* ${dados.referencia_titulo || dados.referencia_escolhida}
📦 *Plano:* ${plano.nome}
💰 *Valor total: R$${valorTotal},00*

Tudo certo? Confirme para gerar a cobrança! 👇`;

const { telefone, phoneNumberId } = $input.first().json;

const payload = {
  messaging_product: "whatsapp",
  to: telefone,
  type: "interactive",
  interactive: {
    type: "button",
    body: { text: resumo },
    action: {
      buttons: [
        { type: "reply", reply: { id: "confirmar_sim", title: "✅ Confirmar pedido" } },
        { type: "reply", reply: { id: "confirmar_nao", title: "🔄 Mudar algo" } }
      ]
    }
  }
};

return {
  payload,
  phoneNumberId,
  valor_total: valorTotal,
  plano: planoEscolhido,
  valor_plano: plano.preco
};
```

---

## 10. WORKFLOW 7 — GERAÇÃO DE PAGAMENTO PIX (ASAAS)

### Node 1: Criar cobrança no Asaas

**Tipo:** HTTP Request
**Method:** POST
**URL:** `https://api.asaas.com/v3/payments`

**Headers:**
```
access_token: $aact_SEU_TOKEN_ASAAS
Content-Type: application/json
```

**Body (JSON):**
```javascript
// Monte no Code node antes
const dados = $input.first().json.dadosCliente;
const { valor_total, telefone } = $input.first().json;

return {
  customer_data: {
    name: dados.nome,
    cpfCnpj: null, // opcional — pode pedir o CPF em outra etapa
    phone: telefone
  },
  payload: {
    billingType: "PIX",
    value: valor_total,
    dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0], // vence amanhã
    description: `Ensaio ${dados.tipo_ensaio} - ${dados.plano}`,
    externalReference: telefone, // para identificar no webhook
    postalService: false
  }
};
```

> **Atenção:** Para criar um cliente no Asaas sem CPF, use o endpoint `/customers` primeiro ou configure para aceitar sem CPF. Consulte a documentação: https://docs.asaas.com

---

### Node 2: Buscar QR Code do Pix

**Tipo:** HTTP Request
**Method:** GET
**URL:** `https://api.asaas.com/v3/payments/{{ $json.id }}/pixQrCode`
**Headers:** mesmo token Asaas

---

### Node 3: Enviar Pix para o cliente

```javascript
const qrData = $input.first().json; // resultado do QR Code
const { telefone, phoneNumberId, valor_total } = $input.first().json;

// Envia o código copia e cola
const payload = {
  messaging_product: "whatsapp",
  to: telefone,
  type: "text",
  text: {
    body: `🎉 *Pedido confirmado!*

Agora é só pagar para entrar na fila de produção.

💰 *Valor:* R$${valor_total},00
⏰ *Vence em:* 24 horas

*📋 Pix Copia e Cola:*\n\`${qrData.payload}\`

_(Copie o código acima e cole no seu banco)_

Após o pagamento, você receberá uma confirmação automática aqui! ✅`
  }
};

return { payload, phoneNumberId, pagamento_id: qrData.id };
```

> **Sobre o QR Code em imagem:** A API do Asaas retorna o QR Code como base64. Para enviar como imagem no WhatsApp, você precisa hospedar essa imagem em um servidor. Uma alternativa é enviar apenas o código copia e cola (que já funciona em todos os bancos).

**Salvar estado:** `AGUARDANDO_PAGAMENTO` + salvar `pagamento_id`

---

## 11. WORKFLOW 8 — WEBHOOK DE CONFIRMAÇÃO DE PAGAMENTO

Este workflow é SEPARADO. Ele fica esperando notificações do Asaas.

### Configurar webhook no Asaas:
1. Vá em Asaas → Configurações → Notificações → Webhook
2. URL: `https://sua-instancia.n8n.cloud/webhook/asaas-pagamento`
3. Marque o evento: `PAYMENT_RECEIVED`

---

### Node 1: Webhook — Receber notificação do Asaas

**Path:** `asaas-pagamento`
**Method:** POST

---

### Node 2: IF — Verificar se foi pagamento confirmado

**Condição:** `{{ $json.body.event }}` === `PAYMENT_RECEIVED`

---

### Node 3: Code — Extrair dados do pagamento

```javascript
const payment = $input.first().json.body.payment;

return {
  pagamento_id: payment.id,
  telefone: payment.externalReference, // número do cliente que salvamos antes
  valor_pago: payment.value,
  data_pagamento: new Date().toISOString()
};
```

---

### Node 4: Data Store — Buscar dados do cliente pelo telefone

**Key:** `{{ $json.telefone }}`

---

### Node 5: Data Store — Atualizar status para PAGO

**Key:** `{{ $json.telefone }}`
**Merge:** Sim (não sobrescrever campos existentes)
**Data:**
```json
{
  "status_pagamento": "pago",
  "etapa": "PAGO",
  "data_pagamento": "{{ $json.data_pagamento }}"
}
```

---

### Node 6: Google Sheets — Adicionar à fila de produção

**Operação:** Append Row
**Spreadsheet:** [selecione a planilha]
**Sheet:** Fila de Produção

**Dados:**
```
Nome: {{ $json.dadosCliente.nome }}
Telefone: {{ $json.telefone }}
Tipo: {{ $json.dadosCliente.tipo_ensaio }}
Profissão: {{ $json.dadosCliente.profissao }}
Referência: {{ $json.dadosCliente.referencia_escolhida }}
Plano: {{ $json.dadosCliente.plano }}
Pessoas: {{ $json.dadosCliente.num_pessoas }}
Valor: {{ $json.dadosCliente.valor_total }}
Status: Aguardando fotos
Data: {{ $json.data_pagamento }}
```

---

## 12. WORKFLOW 9 — MENSAGEM FINAL + INSTRUÇÕES

Continua após confirmar pagamento:

### Node: Enviar mensagem de confirmação

```javascript
const { telefone, phoneNumberId, dadosCliente } = $input.first().json;

const PLANOS_TEXTO = {
  'plano_1': '1 foto',
  'plano_3': '3 fotos',
  'plano_5': '5 fotos',
  'plano_10': '10 fotos'
};

const confirmacao = {
  messaging_product: "whatsapp",
  to: telefone,
  type: "text",
  text: {
    body: `🎊 *Pagamento confirmado! Obrigado(a), ${dadosCliente.nome}!*

Você está na nossa fila de produção para receber *${PLANOS_TEXTO[dadosCliente.plano]}* de ensaio de ${dadosCliente.tipo_ensaio}.

⏱️ *Prazo estimado:* 3 a 5 dias úteis

Agora preciso que você nos envie as fotos para criarmos o seu ensaio! 📸`
  }
};

return { payload: confirmacao, phoneNumberId, telefone };
```

---

### Node: Enviar instruções para envio de fotos

```javascript
const { telefone, phoneNumberId } = $input.first().json;

const instrucoes = {
  messaging_product: "whatsapp",
  to: telefone,
  type: "text",
  text: {
    body: `📋 *Instruções para envio das suas fotos:*

*Quantas fotos enviar?*
- Envie de *5 a 10 fotos* para termos opções de escolha

*Como devem ser as fotos?*
✅ Rosto bem iluminado (luz natural funciona bem)
✅ Expressão natural — sorria se quiser!
✅ Diferentes ângulos (frente, 3/4, perfil)
✅ Alta resolução (fotos do celular no modo retrato funcionam)

*Evite:*
❌ Fotos escuras ou com sombra no rosto
❌ Filtros ou edições pesadas
❌ Óculos escuros (a menos que seja parte do look desejado)
❌ Imagens muito pequenas

*Pode enviar aqui nessa conversa mesmo! 📤*

Qualquer dúvida, é só falar comigo. Mal posso esperar para criar seu ensaio! ✨`
  }
};

return { payload: instrucoes, phoneNumberId };
```

---

## 13. CÓDIGOS JAVASCRIPT RESUMIDOS

### Função auxiliar: Enviar mensagem de texto simples

```javascript
// Use em qualquer Code node para montar mensagem de texto
function montarMensagemTexto(telefone, texto) {
  return {
    messaging_product: "whatsapp",
    to: telefone,
    type: "text",
    text: { body: texto }
  };
}
```

### Função auxiliar: Salvar dados no Data Store

```javascript
// Padrão para atualizar dados do cliente
function atualizarCliente(dadosExistentes, novosFields) {
  return {
    ...dadosExistentes,
    ...novosFields,
    ultimaAtualizacao: new Date().toISOString()
  };
}
```

### Função auxiliar: Calcular valor total

```javascript
function calcularTotal(valorPlano, pessoasExtras) {
  const PRECO_PESSOA_EXTRA = 5;
  return valorPlano + (pessoasExtras * PRECO_PESSOA_EXTRA);
}

// Exemplos:
// calcularTotal(97, 0) = 97   (individual, plano 5 fotos)
// calcularTotal(97, 2) = 107  (3 pessoas, plano 5 fotos)
// calcularTotal(67, 1) = 72   (2 pessoas, plano 3 fotos)
```

---

## 14. EXEMPLOS DE PAYLOADS

### Payload recebido do WhatsApp (mensagem de texto)

```json
{
  "object": "whatsapp_business_account",
  "entry": [{
    "id": "123456",
    "changes": [{
      "value": {
        "messaging_product": "whatsapp",
        "metadata": {
          "display_phone_number": "5511999999999",
          "phone_number_id": "SEU_PHONE_NUMBER_ID"
        },
        "contacts": [{
          "profile": { "name": "João Silva" },
          "wa_id": "5511988888888"
        }],
        "messages": [{
          "from": "5511988888888",
          "id": "wamid.abc123",
          "timestamp": "1699999999",
          "type": "text",
          "text": { "body": "Olá, quero fazer um ensaio!" }
        }]
      },
      "field": "messages"
    }]
  }]
}
```

### Payload recebido do WhatsApp (botão clicado)

```json
{
  "messages": [{
    "from": "5511988888888",
    "type": "interactive",
    "interactive": {
      "type": "button_reply",
      "button_reply": {
        "id": "confirmar_sim",
        "title": "✅ Confirmar pedido"
      }
    }
  }]
}
```

### Payload recebido do WhatsApp (item de lista escolhido)

```json
{
  "messages": [{
    "from": "5511988888888",
    "type": "interactive",
    "interactive": {
      "type": "list_reply",
      "list_reply": {
        "id": "tipo_profissional",
        "title": "💼 Profissional",
        "description": "LinkedIn, currículo, site..."
      }
    }
  }]
}
```

### Webhook de pagamento confirmado (Asaas)

```json
{
  "event": "PAYMENT_RECEIVED",
  "payment": {
    "id": "pay_abc123456",
    "customer": "cus_xyz789",
    "value": 97.00,
    "netValue": 95.00,
    "billingType": "PIX",
    "status": "RECEIVED",
    "externalReference": "5511988888888",
    "paymentDate": "2024-01-15"
  }
}
```

---

## 15. CHECKLIST DE IMPLEMENTAÇÃO

Use esta lista para implementar tudo na ordem certa:

### Fase 1 — Configuração (Dia 1)
- [ ] Criar App na Meta for Developers
- [ ] Configurar número WhatsApp Business
- [ ] Anotar: Phone Number ID, Access Token
- [ ] Criar conta n8n (cloud ou servidor)
- [ ] Criar conta Asaas e pegar API Key
- [ ] Criar planilha Google Sheets com as colunas

### Fase 2 — Infraestrutura n8n (Dia 2)
- [ ] Criar Data Store chamado `clientes_estado`
- [ ] Criar credencial: WhatsApp (HTTP Header Auth com Bearer Token)
- [ ] Criar credencial: Asaas (HTTP Header Auth com access_token)
- [ ] Criar credencial: Google Sheets (OAuth2)
- [ ] Criar Workflow 1 (Recebedor) e testar webhook com a Meta

### Fase 3 — Fluxo de Atendimento (Dia 3-4)
- [ ] Implementar Workflow 2 (Boas-vindas)
- [ ] Implementar Workflow 3 (Profissional)
- [ ] Implementar Workflow 4 (Casal/Família)
- [ ] Testar todos os fluxos com número de teste

### Fase 4 — Pagamento (Dia 5)
- [ ] Implementar Workflow 7 (Geração Pix)
- [ ] Implementar Workflow 8 (Webhook Pagamento)
- [ ] Testar pagamento em sandbox do Asaas
- [ ] Implementar Workflow 9 (Fila de Produção)

### Fase 5 — Testes e Ajustes (Dia 6-7)
- [ ] Testar fluxo completo de ponta a ponta
- [ ] Adicionar mensagens de erro para inputs inválidos
- [ ] Subir URLs das suas referências visuais reais
- [ ] Configurar preços reais
- [ ] Ativar em produção

---

## DICAS IMPORTANTES

### Limitações de botões no WhatsApp
- **Botões interativos (button):** máximo 3 botões
- **Listas interativas (list):** até 10 itens por seção, até 5 seções
- **Mensagem de texto:** sem limite, mas não é interativa

### Tempo de sessão
- A WhatsApp Cloud API permite enviar mensagens "fora de janela" apenas com **templates aprovados**
- Para mensagens livres (sem template), você tem **24 horas** após o último contato do cliente
- Após 24h sem resposta do cliente, use um template para retomar

### Alternativa mais simples: Typebot + Evolution API
Se achar o n8n complexo demais no início, existe uma alternativa:
- **Typebot** (typebot.io) → interface visual drag-and-drop para fluxos com botões
- **Evolution API** → conecta o Typebot com o WhatsApp (usa o WhatsApp Web, não a API oficial, mas é mais fácil de configurar)
- **Custo:** Typebot tem plano gratuito, Evolution API é open source

Esta combinação é mais fácil de configurar para iniciantes e também suporta botões/listas.

---

*Documento gerado para Studio Aura IA — Guia de Automação WhatsApp*
*Versão 1.0 — Abril 2026*
