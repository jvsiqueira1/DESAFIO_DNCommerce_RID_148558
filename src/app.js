const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { sequelize, testConnection } = require('./config/database');
const env = require('./config/env');
require('./models/index');

const app = express();

app.use(helmet());

app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? false : true,
  credentials: true
}));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100, 
  message: {
    error: 'Muitas requisições deste IP, tente novamente em 15 minutos.'
  }
});
app.use(limiter);

app.use(express.json({ limit: '10mb' }));

app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (process.env.NODE_ENV === 'development' && process.env.HTTP_LOGGING === 'true') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
  });
}

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'API DNCommerce funcionando corretamente',
    timestamp: new Date().toISOString()
  });
});

const produtosRoutes = require('./routes/produtos');
const clientesRoutes = require('./routes/clientes');
const pedidosRoutes = require('./routes/pedidos');
const estoqueRoutes = require('./routes/estoque');

app.get('/', (req, res) => {
  res.json({
    message: 'Bem-vindo à API DNCommerce',
    version: '1.0.0',
    description: 'Sistema de gerenciamento de e-commerce',
    endpoints: {
      health: '/health',
      produtos: '/api/produtos',
      clientes: '/api/clientes',
      pedidos: '/api/pedidos',
      estoque: '/api/estoque'
    },
    documentation: 'Consulte o README.md para mais informações'
  });
});

app.use('/api/produtos', produtosRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/pedidos', pedidosRoutes);
app.use('/api/estoque', estoqueRoutes);

// Middleware para capturar e tratar erros
app.use((err, req, res, next) => {
  console.error('❌ Erro na aplicação:', err);
  
  // Tratar erros específicos do Sequelize (banco de dados)
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      error: 'Dados inválidos',
      message: 'Alguns dados informados são inválidos. Verifique e tente novamente.',
      details: err.errors.map(e => ({
        campo: e.path,
        mensagem: e.message
      }))
    });
  }
  
  // Tratar erros de dados duplicados
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      error: 'Dados duplicados',
      message: 'Um registro com esses dados já existe no sistema.'
    });
  }
  
  // Erro genérico - não expor detalhes internos em produção
  res.status(500).json({
    error: 'Erro interno do servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Algo deu errado. Tente novamente.'
  });
});

// Middleware para capturar rotas que não existem
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Rota não encontrada',
    message: `A rota ${req.originalUrl} não existe nesta API.`,
    availableEndpoints: {
      health: '/health',
      produtos: '/api/produtos',
      clientes: '/api/clientes',
      pedidos: '/api/pedidos',
      estoque: '/api/estoque'
    }
  });
});

// Função principal que inicializa tudo
const initializeApp = async () => {
  try {
    console.log('🚀 Iniciando aplicação DNCommerce...');
    
    console.log('📡 Testando conexão com o banco de dados...');
    await testConnection();
    
    // Sincronizar modelos com o banco de dados e criar as tabelas se não existirem
    console.log('🗄️ Sincronizando modelos com o banco de dados...');
    await sequelize.sync({ force: false });
    console.log('✅ Modelos sincronizados com o banco de dados.');
    
    const PORT = env.PORT;
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
      console.log(`Ambiente: ${env.NODE_ENV}`);
      console.log(`URL: http://localhost:${PORT}`);
      console.log(`Health Check: http://localhost:${PORT}/health`);
    });
    
  } catch (error) {
    console.error('❌ Erro ao inicializar a aplicação:', error);
    console.error('💡 Verifique se:');
    console.error('   - O banco de dados está rodando');
    console.error('   - As credenciais estão corretas');
    console.error('   - A porta não está sendo usada por outro processo');
    process.exit(1); 
  }
};

module.exports = { app, initializeApp }; 