<?php
// teste.php - lista o cardápio e cria um pedido de exemplo
require __DIR__ . '/conexao.php';

// 1) Listar cardápio
$stmt = $pdo->query(
    'SELECT p.nome, p.preco, c.nome AS categoria
       FROM produtos p
       JOIN categorias c ON c.id = p.categoria_id
      WHERE p.ativo = 1
      ORDER BY c.nome, p.nome'
);
foreach ($stmt as $linha) {
    echo "{$linha['categoria']} - {$linha['nome']}: R$ "
       . number_format($linha['preco'], 2, ',', '.') . "<br>";
}

// 2) Criar um pedido (com transação)
try {
    $pdo->beginTransaction();

    $pdo->prepare('INSERT INTO pedidos (cliente_id) VALUES (?)')->execute([1]);
    $pedidoId = (int) $pdo->lastInsertId();

    $produtoId = 1;
    $qtd = 2;
    $preco = $pdo->prepare('SELECT preco FROM produtos WHERE id = ?');
    $preco->execute([$produtoId]);
    $valor = $preco->fetchColumn();

    $pdo->prepare(
        'INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unitario)
         VALUES (?, ?, ?, ?)'
    )->execute([$pedidoId, $produtoId, $qtd, $valor]);

    $pdo->prepare('UPDATE pedidos SET total = ? WHERE id = ?')
        ->execute([$valor * $qtd, $pedidoId]);

    $pdo->commit();
    echo "<br>Pedido #$pedidoId criado!";
} catch (Throwable $e) {
    $pdo->rollBack();
    echo 'Erro ao criar pedido.';
}
