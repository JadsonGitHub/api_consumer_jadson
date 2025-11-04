// INTRODUÇÃO-2 AO EXPRESS - WEB API
const express = require("express");
const swaggerJsDoc = require("swagger-jsdoc");
const app = express();
const swaggerUi = require("swagger-ui-express");
const port = 3000;
// O express.json() é um middleware do express que converte
// o body (corpo, req.body) de requisições POST ou PUT no
// formato JSON a ser tratado pela API.
app.use(express.json());

// Configuração do Swagger
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API Catálogo de Produtos",
      version: "1.0.0",
      description: "API CRUD para gerenciamento de produtos",
    },
    servers: [
      {
        url: `http://localhost:${port}`,
      },
    ],
  },
  apis: ["./index.js"],
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));
// Criação do array que simula uma coleção "produtos"
// de um banco de dados NoSQL (orientado a documentos)
let produtos = [
  { _id: 1, nome: "Tijolo", qtdeEstoque: 1000, preco: 0.9 },
  { _id: 2, nome: "Cimento", qtdeEstoque: 200, preco: 25.0 },
];
// Classe Produto
class Produto {
  constructor(id, nome, qtdeEstoque, preco) {
    this._id = id;
    this.nome = nome;
    this.qtdeEstoque = qtdeEstoque;
    this.preco = preco;
  }
}
/* ROTAS DA API - MÉTODOS GET, POST, PUT, DELETE */
// Rota raiz
/**
 * @swagger
 * /:
 *   get:
 *     summary: Rota raiz da API
 *     description: Retorna informações básicas da API
 *     responses:
 *       200:
 *         description: Sucesso
 */
app.get("/", (req, res, next) => {
  res.json({ apiName: "Catálogo de Produtos!", greetingMessage: "Bem-Vindo!" });
});
/* Rotas do CRUD de Produtos */
// CREATE - Criar um novo produto
/**
 * @swagger
 * /produtos:
 *   post:
 *     summary: Criar um novo produto
 *     description: Adiciona um novo produto ao catálogo
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nome
 *             properties:
 *               nome:
 *                 type: string
 *               qtdeEstoque:
 *                 type: number
 *               preco:
 *                 type: number
 *     responses:
 *       200:
 *         description: Produto cadastrado com sucesso
 */
app.post("/produtos", (req, res, next) => {
  try {
    if (req.body.nome) {
      const { nome, qtdeEstoque, preco } = req.body; //Desestruturação
      const id =
        produtos.length > 0 ? produtos[produtos.length - 1]._id + 1 : 1;
      // Instanciando objeto da classe Produto
      const novoProduto = new Produto(id, nome, qtdeEstoque, preco);
      // Adicionando o objeto instanciado no final do vetor produtos
      produtos.push(novoProduto);
      res.json({ message: "Produto cadastrado com sucesso!" });
    } else {
      res.json({
        message: "Dados incorretos. NÃO FOI POSSÍVEL cadastrar o produto!",
      });
    }
  } catch (error) {
    res.status(400).json({ erro: `${error}` });
  }
});
// READ ALL - Consultar/Listar todos os produtos
/**
 * @swagger
 * /produtos:
 *   get:
 *     summary: Listar todos os produtos
 *     description: Retorna a lista completa de produtos
 *     responses:
 *       200:
 *         description: Lista de produtos
 */
app.get("/produtos", (req, res, next) => {
  res.json(produtos);
});
// READ - Consultar detalhe do produto
/**
 * @swagger
 * /produtos/{id}:
 *   get:
 *     summary: Consultar produto por ID
 *     description: Retorna os detalhes de um produto específico
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Detalhes do produto
 */
app.get("/produtos/:id", (req, res, next) => {
  try {
    if (req.params.id) {
      const id = parseInt(req.params.id);
      // O método find() retorna o primeiro valor do array, se
      // um elemento do array atender à função de teste fornecida.
      // Caso contrário, retorna undefined.
      const produto = produtos.find((elemento) => elemento._id === id);
      if (produto) {
        res.json(produto);
      } else {
        res.json({ message: "Produto não encontrado!" });
      }
    }
  } catch (error) {
    res.status(400).json({ erro: `${error}` });
  }
});
// UPDATE - Alterar produto
/**
 * @swagger
 * /produtos/{id}:
 *   put:
 *     summary: Atualizar produto
 *     description: Atualiza os dados de um produto existente
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nome:
 *                 type: string
 *               qtdeEstoque:
 *                 type: number
 *               preco:
 *                 type: number
 *     responses:
 *       200:
 *         description: Produto alterado com sucesso
 */
app.put("/produtos/:id", (req, res, next) => {
  try {
    if (req.params.id) {
      const id = parseInt(req.params.id);
      const { nome, qtdeEstoque, preco } = req.body; //Desestruturação
      // O método find() retorna o primeiro valor do array, se
      // um elemento do array atender à função de teste fornecida.
      // Caso contrário, retorna undefined.
      const produto = produtos.find((elemento) => elemento._id === id);
      //const novoProduto = {...produto,nome,qtdeEstoque,preco}
      if (produto) {
        produto.nome = nome;
        produto.qtdeEstoque = qtdeEstoque;
        produto.preco = preco;
        res.json({ message: "Produto alterado com sucesso!" });
      } else {
        res.json({ message: "Produto não encontrado!" });
      }
    }
  } catch (error) {
    res.status(400).json({ erro: `${error}` });
  }
});
// DELETE - Excluir produto
/**
 * @swagger
 * /produtos/{id}:
 *   delete:
 *     summary: Excluir produto
 *     description: Remove um produto do catálogo
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Produto excluído com sucesso
 */
app.delete("/produtos/:id", (req, res, next) => {
  try {
    if (req.params.id) {
      if (req.params.id) {
        const id = parseInt(req.params.id);
        // O método filter() gera um novo array apenas com os elementos
        // que satisfazem à função de teste fornecida
        // Atualizando o vetor produtos (excluindo no produto solicitado)
        produtos = produtos.filter((elemento) => elemento._id !== id);
        console.log("produtos: ", JSON.stringify(produtos));
        res.json({ message: "Produto excluído com sucesso!" });
      } else {
        res.json({
          message: "Dados incorretos. NÃO FOI POSSÍVEL excluir o produto!",
        });
      }
    }
  } catch (error) {
    res.status(400).json({ erro: `${error}` });
  }
});
app.listen(port, () =>
  console.log(`API "Catálogo de Produtos" rodando na porta ${port}`)
);
