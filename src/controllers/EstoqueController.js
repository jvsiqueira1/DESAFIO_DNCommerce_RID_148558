const { Estoque, Produto } = require('../models');

class EstoqueController {
  // Método para listar todo o estoque
  // Inclui informações do produto para facilitar a visualização
  async listar(req, res) {
    try {
      // Buscar todo o estoque incluindo dados básicos do produto
      // Ordenar por data de criação (mais recentes primeiro)
      const estoque = await Estoque.findAll({
        include: [{
          model: Produto,
          as: 'produto',
          attributes: ['id', 'nome', 'categoria', 'marca'] // Apenas dados essenciais do produto
        }],
        order: [['created_at', 'DESC']]
      });

      // Retornar sucesso com os dados
      res.status(200).json({
        success: true,
        data: estoque,
        total: estoque.length,
        message: 'Estoque listado com sucesso!'
      });
    } catch (error) {
      console.error('❌ Erro ao listar estoque:', error);
      
      // Retornar erro genérico para o usuário
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível listar o estoque. Tente novamente.'
      });
    }
  }

  // Método para buscar um registro de estoque específico pelo ID
  async buscarPorId(req, res) {
    try {
      // Pegar o ID da URL (ex: /api/estoque/123)
      const { id } = req.params;
      
      // Buscar o estoque no banco de dados incluindo dados do produto
      const estoque = await Estoque.findByPk(id, {
        include: [{
          model: Produto,
          as: 'produto',
          attributes: ['id', 'nome', 'categoria', 'marca']
        }]
      });

      // Se não encontrou o estoque
      if (!estoque) {
        return res.status(404).json({
          success: false,
          error: 'Estoque não encontrado',
          message: `Estoque com ID ${id} não foi encontrado no sistema.`
        });
      }

      // Retornar o estoque encontrado
      res.status(200).json({
        success: true,
        data: estoque,
        message: 'Estoque encontrado com sucesso!'
      });
    } catch (error) {
      console.error('❌ Erro ao buscar estoque:', error);
      
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível buscar o estoque. Tente novamente.'
      });
    }
  }

  // Método para criar um novo registro de estoque
  async criar(req, res) {
    try {
      // Pegar os dados do corpo da requisição
      const {
        produto_id,
        quantidade,
        quantidade_minima,
        localizacao
      } = req.body;

      // Validações básicas - verificar se os campos obrigatórios foram preenchidos
      if (!produto_id || quantidade === undefined) {
        return res.status(400).json({
          success: false,
          error: 'Dados obrigatórios não informados',
          message: 'ID do produto e quantidade são obrigatórios para criar um registro de estoque.'
        });
      }

      // Validar se a quantidade é válida (não pode ser negativa)
      if (quantidade < 0) {
        return res.status(400).json({
          success: false,
          error: 'Quantidade inválida',
          message: 'A quantidade não pode ser negativa.'
        });
      }

      // Verificar se o produto existe no sistema
      const produto = await Produto.findByPk(produto_id);
      if (!produto) {
        return res.status(404).json({
          success: false,
          error: 'Produto não encontrado',
          message: `Produto com ID ${produto_id} não foi encontrado no sistema.`
        });
      }

      // Verificar se já existe um registro de estoque para este produto
      // Cada produto pode ter apenas um registro de estoque
      const estoqueExistente = await Estoque.findOne({
        where: { produto_id }
      });

      if (estoqueExistente) {
        return res.status(409).json({
          success: false,
          error: 'Estoque já existe',
          message: 'Já existe um registro de estoque para este produto. Use atualizar para modificar.'
        });
      }

      // Criar o registro de estoque no banco de dados
      const novoEstoque = await Estoque.create({
        produto_id,
        quantidade,
        quantidade_minima: quantidade_minima || 0, // Se não informado, assume 0
        localizacao
      });

      // Buscar o estoque criado com dados do produto para retornar
      const estoqueCompleto = await Estoque.findByPk(novoEstoque.id, {
        include: [{
          model: Produto,
          as: 'produto',
          attributes: ['id', 'nome', 'categoria', 'marca']
        }]
      });

      // Retornar sucesso com o estoque criado
      res.status(201).json({
        success: true,
        message: 'Estoque criado com sucesso!',
        data: estoqueCompleto
      });
    } catch (error) {
      console.error('❌ Erro ao criar estoque:', error);
      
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

      // Erro genérico
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível criar o estoque. Tente novamente.'
      });
    }
  }

  // Método para atualizar um registro de estoque existente
  async atualizar(req, res) {
    try {
      // Pegar o ID da URL e os dados para atualizar
      const { id } = req.params;
      const {
        quantidade,
        quantidade_minima,
        localizacao
      } = req.body;

      // Buscar o estoque no banco de dados
      const estoque = await Estoque.findByPk(id);

      // Se não encontrou o estoque
      if (!estoque) {
        return res.status(404).json({
          success: false,
          error: 'Estoque não encontrado',
          message: `Estoque com ID ${id} não foi encontrado no sistema.`
        });
      }

      // Validar quantidade se foi informada
      if (quantidade !== undefined && quantidade < 0) {
        return res.status(400).json({
          success: false,
          error: 'Quantidade inválida',
          message: 'A quantidade não pode ser negativa.'
        });
      }

      // Atualizar o estoque com os novos dados
      await estoque.update({
        quantidade,
        quantidade_minima,
        localizacao
      });

      // Buscar o estoque atualizado com dados do produto para retornar
      const estoqueAtualizado = await Estoque.findByPk(id, {
        include: [{
          model: Produto,
          as: 'produto',
          attributes: ['id', 'nome', 'categoria', 'marca']
        }]
      });

      // Retornar sucesso
      res.status(200).json({
        success: true,
        message: 'Estoque atualizado com sucesso!',
        data: estoqueAtualizado
      });
    } catch (error) {
      console.error('❌ Erro ao atualizar estoque:', error);
      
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

      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível atualizar o estoque. Tente novamente.'
      });
    }
  }

  // Método para deletar um registro de estoque
  // ATENÇÃO: Este método realmente apaga o registro do banco
  async deletar(req, res) {
    try {
      // Pegar o ID da URL
      const { id } = req.params;
      
      // Buscar o estoque no banco de dados
      const estoque = await Estoque.findByPk(id);

      // Se não encontrou o estoque
      if (!estoque) {
        return res.status(404).json({
          success: false,
          error: 'Estoque não encontrado',
          message: `Estoque com ID ${id} não foi encontrado no sistema.`
        });
      }

      // Deletar o registro do banco de dados (não é soft delete)
      await estoque.destroy();

      // Retornar sucesso
      res.status(200).json({
        success: true,
        message: 'Estoque removido com sucesso!'
      });
    } catch (error) {
      console.error('❌ Erro ao deletar estoque:', error);
      
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível remover o estoque. Tente novamente.'
      });
    }
  }

  // Método para buscar estoque de um produto específico
  // Útil para verificar o estoque de um produto sem saber o ID do estoque
  async buscarPorProduto(req, res) {
    try {
      // Pegar o ID do produto da URL (ex: /api/estoque/produto/123)
      const { produto_id } = req.params;
      
      // Buscar o estoque do produto incluindo dados do produto
      const estoque = await Estoque.findOne({
        where: { produto_id },
        include: [{
          model: Produto,
          as: 'produto',
          attributes: ['id', 'nome', 'categoria', 'marca']
        }]
      });

      // Se não encontrou o estoque
      if (!estoque) {
        return res.status(404).json({
          success: false,
          error: 'Estoque não encontrado',
          message: `Estoque para o produto ${produto_id} não foi encontrado no sistema.`
        });
      }

      // Retornar o estoque encontrado
      res.status(200).json({
        success: true,
        data: estoque,
        message: 'Estoque do produto encontrado com sucesso!'
      });
    } catch (error) {
      console.error('❌ Erro ao buscar estoque por produto:', error);
      
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível buscar o estoque. Tente novamente.'
      });
    }
  }
}

module.exports = new EstoqueController(); 