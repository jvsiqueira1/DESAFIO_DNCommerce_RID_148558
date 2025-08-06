const { Produto } = require('../models');

class ProdutoController {
  // Método para listar todos os produtos ativos
  // Retorna apenas produtos que não foram "deletados" (soft delete)
  async listar(req, res) {
    try {
      // Buscar todos os produtos que estão ativos
      // Ordenar por data de criação (mais recentes primeiro)
      const produtos = await Produto.findAll({
        where: { ativo: true },
        order: [['created_at', 'DESC']]
      });

      // Retornar sucesso com os dados
      res.status(200).json({
        success: true,
        data: produtos,
        total: produtos.length,
        message: 'Produtos listados com sucesso!'
      });
    } catch (error) {
      console.error('❌ Erro ao listar produtos:', error);
      
      // Retornar erro genérico para o usuário
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível listar os produtos. Tente novamente.'
      });
    }
  }

  // Método para buscar um produto específico pelo ID
  async buscarPorId(req, res) {
    try {
      // Pegar o ID da URL (ex: /api/produtos/123)
      const { id } = req.params;
      
      // Buscar o produto no banco de dados
      const produto = await Produto.findByPk(id);

      // Se não encontrou o produto
      if (!produto) {
        return res.status(404).json({
          success: false,
          error: 'Produto não encontrado',
          message: `Produto com ID ${id} não foi encontrado no sistema.`
        });
      }

      // Retornar o produto encontrado
      res.status(200).json({
        success: true,
        data: produto,
        message: 'Produto encontrado com sucesso!'
      });
    } catch (error) {
      console.error('❌ Erro ao buscar produto:', error);
      
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível buscar o produto. Tente novamente.'
      });
    }
  }

  // Método para criar um novo produto
  async criar(req, res) {
    try {
      // Pegar os dados do corpo da requisição
      const {
        nome,
        descricao,
        preco,
        categoria,
        marca,
        codigo_barras,
        imagem_url,
        ativo = true // Se não informado, assume que está ativo
      } = req.body;

      // Validações básicas - verificar se os campos obrigatórios foram preenchidos
      if (!nome || !preco) {
        return res.status(400).json({
          success: false,
          error: 'Dados obrigatórios não informados',
          message: 'Nome e preço são obrigatórios para criar um produto.'
        });
      }

      // Validar se o preço é válido (deve ser maior que zero)
      if (preco <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Preço inválido',
          message: 'O preço deve ser maior que zero.'
        });
      }

      // Criar o produto no banco de dados
      const novoProduto = await Produto.create({
        nome,
        descricao,
        preco,
        categoria,
        marca,
        codigo_barras,
        imagem_url,
        ativo
      });

      // Retornar sucesso com o produto criado
      res.status(201).json({
        success: true,
        message: 'Produto criado com sucesso!',
        data: novoProduto
      });
    } catch (error) {
      console.error('❌ Erro ao criar produto:', error);
      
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

      // Tratar erro de dados duplicados (ex: código de barras já existe)
      if (error.name === 'SequelizeUniqueConstraintError') {
        const campo = error.errors[0]?.path || 'campo';
        return res.status(409).json({
          success: false,
          error: 'Dados duplicados',
          message: `Já existe um produto com este ${campo}. Use outro valor.`,
          campo: campo
        });
      }

      // Erro genérico
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível criar o produto. Tente novamente.'
      });
    }
  }

  // Método para atualizar um produto existente
  async atualizar(req, res) {
    try {
      // Pegar o ID da URL e os dados para atualizar
      const { id } = req.params;
      const {
        nome,
        descricao,
        preco,
        categoria,
        marca,
        codigo_barras,
        imagem_url,
        ativo
      } = req.body;

      // Buscar o produto no banco de dados
      const produto = await Produto.findByPk(id);

      // Se não encontrou o produto
      if (!produto) {
        return res.status(404).json({
          success: false,
          error: 'Produto não encontrado',
          message: `Produto com ID ${id} não foi encontrado no sistema.`
        });
      }

      // Validar preço se foi informado
      if (preco !== undefined && preco <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Preço inválido',
          message: 'O preço deve ser maior que zero.'
        });
      }

      // Atualizar o produto com os novos dados
      await produto.update({
        nome,
        descricao,
        preco,
        categoria,
        marca,
        codigo_barras,
        imagem_url,
        ativo
      });

      // Retornar sucesso
      res.status(200).json({
        success: true,
        message: 'Produto atualizado com sucesso!',
        data: produto
      });
    } catch (error) {
      console.error('❌ Erro ao atualizar produto:', error);
      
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
          message: `Já existe um produto com este ${campo}. Use outro valor.`,
          campo: campo
        });
      }

      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível atualizar o produto. Tente novamente.'
      });
    }
  }

  // Método para "deletar" um produto (soft delete)
  // Na verdade, apenas marca como inativo para preservar o histórico
  async deletar(req, res) {
    try {
      // Pegar o ID da URL
      const { id } = req.params;
      
      // Buscar o produto no banco de dados
      const produto = await Produto.findByPk(id);

      // Se não encontrou o produto
      if (!produto) {
        return res.status(404).json({
          success: false,
          error: 'Produto não encontrado',
          message: `Produto com ID ${id} não foi encontrado no sistema.`
        });
      }

      // Soft delete - apenas marca como inativo (não apaga do banco)
      await produto.update({ ativo: false });

      // Retornar sucesso
      res.status(200).json({
        success: true,
        message: 'Produto removido com sucesso!'
      });
    } catch (error) {
      console.error('❌ Erro ao deletar produto:', error);
      
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível remover o produto. Tente novamente.'
      });
    }
  }
}

module.exports = new ProdutoController(); 