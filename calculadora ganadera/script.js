const animalCatalog = {
  gallinas: {
    id: "gallinas",
    name: "Gallinas",
    icon: "🐔",
    description: "Aves enfocadas principalmente en producción de huevos y, de forma complementaria, carne.",
    productions: [
      { key: "huevos", label: "Huevos por animal", unit: "unidades", placeholder: "Ej. 15" },
      { key: "carne", label: "Carne estimada por animal", unit: "kg", placeholder: "Ej. 1.8" }
    ]
  },
  vacas: {
    id: "vacas",
    name: "Vacas",
    icon: "🐄",
    description: "Producción lechera y cárnica en sistemas bovinos.",
    productions: [
      { key: "leche", label: "Leche por animal", unit: "litros", placeholder: "Ej. 12" },
      { key: "carne", label: "Carne estimada por animal", unit: "kg", placeholder: "Ej. 45" }
    ]
  },
  cerdos: {
    id: "cerdos",
    name: "Cerdos",
    icon: "🐖",
    description: "Producción porcina orientada a aprovechamiento cárnico.",
    productions: [
      { key: "carne", label: "Carne estimada por animal", unit: "kg", placeholder: "Ej. 38" }
    ]
  },
  cabras: {
    id: "cabras",
    name: "Cabras",
    icon: "🐐",
    description: "Producción caprina para leche y carne en explotaciones mixtas.",
    productions: [
      { key: "leche", label: "Leche por animal", unit: "litros", placeholder: "Ej. 4.5" },
      { key: "carne", label: "Carne estimada por animal", unit: "kg", placeholder: "Ej. 14" }
    ]
  },
  ovejas: {
    id: "ovejas",
    name: "Ovejas",
    icon: "🐑",
    description: "Producción ovina orientada a lana y carne.",
    productions: [
      { key: "lana", label: "Lana por animal", unit: "kg", placeholder: "Ej. 2.3" },
      { key: "carne", label: "Carne estimada por animal", unit: "kg", placeholder: "Ej. 16" }
    ]
  },
  abejas: {
    id: "abejas",
    name: "Abejas",
    icon: "🐝",
    description: "Producción apícola con énfasis en miel.",
    productions: [
      { key: "miel", label: "Miel por colmena o unidad", unit: "kg", placeholder: "Ej. 6" }
    ]
  },
  patos: {
    id: "patos",
    name: "Patos",
    icon: "🦆",
    description: "Producción de huevos y carne en sistemas avícolas alternativos.",
    productions: [
      { key: "huevos", label: "Huevos por animal", unit: "unidades", placeholder: "Ej. 10" },
      { key: "carne", label: "Carne estimada por animal", unit: "kg", placeholder: "Ej. 2.2" }
    ]
  },
  peces: {
    id: "peces",
    name: "Peces",
    icon: "🐟",
    description: "Producción acuícola destinada a carne o biomasa comercializable.",
    productions: [
      { key: "carne", label: "Carne o biomasa por animal", unit: "kg", placeholder: "Ej. 0.8" }
    ]
  }
};

const categories = {
  huevos: { label: "Huevos", unit: "unidades" },
  leche: { label: "Leche", unit: "litros" },
  carne: { label: "Carne", unit: "kg" },
  miel: { label: "Miel", unit: "kg" },
  lana: { label: "Lana", unit: "kg" }
};

const periodConfig = {
  dia: { label: "día", monthlyFactor: 30 },
  semana: { label: "semana", monthlyFactor: 4.2857 },
  mes: { label: "mes", monthlyFactor: 1 }
};

const state = {
  selectedAnimals: new Set()
};

const animalSelector = document.getElementById("animalSelector");
const dynamicForms = document.getElementById("dynamicForms");
const feedback = document.getElementById("feedback");
const calculateBtn = document.getElementById("calculateBtn");
const clearBtn = document.getElementById("clearBtn");
const animalResults = document.getElementById("animalResults");
const summarySection = document.getElementById("summarySection");
const resultsEmpty = document.getElementById("resultsEmpty");

document.addEventListener("DOMContentLoaded", () => {
  renderAnimalSelector();
  bindEvents();
});

function bindEvents() {
  calculateBtn.addEventListener("click", calculateProduction);
  clearBtn.addEventListener("click", resetAll);
}

