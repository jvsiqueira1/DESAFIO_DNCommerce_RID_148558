# DNCommerce - API de E-commerce

Sistema completo de gerenciamento de estoque e pedidos para a loja online DNCommerce, especializada em produtos de beleza.

## 🚀 Tecnologias

- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **MySQL** - Banco de dados relacional
- **Sequelize** - ORM para Node.js
- **Docker** - Containerização
- **Docker Compose** - Orquestração de containers

## 📋 Pré-requisitos

- Node.js (versão 16 ou superior)
- Docker e Docker Compose
- Git
- Insomnia (para testar a API)

## 🛠️ Instalação

### 1. Clone e instale
```bash
git clone <url-do-repositorio>
cd dnc-commerce
npm install
```

### 2. Configure o ambiente
```bash
cp env.example .env
```

### 3. Inicie o banco de dados
```bash
docker-compose up -d
```

### 4. Execute a aplicação
```bash
npm run dev
```

## 🔑 Credenciais

### Banco de Dados
- **Host**: `localhost:3306`
- **Database**: `dnc_commerce`
- **Usuário DBeaver**: `dnc_user` / `dnc_password`
- **Usuário Root**: `root` / `root`

### Aplicação
- **URL**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

### phpMyAdmin
- **URL**: http://localhost:8080
- **Usuário**: `root` / `root`

## 🗄️ Estrutura do Banco

### Entidades
- **Clientes** - Cadastro de clientes com validações
- **Produtos** - Catálogo de produtos com categorias
- **Estoque** - Controle de estoque por produto
- **Pedidos** - Registro de vendas com status
- **Itens_Pedido** - Itens de cada pedido

### Relacionamentos
- Cliente (1) → (N) Pedidos
- Produto (1) → (1) Estoque
- Pedido (1) → (N) Itens_Pedido
- Produto (1) → (N) Itens_Pedido

## 🔗 Endpoints da API

### Health Check
- `GET /health` - Status da API

### Produtos
- `GET /api/produtos` - Listar produtos ativos
- `POST /api/produtos` - Criar produto
- `GET /api/produtos/:id` - Buscar produto por ID
- `PUT /api/produtos/:id` - Atualizar produto
- `DELETE /api/produtos/:id` - Soft delete (marca como inativo)

### Clientes
- `GET /api/clientes` - Listar clientes ativos
- `POST /api/clientes` - Criar cliente
- `GET /api/clientes/:id` - Buscar cliente por ID
- `PUT /api/clientes/:id` - Atualizar cliente
- `DELETE /api/clientes/:id` - Soft delete (marca como inativo)

### Pedidos
- `GET /api/pedidos` - Listar pedidos com relacionamentos
- `POST /api/pedidos` - Criar pedido com itens
- `GET /api/pedidos/:id` - Buscar pedido por ID
- `PUT /api/pedidos/:id` - Atualizar pedido
- `DELETE /api/pedidos/:id` - Deletar pedido e restaurar estoque
- `GET /api/pedidos/cliente/:cliente_id` - Buscar pedidos por cliente

### Estoque
- `GET /api/estoque` - Listar estoque com dados do produto
- `POST /api/estoque` - Criar registro de estoque
- `GET /api/estoque/:id` - Buscar estoque por ID
- `PUT /api/estoque/:id` - Atualizar estoque
- `DELETE /api/estoque/:id` - Deletar registro de estoque
- `GET /api/estoque/produto/:produto_id` - Buscar estoque por produto

## 🧪 Testando a API

### 📥 Collection do Insomnia

#### Como Importar
1. Abra o Insomnia
2. Clique em **"Create"** → **"Import from File"**
3. Selecione o arquivo `insomnia_collection.json`
4. Clique em **"Import"**

#### Estrutura da Collection

**🏠 Endpoints Básicos**
- **🏠 Informações da API** - `GET /`
- **❤️ Health Check** - `GET /health`

**📦 Produtos**
- **📋 Listar Produtos** - `GET /api/produtos`
- **➕ Criar Produto** - `POST /api/produtos`
- **🔍 Buscar Produto por ID** - `GET /api/produtos/:id`
- **✏️ Atualizar Produto** - `PUT /api/produtos/:id`
- **🗑️ Deletar Produto** - `DELETE /api/produtos/:id`

