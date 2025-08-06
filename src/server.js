// Aqui iniciamos o servidor e configuramos o tratamento de erros

// Importar a função de inicialização da aplicação
const { initializeApp } = require('./app');

// Capturar erros de Promises que não foram tratadas
// Isso evita que a aplicação "trave" sem mostrar o erro
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Erro não tratado em Promise:');
  console.error('Promise:', promise);
  console.error('Motivo:', reason);
  console.error('💡 Sempre use try/catch ou .catch() em suas Promises!');
  
  // Em produção, você pode querer encerrar o processo
  // Em desenvolvimento, é melhor deixar rodando para debug
  if (process.env.NODE_ENV === 'production') {
    process.exit(1);
  }
});

// Capturar exceções não tratadas
// Isso captura erros que não foram pegos por try/catch
process.on('uncaughtException', (error) => {
  console.error('❌ Exceção não capturada:');
  console.error('Erro:', error);
  console.error('💡 Sempre use try/catch para capturar erros!');
  
  // Em produção, é importante encerrar o processo
  // Em desenvolvimento, pode ser útil para debug
  if (process.env.NODE_ENV === 'production') {
    process.exit(1);
  }
});

// Capturar sinal de encerramento (Ctrl+C)
// Isso permite encerrar a aplicação de forma limpa
process.on('SIGINT', () => {
  console.log('\n🛑 Recebido sinal de encerramento (SIGINT)');
  console.log('👋 Encerrando aplicação...');
  process.exit(0);
});

// Capturar sinal de término
process.on('SIGTERM', () => {
  console.log('\n🛑 Recebido sinal de término (SIGTERM)');
  console.log('👋 Encerrando aplicação...');
  process.exit(0);
});

// Função principal que inicia tudo
const startServer = async () => {
  try {
    console.log('🎯 Iniciando servidor DNCommerce...');
    console.log('📅 Data/Hora:', new Date().toLocaleString('pt-BR'));
    console.log('🖥️  Sistema:', process.platform);
    console.log('📦 Node.js:', process.version);
    
    // Inicializar a aplicação (conectar banco, criar tabelas, etc.)
    await initializeApp();
    
    console.log('🎉 Servidor iniciado com sucesso!');
    console.log('📚 Para parar o servidor, pressione Ctrl+C');
    
  } catch (error) {
    console.error('❌ Erro ao iniciar o servidor:', error);
    console.error('💡 Verifique:');
    console.error('   - Se o banco de dados está rodando');
    console.error('   - Se as credenciais estão corretas');
    console.error('   - Se a porta não está sendo usada');
    console.error('   - Se todos os arquivos estão no lugar certo');
    
    // Encerrar o processo com erro
    process.exit(1);
  }
};
// Iniciar o servidor
// Esta é a linha que realmente executa tudo
startServer(); 
