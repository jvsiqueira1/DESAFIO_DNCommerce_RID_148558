// ========================================
// CONFIGURAÇÃO DE VARIÁVEIS DE AMBIENTE
// ========================================

// Carregar variáveis de ambiente do arquivo .env
// dotenv permite usar variáveis de ambiente em um arquivo .env
require('dotenv').config();

// ========================================
// CONFIGURAÇÕES DO BANCO DE DADOS
// ========================================

// Configurações para conectar com o MySQL
const database = {
  host: process.env.DB_HOST || 'localhost',     // Endereço do servidor MySQL
  port: process.env.DB_PORT || 3306,            // Porta do MySQL
  name: process.env.DB_NAME || 'dnc_commerce',  // Nome do banco de dados
  user: process.env.DB_USER || 'root',          // Usuário do banco
  password: process.env.DB_PASSWORD || ''       // Senha do banco
};

// ========================================
// CONFIGURAÇÕES DA APLICAÇÃO
// ========================================

// Configurações gerais da aplicação
const app = {
  port: process.env.PORT || 3000,                    // Porta onde a API vai rodar
  nodeEnv: process.env.NODE_ENV || 'development',    // Ambiente (development/production)
  dbLogging: process.env.DB_LOGGING === 'true',      // Se deve mostrar logs do banco
  httpLogging: process.env.HTTP_LOGGING === 'true'   // Se deve mostrar logs HTTP
};

// ========================================
// CONFIGURAÇÕES DE SEGURANÇA
// ========================================

// Configurações relacionadas à segurança
const security = {
  jwtSecret: process.env.JWT_SECRET || 'dnc_commerce_secret_key_2024' // Chave para JWT (tokens)
};

// ========================================
// FUNÇÃO PARA VALIDAR CONFIGURAÇÕES
// ========================================

// Função para verificar se as configurações essenciais estão presentes
const validateConfig = () => {
  const required = [
    'DB_HOST',
    'DB_NAME', 
    'DB_USER',
    'DB_PASSWORD'
  ];

  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.warn('⚠️  Configurações não encontradas no .env:');
    missing.forEach(key => console.warn(`   - ${key}`));
    console.warn('💡 Usando valores padrão. Para produção, configure todas as variáveis.');
  }
};

// ========================================
// EXPORTAR CONFIGURAÇÕES
// ========================================

// Exportar todas as configurações organizadas
module.exports = {
  // Configurações do banco de dados
  DB_HOST: database.host,
  DB_PORT: database.port,
  DB_NAME: database.name,
  DB_USER: database.user,
  DB_PASSWORD: database.password,
  
  // Configurações da aplicação
  PORT: app.port,
  NODE_ENV: app.nodeEnv,
  DB_LOGGING: app.dbLogging,
  HTTP_LOGGING: app.httpLogging,
  
  // Configurações de segurança
  JWT_SECRET: security.jwtSecret,
  
  // Função de validação
  validateConfig
}; 