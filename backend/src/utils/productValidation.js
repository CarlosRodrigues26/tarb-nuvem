const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function validateProductInput(input) {
  const errors = {};
  const product = {};

  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { product: null, errors: { body: "Envie os dados do produto em formato JSON." } };
  }

  if (typeof input.nome !== "string" || !input.nome.trim()) {
    errors.nome = "O nome do produto é obrigatório.";
  } else if (input.nome.trim().length > 120) {
    errors.nome = "O nome deve ter no máximo 120 caracteres.";
  } else {
    product.nome = input.nome.trim();
  }

  if (input.descricao === undefined || input.descricao === null) {
    product.descricao = "";
  } else if (typeof input.descricao !== "string") {
    errors.descricao = "A descrição deve ser um texto.";
  } else if (input.descricao.length > 2000) {
    errors.descricao = "A descrição deve ter no máximo 2000 caracteres.";
  } else {
    product.descricao = input.descricao.trim();
  }

  if (typeof input.preco !== "number" || !Number.isFinite(input.preco)) {
    errors.preco = "O preço deve ser um número válido.";
  } else if (input.preco < 0) {
    errors.preco = "O preço não pode ser negativo.";
  } else {
    product.preco = input.preco;
  }

  return { product: Object.keys(errors).length ? null : product, errors };
}

function isValidProductId(id) {
  return UUID_PATTERN.test(id);
}

module.exports = { isValidProductId, validateProductInput };
