const cors = require("cors");
const express = require("express");
const productRoutes = require("./routes/productRoutes");
const DatabaseError = require("./errors/DatabaseError");

const app = express();
const allowedOrigins = (process.env.FRONTEND_ORIGIN || "http://localhost:5500,http://127.0.0.1:5500")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    const error = new Error("Origem não autorizada pelo CORS.");
    error.status = 403;
    return callback(error);
  },
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type"]
}));
app.use(express.json({ limit: "1mb" }));
app.use("/api/produtos", productRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: "Rota não encontrada." });
});

app.use((error, _req, res, _next) => {
  if (error instanceof DatabaseError) {
    console.error(`${error.message} Detalhes:`, error.cause);
    return res.status(500).json({ message: "Não foi possível concluir a operação no banco de dados." });
  }
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "O corpo da requisição deve conter um JSON válido." });
  }
  if (error.status === 403) {
    return res.status(403).json({ message: error.message });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ message: "O corpo da requisição excede o limite permitido." });
  }

  console.error("Erro inesperado na API:", error);
  return res.status(500).json({ message: "Ocorreu um erro interno. Tente novamente." });
});

module.exports = app;