**👥 Clientes**
- **📋 Listar Clientes** - `GET /api/clientes`
- **➕ Criar Cliente** - `POST /api/clientes`
- **🔍 Buscar Cliente por ID** - `GET /api/clientes/:id`
- **✏️ Atualizar Cliente** - `PUT /api/clientes/:id`
- **🗑️ Deletar Cliente** - `DELETE /api/clientes/:id`

**🛒 Pedidos**
- **📋 Listar Pedidos** - `GET /api/pedidos`
- **➕ Criar Pedido** - `POST /api/pedidos`
- **🔍 Buscar Pedido por ID** - `GET /api/pedidos/:id`
- **✏️ Atualizar Pedido** - `PUT /api/pedidos/:id`
- **🗑️ Deletar Pedido** - `DELETE /api/pedidos/:id`

**📦 Estoque**
- **📋 Listar Estoque** - `GET /api/estoque`
- **➕ Criar Registro de Estoque** - `POST /api/estoque`
- **🔍 Buscar Estoque por ID** - `GET /api/estoque/:id`
- **✏️ Atualizar Estoque** - `PUT /api/estoque/:id`
- **🗑️ Deletar Estoque** - `DELETE /api/estoque/:id`

#### Configuração do Ambiente
A collection já vem configurada com as seguintes variáveis:
- **base_url**: `http://localhost:3000`
- **produto_id**: `1`
- **cliente_id**: `1`
- **pedido_id**: `1`
- **estoque_id**: `1`

**Como alterar as variáveis:**
1. Clique no ícone de **engrenagem** (⚙️) na barra lateral
2. Selecione **"Base Environment"**
3. Altere os valores conforme necessário

#### Sequência de Testes Recomendada

**Primeiro: Criar Dados Base**
1. **Criar Cliente** - Crie um cliente primeiro
2. **Criar Produto** - Crie um produto
3. **Criar Registro de Estoque** - Configure o estoque

**Segundo: Testar Operações**
1. **Listar** - Teste os endpoints de listagem
2. **Buscar por ID** - Teste as buscas específicas
3. **Atualizar** - Teste as atualizações
4. **Criar Pedido** - Teste a criação de pedidos

**Terceiro: Limpeza (Opcional)**
1. **Deletar** - Teste as exclusões

### 📝 Exemplos de Dados

#### Produto
```json
{
  "nome": "Shampoo Hidratante",
  "descricao": "Shampoo para cabelos secos e danificados",
  "preco": 29.90,
  "categoria": "cabelo",
  "marca": "BeautyCare",
  "codigo_barras": "7891234567890",
  "imagem_url": "https://example.com/shampoo.jpg",
  "ativo": true
}
```

#### Cliente
```json
{
  "nome": "Maria Silva",
  "email": "maria.silva@email.com",
  "cpf": "12345678901",
  "telefone": "(11) 99999-9999",
  "endereco": "Rua das Flores, 123 - São Paulo/SP",
  "data_nascimento": "1990-05-15",
  "ativo": true
}
```

#### Pedido
```json
{
  "cliente_id": 1,
  "numero_pedido": "PED-2024-001",
  "status": "pendente",
  "valor_total": 89.70,
  "forma_pagamento": "cartao_credito",
  "endereco_entrega": "Rua das Flores, 123 - São Paulo/SP",
  "observacoes": "Entregar após 18h",
  "itens": [
    {
      "produto_id": 1,
      "quantidade": 2,
      "preco_unitario": 29.90,
      "preco_total": 59.80,
      "desconto": 0
    }
  ]
}
```

#### Estoque
```json
{
  "produto_id": 1,
  "quantidade": 50,
  "quantidade_minima": 10,
  "localizacao": "Prateleira A1"
}
```

### Teste rápido via terminal
```bash
# Health check
curl http://localhost:3000/health

# Verificar tabelas
docker exec -it dnc_commerce_mysql mysql -u dnc_user -pdnc_password -e "USE dnc_commerce; SHOW TABLES;"
```

## 🐳 Docker

```bash
# Iniciar
docker-compose up -d

# Parar
docker-compose down

# Ver logs
docker-compose logs -f

# Resetar banco (cuidado: apaga todos os dados)
docker-compose down -v && docker-compose up -d
```

## 📁 Estrutura do Projeto

