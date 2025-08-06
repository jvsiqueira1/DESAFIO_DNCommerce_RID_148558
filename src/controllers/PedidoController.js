const { Pedido, Cliente, ItemPedido, Produto, Estoque } = require('../models');

class PedidoController {
  // Método para listar todos os pedidos
  // Inclui dados do cliente e itens para facilitar a visualização
  async listar(req, res) {
    try {
      // Buscar todos os pedidos incluindo dados do cliente e itens
      // Ordenar por data de criação (mais recentes primeiro)
      const pedidos = await Pedido.findAll({
        include: [
          {
            model: Cliente,
            as: 'cliente',
            attributes: ['id', 'nome', 'email'] // Apenas dados essenciais do cliente
          },
          {
            model: ItemPedido,
            as: 'itens',
            include: [{
              model: Produto,
              as: 'produto',
              attributes: ['id', 'nome', 'categoria', 'marca'] // Apenas dados essenciais do produto
            }]
          }
        ],
        order: [['created_at', 'DESC']]
      });

      // Retornar sucesso com os dados
      res.status(200).json({
        success: true,
        data: pedidos,
        total: pedidos.length,
        message: 'Pedidos listados com sucesso!'
      });
    } catch (error) {
      console.error('❌ Erro ao listar pedidos:', error);
      
      // Retornar erro genérico para o usuário
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível listar os pedidos. Tente novamente.'
      });
    }
  }

  // Método para buscar um pedido específico pelo ID
  async buscarPorId(req, res) {
    try {
      // Pegar o ID da URL (ex: /api/pedidos/123)
      const { id } = req.params;
      
      // Buscar o pedido no banco de dados incluindo dados completos
      const pedido = await Pedido.findByPk(id, {
        include: [
          {
            model: Cliente,
            as: 'cliente',
            attributes: ['id', 'nome', 'email', 'telefone', 'endereco'] // Dados completos do cliente
          },
          {
            model: ItemPedido,
            as: 'itens',
            include: [{
              model: Produto,
              as: 'produto',
              attributes: ['id', 'nome', 'categoria', 'marca', 'preco'] // Incluir preço para referência
            }]
          }
        ]
      });

      // Se não encontrou o pedido
      if (!pedido) {
        return res.status(404).json({
          success: false,
          error: 'Pedido não encontrado',
          message: `Pedido com ID ${id} não foi encontrado no sistema.`
        });
      }

      // Retornar o pedido encontrado
      res.status(200).json({
        success: true,
        data: pedido,
        message: 'Pedido encontrado com sucesso!'
      });
    } catch (error) {
      console.error('❌ Erro ao buscar pedido:', error);
      
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível buscar o pedido. Tente novamente.'
      });
    }
  }

  // Método para criar um novo pedido
  // Este é o método mais complexo pois envolve múltiplas validações e operações
  async criar(req, res) {
    try {
      // Pegar os dados do corpo da requisição
      const {
        cliente_id,
        numero_pedido,
        status = 'pendente', // Se não informado, assume pendente
        valor_total,
        forma_pagamento,
        endereco_entrega,
        observacoes,
        itens // Array com os itens do pedido
      } = req.body;

      // Validações básicas - verificar se os campos obrigatórios foram preenchidos
      if (!cliente_id || !itens || !Array.isArray(itens) || itens.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Dados obrigatórios não informados',
          message: 'Cliente e itens são obrigatórios para criar um pedido.'
        });
      }

      // Verificar se o cliente existe no sistema
      const cliente = await Cliente.findByPk(cliente_id);
      if (!cliente) {
        return res.status(404).json({
          success: false,
          error: 'Cliente não encontrado',
          message: `Cliente com ID ${cliente_id} não foi encontrado no sistema.`
        });
      }

      // Validar cada item do pedido
      for (const item of itens) {
        // Verificar se o item tem os dados obrigatórios
        if (!item.produto_id || !item.quantidade || item.quantidade <= 0) {
          return res.status(400).json({
            success: false,
            error: 'Item inválido',
            message: 'Cada item deve ter produto_id e quantidade válida (maior que zero).'
          });
        }

        // Verificar se o produto existe no sistema
        const produto = await Produto.findByPk(item.produto_id);
        if (!produto) {
          return res.status(404).json({
            success: false,
            error: 'Produto não encontrado',
            message: `Produto com ID ${item.produto_id} não foi encontrado no sistema.`
          });
        }

        // Verificar se há estoque suficiente para o produto
        const estoque = await Estoque.findOne({ where: { produto_id: item.produto_id } });
        if (!estoque || estoque.quantidade < item.quantidade) {
          return res.status(400).json({
            success: false,
            error: 'Estoque insuficiente',
            message: `Estoque insuficiente para o produto ${produto.nome}. Disponível: ${estoque ? estoque.quantidade : 0}`
          });
        }
      }

      // Gerar número do pedido se não foi fornecido
      const numeroPedido = numero_pedido || `PED-${Date.now()}`;

      // Calcular valor total se não foi fornecido
      let valorTotal = valor_total;
      if (!valorTotal) {
        valorTotal = 0;
        for (const item of itens) {
          const produto = await Produto.findByPk(item.produto_id);
          valorTotal += produto.preco * item.quantidade;
        }
      }

      // Criar o pedido no banco de dados
      const novoPedido = await Pedido.create({
        cliente_id,
        numero_pedido: numeroPedido,
        status,
        valor_total: valorTotal,
        forma_pagamento,
        endereco_entrega: endereco_entrega || cliente.endereco, // Usar endereço do cliente se não informado
        observacoes
      });

      // Criar os itens do pedido e atualizar o estoque
      const itensCriados = [];
      for (const item of itens) {
        // Buscar dados do produto para calcular preços
        const produto = await Produto.findByPk(item.produto_id);
        const precoUnitario = produto.preco;
        const precoTotal = precoUnitario * item.quantidade;

        // Criar o item do pedido
        const itemPedido = await ItemPedido.create({
          pedido_id: novoPedido.id,
          produto_id: item.produto_id,
          quantidade: item.quantidade,
          preco_unitario: precoUnitario,
          preco_total: precoTotal,
          desconto: item.desconto || 0 // Se não informado, assume 0
        });

        // Atualizar o estoque (diminuir a quantidade vendida)
        const estoque = await Estoque.findOne({ where: { produto_id: item.produto_id } });
        await estoque.update({
          quantidade: estoque.quantidade - item.quantidade
        });

        itensCriados.push(itemPedido);
      }

      // Buscar o pedido completo com todos os relacionamentos para retornar
      const pedidoCompleto = await Pedido.findByPk(novoPedido.id, {
        include: [
          {
            model: Cliente,
            as: 'cliente',
            attributes: ['id', 'nome', 'email']
          },
          {
            model: ItemPedido,
            as: 'itens',
            include: [{
              model: Produto,
              as: 'produto',
              attributes: ['id', 'nome', 'categoria', 'marca']
            }]
          }
        ]
      });

      // Retornar sucesso com o pedido criado
      res.status(201).json({
        success: true,
        message: 'Pedido criado com sucesso!',
        data: pedidoCompleto
      });
    } catch (error) {
      console.error('❌ Erro ao criar pedido:', error);
      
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
        message: 'Não foi possível criar o pedido. Tente novamente.'
      });
    }
  }

  // Método para atualizar um pedido existente
  // Permite alterar status, forma de pagamento, etc.
  async atualizar(req, res) {
    try {
      // Pegar o ID da URL e os dados para atualizar
      const { id } = req.params;
      const {
        status,
        valor_total,
        forma_pagamento,
        endereco_entrega,
        observacoes
      } = req.body;

      // Buscar o pedido no banco de dados
      const pedido = await Pedido.findByPk(id);

      // Se não encontrou o pedido
      if (!pedido) {
        return res.status(404).json({
          success: false,
          error: 'Pedido não encontrado',
          message: `Pedido com ID ${id} não foi encontrado no sistema.`
        });
      }

      // Validar status se foi informado
      const statusValidos = ['pendente', 'aprovado', 'em_preparacao', 'enviado', 'entregue', 'cancelado'];
      if (status && !statusValidos.includes(status)) {
        return res.status(400).json({
          success: false,
          error: 'Status inválido',
          message: `Status deve ser um dos seguintes: ${statusValidos.join(', ')}`
        });
      }

      // Atualizar o pedido com os novos dados
      await pedido.update({
        status,
        valor_total,
        forma_pagamento,
        endereco_entrega,
        observacoes
      });

      // Buscar o pedido atualizado com todos os relacionamentos para retornar
      const pedidoAtualizado = await Pedido.findByPk(id, {
        include: [
          {
            model: Cliente,
            as: 'cliente',
            attributes: ['id', 'nome', 'email']
          },
          {
            model: ItemPedido,
            as: 'itens',
            include: [{
              model: Produto,
              as: 'produto',
              attributes: ['id', 'nome', 'categoria', 'marca']
            }]
          }
        ]
      });

      // Retornar sucesso
      res.status(200).json({
        success: true,
        message: 'Pedido atualizado com sucesso!',
        data: pedidoAtualizado
      });
    } catch (error) {
      console.error('❌ Erro ao atualizar pedido:', error);
      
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
        message: 'Não foi possível atualizar o pedido. Tente novamente.'
      });
    }
  }

  // Método para deletar um pedido
  // ATENÇÃO: Este método realmente apaga o pedido e restaura o estoque
  async deletar(req, res) {
    try {
      // Pegar o ID da URL
      const { id } = req.params;
      
      // Buscar o pedido no banco de dados incluindo os itens
      const pedido = await Pedido.findByPk(id, {
        include: [{
          model: ItemPedido,
          as: 'itens'
        }]
      });

      // Se não encontrou o pedido
      if (!pedido) {
        return res.status(404).json({
          success: false,
          error: 'Pedido não encontrado',
          message: `Pedido com ID ${id} não foi encontrado no sistema.`
        });
      }

      // Restaurar o estoque se o pedido não foi entregue
      // Se foi entregue, não restauramos o estoque pois o produto já foi entregue
      if (pedido.status !== 'entregue') {
        for (const item of pedido.itens) {
          const estoque = await Estoque.findOne({ where: { produto_id: item.produto_id } });
          if (estoque) {
            await estoque.update({
              quantidade: estoque.quantidade + item.quantidade
            });
          }
        }
      }

      // Deletar os itens do pedido primeiro (por causa da chave estrangeira)
      await ItemPedido.destroy({ where: { pedido_id: id } });

      // Deletar o pedido
      await pedido.destroy();

      // Retornar sucesso
      res.status(200).json({
        success: true,
        message: 'Pedido removido com sucesso!'
      });
    } catch (error) {
      console.error('❌ Erro ao deletar pedido:', error);
      
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível remover o pedido. Tente novamente.'
      });
    }
  }

  // Método para buscar pedidos de um cliente específico
  // Útil para verificar o histórico de pedidos de um cliente
  async buscarPorCliente(req, res) {
    try {
      // Pegar o ID do cliente da URL (ex: /api/pedidos/cliente/123)
      const { cliente_id } = req.params;
      
      // Buscar todos os pedidos do cliente incluindo dados completos
      const pedidos = await Pedido.findAll({
        where: { cliente_id },
        include: [
          {
            model: Cliente,
            as: 'cliente',
            attributes: ['id', 'nome', 'email']
          },
          {
            model: ItemPedido,
            as: 'itens',
            include: [{
              model: Produto,
              as: 'produto',
              attributes: ['id', 'nome', 'categoria', 'marca']
            }]
          }
        ],
        order: [['created_at', 'DESC']]
      });

      // Retornar os pedidos encontrados
      res.status(200).json({
        success: true,
        data: pedidos,
        total: pedidos.length,
        message: 'Pedidos do cliente encontrados com sucesso!'
      });
    } catch (error) {
      console.error('❌ Erro ao buscar pedidos por cliente:', error);
      
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: 'Não foi possível buscar os pedidos. Tente novamente.'
      });
    }
  }
}

module.exports = new PedidoController(); 