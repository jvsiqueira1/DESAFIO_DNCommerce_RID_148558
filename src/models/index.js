const Cliente = require('./Cliente');
const Produto = require('./Produto');
const Estoque = require('./Estoque');
const Pedido = require('./Pedido');
const ItemPedido = require('./ItemPedido');

// Associações Cliente - Pedido (1:N)
Cliente.hasMany(Pedido, {
  foreignKey: 'cliente_id',
  as: 'pedidos'
});
Pedido.belongsTo(Cliente, {
  foreignKey: 'cliente_id',
  as: 'cliente'
});

// Associações Produto - Estoque (1:1)
Produto.hasOne(Estoque, {
  foreignKey: 'produto_id',
  as: 'estoque'
});
Estoque.belongsTo(Produto, {
  foreignKey: 'produto_id',
  as: 'produto'
});

// Associações Pedido - ItemPedido (1:N)
Pedido.hasMany(ItemPedido, {
  foreignKey: 'pedido_id',
  as: 'itens'
});
ItemPedido.belongsTo(Pedido, {
  foreignKey: 'pedido_id',
  as: 'pedido'
});

// Associações Produto - ItemPedido (1:N)
Produto.hasMany(ItemPedido, {
  foreignKey: 'produto_id',
  as: 'itens_pedido'
});
ItemPedido.belongsTo(Produto, {
  foreignKey: 'produto_id',
  as: 'produto'
});

// Associação Pedido - Produto (N:N através de ItemPedido)
Pedido.belongsToMany(Produto, {
  through: ItemPedido,
  foreignKey: 'pedido_id',
  otherKey: 'produto_id',
  as: 'produtos'
});
Produto.belongsToMany(Pedido, {
  through: ItemPedido,
  foreignKey: 'produto_id',
  otherKey: 'pedido_id',
  as: 'pedidos'
});

module.exports = {
  Cliente,
  Produto,
  Estoque,
  Pedido,
  ItemPedido
}; 