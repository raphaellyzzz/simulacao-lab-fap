# Simulação Lab — Controle de Acesso com JWT

Micro-API de controle de acesso para um laboratório, construída com Node.js + Express, com autenticação baseada em JSON Web Tokens (JWT). Inclui também um painel visual (HTML/CSS/JS puro) para testar a integração de ponta a ponta.

---

## Visão geral

O projeto simula o controle de acesso de um laboratório: monitores e técnicos precisam se autenticar para consultar relatórios internos. A autenticação é feita via JWT. O cliente faz login, recebe um token assinado, e passa a usar esse token em toda requisição a rotas protegidas.

## Arquitetura

```
┌─────────────┐        POST /login         ┌──────────────────┐
│             │ ─────────────────────────▶ │                   │
│   Cliente    │ ◀───────────────────────── │   API Express     │
│ (painel/HTTP)│        { token }           │   (index.js)      │
│             │                             │                   │
│             │   GET /relatorios           │  ┌─────────────┐  │
│             │   Authorization: Bearer ... │  │ auth.js     │  │
│             │ ─────────────────────────▶ │  │ (middleware)│  │
│             │ ◀───────────────────────── │  └─────────────┘  │
└─────────────┘   200 / 401 / 403           └──────────────────┘
```

- index.js: servidor Express, define as rotas.
- auth.js: middleware que intercepta requisições às rotas protegidas e valida o JWT.

## Como o middleware de autenticação funciona

O auth.js roda antes do handler da rota protegida (/relatorios) e faz três verificações em sequência:

1. Token ausente → responde 403 Forbidden ("Token não fornecido. Acesso negado ao laboratório.").
2. Token presente, mas inválido ou expirado → jwt.verify() lança erro, middleware responde 401 Unauthorized ("Token inválido ou expirado.").
3. Token válido → o payload decodificado é anexado em req.usuario, e a requisição segue para a rota.

O token é enviado no header padrão:
```
Authorization: Bearer <token>
```

## Estrutura do projeto

```
simulacao-lab-fap/
├── auth.js              # middleware de autenticação JWT
├── index.js              # servidor Express + definição das rotas
├── package.json
├── index.html             # painel de testes 
├── style.css              # estilo do painel
├── app.js                 # lógica do painel
└── README.md
```

## Como rodar

### 1. Instalar dependências

```bash
npm install
```

### 2. Subir o backend

```bash
npm run dev
```

Isso inicia o servidor Express em `http://localhost:3000` com auto-reload (node --watch) a cada alteração salva.

Se npm run dev não existir no seu package.json, adicione em scripts:

```json
"dev": "node --watch index.js"
```

### 3. Habilitar CORS (necessário se o painel rodar em outra porta)

```bash
npm install cors
```

No topo do index.js:

```js
const cors = require('cors');
app.use(cors());
```

### 4. Abrir o painel de testes

Em outro terminal, na raiz (ou onde tiver os arquivos HTML, CSS e app.js):

```bash
npx serve .
```

Abra a URL Local que aparecer no terminal no navegador.

> Não abra o painel em `localhost:3000`, pois essa porta é só da API (acessar a raiz retorna `Cannot GET /`, o que é esperado).

## Rotas da API

| Método | Rota          | Protegida? | Descrição                                              |
|--------|---------------|:----------:|----------------------------------------------------------|
| POST   | `/login`      | Não        | Gera e retorna um JWT válido por 1 hora                  |
| GET    | `/relatorios` | Sim        | Retorna dados de relatórios, exige `Authorization: Bearer <token>` |

Exemplo de uso via curl:

```bash
curl -X POST http://localhost:3000/login

# consulta protegida (troque <TOKEN> pelo token recebido acima)
curl http://localhost:3000/relatorios \
  -H "Authorization: Bearer <TOKEN>"
```

Respostas possíveis de /relatorios:

| Status | Situação                          |
|--------|-------------------------------------|
| `200`  | Token válido:  acesso liberado      |
| `401`  | Token inválido ou expirado          |
| `403`  | Nenhum token enviado                |

## Painel de testes

Interface HTML/CSS/JS usada para validar visualmente a integração:

- Autenticação: gera o token via POST /login.
- Acesso aos Relatórios: consulta GET /relatorios com o token em cache, e permite descartá-lo.
- Registro de Atividade: log em tempo real de cada requisição, resposta e erro de conexão.

O token fica apenas em memória, nunca em localStorage, refletindo a expiração real de 1h definida no backend.

## Fluxo de Git usado nesta atividade

```bash
git checkout -b feature/login       # cria branch isolada para a funcionalidade
git add auth.js
git commit -m "Implementa autenticação JWT"
git push origin feature/login
# abre-se um Pull Request feature/login
```
