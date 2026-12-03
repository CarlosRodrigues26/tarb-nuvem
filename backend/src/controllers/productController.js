const productService = require("../services/productService");
const { isValidProductId, validateProductInput } = require("../utils/productValidation");

function invalidIdResponse(res) {
  return res.status(400).json({ message: "O ID informado não é um UUID válido." });
}

async function getAll(_req, res, next) {
  try {
    res.json(await productService.getAll());
  } catch (error) {
    next(error);
  }
}

async function getById(req, res, next) {
  if (!isValidProductId(req.params.id)) return invalidIdResponse(res);
  try {
    const product = await productService.getById(req.params.id);
    if (!product) return res.status(404).json({ message: "Produto não encontrado." });
    return res.json(product);
  } catch (error) {
    return next(error);
  }
}

async function create(req, res, next) {
  const { product, errors } = validateProductInput(req.body);
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: "Verifique os dados informados.", errors });
  }
  try {
    const createdProduct = await productService.create(product);
    return res.status(201).json({
      message: "Produto cadastrado com sucesso.",
      produto: createdProduct
    });
  } catch (error) {
    return next(error);
  }
}

async function update(req, res, next) {
  if (!isValidProductId(req.params.id)) return invalidIdResponse(res);
  const { product, errors } = validateProductInput(req.body);
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: "Verifique os dados informados.", errors });
  }
  try {
    const updatedProduct = await productService.update(req.params.id, product);
    if (!updatedProduct) return res.status(404).json({ message: "Produto não encontrado." });
    return res.json({
      message: "Produto atualizado com sucesso.",
      produto: updatedProduct
    });
  } catch (error) {
    return next(error);
  }
}

async function remove(req, res, next) {
  if (!isValidProductId(req.params.id)) return invalidIdResponse(res);
  try {
    const deletedProduct = await productService.remove(req.params.id);
    if (!deletedProduct) return res.status(404).json({ message: "Produto não encontrado." });
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
}

module.exports = { create, getAll, getById, remove, update };