function renderAnimalSelector() {
  animalSelector.innerHTML = Object.values(animalCatalog)
    .map((animal) => {
      const tags = animal.productions
        .map((prod) => `<span class="tag">${categories[prod.key].label}</span>`)
        .join("");

      return `
        <article class="animal-card" data-animal-id="${animal.id}" tabindex="0" role="button" aria-pressed="false">
          <div class="animal-card__check">✓</div>
          <div class="animal-card__icon">${animal.icon}</div>
          <h3 class="animal-card__title">${animal.name}</h3>
          <p class="animal-card__description">${animal.description}</p>
          <div class="animal-card__tags">${tags}</div>
        </article>
      `;
    })
    .join("");

  animalSelector.querySelectorAll(".animal-card").forEach((card) => {
    card.addEventListener("click", () => toggleAnimal(card.dataset.animalId));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleAnimal(card.dataset.animalId);
      }
    });
  });
}

function toggleAnimal(animalId) {
  if (state.selectedAnimals.has(animalId)) {
    state.selectedAnimals.delete(animalId);
  } else {
    state.selectedAnimals.add(animalId);
  }

  updateSelectorVisualState();
  renderForms();
  clearFeedback();
}

function updateSelectorVisualState() {
  animalSelector.querySelectorAll(".animal-card").forEach((card) => {
    const animalId = card.dataset.animalId;
    const selected = state.selectedAnimals.has(animalId);
    card.classList.toggle("is-selected", selected);
    card.setAttribute("aria-pressed", String(selected));
  });
}

function renderForms() {
  if (!state.selectedAnimals.size) {
    dynamicForms.innerHTML = "";
    return;
  }

  dynamicForms.innerHTML = Array.from(state.selectedAnimals)
    .map((animalId) => createAnimalForm(animalCatalog[animalId]))
    .join("");

  state.selectedAnimals.forEach((animalId) => {
    const mainSelect = document.getElementById(`mainProduct-${animalId}`);
    if (mainSelect) {
      mainSelect.addEventListener("change", () => highlightPrimaryProduction(animalId));
      highlightPrimaryProduction(animalId);
    }
  });
}

function createAnimalForm(animal) {
  const options = animal.productions
    .map((prod) => `<option value="${prod.key}">${categories[prod.key].label}</option>`)
    .join("");

  const productionFields = animal.productions
    .map((prod) => {
      return `
        <div class="production-item" data-production-item="${animal.id}-${prod.key}">
          <div class="production-item__top">
            <p class="production-item__title">${prod.label}</p>
            <span class="unit-chip">${prod.unit}</span>
          </div>
          <div class="field">
            <label for="${animal.id}-${prod.key}">Valor registrado</label>
            <input
              type="number"
              id="${animal.id}-${prod.key}"
              data-animal-id="${animal.id}"
              data-production-key="${prod.key}"
              min="0"
              step="0.01"
              placeholder="${prod.placeholder}"
            />
            <span class="field__hint">Ingresa el valor por cada animal o unidad registrada.</span>
          </div>
        </div>
      `;
    })
    .join("");

  return `
    <section class="form-card" id="form-${animal.id}">
      <div class="form-card__header">
        <div>
          <h3>${animal.icon} ${animal.name}</h3>
          <p>${animal.description}</p>
        </div>
        <div class="form-card__badge">Formulario dinámico activo</div>
      </div>

      <div class="form-grid">
        <div class="field">
          <label for="quantity-${animal.id}">Cantidad de animales</label>
          <input
            type="number"
            id="quantity-${animal.id}"
            min="1"
            step="1"
            placeholder="Ej. 20"
          />
        </div>

        <div class="field">
          <label for="mainProduct-${animal.id}">Producción principal</label>
          <select id="mainProduct-${animal.id}">
            ${options}
          </select>
        </div>

        <div class="field">
          <label for="period-${animal.id}">Periodicidad del registro</label>
          <select id="period-${animal.id}">
            <option value="dia">Diaria</option>
            <option value="semana">Semanal</option>
            <option value="mes">Mensual</option>
          </select>
        </div>

        <div class="field">
          <label for="unit-${animal.id}">Unidad de medida general</label>
          <input
            type="text"
            id="unit-${animal.id}"
            value="${animal.productions.map((p) => categories[p.key].label).join(", ")}"
            readonly
          />
        </div>

        <div class="production-fields">
          ${productionFields}
        </div>

        <div class="field field--full">
          <label for="observations-${animal.id}">Observaciones</label>
          <textarea
            id="observations-${animal.id}"
            placeholder="Ej. producción en crecimiento, lote nuevo, variación por clima, manejo técnico, etc."
          ></textarea>
        </div>
      </div>
    </section>
  `;
}

function highlightPrimaryProduction(animalId) {
  const animal = animalCatalog[animalId];
  const mainProduct = document.getElementById(`mainProduct-${animalId}`)?.value;

  animal.productions.forEach((prod) => {
    const item = document.querySelector(`[data-production-item="${animalId}-${prod.key}"]`);
    if (!item) return;
    item.classList.toggle("is-primary", prod.key === mainProduct);
  });
}

