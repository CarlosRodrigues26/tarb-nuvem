# Prisma — gerenciamento de produtos

Aplicação Full Stack para cadastrar, consultar, atualizar e excluir produtos. O front-end estático e a API são aplicações independentes; o back-end acessa o PostgreSQL hospedado no Supabase.

## Tecnologias

- Front-end: HTML, CSS e JavaScript puro.
- Back-end: Node.js 20+, Express e `@supabase/supabase-js`.
- Banco: PostgreSQL no Supabase.
- Hospedagem prevista: Nginx para o front-end e Node.js para a API, em instâncias EC2 separadas.

## Estrutura

```text
frontend/                 Interface estática e configuração da URL da API
  css/style.css
  js/app.js
  js/config.js
  nginx.conf
backend/
  package-lock.json        Dependências travadas para instalação reproduzível
  src/config/              Cliente Supabase
  src/controllers/         Tratamento das requisições e respostas
  src/routes/              Rotas REST
  src/services/            Operações de persistência
  src/utils/               Validação de entrada
  test/                    Testes de validação e das rotas CRUD
  server.js
database/schema.sql        Criação da tabela no Supabase
```

## Pré-requisitos

- Node.js 20 ou superior e npm.
- Projeto Supabase criado. As credenciais reais são configuradas localmente; este repositório não contém credenciais.

## Configuração do Supabase

1. No painel do Supabase, abra o **SQL Editor** e execute o conteúdo de [`database/schema.sql`](database/schema.sql).
2. Na configuração do projeto, copie a URL e a chave secreta de servidor (service role/secret key).
3. Use a chave somente no back-end. Ela tem privilégios elevados e nunca deve ser publicada no front-end ou commitada.

## Executar localmente

### Back-end

```bash
cd backend
npm ci
cp .env.example .env
```

Edite `backend/.env` com os valores do seu projeto:

```dotenv
PORT=3000
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sua-chave-secreta-de-servidor
FRONTEND_ORIGIN=http://localhost:5500,http://127.0.0.1:5500
```

Inicie a API:

```bash
npm run dev
```

A API ficará disponível em `http://localhost:3000`. Execute `npm test` para testar a validação e o ciclo HTTP CRUD com um serviço de persistência simulado. As operações contra o projeto Supabase real dependem das credenciais e da tabela configuradas acima.

### Front-end

Em outro terminal, a partir da raiz do repositório:

```bash
python3 -m http.server 5500 --directory frontend
```

Abra `http://localhost:5500`. O front-end consome a URL definida em `frontend/js/config.js`; o valor inicial aponta para `http://localhost:3000/api`. Não abra o HTML diretamente como arquivo, pois o servidor HTTP local permite a comunicação com a API via CORS.

## API REST

| Método | Rota | Resultado |
| --- | --- | --- |
| GET | `/api/produtos` | Lista os produtos, dos mais recentes aos mais antigos |
| GET | `/api/produtos/:id` | Consulta por UUID; retorna 404 quando não encontrado |
| POST | `/api/produtos` | Cria um produto e retorna 201 |
| PUT | `/api/produtos/:id` | Atualiza nome, descrição e preço |
| DELETE | `/api/produtos/:id` | Exclui o produto e retorna 204 |

O corpo de criação e atualização é JSON. `nome` (texto não vazio) e `preco` (número maior ou igual a zero) são obrigatórios; `descricao` é opcional. Erros de validação retornam 400, IDs malformados 400, registros inexistentes 404 e falhas do banco 500 com mensagem segura para o cliente.

## Preparar o deploy futuro na AWS

O deploy não foi realizado. Configure a API e o front-end em instâncias EC2 independentes:

### VM do back-end

1. Instale Node.js 20+ e transfira somente a pasta `backend/`.
2. Execute `npm ci` para instalar as dependências travadas no `package-lock.json`.
3. Configure `PORT`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` e `FRONTEND_ORIGIN` como variáveis de ambiente do serviço (por exemplo, via `systemd` ou gerenciador de processos). Não coloque `.env` ou chaves no repositório.
4. Execute `npm start` sob um supervisor de processos. No Security Group, libere a porta da API apenas conforme necessário; restrinja CORS ao domínio do front-end.
5. Se a API for exposta diretamente à internet, configure HTTPS com um proxy reverso e TLS.

### VM do front-end

1. Instale Nginx e transfira somente o conteúdo de `frontend/` para `/var/www/prisma-produtos/`.
2. Altere uma única configuração em `frontend/js/config.js`, definindo `API_BASE_URL` para a URL pública da API com o prefixo `/api` (por exemplo, `https://api.seudominio.com/api`).
3. Instale [`frontend/nginx.conf`](frontend/nginx.conf) na configuração de sites do Nginx, valide com `nginx -t` e recarregue o serviço.
4. Configure HTTPS para o domínio do front-end e habilite o acesso de saída da instância à API.

No Security Group da API, permita tráfego HTTP/HTTPS proveniente do front-end conforme a topologia adotada. Configure `FRONTEND_ORIGIN` com a origem pública exata do site (esquema e domínio, sem caminho). O Supabase é usado somente como banco; não hospeda os aplicativos.
