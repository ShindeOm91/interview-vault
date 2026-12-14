const state = {
  categories: [],
  questions: [],
  totalQuestions: 0,
  selectedCategory: null,
  editingQuestionId: null,
  searchTimer: null
};

const elements = {
  categoryNav: document.querySelector("#category-nav"),
  breadcrumb: document.querySelector("#breadcrumb-category"),
  categoryCount: document.querySelector("#category-count"),
  questionCount: document.querySelector("#question-count"),
  listTitle: document.querySelector("#list-title"),
  listDescription: document.querySelector("#list-description"),
  questionList: document.querySelector("#question-list"),
  search: document.querySelector("#search-input"),
  error: document.querySelector("#error-message"),
  questionDialog: document.querySelector("#question-dialog"),
  questionForm: document.querySelector("#question-form"),
  questionDialogTitle: document.querySelector("#question-dialog-title"),
  questionTitle: document.querySelector("#question-title"),
  questionCategory: document.querySelector("#question-category"),
  answerEditor: document.querySelector("#answer-editor"),
  saveQuestionButton: document.querySelector("#save-question-button"),
  formError: document.querySelector("#form-error"),
  categoryDialog: document.querySelector("#category-dialog"),
  categoryForm: document.querySelector("#category-form"),
  categoryName: document.querySelector("#category-name"),
  categoryDescription: document.querySelector("#category-description"),
  categoryFormError: document.querySelector("#category-form-error")
};

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers }
  });
  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    try {
      const problem = await response.json();
      message = problem.detail || problem.message || message;
    } catch {
      // Keep the HTTP status message if the server response is not JSON.
    }
    throw new Error(message);
  }
  return response.status === 204 ? null : response.json();
}

function showError(message) {
  elements.error.textContent = message;
  elements.error.hidden = false;
}

function clearError(element) {
  element.textContent = "";
  element.hidden = true;
}

async function refresh() {
  clearError(elements.error);
  try {
    const [categories, questions] = await Promise.all([
      api("/api/categories"),
      api("/api/questions")
    ]);
    state.categories = categories;
    state.questions = questions;
    state.totalQuestions = questions.length;
    if (state.selectedCategory && !categories.some(category => category.id === state.selectedCategory)) {
      state.selectedCategory = null;
    }
    render();
  } catch (error) {
    showError(`${error.message} Make sure PostgreSQL is running and try refreshing.`);
    renderCategories();
  }
}

async function loadQuestions() {
  const params = new URLSearchParams();
  if (state.selectedCategory) params.set("categoryId", state.selectedCategory);
  if (elements.search.value.trim()) params.set("search", elements.search.value.trim());
  const query = params.toString();
  state.questions = await api(`/api/questions${query ? `?${query}` : ""}`);
  renderQuestions();
}

function render() {
  renderCategories();
  renderQuestions();
  elements.categoryCount.textContent = state.categories.length;
  elements.questionCount.textContent = state.totalQuestions;
}

function renderCategories() {
  elements.categoryNav.replaceChildren();
  const allItem = createCategoryLink(null, "All questions", "▦", state.totalQuestions);
  elements.categoryNav.append(allItem);
  state.categories.forEach((category, index) => {
    const symbols = ["◇", "⌘", "▱", "✳", "◉"];
    elements.categoryNav.append(
      createCategoryLink(category.id, category.name, symbols[index % symbols.length], category.questionCount)
    );
  });
  elements.breadcrumb.textContent = state.categories.find(item => item.id === state.selectedCategory)?.name || "All questions";
  elements.categoryCount.textContent = state.categories.length;
}