function calculateProduction() {
  clearFeedback();

  if (!state.selectedAnimals.size) {
    showFeedback("Debes seleccionar al menos un animal para realizar el cálculo.", "error");
    resetResults();
    return;
  }

  const analysisData = [];
  const summaryTotalsMonthly = {
    huevos: 0,
    leche: 0,
    carne: 0,
    miel: 0,
    lana: 0
  };

  let totalAnimalsRegistered = 0;
  let totalRegisteredProductions = 0;
  const validationErrors = [];

  state.selectedAnimals.forEach((animalId) => {
    const animal = animalCatalog[animalId];
    const quantity = parsePositiveNumber(document.getElementById(`quantity-${animalId}`)?.value);
    const mainProduct = document.getElementById(`mainProduct-${animalId}`)?.value;
    const period = document.getElementById(`period-${animalId}`)?.value;
    const observations = document.getElementById(`observations-${animalId}`)?.value.trim() || "Sin observaciones adicionales.";

    if (!quantity || quantity <= 0) {
      validationErrors.push(`Ingresa una cantidad válida para ${animal.name}.`);
      return;
    }

    const activeProductions = animal.productions
      .map((prod) => {
        const value = parsePositiveNumber(document.getElementById(`${animalId}-${prod.key}`)?.value);
        return {
          ...prod,
          value: value || 0,
          totalForSelectedPeriod: quantity * (value || 0),
          totalMonthlyEquivalent: quantity * (value || 0) * periodConfig[period].monthlyFactor
        };
      })
      .filter((prod) => prod.value > 0);

    if (!activeProductions.length) {
      validationErrors.push(`Ingresa al menos una producción válida para ${animal.name}.`);
      return;
    }

    totalAnimalsRegistered += quantity;
    totalRegisteredProductions += activeProductions.length;

    activeProductions.forEach((prod) => {
      summaryTotalsMonthly[prod.key] += prod.totalMonthlyEquivalent;
    });

    analysisData.push({
      animal,
      quantity,
      mainProduct,
      period,
      observations,
      productions: activeProductions
    });
  });

  if (validationErrors.length) {
    showFeedback(validationErrors.join(" "), "error");
    resetResults();
    return;
  }

  renderAnimalResults(analysisData);
  renderSummary(analysisData, summaryTotalsMonthly, totalAnimalsRegistered, totalRegisteredProductions);
  showFeedback("Cálculo generado correctamente. Revisa el análisis por animal y el resumen general.", "success");
}

function renderAnimalResults(data) {
  animalResults.innerHTML = data
    .map((entry) => {
      const mainProductLabel = categories[entry.mainProduct].label;
      const periodLabel = periodConfig[entry.period].label;

      const productionItems = entry.productions
        .map((prod) => {
          return `
            <li>
              <div>
                <strong>${categories[prod.key].label}</strong>
                <span>
                  ${formatNumber(prod.value)} ${prod.unit} por animal cada ${periodLabel}
                </span>
              </div>
              <div class="result-value">
                ${formatNumber(prod.totalForSelectedPeriod)} ${prod.unit}
              </div>
            </li>
          `;
        })
        .join("");

      const monthlyEquivalent = entry.productions
        .reduce((sum, prod) => sum + prod.totalMonthlyEquivalent, 0);

      const analysisText = buildAnimalAnalysis(entry);

      return `
        <article class="result-card">
          <div class="result-card__header">
            <div>
              <h3>${entry.animal.icon} ${entry.animal.name}</h3>
              <p class="result-card__meta">
                Cantidad registrada: <strong>${formatNumber(entry.quantity, 0)}</strong> |
                Producción principal: <strong>${mainProductLabel}</strong>
              </p>
            </div>
            <div class="result-card__equivalent">
              Equivalente mensual total: ${formatNumber(monthlyEquivalent)} unidades productivas
            </div>
          </div>

          <ul class="result-list">
            ${productionItems}
          </ul>

          <div class="result-analysis">
            <h4>Análisis automático</h4>
            <p>${analysisText} Observaciones: ${entry.observations}</p>
          </div>
        </article>
      `;
    })
    .join("");

  resultsEmpty.style.display = "none";
}

