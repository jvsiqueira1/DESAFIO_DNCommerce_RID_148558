const express = require('express');
const router = express.Router();
const PedidoController = require('../controllers/PedidoController');

// GET /api/pedidos - Listar todos os pedidos
router.get('/', PedidoController.listar);

// GET /api/pedidos/:id - Buscar pedido por ID
router.get('/:id', PedidoController.buscarPorId);

// GET /api/pedidos/cliente/:cliente_id - Buscar pedidos por cliente
router.get('/cliente/:cliente_id', PedidoController.buscarPorCliente);

// POST /api/pedidos - Criar novo pedido
router.post('/', PedidoController.criar);

// PUT /api/pedidos/:id - Atualizar pedido
router.put('/:id', PedidoController.atualizar);

// DELETE /api/pedidos/:id - Deletar pedido
router.delete('/:id', PedidoController.deletar);

module.exports = router; 