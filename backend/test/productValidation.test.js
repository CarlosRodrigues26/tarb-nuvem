const test = require("node:test");
const assert = require("node:assert/strict");
const { isValidProductId, validateProductInput } = require("../src/utils/productValidation");

test("accepts a valid product and normalizes its text fields", () => {
  const result = validateProductInput({
    nome: "  Cadeira Aurora ",
    descricao: "  Madeira clara ",
    preco: 249.9
  });

  assert.deepEqual(result, {
    product: { nome: "Cadeira Aurora", descricao: "Madeira clara", preco: 249.9 },
    errors: {}
  });
});

test("allows an omitted description and a zero price", () => {
  const result = validateProductInput({ nome: "Produto", preco: 0 });

  assert.deepEqual(result, {
    product: { nome: "Produto", descricao: "", preco: 0 },
    errors: {}
  });
});

test("reports invalid required values and rejects numeric strings", () => {
  const result = validateProductInput({ nome: "  ", preco: "12.50" });

  assert.equal(result.product, null);
  assert.ok(result.errors.nome);
  assert.ok(result.errors.preco);
});

test("rejects negative prices, non-object bodies, and oversized text", () => {
  assert.ok(validateProductInput({ nome: "Produto", preco: -1 }).errors.preco);
  assert.ok(validateProductInput(null).errors.body);
  assert.ok(validateProductInput({ nome: "Produto", preco: 1, descricao: "x".repeat(2001) }).errors.descricao);
});

test("accepts UUID-shaped IDs and rejects invalid IDs", () => {
  assert.equal(isValidProductId("550e8400-e29b-41d4-a716-446655440000"), true);
  assert.equal(isValidProductId("not-a-uuid"), false);
});
