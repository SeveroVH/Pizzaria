-- =====================================================
-- Banco de dados: Pizzaria Brasa
-- =====================================================

CREATE DATABASE IF NOT EXISTS pizzaria_brasa
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE pizzaria_brasa;

-- Clientes
CREATE TABLE clientes (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(100) NOT NULL,
  telefone    VARCHAR(20)  NOT NULL,
  endereco    VARCHAR(200) NULL,
  criado_em   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Categorias do cardápio (pizzas salgadas, doces, bebidas...)
CREATE TABLE categorias (
  id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome  VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

-- Produtos do cardápio
CREATE TABLE produtos (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  categoria_id  INT UNSIGNED NOT NULL,
  nome          VARCHAR(100) NOT NULL,
  descricao     VARCHAR(255) NULL,
  preco         DECIMAL(8,2) NOT NULL CHECK (preco >= 0),
  ativo         TINYINT(1) NOT NULL DEFAULT 1,
  FOREIGN KEY (categoria_id) REFERENCES categorias(id)
) ENGINE=InnoDB;

-- Pedidos
CREATE TABLE pedidos (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cliente_id    INT UNSIGNED NOT NULL,
  status        ENUM('recebido','preparando','saiu_entrega','entregue','cancelado')
                NOT NULL DEFAULT 'recebido',
  tipo_entrega  ENUM('entrega','retirada') NOT NULL DEFAULT 'entrega',
  total         DECIMAL(10,2) NOT NULL DEFAULT 0,
  criado_em     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id)
) ENGINE=InnoDB;

-- Itens de cada pedido
CREATE TABLE itens_pedido (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pedido_id       INT UNSIGNED NOT NULL,
  produto_id      INT UNSIGNED NOT NULL,
  quantidade      INT UNSIGNED NOT NULL CHECK (quantidade > 0),
  preco_unitario  DECIMAL(8,2) NOT NULL,
  FOREIGN KEY (pedido_id)  REFERENCES pedidos(id)  ON DELETE CASCADE,
  FOREIGN KEY (produto_id) REFERENCES produtos(id)
) ENGINE=InnoDB;

-- Dados de exemplo
INSERT INTO categorias (nome) VALUES ('Pizzas Salgadas'), ('Pizzas Doces'), ('Bebidas');

INSERT INTO produtos (categoria_id, nome, descricao, preco) VALUES
(1, 'Calabresa', 'Calabresa, cebola e mussarela', 45.00),
(1, 'Margherita', 'Mussarela, tomate e manjericão', 48.00),
(2, 'Chocolate', 'Chocolate ao leite e granulado', 42.00),
(3, 'Guaraná 2L', NULL, 12.00);

INSERT INTO clientes (nome, telefone, endereco) VALUES
('Maria Silva', '11999990000', 'Rua das Flores, 100');
