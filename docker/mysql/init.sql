-- Configurações iniciais do banco de dados DNCommerce
-- Este arquivo é executado automaticamente quando o container MySQL é criado

-- Criar o banco de dados se não existir
CREATE DATABASE IF NOT EXISTS dnc_commerce CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Usar o banco de dados
USE dnc_commerce;

-- Configurar timezone
SET time_zone = '+00:00';

-- Configurar charset
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;
SET character_set_connection = utf8mb4;

-- Criar usuário específico para a aplicação
CREATE USER IF NOT EXISTS 'dnc_user'@'%' IDENTIFIED BY 'dnc_password';
GRANT ALL PRIVILEGES ON dnc_commerce.* TO 'dnc_user'@'%';
FLUSH PRIVILEGES;

-- Comentário sobre as tabelas que serão criadas pelo Sequelize
-- As tabelas serão criadas automaticamente pelo Sequelize quando a aplicação for executada
-- Tabelas que serão criadas:
-- - clientes
-- - produtos  
-- - estoque
-- - pedidos
-- - itens_pedido 