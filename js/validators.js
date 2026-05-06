const TYPE_UNIT_RULES = {
  leche: {
    unit: "litros",
    message: "La producción de leche debe registrarse en litros."
  },
  maiz: {
    unit: "kilos",
    message: "La cosecha de maíz debe registrarse en kilos."
  },
  gasto: {
    unit: "pesos",
    message: "Los gastos deben registrarse en pesos."
  },
  inventario: {
    unit: "unidades",
    message: "El inventario debe registrarse en unidades."
  },
  mantenimiento: {
    unit: "horas",
    message: "El mantenimiento debe registrarse en horas."
  }
};

function normalizeText(value) {
  return String(value || "").trim();
}

function isFutureDate(dateValue) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const selectedDate = new Date(`${dateValue}T00:00:00`);
  if (Number.isNaN(selectedDate.getTime())) return false;
  return selectedDate > today;
}

function isValidDateValue(dateValue) {
  if (!dateValue) return false;
  const selectedDate = new Date(`${dateValue}T00:00:00`);
  return !Number.isNaN(selectedDate.getTime());
}

function validateActivity(formData) {
  const errors = {};
  const type = normalizeText(formData.type);
  const name = normalizeText(formData.name);
  const unit = normalizeText(formData.unit);
  const date = normalizeText(formData.date);
  const responsible = normalizeText(formData.responsible);
  const note = normalizeText(formData.note);
  const quantity = Number(formData.quantity);
  const allowedTypes = Object.keys(TYPE_LABELS);
  const allowedUnits = ["litros", "kilos", "pesos", "unidades", "horas"];

  if (!type) {
    errors.activityType = "Seleccione un tipo de actividad.";
  } else if (!allowedTypes.includes(type)) {
    errors.activityType = "Seleccione un tipo de actividad válida.";
  }
  if (name.length < 3) errors.activityName = "Escriba un nombre de mínimo 3 caracteres.";

  // Reto docente opcional: antes de entregar, pida al estudiante probar cantidad 0.
  // La condición correcta es <= 0. Si alguien la cambia a < 0, aparecerá un error lógico.
  if (!Number.isFinite(quantity) || quantity <= 0) {
    errors.activityQuantity = "La cantidad debe ser un número mayor que cero.";
  }

  if (!unit) {
    errors.activityUnit = "Seleccione una unidad.";
  } else if (!allowedUnits.includes(unit)) {
    errors.activityUnit = "Seleccione una unidad válida.";
  }

  if (!date) {
    errors.activityDate = "Seleccione una fecha.";
  } else if (!isValidDateValue(date)) {
    errors.activityDate = "La fecha no es válida.";
  } else if (isFutureDate(date)) {
    errors.activityDate = "La fecha no puede ser futura.";
  }
  if (responsible.length < 3) errors.activityResponsible = "El responsable debe tener mínimo 3 caracteres.";
  if (note.length > 160) errors.activityNote = "La observación no puede superar 160 caracteres.";

  const unitRule = TYPE_UNIT_RULES[type];
  if (unitRule && unit && unit !== unitRule.unit) {
    errors.activityUnit = unitRule.message;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    value: { type, name, unit, date, responsible, note, quantity }
  };
}

function validateExpense(formData) {
  const errors = {};
  const name = normalizeText(formData.name);
  const category = normalizeText(formData.category);
  const date = normalizeText(formData.date);
  const responsible = normalizeText(formData.responsible);
  const note = normalizeText(formData.note);
  const amount = Number(formData.amount);
  const allowedCategories = ["insumos", "transporte", "mano de obra", "servicios", "mantenimiento"];

  if (name.length < 3) errors.expenseName = "Escriba un concepto de minimo 3 caracteres.";

  if (!Number.isFinite(amount) || amount <= 0) {
    errors.expenseAmount = "El valor del gasto debe ser mayor que cero.";
  }

  if (!category) {
    errors.expenseCategory = "Seleccione una categoria.";
  } else if (!allowedCategories.includes(category)) {
    errors.expenseCategory = "Seleccione una categoria valida.";
  }

  if (!date) {
    errors.expenseDate = "Seleccione una fecha.";
  } else if (!isValidDateValue(date)) {
    errors.expenseDate = "La fecha no es valida.";
  } else if (isFutureDate(date)) {
    errors.expenseDate = "La fecha no puede ser futura.";
  }

  if (responsible.length < 3) errors.expenseResponsible = "El responsable debe tener minimo 3 caracteres.";
  if (note.length > 160) errors.expenseNote = "La observacion no puede superar 160 caracteres.";

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    value: {
      type: "gasto",
      name,
      quantity: amount,
      unit: "pesos",
      date,
      responsible,
      note: note || `Categoria: ${category}`
    }
  };
}
