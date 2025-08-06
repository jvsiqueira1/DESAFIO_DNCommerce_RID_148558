const { Sequelize } = require('sequelize');
require('dotenv').config();

// ========================================
// CONFIGURAÇÃO DO BANCO DE DADOS
// ========================================

// Criar a conexão com o banco de dados MySQL
// Sequelize é um ORM (Object-Relational Mapping) que facilita o trabalho com banco
const sequelize = new Sequelize(
  // Nome do banco de dados
  process.env.DB_NAME || 'dnc_commerce',
  
  // Usuário do banco de dados
  process.env.DB_USER || 'root',
  
  // Senha do banco de dados
  process.env.DB_PASSWORD || '',
  
  {
    // Configurações de conexão
    host: process.env.DB_HOST || 'localhost', // Endereço do servidor MySQL
    port: process.env.DB_PORT || 3306,        // Porta do MySQL (padrão: 3306)
    dialect: 'mysql',                         // Tipo de banco de dados
    
    // Configuração de logs
    // Só mostra as queries SQL se estiver em desenvolvimento E DB_LOGGING=true
    logging: process.env.NODE_ENV === 'development' && process.env.DB_LOGGING === 'true' ? console.log : false,
    
    // Configuração do pool de conexões
    // Pool = conjunto de conexões reutilizáveis para melhor performance
    pool: {
      max: 5,        // Máximo de 5 conexões simultâneas
      min: 0,        // Mínimo de 0 conexões (cria conforme necessário)
      acquire: 30000, // Tempo máximo para obter uma conexão (30 segundos)
      idle: 10000    // Tempo que uma conexão pode ficar ociosa (10 segundos)
    },
    
    // Configurações globais para todos os modelos
    define: {
      timestamps: true,     // Adiciona created_at e updated_at automaticamente
      underscored: true,    // Usa snake_case para nomes de colunas (ex: user_id)
      freezeTableName: true // Mantém o nome da tabela exatamente como definido
    }
  }
);

// ========================================
// FUNÇÃO PARA TESTAR A CONEXÃO
// ========================================

// Função para verificar se conseguimos conectar com o banco de dados
const testConnection = async () => {
  try {
    // Tentar autenticar com o banco de dados
    await sequelize.authenticate();
    console.log('✅ Conexão com o banco de dados estabelecida com sucesso.');
    console.log(`📊 Banco: ${process.env.DB_NAME || 'dnc_commerce'}`);
    console.log(`🏠 Host: ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 3306}`);
  } catch (error) {
    console.error('❌ Erro ao conectar com o banco de dados:', error);
    console.error('💡 Verifique se:');
    console.error('   - O MySQL está rodando');
    console.error('   - As credenciais estão corretas no arquivo .env');
    console.error('   - O banco de dados existe');
    throw error; // Re-throw para que a aplicação pare se não conseguir conectar
  }
};

// ========================================
// EXPORTAR CONFIGURAÇÕES
// ========================================

// Exportar a instância do Sequelize e a função de teste
// Outros arquivos podem usar essas configurações
module.exports = { sequelize, testConnection }; 