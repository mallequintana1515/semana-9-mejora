const elements = {
  form: document.querySelector("#activityForm"),
  expenseForm: document.querySelector("#expenseForm"),
  activityType: document.querySelector("#activityType"),
  activityName: document.querySelector("#activityName"),
  activityQuantity: document.querySelector("#activityQuantity"),
  activityUnit: document.querySelector("#activityUnit"),
  activityDate: document.querySelector("#activityDate"),
  activityResponsible: document.querySelector("#activityResponsible"),
  activityNote: document.querySelector("#activityNote"),
  expenseName: document.querySelector("#expenseName"),
  expenseAmount: document.querySelector("#expenseAmount"),
  expenseCategory: document.querySelector("#expenseCategory"),
  expenseDate: document.querySelector("#expenseDate"),
  expenseResponsible: document.querySelector("#expenseResponsible"),
  expenseNote: document.querySelector("#expenseNote"),
  tableBody: document.querySelector("#activityTableBody"),
  emptyState: document.querySelector("#emptyState"),
  searchInput: document.querySelector("#searchInput"),
  filterType: document.querySelector("#filterType"),
  metricTotal: document.querySelector("#metricTotal"),
  metricProduction: document.querySelector("#metricProduction"),
  metricExpenses: document.querySelector("#metricExpenses"),
  metricLast: document.querySelector("#metricLast"),
  debugOutput: document.querySelector("#debugOutput"),
  statusDot: document.querySelector("#systemStatusDot"),
  statusTitle: document.querySelector("#systemStatusTitle"),
  statusText: document.querySelector("#systemStatusText")
};

const FORM_FIELD_IDS = [
  "activityType",
  "activityName",
  "activityQuantity",
  "activityUnit",
  "activityDate",
  "activityResponsible",
  "activityNote"
];

const EXPENSE_FIELD_IDS = [
  "expenseName",
  "expenseAmount",
  "expenseCategory",
  "expenseDate",
  "expenseResponsible",
  "expenseNote"
];

function formatCurrency(value) {
  return new Intl.NumberFormat(APP_CONFIG.currencyLocale, {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
  }).format(value);
}

function getTypeLabel(type) {
  return TYPE_LABELS[type] || "Otro";
}

function getFormData() {
  return {
    type: elements.activityType.value,
    name: elements.activityName.value,
    quantity: elements.activityQuantity.value,
    unit: elements.activityUnit.value,
    date: elements.activityDate.value,
    responsible: elements.activityResponsible.value,
    note: elements.activityNote.value
  };
}

function getExpenseFormData() {
  return {
    name: elements.expenseName.value,
    amount: elements.expenseAmount.value,
    category: elements.expenseCategory.value,
    date: elements.expenseDate.value,
    responsible: elements.expenseResponsible.value,
    note: elements.expenseNote.value
  };
}

function getFieldElement(fieldId) {
  return elements[fieldId] || document.querySelector(`#${fieldId}`);
}

function getFieldErrorElement(fieldId) {
  return document.querySelector(`[data-error-for="${fieldId}"]`);
}

function setFieldInvalidState(fieldId, isInvalid) {
  const field = getFieldElement(fieldId);
  if (!field) return;

  field.classList.toggle("is-invalid", isInvalid);
  if (isInvalid) {
    field.setAttribute("aria-invalid", "true");
  } else {
    field.removeAttribute("aria-invalid");
  }
}

function clearErrors() {
  document.querySelectorAll(".field-error").forEach((item) => {
    item.textContent = "";
  });
  [...FORM_FIELD_IDS, ...EXPENSE_FIELD_IDS].forEach((fieldId) => setFieldInvalidState(fieldId, false));
}

function clearExpenseErrors() {
  EXPENSE_FIELD_IDS.forEach((fieldId) => {
    const errorElement = getFieldErrorElement(fieldId);
    if (errorElement) errorElement.textContent = "";
    setFieldInvalidState(fieldId, false);
  });
}

function clearFieldError(fieldId) {
  const errorElement = getFieldErrorElement(fieldId);
  if (errorElement) {
    errorElement.textContent = "";
  }
  setFieldInvalidState(fieldId, false);
}

