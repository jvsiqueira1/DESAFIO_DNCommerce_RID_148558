const express = require('express');
const router = express.Router();
const EstoqueController = require('../controllers/EstoqueController');

// GET /api/estoque - Listar todo o estoque
router.get('/', EstoqueController.listar);

// GET /api/estoque/:id - Buscar estoque por ID
router.get('/:id', EstoqueController.buscarPorId);

// GET /api/estoque/produto/:produto_id - Buscar estoque por produto
router.get('/produto/:produto_id', EstoqueController.buscarPorProduto);

// POST /api/estoque - Criar novo registro de estoque
router.post('/', EstoqueController.criar);

// PUT /api/estoque/:id - Atualizar estoque
router.put('/:id', EstoqueController.atualizar);

// DELETE /api/estoque/:id - Deletar estoque
router.delete('/:id', EstoqueController.deletar);

module.exports = router; 