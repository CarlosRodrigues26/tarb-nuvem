(() => {
  "use strict";

  const apiBaseUrl = window.APP_CONFIG?.API_BASE_URL?.replace(/\/+$/, "");
  const tableBody = document.querySelector("#products-table-body");
  const form = document.querySelector("#product-form");
  const lookupForm = document.querySelector("#lookup-form");
  const lookupResult = document.querySelector("#lookup-result");
  const feedback = document.querySelector("#form-feedback");
  const submitButton = document.querySelector("#submit-button");
  const cancelEditButton = document.querySelector("#cancel-edit-button");
  const refreshButton = document.querySelector("#refresh-button");
  let editingProductId = null;
  let toastTimer;

  class ApiError extends Error {
    constructor(message, status) {
      super(message);
      this.name = "ApiError";
      this.status = status;
    }
  }

  function showFeedback(message, isError = false) {
    window.clearTimeout(toastTimer);
    feedback.textContent = message;
    feedback.classList.toggle("error", isError);
    if (message && !isError) {
      toastTimer = window.setTimeout(() => {
        feedback.textContent = "";
      }, 4500);
    }
  }

  async function request(path, options = {}) {
    if (!apiBaseUrl) {
      throw new Error("Configure a URL da API em frontend/js/config.js.");
    }

    let response;
    try {
      response = await fetch(`${apiBaseUrl}${path}`, {
        ...options,
        headers: {
          ...(options.body ? { "Content-Type": "application/json" } : {}),
          ...options.headers
        }
      });
    } catch {
      throw new Error("Não foi possível conectar à API. Verifique se o back-end está em execução.");
    }

    if (response.status === 204) return null;

    let body;
    try {
      body = await response.json();
    } catch {
      body = {};
    }
    if (!response.ok) {
      throw new ApiError(body.message || "Ocorreu um erro ao processar a solicitação.", response.status);
    }
    return body;
  }

  function formatPrice(value) {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(Number(value));
  }

  function createCell(className, text) {
    const cell = document.createElement("td");
    if (className) cell.className = className;
    cell.textContent = text;
    return cell;
  }

  function renderProducts(products) {
    tableBody.replaceChildren();
    document.querySelector("#product-count").textContent = String(products.length);
    const total = products.reduce((sum, product) => sum + Number(product.preco), 0);
    document.querySelector("#catalog-value").textContent = formatPrice(total);
    document.querySelector("#catalog-footer").textContent =
      `${products.length} ${products.length === 1 ? "produto cadastrado" : "produtos cadastrados"}`;

    if (products.length === 0) {
      const row = document.createElement("tr");
      const cell = createCell("table-message", "Nenhum produto cadastrado. Adicione o primeiro ao catálogo.");
      cell.colSpan = 4;
      row.append(cell);
      tableBody.append(row);
      return;
    }

    for (const product of products) {
      const row = document.createElement("tr");
      const detailsCell = document.createElement("td");
      const name = document.createElement("span");
      name.className = "product-name";
      name.textContent = product.nome;
      const description = document.createElement("span");
      description.className = "product-description";
      description.textContent = product.descricao || "Sem descrição";
      detailsCell.append(name, description);

      const idCell = document.createElement("td");
      const id = document.createElement("span");
      id.className = "product-id";
      id.textContent = product.id;
      id.title = product.id;
      idCell.append(id);

      const priceCell = createCell("price-cell", formatPrice(product.preco));
      const actionsCell = document.createElement("td");
      const actions = document.createElement("div");
      actions.className = "row-actions";
      actions.append(
        createActionButton("edit", product.id, "Editar", "✎", false),
        createActionButton("delete", product.id, "Excluir", "⌫", true)
      );
      actionsCell.append(actions);
      row.append(detailsCell, idCell, priceCell, actionsCell);
      tableBody.append(row);
    }
  }

  function createActionButton(action, id, label, icon, isDelete) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `icon-button${isDelete ? " delete" : ""}`;
    button.dataset.action = action;
    button.dataset.id = id;
    button.setAttribute("aria-label", `${label} produto ${id}`);
    button.title = label;
    button.textContent = icon;
    return button;
  }

  async function loadProducts() {
    refreshButton.disabled = true;
    refreshButton.setAttribute("aria-busy", "true");
    tableBody.replaceChildren();
    const loadingRow = document.createElement("tr");
    const loadingCell = createCell("table-message", "Carregando produtos…");
    loadingCell.colSpan = 4;
    loadingRow.append(loadingCell);
    tableBody.append(loadingRow);

    try {
      const products = await request("/produtos");
      renderProducts(products);
    } catch (error) {
      const row = document.createElement("tr");
      const cell = createCell("table-message error", error.message);
      cell.colSpan = 4;
      row.append(cell);
      tableBody.replaceChildren(row);
      document.querySelector("#catalog-footer").textContent = "";
    } finally {
      refreshButton.disabled = false;
      refreshButton.removeAttribute("aria-busy");
    }
  }

  function resetForm() {
    form.reset();
    editingProductId = null;
    document.querySelector("#form-eyebrow").textContent = "CADASTRO";
    document.querySelector("#form-title").textContent = "Novo produto";
    document.querySelector("#form-description").textContent =
      "Preencha as informações para adicionar ao catálogo.";
    submitButton.textContent = "Adicionar produto";
    cancelEditButton.hidden = true;
    showFeedback("");
  }

  function startEditing(product) {
    editingProductId = product.id;
    form.elements.nome.value = product.nome;
    form.elements.descricao.value = product.descricao || "";
    form.elements.preco.value = product.preco;
    document.querySelector("#form-eyebrow").textContent = "EDIÇÃO";
    document.querySelector("#form-title").textContent = "Editar produto";
    document.querySelector("#form-description").textContent =
      "Atualize as informações e salve as alterações.";
    submitButton.textContent = "Salvar alterações";
    cancelEditButton.hidden = false;
    showFeedback("");
    document.querySelector("#product-name").focus();
    document.querySelector("#product-form").scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function lookupProduct(id) {
    lookupResult.replaceChildren();
    const result = await request(`/produtos/${encodeURIComponent(id)}`);
    const card = document.createElement("article");
    card.className = "lookup-card";
    const heading = document.createElement("h3");
    heading.textContent = result.nome;
    const description = document.createElement("p");
    description.textContent = result.descricao || "Sem descrição";
    const price = document.createElement("p");
    price.textContent = `Preço: ${formatPrice(result.preco)}`;
    const productId = document.createElement("p");
    productId.textContent = `ID: ${result.id}`;
    card.append(heading, description, price, productId);
    lookupResult.append(card);
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const product = {
      nome: data.get("nome").trim(),
      descricao: data.get("descricao").trim(),
      preco: Number(data.get("preco"))
    };

    submitButton.disabled = true;
    submitButton.textContent = editingProductId ? "Salvando…" : "Adicionando…";
    showFeedback("");
    try {
      const isEditing = Boolean(editingProductId);
      const path = isEditing ? `/produtos/${encodeURIComponent(editingProductId)}` : "/produtos";
      await request(path, {
        method: isEditing ? "PUT" : "POST",
        body: JSON.stringify(product)
      });
      resetForm();
      showFeedback(isEditing ? "Produto atualizado com sucesso." : "Produto cadastrado com sucesso.");
      await loadProducts();
    } catch (error) {
      showFeedback(error.message, true);
    } finally {
      submitButton.disabled = false;
      if (editingProductId) {
        submitButton.textContent = "Salvar alterações";
      } else if (submitButton.textContent.endsWith("…")) {
        submitButton.textContent = "Adicionar produto";
      }
    }
  });

  cancelEditButton.addEventListener("click", resetForm);
  refreshButton.addEventListener("click", loadProducts);

  tableBody.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const { action, id } = button.dataset;
    if (action === "edit") {
      try {
        startEditing(await request(`/produtos/${encodeURIComponent(id)}`));
      } catch (error) {
        showFeedback(error.message, true);
      }
      return;
    }

    if (action === "delete" && window.confirm("Tem certeza de que deseja excluir este produto?")) {
      button.disabled = true;
      try {
        await request(`/produtos/${encodeURIComponent(id)}`, { method: "DELETE" });
        if (editingProductId === id) resetForm();
        showFeedback("Produto excluído com sucesso.");
        await loadProducts();
      } catch (error) {
        showFeedback(error.message, true);
        button.disabled = false;
      }
    }
  });

  lookupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const id = new FormData(lookupForm).get("id").trim();
    lookupResult.replaceChildren();
    if (!id) {
      const notice = document.createElement("p");
      notice.className = "lookup-notice error";
      notice.textContent = "Informe o ID do produto que deseja consultar.";
      lookupResult.append(notice);
      return;
    }

    try {
      await lookupProduct(id);
    } catch (error) {
      const notice = document.createElement("p");
      notice.className = `lookup-notice${error.status === 404 ? "" : " error"}`;
      notice.textContent = error.status === 404
        ? "Nenhum produto encontrado com esse ID."
        : error.message;
      lookupResult.append(notice);
    }
  });

  loadProducts();
})();
