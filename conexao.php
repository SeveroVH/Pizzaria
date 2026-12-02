<?php
// Conexão com o banco no InfinityFree.
// Os outros arquivos PHP fazem: require 'conexao.php';

$host  = 'sql310.infinityfree.com';
$banco = 'if0_43527701_pizzaria';
$user  = 'if0_43527701';
$senha = 'COLOQUE_AQUI_A_SENHA_DO_VPANEL';   // senha da conta (vPanel), NÃO suba isso para o GitHub

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$banco;charset=utf8mb4",
        $user,
        $senha,
        [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => false, 'erro' => 'Falha ao conectar ao banco.']);
    exit;
}
