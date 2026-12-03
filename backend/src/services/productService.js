const supabase = require("../config/supabase");
const DatabaseError = require("../errors/DatabaseError");

function throwOnError(operation, error) {
  if (error) throw new DatabaseError(operation, error);
}

async function getAll() {
  const { data, error } = await supabase
    .from("produtos")
    .select("*")
    .order("created_at", { ascending: false });
  throwOnError("consultar", error);
  return data;
}

async function getById(id) {
  const { data, error } = await supabase
    .from("produtos")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  throwOnError("consultar", error);
  return data;
}

async function create(product) {
  const { data, error } = await supabase
    .from("produtos")
    .insert(product)
    .select("*")
    .single();
  throwOnError("cadastrar", error);
  return data;
}

async function update(id, product) {
  const { data, error } = await supabase
    .from("produtos")
    .update(product)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  throwOnError("atualizar", error);
  return data;
}

async function remove(id) {
  const { data, error } = await supabase
    .from("produtos")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  throwOnError("excluir", error);
  return data;
}

module.exports = { create, getAll, getById, remove, update };