function buildAnimalAnalysis(entry) {
  const periodLabel = periodConfig[entry.period].label;

  const segments = entry.productions.map((prod) => {
    const category = categories[prod.key].label.toLowerCase();
    return `${formatNumber(prod.totalForSelectedPeriod)} ${prod.unit} de ${category} por ${periodLabel}`;
  });

  const joinedSegments = joinSegments(segments);
  const mainLabel = categories[entry.mainProduct].label.toLowerCase();

  return `Tus ${formatNumber(entry.quantity, 0)} ${entry.animal.name.toLowerCase()} con enfoque principal en ${mainLabel} generan un total estimado de ${joinedSegments}. Esto representa una contribución relevante dentro de la unidad productiva y permite visualizar el desempeño operativo de esta especie.`;
}

function renderSummary(data, summaryTotalsMonthly, totalAnimalsRegistered, totalRegisteredProductions) {
  const activeCategories = Object.entries(summaryTotalsMonthly)
    .filter(([, value]) => value > 0)
    .sort((a, b) => b[1] - a[1]);

  const topCategory = activeCategories[0];
  const secondCategory = activeCategories[1];

  const conclusion = buildConclusion(topCategory, secondCategory, activeCategories.length);

  summarySection.innerHTML = `
    <div class="summary-card__header">
      <div>
        <h3>Resumen general</h3>
        <p>
          Consolidado de la producción registrada, normalizado en equivalentes mensuales para permitir
          una comparación uniforme entre especies y periodicidades distintas.
        </p>
      </div>
      <div class="summary-badge">Ponderado final</div>
    </div>

    <div class="summary-metrics">
      <article class="summary-metric">
        <span>Total de animales registrados</span>
        <strong>${formatNumber(totalAnimalsRegistered, 0)}</strong>
      </article>
      <article class="summary-metric">
        <span>Registros productivos activos</span>
        <strong>${formatNumber(totalRegisteredProductions, 0)}</strong>
      </article>
      <article class="summary-metric">
        <span>Especies analizadas</span>
        <strong>${formatNumber(data.length, 0)}</strong>
      </article>
    </div>

    <div class="summary-totals">
      ${Object.entries(categories)
        .map(([key, category]) => {
          return `
            <div class="total-box">
              <span class="total-box__label">${category.label}</span>
              <div class="total-box__value">
                ${formatNumber(summaryTotalsMonthly[key])} ${category.unit}
              </div>
            </div>
          `;
        })
        .join("")}
    </div>

    <div class="summary-conclusion">
      <h4>Conclusión automática</h4>
      <p>${conclusion}</p>
    </div>
  `;

  summarySection.classList.add("is-visible");
}

function buildConclusion(topCategory, secondCategory, totalActiveCategories) {
  if (!topCategory) {
    return "No se identificó producción consolidada suficiente para generar una conclusión.";
  }

  const first = categories[topCategory[0]].label.toLowerCase();
  const second = secondCategory ? categories[secondCategory[0]].label.toLowerCase() : null;

  if (totalActiveCategories === 1) {
    return `La unidad productiva registrada presenta una concentración alta en ${first}, lo que indica una especialización marcada en esa línea de producción.`;
  }

  if (second) {
    return `La unidad productiva registrada tiene una mayor participación en ${first} y ${second}, mientras que las demás categorías muestran una contribución menor. Esto sugiere una operación diversificada con liderazgo productivo en esas dos líneas principales.`;
  }

  return `La unidad productiva registrada presenta un comportamiento productivo estable, con predominio en ${first}.`;
}

function showFeedback(message, type) {
  feedback.textContent = message;
  feedback.className = "feedback";
  feedback.classList.add(type === "error" ? "is-error" : "is-success");
}

function clearFeedback() {
  feedback.textContent = "";
  feedback.className = "feedback";
}

function resetResults() {
  animalResults.innerHTML = "";
  summarySection.innerHTML = "";
  summarySection.classList.remove("is-visible");
  resultsEmpty.style.display = "block";
}

function resetAll() {
  state.selectedAnimals.clear();
  updateSelectorVisualState();
  dynamicForms.innerHTML = "";
  clearFeedback();
  resetResults();
}

function parsePositiveNumber(value) {
  const parsed = parseFloat(value);
  if (Number.isNaN(parsed) || parsed < 0) return null;
  return parsed;
}

function formatNumber(value, fractionDigits = 2) {
  return new Intl.NumberFormat("es-CO", {
    minimumFractionDigits: value % 1 === 0 ? 0 : fractionDigits,
    maximumFractionDigits: fractionDigits
  }).format(value);
}

function joinSegments(segments) {
  if (segments.length === 1) return segments[0];
  if (segments.length === 2) return `${segments[0]} y ${segments[1]}`;

  return `${segments.slice(0, -1).join(", ")} y ${segments[segments.length - 1]}`;
}