function createCategoryLink(id, name, symbol, count) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `category-link${state.selectedCategory === id ? " active" : ""}`;
  const icon = document.createElement("span");
  icon.className = "category-symbol";
  icon.textContent = symbol;
  const label = document.createElement("span");
  label.className = "category-name";
  label.textContent = name;
  const total = document.createElement("span");
  total.className = "category-total";
  total.textContent = count;
  button.append(icon, label, total);
  button.addEventListener("click", async () => {
    state.selectedCategory = id;
    elements.breadcrumb.textContent = name;
    document.querySelectorAll(".category-link").forEach(link => link.classList.remove("active"));
    button.classList.add("active");
    elements.listTitle.textContent = id === null ? "Your questions" : name;
    elements.listDescription.textContent = id === null
      ? "Your growing collection of interview knowledge."
      : `Questions and answers saved under ${name}.`;
    try {
      await loadQuestions();
      renderCategories();
      elements.questionCount.textContent = state.totalQuestions;
    } catch (error) {
      showError(error.message);
    }
  });
  return button;
}

function renderQuestions() {
  elements.questionList.replaceChildren();
  elements.questionCount.textContent = state.totalQuestions;
  if (state.questions.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const icon = document.createElement("div");
    icon.className = "empty-icon";
    icon.textContent = elements.search.value ? "⌕" : "✦";
    const title = document.createElement("h3");
    const filtered = elements.search.value.trim() || state.selectedCategory;
    title.textContent = filtered ? "No matching questions" : "Your first answer starts here";
    const description = document.createElement("p");
    description.textContent = filtered
      ? "Try another search or choose a different category."
      : "Save the questions you have practiced and the answers you want to remember.";
    empty.append(icon, title, description);
    if (!filtered) {
      const addButton = document.createElement("button");
      addButton.type = "button";
      addButton.className = "primary-button";
      addButton.textContent = "Add a question";
      addButton.addEventListener("click", openNewQuestion);
      empty.append(addButton);
    }
    elements.questionList.append(empty);
    return;
  }
  state.questions.forEach(question => elements.questionList.append(createQuestionCard(question)));
}

function createQuestionCard(question) {
  const card = document.createElement("article");
  card.className = "question-card";
  const top = document.createElement("div");
  top.className = "question-card-top";
  const category = document.createElement("span");
  category.className = "category-tag";
  category.textContent = question.categoryName;
  const actions = document.createElement("div");
  actions.className = "card-actions";
  actions.append(
    createActionButton("✎", "Edit question", () => openEditQuestion(question)),
    createActionButton("×", "Delete question", () => deleteQuestion(question), "delete")
  );
  top.append(category, actions);

  const title = document.createElement("h3");
  title.className = "question-title";
  title.textContent = question.title;
  const answer = document.createElement("div");
  answer.className = "answer-preview";
  answer.innerHTML = question.answerHtml;

  const footer = document.createElement("div");
  footer.className = "card-footer";
  const date = document.createElement("span");
  date.textContent = `Updated ${formatDate(question.updatedAt)}`;
  const read = document.createElement("button");
  read.type = "button";
  read.className = "read-link";
  read.textContent = "Edit answer →";
  read.addEventListener("click", () => openEditQuestion(question));
  footer.append(date, read);
  card.append(top, title, answer, footer);
  return card;
}

function createActionButton(symbol, label, action, extraClass = "") {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `card-action ${extraClass}`.trim();
  button.textContent = symbol;
  button.setAttribute("aria-label", label);
  button.addEventListener("click", action);
  return button;
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" })
    .format(new Date(value));
}

function openNewQuestion() {
  if (state.categories.length === 0) {
    openCategoryDialog();
    return;
  }
  state.editingQuestionId = null;
  elements.questionForm.reset();
  elements.questionDialogTitle.textContent = "Add a question";
  elements.saveQuestionButton.textContent = "Save question";
  elements.answerEditor.innerHTML = "";
  clearError(elements.formError);
  populateCategorySelect();
  elements.questionDialog.showModal();
  elements.questionTitle.focus();
}

