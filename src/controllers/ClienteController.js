const { Cliente } = require('../models');

class ClienteController {
  // Método para listar todos os clientes ativos
  // Retorna apenas clientes que não foram "deletados" (soft delete)
  async listar(req, res) {
    try {
      // Buscar todos os clientes que estão ativos
      // Ordenar por data de criação (mais recentes primeiro)
      const clientes = await Cliente.findAll({
        where: { ativo: true },
        order: [['created_at', 'DESC']]
      });

      // Retornar sucesso com os dados
      res.status(200).json({
        success: true,
        data: clientes,
        total: clientes.length,
        message: 'Clientes listados com sucesso!'
      });
    } catch (error) {
      console.error('❌ Erro ao listar clientes:', error);
      
      // Retornar erro genérico para o usuário
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível listar os clientes. Tente novamente.'
      });
    }
  }

  // Método para buscar um cliente específico pelo ID
  async buscarPorId(req, res) {
    try {
      // Pegar o ID da URL (ex: /api/clientes/123)
      const { id } = req.params;
      
      // Buscar o cliente no banco de dados
      const cliente = await Cliente.findByPk(id);

      // Se não encontrou o cliente
      if (!cliente) {
        return res.status(404).json({
          success: false,
          error: 'Cliente não encontrado',
          message: `Cliente com ID ${id} não foi encontrado no sistema.`
        });
      }

      // Retornar o cliente encontrado
      res.status(200).json({
        success: true,
        data: cliente,
        message: 'Cliente encontrado com sucesso!'
      });
    } catch (error) {
      console.error('❌ Erro ao buscar cliente:', error);
      
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível buscar o cliente. Tente novamente.'
      });
    }
  }

  // Método para criar um novo cliente
  async criar(req, res) {
    try {
      // Pegar os dados do corpo da requisição
      const {
        nome,
        email,
        cpf,
        telefone,
        endereco,
        data_nascimento,
        ativo = true // Se não informado, assume que está ativo
      } = req.body;

      // Validações básicas - verificar se os campos obrigatórios foram preenchidos
      if (!nome || !email || !cpf) {
        return res.status(400).json({
          success: false,
          error: 'Dados obrigatórios não informados',
          message: 'Nome, email e CPF são obrigatórios para criar um cliente.'
        });
      }

      // Validar formato de email (deve ter @ e domínio)
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          error: 'Email inválido',
          message: 'Por favor, informe um email válido (ex: usuario@email.com).'
        });
      }

      // Validar CPF (deve ter exatamente 11 dígitos numéricos)
      if (cpf.length !== 11 || !/^\d+$/.test(cpf)) {
        return res.status(400).json({
          success: false,
          error: 'CPF inválido',
          message: 'CPF deve conter exatamente 11 dígitos numéricos.'
        });
      }

      // Criar o cliente no banco de dados
      const novoCliente = await Cliente.create({
        nome,
        email,
        cpf,
        telefone,
        endereco,
        data_nascimento,
        ativo
      });

      // Retornar sucesso com o cliente criado
      res.status(201).json({
        success: true,
        message: 'Cliente criado com sucesso!',
        data: novoCliente
      });
    } catch (error) {
      console.error('❌ Erro ao criar cliente:', error);
      
      // Tratar erros específicos do banco de dados
      if (error.name === 'SequelizeValidationError') {
        return res.status(400).json({
          success: false,
          error: 'Dados inválidos',
          message: 'Alguns dados informados são inválidos. Verifique e tente novamente.',
          details: error.errors.map(e => ({
            campo: e.path,
            mensagem: e.message
          }))
        });
      }

      // Tratar erro de dados duplicados (ex: email ou CPF já existe)
      if (error.name === 'SequelizeUniqueConstraintError') {
        const campo = error.errors[0]?.path || 'campo';
        return res.status(409).json({
          success: false,
          error: 'Dados duplicados',
          message: `Já existe um cliente com este ${campo}. Use outro valor.`,
          campo: campo
        });
      }

      // Erro genérico
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível criar o cliente. Tente novamente.'
      });
    }
  }

  // Método para atualizar um cliente existente
  async atualizar(req, res) {
    try {
      // Pegar o ID da URL e os dados para atualizar
      const { id } = req.params;
      const {
        nome,
        email,
        cpf,
        telefone,
        endereco,
        data_nascimento,
        ativo
      } = req.body;

      // Buscar o cliente no banco de dados
      const cliente = await Cliente.findByPk(id);

      // Se não encontrou o cliente
      if (!cliente) {
        return res.status(404).json({
          success: false,
          error: 'Cliente não encontrado',
          message: `Cliente com ID ${id} não foi encontrado no sistema.`
        });
      }

      // Validar email se foi informado
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({
          success: false,
          error: 'Email inválido',
          message: 'Por favor, informe um email válido (ex: usuario@email.com).'
        });
      }

      // Validar CPF se foi informado
      if (cpf && (cpf.length !== 11 || !/^\d+$/.test(cpf))) {
        return res.status(400).json({
          success: false,
          error: 'CPF inválido',
          message: 'CPF deve conter exatamente 11 dígitos numéricos.'
        });
      }

      // Atualizar o cliente com os novos dados
      await cliente.update({
        nome,
        email,
        cpf,
        telefone,
        endereco,
        data_nascimento,
        ativo
      });

      // Retornar sucesso
      res.status(200).json({
        success: true,
        message: 'Cliente atualizado com sucesso!',
        data: cliente
      });
    } catch (error) {
      console.error('❌ Erro ao atualizar cliente:', error);
      
      // Tratar erros específicos
      if (error.name === 'SequelizeValidationError') {
        return res.status(400).json({
          success: false,
          error: 'Dados inválidos',
          message: 'Alguns dados informados são inválidos. Verifique e tente novamente.',
          details: error.errors.map(e => ({
            campo: e.path,
            mensagem: e.message
          }))
        });
      }

      if (error.name === 'SequelizeUniqueConstraintError') {
        const campo = error.errors[0]?.path || 'campo';
        return res.status(409).json({
          success: false,
          error: 'Dados duplicados',
          message: `Já existe um cliente com este ${campo}. Use outro valor.`,
          campo: campo
        });
      }

      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível atualizar o cliente. Tente novamente.'
      });
    }
  }

  // Método para "deletar" um cliente (soft delete)
  // Na verdade, apenas marca como inativo para preservar o histórico
  async deletar(req, res) {
    try {
      // Pegar o ID da URL
      const { id } = req.params;
      
      // Buscar o cliente no banco de dados
      const cliente = await Cliente.findByPk(id);

      // Se não encontrou o cliente
      if (!cliente) {
        return res.status(404).json({
          success: false,
          error: 'Cliente não encontrado',
          message: `Cliente com ID ${id} não foi encontrado no sistema.`
        });
      }

      // Soft delete - apenas marca como inativo (não apaga do banco)
      await cliente.update({ ativo: false });

      // Retornar sucesso
      res.status(200).json({
        success: true,
        message: 'Cliente removido com sucesso!'
      });
    } catch (error) {
      console.error('❌ Erro ao deletar cliente:', error);
      
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível remover o cliente. Tente novamente.'
      });
    }
  }
}

module.exports = new ClienteController(); 