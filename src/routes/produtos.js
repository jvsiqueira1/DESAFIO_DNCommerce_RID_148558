const express = require('express');
const router = express.Router();
const ProdutoController = require('../controllers/ProdutoController');

// GET /api/produtos - Listar todos os produtos
router.get('/', ProdutoController.listar);

// GET /api/produtos/:id - Buscar produto por ID
router.get('/:id', ProdutoController.buscarPorId);

// POST /api/produtos - Criar novo produto
router.post('/', ProdutoController.criar);

// PUT /api/produtos/:id - Atualizar produto
router.put('/:id', ProdutoController.atualizar);

// DELETE /api/produtos/:id - Deletar produto
router.delete('/:id', ProdutoController.deletar);

module.exports = router; 