function openEditQuestion(question) {
  state.editingQuestionId = question.id;
  elements.questionForm.reset();
  elements.questionDialogTitle.textContent = "Edit question";
  elements.saveQuestionButton.textContent = "Save changes";
  elements.questionTitle.value = question.title;
  elements.answerEditor.innerHTML = question.answerHtml;
  clearError(elements.formError);
  populateCategorySelect(question.categoryId);
  elements.questionDialog.showModal();
  elements.questionTitle.focus();
}

function populateCategorySelect(selectedId) {
  elements.questionCategory.replaceChildren();
  state.categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.name;
    option.selected = category.id === selectedId || (!selectedId && category.id === state.selectedCategory);
    elements.questionCategory.append(option);
  });
}

async function deleteQuestion(question) {
  if (!window.confirm(`Delete "${question.title}"? This cannot be undone.`)) return;
  try {
    await api(`/api/questions/${question.id}`, { method: "DELETE" });
    await refresh();
    await loadQuestions();
  } catch (error) {
    showError(error.message);
  }
}

function openCategoryDialog() {
  elements.categoryForm.reset();
  clearError(elements.categoryFormError);
  elements.categoryDialog.showModal();
  elements.categoryName.focus();
}

elements.questionForm.addEventListener("submit", async event => {
  event.preventDefault();
  clearError(elements.formError);
  const payload = {
    title: elements.questionTitle.value.trim(),
    categoryId: Number(elements.questionCategory.value),
    answerHtml: elements.answerEditor.innerHTML.trim()
  };
  if (!elements.answerEditor.textContent.trim()) {
    elements.formError.textContent = "Please write an answer before saving.";
    elements.formError.hidden = false;
    return;
  }
  const editing = state.editingQuestionId !== null;
  elements.saveQuestionButton.disabled = true;
  try {
    await api(editing ? `/api/questions/${state.editingQuestionId}` : "/api/questions", {
      method: editing ? "PUT" : "POST",
      body: JSON.stringify(payload)
    });
    elements.questionDialog.close();
    await refresh();
    await loadQuestions();
  } catch (error) {
    elements.formError.textContent = error.message;
    elements.formError.hidden = false;
  } finally {
    elements.saveQuestionButton.disabled = false;
  }
});

elements.categoryForm.addEventListener("submit", async event => {
  event.preventDefault();
  clearError(elements.categoryFormError);
  try {
    const category = await api("/api/categories", {
      method: "POST",
      body: JSON.stringify({
        name: elements.categoryName.value.trim(),
        description: elements.categoryDescription.value.trim() || null
      })
    });
    elements.categoryDialog.close();
    state.selectedCategory = category.id;
    await refresh();
    await loadQuestions();
    elements.listTitle.textContent = category.name;
    elements.listDescription.textContent = `Questions and answers saved under ${category.name}.`;
  } catch (error) {
    elements.categoryFormError.textContent = error.message;
    elements.categoryFormError.hidden = false;
  }
});

document.querySelector("#add-question-button").addEventListener("click", openNewQuestion);
document.querySelector("#add-category-button").addEventListener("click", openCategoryDialog);
document.querySelectorAll(".close-dialog").forEach(button => {
  button.addEventListener("click", () => button.closest("dialog").close());
});
document.querySelectorAll(".editor-toolbar [data-command]").forEach(button => {
  button.addEventListener("click", () => {
    elements.answerEditor.focus();
    const value = button.dataset.value;
    document.execCommand(button.dataset.command, false, value || null);
  });
});
document.querySelector("#insert-link-button").addEventListener("click", () => {
  const url = window.prompt("Enter the link URL (https://...)");
  if (!url) return;
  elements.answerEditor.focus();
  document.execCommand("createLink", false, url);
});
elements.search.addEventListener("input", () => {
  window.clearTimeout(state.searchTimer);
  state.searchTimer = window.setTimeout(async () => {
    try {
      await loadQuestions();
    } catch (error) {
      showError(error.message);
    }
  }, 200);
});
document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    elements.search.focus();
  }
});

refresh();
