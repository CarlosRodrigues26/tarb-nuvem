require("dotenv").config();

const app = require("./src/app");

const port = Number(process.env.PORT) || 3000;
const server = app.listen(port, () => {
  console.log(`API disponível em http://localhost:${port}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