```
dnc-commerce/
├── src/
│   ├── config/          # Configurações (database, env)
│   ├── controllers/     # Lógica de negócio
│   │   ├── ProdutoController.js
│   │   ├── ClienteController.js
│   │   ├── PedidoController.js
│   │   └── EstoqueController.js
│   ├── models/          # Modelos Sequelize
│   │   ├── Cliente.js
│   │   ├── Produto.js
│   │   ├── Estoque.js
│   │   ├── Pedido.js
│   │   ├── ItemPedido.js
│   │   └── index.js
│   ├── routes/          # Rotas da API
│   │   ├── produtos.js
│   │   ├── clientes.js
│   │   ├── pedidos.js
│   │   └── estoque.js
│   ├── app.js           # Aplicação Express
│   └── server.js        # Servidor
├── docker/              # Configurações Docker
│   └── mysql/
│       └── init.sql
├── insomnia_collection.json
├── docker-compose.yml
├── package.json
├── .env
├── env.example
└── README.md
```

## ⚙️ Configurações

### Variáveis de Ambiente (.env)
```env
# Configurações do Banco de Dados
DB_HOST=localhost
DB_PORT=3306
DB_NAME=dnc_commerce
DB_USER=root
DB_PASSWORD=root

# Configurações da Aplicação
NODE_ENV=development
PORT=3000

# Configurações de Logging
DB_LOGGING=false
HTTP_LOGGING=false

# Configurações de Segurança
JWT_SECRET=dnc_commerce_secret_key_2024
```

### Logging
- **DB_LOGGING**: Controla logs de queries SQL
- **HTTP_LOGGING**: Controla logs de requisições HTTP
- **Valores**: `true` (ativar) ou `false` (desativar)

## 🚀 Status do Projeto

### ✅ Implementado
- ✅ Estrutura completa do projeto
- ✅ Banco de dados MySQL com Docker
- ✅ Modelos Sequelize com relacionamentos
- ✅ Controllers com validações robustas
- ✅ Rotas da API RESTful
- ✅ Tratamento de erros específicos
- ✅ Soft delete para produtos e clientes
- ✅ Controle automático de estoque
- ✅ Collection do Insomnia completa
- ✅ Documentação detalhada

### 🎯 Funcionalidades Avançadas
- ✅ **Validações**: Email, CPF, preços, quantidades
- ✅ **Relacionamentos**: Pedidos com clientes e itens
- ✅ **Controle de Estoque**: Atualização automática
- ✅ **Soft Delete**: Preserva histórico
- ✅ **Cálculo Automático**: Valores de pedidos
- ✅ **Geração de Números**: Pedidos automáticos
- ✅ **Tratamento de Erros**: Respostas específicas

### 🔄 Próximos Passos (Opcional)
- Testes automatizados
- Dados de exemplo (seeders)
- Autenticação e autorização
- Upload de imagens
- Relatórios e dashboards

## 🚨 Solução de Problemas

### Se a requisição falhar:
1. Verifique se a aplicação está rodando (`npm run dev`)
2. Verifique se a URL está correta (`http://localhost:3000`)
3. Verifique se o JSON está válido
4. Verifique os logs da aplicação

### Se receber erro 404:
- Verifique se o endpoint está implementado
- Verifique se a URL está correta
- Verifique se o método HTTP está correto

### Se receber erro 500:
- Verifique os logs da aplicação
- Verifique se o banco de dados está conectado
- Verifique se as tabelas foram criadas

### Se o banco não conectar:
```bash
# Reiniciar containers
docker-compose down -v
docker-compose up -d

# Verificar logs
docker-compose logs mysql
```

## 📝 Desafio DNC

Este projeto atende completamente aos critérios do desafio:

### ✅ Requisitos Atendidos
- ✅ **Integração de banco de dados** - MySQL com Sequelize
- ✅ **Armazenamento eficiente** - Modelagem relacional otimizada
- ✅ **Modelagem de dados** - Entidades bem definidas
- ✅ **Desenvolvimento de API** - RESTful completa
- ✅ **Ferramentas de integração** - Docker, Insomnia, DBeaver

### 🎯 Entidades Gerenciadas
- ✅ **Produtos** - Catálogo completo
- ✅ **Clientes** - Cadastro com validações
- ✅ **Vendas** - Sistema de pedidos
- ✅ **Pedidos** - Gestão de vendas
- ✅ **Estoque** - Controle de inventário

---

**Desenvolvido para o desafio da DNC - Integração e modelagem de dados de um produto digital.**

**Status**: ✅ **COMPLETO E FUNCIONAL** 