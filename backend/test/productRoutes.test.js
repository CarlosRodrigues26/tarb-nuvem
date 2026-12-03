const test = require("node:test");
const assert = require("node:assert/strict");

process.env.SUPABASE_URL = "https://example.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "test-only-key";
process.env.FRONTEND_ORIGIN = "http://localhost:5500";

const productService = require("../src/services/productService");
const app = require("../src/app");

const productId = "550e8400-e29b-41d4-a716-446655440000";
let products = [];

productService.getAll = async () => [...products];
productService.getById = async (id) => products.find((product) => product.id === id) || null;
productService.create = async (values) => {
  const product = { ...values, id: productId, created_at: "2026-01-01T00:00:00.000Z" };
  products.push(product);
  return product;
};
productService.update = async (id, values) => {
  const index = products.findIndex((product) => product.id === id);
  if (index < 0) return null;
  products[index] = { ...products[index], ...values };
  return products[index];
};
productService.remove = async (id) => {
  const index = products.findIndex((product) => product.id === id);
  if (index < 0) return null;
  products.splice(index, 1);
  return { id };
};

const server = app.listen(0);
let baseUrl;
const listening = server.listening
  ? Promise.resolve()
  : new Promise((resolve) => server.once("listening", resolve));

test("product REST routes validate and complete the CRUD lifecycle", async (t) => {
  await listening;
  baseUrl = `http://127.0.0.1:${server.address().port}`;
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  products = [];

  const emptyList = await fetch(`${baseUrl}/api/produtos`);
  assert.equal(emptyList.status, 200);
  assert.deepEqual(await emptyList.json(), []);

  const invalidProduct = await fetch(`${baseUrl}/api/produtos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome: "", preco: -2 })
  });
  assert.equal(invalidProduct.status, 400);

  const created = await fetch(`${baseUrl}/api/produtos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome: "Cadeira Aurora", descricao: "Madeira clara", preco: 249.9 })
  });
  assert.equal(created.status, 201);
  const createdBody = await created.json();
  assert.equal(createdBody.produto.id, productId);

  const found = await fetch(`${baseUrl}/api/produtos/${productId}`);
  assert.equal(found.status, 200);
  assert.equal((await found.json()).nome, "Cadeira Aurora");

  const updated = await fetch(`${baseUrl}/api/produtos/${productId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome: "Cadeira Aurora II", descricao: "", preco: 299 })
  });
  assert.equal(updated.status, 200);
  assert.equal((await updated.json()).produto.preco, 299);

  const deleted = await fetch(`${baseUrl}/api/produtos/${productId}`, { method: "DELETE" });
  assert.equal(deleted.status, 204);

  const missing = await fetch(`${baseUrl}/api/produtos/${productId}`);
  assert.equal(missing.status, 404);
  const malformedId = await fetch(`${baseUrl}/api/produtos/not-a-uuid`);
  assert.equal(malformedId.status, 400);
});