function showErrors(errors) {
  clearErrors();
  Object.entries(errors).forEach(([field, message]) => {
    const errorElement = getFieldErrorElement(field);
    if (errorElement) errorElement.textContent = message;
    setFieldInvalidState(field, true);
  });
}

function focusFirstError(errors) {
  const firstField = FORM_FIELD_IDS.find((fieldId) => Boolean(errors[fieldId]));
  if (!firstField) return;

  const field = getFieldElement(firstField);
  if (field) field.focus();
}

function resetForm() {
  elements.form.reset();
  clearErrors();
}

function resetExpenseForm() {
  elements.expenseForm.reset();
  clearExpenseErrors();
}

function getFilteredActivities() {
  const activities = readActivities();
  const search = normalizeText(elements.searchInput.value).toLowerCase();
  const type = elements.filterType.value;

  return activities.filter((activity) => {
    const activityName = normalizeText(activity.name).toLowerCase();
    const activityResponsible = normalizeText(activity.responsible).toLowerCase();
    const matchesSearch =
      activityName.includes(search) ||
      activityResponsible.includes(search);
    const matchesType = type === "todos" || activity.type === type;
    return matchesSearch && matchesType;
  });
}

function renderTable() {
  const activities = getFilteredActivities();
  elements.tableBody.innerHTML = "";
  elements.emptyState.classList.toggle("hidden", activities.length > 0);

  activities.forEach((activity) => {
    const row = document.createElement("tr");
    const dateCell = document.createElement("td");
    dateCell.textContent = activity.date;

    const typeCell = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = getTypeLabel(activity.type);
    typeCell.appendChild(badge);

    const nameCell = document.createElement("td");
    nameCell.textContent = activity.name;

    const quantityCell = document.createElement("td");
    quantityCell.textContent = `${activity.quantity} ${activity.unit}`;

    const responsibleCell = document.createElement("td");
    responsibleCell.textContent = activity.responsible;

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.className = "danger-btn";
    deleteButton.type = "button";
    deleteButton.dataset.deleteId = activity.id;
    deleteButton.textContent = "Eliminar";
    actionCell.appendChild(deleteButton);

    row.append(dateCell, typeCell, nameCell, quantityCell, responsibleCell, actionCell);
    elements.tableBody.appendChild(row);
  });
}

function updateDashboard() {
  const activities = readActivities();
  const productionTotal = activities
    .filter((activity) => ["leche", "maiz"].includes(activity.type))
    .reduce((sum, activity) => sum + (Number(activity.quantity) || 0), 0);
  const expenses = activities
    .filter((activity) => activity.type === "gasto")
    .reduce((sum, activity) => sum + (Number(activity.quantity) || 0), 0);

  elements.metricTotal.textContent = activities.length;
  elements.metricProduction.textContent = productionTotal.toLocaleString("es-CO");
  elements.metricExpenses.textContent = formatCurrency(expenses);
  elements.metricLast.textContent = normalizeText(activities[0]?.name) || "Sin datos";
}

function renderApp() {
  renderTable();
  updateDashboard();
  drawActivityChart(readActivities());
}

function setSystemStatus(type, title, text) {
  if (!elements.statusDot || !elements.statusTitle || !elements.statusText) return;

  elements.statusDot.className = "status-dot";
  if (type !== "ok") elements.statusDot.classList.add(type);
  elements.statusTitle.textContent = title;
  elements.statusText.textContent = text;
}

function writeDebugOutput(message) {
  elements.debugOutput.textContent = message;
}

function initFormConstraints() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const maxDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");
  elements.activityDate.max = maxDate;
  elements.activityQuantity.min = "0.01";
  elements.activityQuantity.step = "0.01";
  elements.activityQuantity.inputMode = "decimal";
  elements.expenseDate.max = maxDate;
  elements.expenseAmount.min = "1";
  elements.expenseAmount.step = "1";
  elements.expenseAmount.inputMode = "decimal";
}

function handleFieldEdit(event) {
  const fieldId = event.target && event.target.id;
  if (!FORM_FIELD_IDS.includes(fieldId) && !EXPENSE_FIELD_IDS.includes(fieldId)) return;

  clearFieldError(fieldId);
}
