const express = require('express');
const router = express.Router();
const ClienteController = require('../controllers/ClienteController');

// GET /api/clientes - Listar todos os clientes
router.get('/', ClienteController.listar);

// GET /api/clientes/:id - Buscar cliente por ID
router.get('/:id', ClienteController.buscarPorId);

// POST /api/clientes - Criar novo cliente
router.post('/', ClienteController.criar);

// PUT /api/clientes/:id - Atualizar cliente
router.put('/:id', ClienteController.atualizar);

// DELETE /api/clientes/:id - Deletar cliente
router.delete('/:id', ClienteController.deletar);

module.exports = router; 