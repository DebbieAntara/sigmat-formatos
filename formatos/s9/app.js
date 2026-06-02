/* =========================================================
   SIGMAT - S9 PRESUPUESTO INSTITUCIONAL V12.4
   Archivo: app.js

   Ajustado para: MOCKUP OFICIAL SIGMAT + HEADER ARMONIZADO FINAL 31.05.26
   Enfoque:
   - Mantiene el patrón oficial SIGMAT: sidebar, topbar, cards, tablas y modales.
   - Tipo de universidad y regla de proyección no se muestran en la pantalla principal.
   - Año reportado visible = 2026 para IAC 2027; no se muestra “Año 0” al usuario.
   - Los años se presentan por año real: 2024, 2025, 2026, 2027...
   - Carga Masiva es la acción principal visible; dentro del modal se explica “Cargar archivo S9”.
   - La Guía y el Glosario son ayuda previa, no reemplazan la carga.
   - Investigación se mantiene por fuente interna/externa.
   - Subtotales por sección, alertas contextuales y conformidad institucional.
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  initOfficialS9Copy();
  initInstitutionalClassification();
  initInstitutionDemoSwitch();
  initRoleSync();
  initBudgetAccordions();
  initYearTabs();
  initModals();
  initGlossarySearch();
  initConformityFlow();
  initMenuGroups();
  initPrimaryActions();
  initRegistrationOptions();
  initUploadSimulation();
  initTableEditingFeedback();
  initResearchSourceBreakdown();
  initOtherDescriptionFeedback();
  updateResearchSourceColumns();
  recalculateAllBudgetSubtotals(false);
  updateTotalGeneralSummary();
});

/* =========================================================
   ESTADO BASE DEL PROTOTIPO
   En producción, universityType debe venir del login o del
   registro institucional. No debe ser editable por la universidad.
========================================================= */

const appState = {
  universityType: "publica",
  selectedYear: "0",
  selectedRealYear: "2026",
  selectedResearchBlock: "2.1 Órgano de investigación",
};

const YEAR_LABELS = {
  "-2": { title: "2024", detail: "Histórico -2", realYear: "2024" },
  "-1": { title: "2025", detail: "Histórico -1", realYear: "2025" },
  "0": { title: "2026", detail: "Año reportado", realYear: "2026" },
  "1": { title: "2027", detail: "Proyectado +1", realYear: "2027" },
  "2": { title: "2028", detail: "Proyectado +2", realYear: "2028" },
  "3": { title: "2029", detail: "Proyectado +3", realYear: "2029" },
  "4": { title: "2030", detailPublic: "Opcional +4", detailPrivate: "Proyectado +4", realYear: "2030" },
  "5": { title: "2031", detailPublic: "Opcional +5", detailPrivate: "Proyectado +5", realYear: "2031" },
};

const INSTITUTION_DEMO_OPTIONS = {
  publica: {
    value: "unmsm",
    name: "UNIVERSIDAD NACIONAL MAYOR DE SAN MARCOS",
    toast: "Modo prueba PO: San Marcos configurada como universidad pública.",
  },
  privada: {
    value: "pucp",
    name: "PONTIFICIA UNIVERSIDAD CATÓLICA DEL PERÚ",
    toast: "Modo prueba PO: PUCP configurada como universidad privada/particular.",
  },
};

/* =========================================================
   0. AJUSTES DE TEXTO OFICIAL S9
   Limpia copys heredados del prototipo anterior para que el HTML
   visible no muestre “Año 0” ni reglas técnicas en la pantalla principal.
========================================================= */

function initOfficialS9Copy() {
  // Cabecera: “Año 0 reportado” no debe mostrarse al usuario.
  document.querySelectorAll(".meta-pill span").forEach((label) => {
    if (normalizeText(label.textContent).includes("ano 0 reportado")) {
      label.textContent = "Año reportado";
    }
  });

  // Cards resumen: el año se muestra como año real + estado.
  document.querySelectorAll(".summary-card small").forEach((small) => {
    if (normalizeText(small.textContent).includes("ano 0")) {
      small.textContent = "2026 · Año reportado";
    }
  });

  // Si el HTML todavía tuviera los bloques antiguos, se dejan fuera de la vista.
  document.querySelectorAll(".university-rule-strip, .sunedu-compact-strip").forEach((block) => {
    block.hidden = true;
    block.style.display = "none";
    block.setAttribute("aria-hidden", "true");
  });
}

/* =========================================================
   1. CLASIFICACIÓN INSTITUCIONAL PRECARGADA
========================================================= */

function initInstitutionalClassification() {
  const bodyType = document.body.dataset.universityType;
  const classificationType = document.querySelector(".institutional-classification")?.dataset.universityType;
  const hiddenType = document.getElementById("universityTypeSelect")?.value;

  const configuredType = [bodyType, classificationType, hiddenType].find(isValidUniversityType);

  if (configuredType) {
    appState.universityType = configuredType;
  }

  updateUniversityTypeView(false);
}

function isValidUniversityType(type) {
  return type === "publica" || type === "privada";
}

function updateUniversityTypeView(showMessage = true) {
  const isPublic = appState.universityType === "publica";
  const visibleLabel = isPublic ? "Pública" : "Privada";
  const technicalValue = isPublic ? "publica" : "privada";

  document.body.dataset.universityType = technicalValue;
  syncInstitutionDemoSelect(technicalValue);

  const label = document.getElementById("universityTypeLabel");
  const ruleText = document.getElementById("projectionRuleText");
  const classificationBox = document.querySelector(".institutional-classification");
  const classificationValue = classificationBox?.querySelector("strong");
  const requiredChip = document.querySelector(".rule-chip--required");
  const optionalChip = document.querySelector(".rule-chip--optional");
  const hiddenInput = document.getElementById("universityTypeSelect");

  if (label) label.textContent = visibleLabel;
  if (classificationValue) classificationValue.textContent = visibleLabel;
  if (classificationBox) classificationBox.dataset.universityType = technicalValue;
  if (hiddenInput) hiddenInput.value = technicalValue;

  if (ruleText) {
    ruleText.textContent = isPublic
      ? "Para universidades públicas, Año +1, Año +2 y Año +3 son obligatorios. Año +4 y Año +5 son opcionales."
      : "Para universidades privadas, Año +1, Año +2, Año +3, Año +4 y Año +5 son obligatorios.";
  }

  if (requiredChip) {
    requiredChip.textContent = isPublic
      ? "Obligatorio: Año +1, Año +2, Año +3"
      : "Obligatorio: Año +1, Año +2, Año +3, Año +4, Año +5";
  }

  if (optionalChip) {
    optionalChip.textContent = isPublic ? "Opcional: Año +4, Año +5" : "Sin años opcionales";
    optionalChip.classList.toggle("rule-chip--inactive", !isPublic);
  }

  updateYearTabsVisualState();

  if (showMessage) {
    showToast(
      isPublic
        ? "Universidad pública: Año +4 y Año +5 quedan habilitados como opcionales."
        : "Universidad privada: la proyección obligatoria llega hasta Año +5.",
      "info"
    );
  }
}

function updateYearTabsVisualState() {
  const isPublic = appState.universityType === "publica";
  const yearTabs = document.querySelectorAll(".year-tab");

  yearTabs.forEach((tab) => {
    const year = tab.dataset.year;
    const item = YEAR_LABELS[year];
    if (!item) return;

    const title = item.title;
    const detail = getYearDetail(year);

    setYearTabContent(tab, title, detail);

    const isOptionalPublicYear = isPublic && (year === "4" || year === "5");
    tab.classList.toggle("is-optional", isOptionalPublicYear);
    tab.setAttribute("aria-label", `${title} - ${detail}`.trim());
  });
}

function setYearTabContent(tab, title, detail) {
  let titleElement = tab.querySelector("strong.year-tab__year") || tab.querySelector("strong");
  let detailElement = tab.querySelector("span");

  if (!titleElement) {
    const existingSpan = detailElement;
    titleElement = document.createElement("strong");
    titleElement.className = "year-tab__year";
    tab.textContent = "";
    tab.appendChild(titleElement);

    detailElement = existingSpan || document.createElement("span");
    tab.appendChild(detailElement);
  }

  titleElement.classList.add("year-tab__year");
  titleElement.textContent = title;

  if (!detailElement) {
    detailElement = document.createElement("span");
    tab.appendChild(detailElement);
  }

  detailElement.textContent = detail;
}

function getYearDetail(year) {
  const item = YEAR_LABELS[year];
  if (!item) return "";

  if (year === "4" || year === "5") {
    return appState.universityType === "publica" ? item.detailPublic : item.detailPrivate;
  }

  return item.detail;
}



function initInstitutionDemoSwitch() {
  const institutionSelect = document.getElementById("institutionDemoSelect");
  if (!institutionSelect) return;

  institutionSelect.addEventListener("change", () => {
    const selectedOption = institutionSelect.options[institutionSelect.selectedIndex];
    const universityType = selectedOption?.dataset?.type;

    if (!isValidUniversityType(universityType)) return;

    appState.universityType = universityType;
    document.body.dataset.universityType = universityType;

    const hiddenInput = document.getElementById("universityTypeSelect");
    if (hiddenInput) hiddenInput.value = universityType;

    updateUniversityTypeView(false);
    updateYearContext(appState.selectedYear, appState.selectedRealYear, false);

    showToast(INSTITUTION_DEMO_OPTIONS[universityType]?.toast || "Universidad de prueba actualizada.", "info");
  });

  syncInstitutionDemoSelect(appState.universityType);
}

function syncInstitutionDemoSelect(universityType) {
  const institutionSelect = document.getElementById("institutionDemoSelect");
  const config = INSTITUTION_DEMO_OPTIONS[universityType];

  if (!config) return;

  if (institutionSelect) {
    const matchingOption = Array.from(institutionSelect.options).find((option) => option.dataset.type === universityType);
    if (matchingOption && institutionSelect.value !== matchingOption.value) {
      institutionSelect.value = matchingOption.value;
    }
    return;
  }

  const institutionText = document.querySelector(".topbar__institution span");
  if (institutionText) institutionText.textContent = config.name;
}

function initRoleSync() {
  const roleSelect = document.getElementById("roleSelect");
  const roleLabel = document.getElementById("userRoleLabel");
  if (!roleSelect || !roleLabel) return;

  const syncRole = () => {
    roleLabel.textContent = roleSelect.value;
  };

  roleSelect.addEventListener("change", syncRole);
  syncRole();
}

/* =========================================================
   2. ACORDEONES DE SECCIONES S9
========================================================= */

function initBudgetAccordions() {
  const sectionButtons = document.querySelectorAll(".budget-section__title");

  sectionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const section = button.closest(".budget-section");
      const icon = button.querySelector(".section-status i");

      if (!section) return;

      section.classList.toggle("is-open");
      updateAccordionIcon(icon, section.classList.contains("is-open"));
    });
  });
}

function updateAccordionIcon(icon, isOpen) {
  if (!icon) return;

  icon.classList.toggle("bi-chevron-up", isOpen);
  icon.classList.toggle("bi-chevron-down", !isOpen);
}

/* =========================================================
   3. SELECTOR DE AÑOS
========================================================= */

function initYearTabs() {
  const yearTabs = document.querySelectorAll(".year-tab");
  updateYearTabsVisualState();

  yearTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      yearTabs.forEach((item) => item.classList.remove("is-active"));
      tab.classList.add("is-active");

      appState.selectedYear = tab.dataset.year || "0";
      appState.selectedRealYear = tab.dataset.realYear || YEAR_LABELS[appState.selectedYear]?.realYear || "2026";

      updateYearContext(appState.selectedYear, appState.selectedRealYear);
    });
  });

  const activeTab = document.querySelector(".year-tab.is-active") || document.querySelector(".year-tab[data-year='0']");

  if (activeTab) {
    activeTab.classList.add("is-active");
    appState.selectedYear = activeTab.dataset.year || "0";
    appState.selectedRealYear = activeTab.dataset.realYear || YEAR_LABELS[appState.selectedYear]?.realYear || "2026";
    updateYearContext(appState.selectedYear, appState.selectedRealYear, false);
  }
}

function getRealYearFromDetail(detail) {
  const match = String(detail || "").match(/\d{4}/);
  return match ? match[0] : null;
}

function updateYearContext(selectedYear, realYear, showMessage = true) {
  const yearLabel = getYearLabel(selectedYear, realYear);
  const isProjected = Number(selectedYear) > 0;
  const isOptionalPublicYear = appState.universityType === "publica" && (selectedYear === "4" || selectedYear === "5");

  updateSummaryCards(yearLabel, isProjected, isOptionalPublicYear);
  updateBudgetTableMode(isProjected);
  updateProjectionNotice(isProjected, yearLabel, isOptionalPublicYear);
  updateResearchSourceColumns();
  recalculateAllBudgetSubtotals(false);
  updateTotalGeneralSummary();

  if (!showMessage) return;

  if (isOptionalPublicYear) {
    showToast(`${yearLabel}: este año es opcional para universidades públicas.`, "warning");
    return;
  }

  if (isProjected) {
    showToast(`${yearLabel}: registre solo montos presupuestados. El monto ejecutado no aplica.`, "info");
    return;
  }

  showToast(`Se visualiza información de ${yearLabel}.`, "info");
}

function getYearLabel(year, realYear) {
  const detail = getYearDetail(year);
  const item = YEAR_LABELS[year];
  const resolvedRealYear = realYear || item?.realYear || getRealYearFromDetail(detail) || item?.title || "";

  if (resolvedRealYear && detail) return `${resolvedRealYear} · ${detail}`;
  return resolvedRealYear || detail || "Año seleccionado";
}

function updateSummaryCards(yearLabel, isProjected, isOptionalPublicYear = false) {
  const summaryCards = document.querySelectorAll(".summary-card");
  if (!summaryCards.length) return;

  const budgetCard = summaryCards[0];
  const executedCard = summaryCards[1];

  const budgetNote = budgetCard?.querySelector("small");
  if (budgetNote) budgetNote.textContent = yearLabel;

  const executedTitle = executedCard?.querySelector("span");
  const executedValue = executedCard?.querySelector("strong");
  const executedNote = executedCard?.querySelector("small");

  if (isProjected) {
    if (executedTitle) executedTitle.textContent = "Monto ejecutado";
    if (executedValue) executedValue.textContent = "No aplica";
    if (executedNote) {
      executedNote.textContent = isOptionalPublicYear
        ? "Año opcional para pública; no registra monto ejecutado."
        : "Los años proyectados solo registran monto presupuestado.";
    }
  } else {
    if (executedTitle) executedTitle.textContent = "Total ejecutado";
    if (executedNote) executedNote.textContent = yearLabel;
  }
}

function updateBudgetTableMode(isProjected) {
  const tables = document.querySelectorAll(".budget-table");

  tables.forEach((table) => {
    if (table.classList.contains("source-breakdown-table")) return;

    const isResearchTable = Boolean(table.closest("[data-section='investigacion']"));
    const headerCells = table.querySelectorAll("thead th");
    const rows = table.querySelectorAll("tbody tr");

    if (headerCells.length >= 3) {
      headerCells[2].textContent = isProjected ? "Monto ejecutado (No aplica)" : "Monto ejecutado";
    }

    rows.forEach((row) => {
      const cells = row.querySelectorAll("td");
      const executedCell = cells[2];
      if (!executedCell) return;

      if (isResearchTable) {
        updateResearchExecutedCell(executedCell, isProjected);
        return;
      }

      updateExecutedCell(executedCell, isProjected);
    });
  });
}

function updateExecutedCell(executedCell, isProjected) {
  const input = executedCell.querySelector("input");

  if (isProjected) {
    if (input) {
      if (!input.dataset.originalValue) input.dataset.originalValue = input.value;
      input.value = "No aplica";
      input.disabled = true;
      input.classList.add("is-disabled");
      return;
    }

    if (!executedCell.dataset.originalValue) executedCell.dataset.originalValue = executedCell.textContent;
    executedCell.textContent = "No aplica";
    return;
  }

  if (input) {
    input.disabled = false;
    input.classList.remove("is-disabled");
    if (input.dataset.originalValue) input.value = input.dataset.originalValue;
    return;
  }

  if (executedCell.dataset.originalValue) {
    executedCell.textContent = executedCell.dataset.originalValue;
  }
}

function updateResearchExecutedCell(executedCell, isProjected) {
  const calculatedAmount = executedCell.querySelector(".calculated-amount");

  if (calculatedAmount) {
    if (!calculatedAmount.dataset.originalValue) calculatedAmount.dataset.originalValue = calculatedAmount.textContent;
    calculatedAmount.textContent = isProjected ? "No aplica" : calculatedAmount.dataset.originalValue;
    calculatedAmount.classList.toggle("is-disabled", isProjected);
    return;
  }

  updateExecutedCell(executedCell, isProjected);
}

function updateProjectionNotice(isProjected, yearLabel, isOptionalPublicYear = false) {
  const panelDescription = document.querySelector(".s9-panel__header p");
  if (!panelDescription) return;

  if (isOptionalPublicYear) {
    panelDescription.textContent = `${yearLabel}. Este año está habilitado como opcional para universidades públicas. Si se registra, solo corresponde monto presupuestado.`;
    return;
  }

  if (isProjected) {
    panelDescription.textContent = `${yearLabel}. Para este periodo se registra monto presupuestado. El monto ejecutado no aplica.`;
    return;
  }

  panelDescription.textContent = "Complete los montos presupuestados y ejecutados para el año seleccionado. Los subtotales deben calcularse automáticamente.";
}

/* =========================================================
   4. MODALES
========================================================= */

function initModals() {
  const openButtons = document.querySelectorAll("[data-open-modal]");
  const closeButtons = document.querySelectorAll("[data-close-modal]");

  openButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const modalId = button.dataset.openModal;

      if (modalId === "modalFuenteInvestigacion") {
        const blockName = button.dataset.researchBlock || "2.1 Órgano de investigación";
        appState.selectedResearchBlock = blockName;
        updateResearchSourceModal(blockName);
      }

      openModal(modalId);
    });
  });

  closeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      closeModal(button.closest(".modal"));
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeAllModals();
  });
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  if (modalId === "modalFuenteInvestigacion") updateResearchSourceColumns();

  const closeButton = modal.querySelector(".modal__close");
  if (closeButton) closeButton.focus({ preventScroll: true });
}

function closeModal(modal) {
  if (!modal) return;

  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");

  if (!document.querySelector(".modal.is-open")) {
    document.body.style.overflow = "";
  }
}

function closeAllModals() {
  document.querySelectorAll(".modal.is-open").forEach((modal) => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  });

  document.body.style.overflow = "";
}

/* =========================================================
   5. BÚSQUEDA EN GLOSARIO
========================================================= */

function initGlossarySearch() {
  const searchInputs = document.querySelectorAll(".glossary-search");

  searchInputs.forEach((searchInput) => {
    const modal = searchInput.closest(".modal");
    const glossaryCards = modal ? modal.querySelectorAll(".glossary-card") : document.querySelectorAll(".glossary-card");
    const emptyMessage = createGlossaryEmptyMessage(modal);

    searchInput.addEventListener("input", () => {
      const searchTerm = normalizeText(searchInput.value);
      let matches = 0;

      glossaryCards.forEach((card) => {
        const match = normalizeText(card.textContent).includes(searchTerm);
        card.style.display = match ? "" : "none";
        if (match) matches += 1;
      });

      if (emptyMessage) emptyMessage.style.display = matches === 0 ? "block" : "none";
    });
  });
}

function createGlossaryEmptyMessage(modal) {
  if (!modal) return null;

  const glossaryGrid = modal.querySelector(".glossary-grid");
  if (!glossaryGrid) return null;

  let emptyMessage = modal.querySelector(".glossary-empty");

  if (!emptyMessage) {
    emptyMessage = document.createElement("p");
    emptyMessage.className = "glossary-empty";
    emptyMessage.textContent = "No se encontraron conceptos relacionados. Intente con otra palabra.";
    emptyMessage.style.display = "none";
    emptyMessage.style.margin = "12px 0 0";
    emptyMessage.style.color = "#6B7280";
    emptyMessage.style.fontSize = "13px";
    emptyMessage.style.fontWeight = "700";
    glossaryGrid.insertAdjacentElement("afterend", emptyMessage);
  }

  return emptyMessage;
}

function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/* =========================================================
   6. ACCIONES PRINCIPALES / FORMAS DE REGISTRO
========================================================= */

function initPrimaryActions() {
  document.addEventListener("click", (event) => {
    const clickedAction = event.target.closest("button, a.btn");
    if (!clickedAction) return;

    const buttonText = normalizeText(clickedAction.textContent);

    if (buttonText.includes("descargar plantilla")) {
      showToast("Descarga de la plantilla S9 iniciada. Esta plantilla se usa para Carga Masiva.", "info");
    }

    if (buttonText.includes("reglas de validacion")) {
      showToast("Se muestran las reglas de validación del Formato S9. SIGMAT valida automáticamente al cargar, editar o confirmar.", "info");
    }

    if (buttonText === "carga masiva" || buttonText === "opcion a: carga masiva") {
      showToast("Carga Masiva: suba el archivo S9 completado desde el modal.", "info");
    }

    if (buttonText.includes("cargar archivo")) {
      showToast("Seleccione la plantilla S9 completada para iniciar la Carga Masiva.", "info");
    }

    if (buttonText.includes("registrar manualmente")) {
      scrollToS9Panel();
      openFirstEditableSection();
      showToast("Registro manual habilitado: seleccione el año y edite los montos en las secciones correspondientes.", "info");
    }

    if (buttonText.includes("exportar")) {
      showToast("Exportación iniciada con la información registrada del Formato S9.", "info");
    }

    if (buttonText.includes("guardar desagregacion")) {
      saveResearchBreakdown();
    }
  });
}

function initRegistrationOptions() {
  const massiveOption = document.querySelector(".registration-option--massive");
  const manualOption = document.querySelector(".registration-option--manual");

  if (massiveOption) {
    massiveOption.addEventListener("click", () => {
      openModal("modalCarga");
      showToast("Carga Masiva: cargue el archivo S9 completado por la universidad.", "info");
    });
    enableKeyboardActivation(massiveOption, () => {
      openModal("modalCarga");
      showToast("Carga Masiva: cargue el archivo S9 completado por la universidad.", "info");
    });
    massiveOption.setAttribute("role", "button");
    massiveOption.setAttribute("tabindex", "0");
  }

  if (manualOption) {
    manualOption.addEventListener("click", () => {
      scrollToS9Panel();
      openFirstEditableSection();
      showToast("Registro manual habilitado: ingrese o corrija los montos en la tabla.", "info");
    });
    enableKeyboardActivation(manualOption, () => {
      scrollToS9Panel();
      openFirstEditableSection();
      showToast("Registro manual habilitado: ingrese o corrija los montos en la tabla.", "info");
    });
    manualOption.setAttribute("role", "button");
    manualOption.setAttribute("tabindex", "0");
  }
}

function enableKeyboardActivation(element, callback) {
  element.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;

    event.preventDefault();
    callback();
  });
}

function scrollToS9Panel() {
  const panel = document.getElementById("detalleS9") || document.querySelector(".s9-panel");
  if (!panel) return;

  panel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function openFirstEditableSection() {
  const section = document.querySelector(".budget-section[data-section='gestion-administrativa']") || document.querySelector(".budget-section");
  if (!section) return;

  section.classList.add("is-open");
  updateAccordionIcon(section.querySelector(".section-status i"), true);
}

/* =========================================================
   7. CARGA MASIVA
========================================================= */

function initUploadSimulation() {
  document.addEventListener("click", (event) => {
    const clickedButton = event.target.closest("button");
    if (!clickedButton) return;

    const buttonText = normalizeText(clickedButton.textContent);

    if (buttonText.includes("seleccionar archivo")) {
      showToast("Seleccione el archivo Excel S9 completado por la universidad.", "info");
    }

    if (
      buttonText.includes("registrar informacion de la carga masiva") ||
      buttonText.includes("registrar informacion del excel") ||
      buttonText.includes("confirmar carga")
    ) {
      simulateMassiveLoadRegistration();
    }
  });
}

function simulateMassiveLoadRegistration() {
  closeAllModals();

  updateStatusCard("En revisión", "Carga Masiva S9 registrada con alertas.");
  updateRsuCard("Observado", "Se identificó una alerta al validar el monto RSU declarado.");
  updateTotalGeneralSummary("Con alertas", "Revisar RSU 2% y posibles duplicidades antes de declarar conformidad.");
  openFirstWarningSection();

  showToast("Carga Masiva registrada. Revise las alertas antes de declarar conformidad.", "success");

  setTimeout(scrollToS9Panel, 350);
}

function openFirstWarningSection() {
  const warningSection =
    document.querySelector(".section-status--error")?.closest(".budget-section") ||
    document.querySelector(".section-status--warning")?.closest(".budget-section");

  if (!warningSection) return;

  warningSection.classList.add("is-open");
  updateAccordionIcon(warningSection.querySelector(".section-status i"), true);
}

/* =========================================================
   8. CONFORMIDAD Y BOTÓN SIGUIENTE
========================================================= */

function initConformityFlow() {
  const check = document.getElementById("checkConformidad");
  const nextButton = document.getElementById("btnSiguiente");

  if (!check || !nextButton) return;

  check.addEventListener("change", () => {
    if (check.checked) {
      updateStatusCard("Listo para continuar", "Conformidad institucional marcada.");
      updateTotalGeneralSummary("Listo para continuar", "Conformidad institucional marcada.");
      showToast("Conformidad institucional marcada. Puede continuar con S10.", "success");
      return;
    }

    updateStatusCard("En revisión", "Pendiente de conformidad institucional.");
    updateTotalGeneralSummary("Con alertas", "Revise alertas antes de declarar conformidad.");
    showToast("Conformidad institucional retirada.", "warning");
  });

  nextButton.addEventListener("click", () => {
    if (!check.checked) {
      showToast("Debe marcar la conformidad institucional para continuar con S10.", "error");
      highlightConformityCheck();
      return;
    }

    showToast("Información del S9 registrada. Continúe con el Formato S10.", "success");
  });
}

function highlightConformityCheck() {
  const footer = document.querySelector(".form-footer");
  if (!footer) return;

  footer.animate(
    [
      { backgroundColor: "rgba(255, 255, 255, 0.94)" },
      { backgroundColor: "rgba(254, 226, 226, 0.98)" },
      { backgroundColor: "rgba(255, 255, 255, 0.94)" },
    ],
    { duration: 900, iterations: 1 }
  );
}

/* =========================================================
   9. MENÚS COLAPSABLES DEL SIDEBAR
========================================================= */

function initMenuGroups() {
  const menuTitles = document.querySelectorAll(".menu-group__title");

  menuTitles.forEach((title) => {
    title.addEventListener("click", () => {
      const group = title.closest(".menu-group");
      const list = group?.querySelector(".menu-list");
      const icon = title.querySelector("i");

      if (!list) return;

      const isHidden = list.style.display === "none";
      list.style.display = isHidden ? "block" : "none";

      if (icon) {
        icon.classList.toggle("bi-chevron-up", isHidden);
        icon.classList.toggle("bi-chevron-down", !isHidden);
      }
    });
  });
}

/* =========================================================
   10. INVESTIGACIÓN: FUENTE INTERNA / EXTERNA
========================================================= */

function initResearchSourceBreakdown() {
  document.querySelectorAll("[data-research-block]").forEach((button) => {
    button.addEventListener("click", () => {
      const blockName = button.dataset.researchBlock || "2.1 Órgano de investigación";
      appState.selectedResearchBlock = blockName;
      updateResearchSourceModal(blockName);
    });
  });
}

function updateResearchSourceModal(blockName) {
  const blockNameElement = document.getElementById("researchBlockName");
  const modalTitle = document.getElementById("modalFuenteInvestigacionTitle");

  if (blockNameElement) blockNameElement.textContent = blockName;
  if (modalTitle) modalTitle.textContent = `Desagregar fuente - ${blockName}`;

  updateResearchSourceConceptLabels(blockName);
  updateResearchSourceColumns();
}

function updateResearchSourceConceptLabels(blockName) {
  const personalAdministrativeCell = document.querySelector(
    "#modalFuenteInvestigacion [data-source-concept='personal-administrativo']"
  );
  const otherDetailInput = document.querySelector("#modalFuenteInvestigacion .source-other-detail");

  if (!personalAdministrativeCell) return;

  const normalizedBlock = normalizeText(blockName);

  if (normalizedBlock.includes("2.2") || normalizedBlock.includes("proyectos de investigacion")) {
    personalAdministrativeCell.textContent = "A. Personal administrativo de Proyectos de Investigación";
    if (otherDetailInput) {
      otherDetailInput.placeholder = "Ej.: gasto de proyecto de investigación no clasificado previamente";
      otherDetailInput.setAttribute("aria-label", "Especificar otros gastos de Proyectos de Investigación");
    }
    return;
  }

  personalAdministrativeCell.textContent = "A. Personal administrativo del Órgano de investigación";
  if (otherDetailInput) {
    otherDetailInput.placeholder = "Ej.: gasto de investigación no clasificado previamente";
    otherDetailInput.setAttribute("aria-label", "Especificar otros gastos del Órgano de investigación");
  }
}

function updateResearchSourceColumns() {
  const sourceTable = document.querySelector(".source-breakdown-table");
  if (!sourceTable) return;

  const isProjected = Number(appState.selectedYear) > 0;
  const headerCells = sourceTable.querySelectorAll("thead th");
  const rows = sourceTable.querySelectorAll("tbody tr");

  headerCells.forEach((cell, index) => {
    if (index === 3 || index === 4) cell.style.display = isProjected ? "none" : "";
  });

  rows.forEach((row) => {
    row.querySelectorAll("td").forEach((cell, index) => {
      if (index === 3 || index === 4) cell.style.display = isProjected ? "none" : "";
    });
  });

  const modalDescription = document.querySelector("#modalFuenteInvestigacion .modal__header p");

  if (modalDescription) {
    modalDescription.textContent = isProjected
      ? "Registre el monto presupuestado según fuente interna o externa. En años proyectados, el monto ejecutado no aplica."
      : "Registre el monto presupuestado y ejecutado según fuente interna o externa.";
  }
}

function saveResearchBreakdown() {
  const isProjected = Number(appState.selectedYear) > 0;
  const sourceTable = document.querySelector(".source-breakdown-table");
  if (!sourceTable) return;

  const totals = calculateResearchSourceTotals(sourceTable, isProjected);

  updateResearchMainTable(appState.selectedResearchBlock, totals, isProjected);
  updateStatusCard("En edición", "Cambios pendientes de conformidad.");
  updateTotalGeneralSummary("Con cambios", "Revise subtotales y alertas antes de declarar conformidad.");

  showToast(`Desagregación de fuente guardada para ${appState.selectedResearchBlock}.`, "success");
}

function calculateResearchSourceTotals(sourceTable, isProjected) {
  const rows = Array.from(sourceTable.querySelectorAll("tbody tr")).filter((row) => !row.classList.contains("total-row"));

  let budgetInternalTotal = 0;
  let budgetExternalTotal = 0;
  let executedInternalTotal = 0;
  let executedExternalTotal = 0;

  rows.forEach((row) => {
    const inputs = row.querySelectorAll("td:not(:first-child) input");

    budgetInternalTotal += parseMoney(inputs[0]?.value || "0");
    budgetExternalTotal += parseMoney(inputs[1]?.value || "0");

    if (!isProjected) {
      executedInternalTotal += parseMoney(inputs[2]?.value || "0");
      executedExternalTotal += parseMoney(inputs[3]?.value || "0");
    }
  });

  updateResearchModalTotal(sourceTable, {
    budgetInternalTotal,
    budgetExternalTotal,
    executedInternalTotal,
    executedExternalTotal,
  }, isProjected);

  return {
    budgetTotal: budgetInternalTotal + budgetExternalTotal,
    executedTotal: isProjected ? null : executedInternalTotal + executedExternalTotal,
  };
}

function updateResearchModalTotal(sourceTable, totals, isProjected) {
  const totalRow = sourceTable.querySelector("tbody tr.total-row");
  if (!totalRow) return;

  const cells = totalRow.querySelectorAll("td");

  if (cells[1]) cells[1].textContent = formatMoney(totals.budgetInternalTotal);
  if (cells[2]) cells[2].textContent = formatMoney(totals.budgetExternalTotal);
  if (cells[3]) cells[3].textContent = isProjected ? "No aplica" : formatMoney(totals.executedInternalTotal);
  if (cells[4]) cells[4].textContent = isProjected ? "No aplica" : formatMoney(totals.executedExternalTotal);
}

function updateResearchMainTable(blockName, totals, isProjected) {
  const researchSection = document.querySelector("[data-section='investigacion']");
  if (!researchSection) return;

  const rows = Array.from(researchSection.querySelectorAll("tbody tr"));
  const blockRow = rows.find((row) => normalizeText(row.textContent).includes(normalizeText(blockName)));
  if (!blockRow) return;

  const cells = blockRow.querySelectorAll("td");
  const budgetCell = cells[1]?.querySelector(".calculated-amount") || cells[1];
  const executedCell = cells[2]?.querySelector(".calculated-amount") || cells[2];

  if (budgetCell) {
    budgetCell.textContent = formatMoney(totals.budgetTotal);
    budgetCell.dataset.originalValue = formatMoney(totals.budgetTotal);
  }

  if (executedCell) {
    executedCell.textContent = isProjected ? "No aplica" : formatMoney(totals.executedTotal || 0);
    executedCell.dataset.originalValue = formatMoney(totals.executedTotal || 0);
  }

  updateResearchSubtotal();
}

function updateResearchSubtotal() {
  const researchSection = document.querySelector("[data-section='investigacion']");
  if (!researchSection) return;

  const blockRows = researchSection.querySelectorAll(".research-readonly-row");
  let budgetSubtotal = 0;
  let executedSubtotal = 0;

  blockRows.forEach((row) => {
    const cells = row.querySelectorAll("td");
    budgetSubtotal += parseMoney(cells[1]?.textContent || "0");

    const executedText = cells[2]?.textContent || "0";
    if (!normalizeText(executedText).includes("no aplica")) {
      executedSubtotal += parseMoney(executedText);
    }
  });

  const totalRow = researchSection.querySelector("tr.total-row");
  if (!totalRow) return;

  const cells = totalRow.querySelectorAll("td");
  if (cells[1]) cells[1].textContent = formatMoney(budgetSubtotal);
  if (cells[2]) cells[2].textContent = Number(appState.selectedYear) > 0 ? "No aplica" : formatMoney(executedSubtotal);

  updateTotalGeneralSummary();
}

/* =========================================================
   11. SUBTOTALES Y TOTAL GENERAL
========================================================= */

function recalculateAllBudgetSubtotals(updateGlobal = true) {
  const tables = document.querySelectorAll("#detalleS9 .budget-table");

  tables.forEach((table) => {
    if (table.classList.contains("source-breakdown-table")) return;
    if (table.closest("[data-section='investigacion']")) return;
    recalculateBudgetTableSubtotal(table, false);
  });

  updateResearchSubtotal();

  if (updateGlobal) updateTotalGeneralSummary();
}

function recalculateBudgetTableSubtotal(table, updateGlobal = true) {
  if (!table || table.classList.contains("source-breakdown-table")) return;
  if (table.closest("[data-section='investigacion']")) return;

  const totalRow = table.querySelector("tbody tr.total-row");
  if (!totalRow) return;

  const isProjected = Number(appState.selectedYear) > 0;
  let budgetSubtotal = 0;
  let executedSubtotal = 0;

  getSubtotalRows(table).forEach((row) => {
    const cells = row.querySelectorAll("td");
    budgetSubtotal += parseMoney(getCellValue(cells[1]));

    if (!isProjected) {
      executedSubtotal += parseMoney(getCellValue(cells[2]));
    }
  });

  const totalCells = totalRow.querySelectorAll("td");

  if (totalCells[1]) totalCells[1].textContent = formatMoney(budgetSubtotal);
  if (totalCells[2]) totalCells[2].textContent = isProjected ? "No aplica" : formatMoney(executedSubtotal);

  if (updateGlobal) updateTotalGeneralSummary();
}

function getSubtotalRows(table) {
  return Array.from(table.querySelectorAll("tbody tr")).filter((row) => {
    if (row.classList.contains("total-row")) return false;
    if (row.classList.contains("child-row")) return false;
    return true;
  });
}

function updateTotalGeneralSummary(status = null, subtitle = null) {
  const summary = document.querySelector(".s9-total-summary");
  const totalRows = document.querySelectorAll("#detalleS9 .budget-section > .budget-section__body .budget-table > tbody > tr.total-row");
  const isProjected = Number(appState.selectedYear) > 0;

  let budgetTotal = 0;
  let executedTotal = 0;

  totalRows.forEach((row) => {
    const cells = row.querySelectorAll("td");
    budgetTotal += parseMoney(cells[1]?.textContent || "0");

    const executedText = cells[2]?.textContent || "0";
    if (!normalizeText(executedText).includes("no aplica")) {
      executedTotal += parseMoney(executedText);
    }
  });

  if (summary) {
    const articles = summary.querySelectorAll(".s9-total-summary__grid article");
    const budgetArticle = articles[0];
    const executedArticle = articles[1];
    const statusArticle = summary.querySelector(".s9-total-summary__status");

    if (budgetArticle?.querySelector("strong")) {
      budgetArticle.querySelector("strong").textContent = formatMoney(budgetTotal);
    }

    if (executedArticle?.querySelector("strong")) {
      executedArticle.querySelector("strong").textContent = isProjected ? "No aplica" : formatMoney(executedTotal);
    }

    const executedSmall = executedArticle?.querySelector("small");
    if (executedSmall) {
      executedSmall.textContent = isProjected
        ? "Los años proyectados no registran monto ejecutado"
        : "Suma de montos ejecutados por sección";
    }

    if (statusArticle) {
      const strong = statusArticle.querySelector("strong");
      const small = statusArticle.querySelector("small");
      if (strong && status) strong.textContent = status;
      if (small && subtitle) small.textContent = subtitle;
    }
  }

  updateTopSummaryTotals(budgetTotal, executedTotal, isProjected);
}

function updateTopSummaryTotals(budgetTotal, executedTotal, isProjected) {
  const summaryCards = document.querySelectorAll(".summary-card");
  const budgetCard = summaryCards[0];
  const executedCard = summaryCards[1];

  const budgetValue = budgetCard?.querySelector("strong");
  const executedValue = executedCard?.querySelector("strong");

  if (budgetValue) budgetValue.textContent = formatMoney(budgetTotal);
  if (executedValue) executedValue.textContent = isProjected ? "No aplica" : formatMoney(executedTotal);
}

function updateStatusCard(title, subtitle) {
  const statusCard = document.querySelector(".summary-card--status");
  if (!statusCard) return;

  const strong = statusCard.querySelector("strong");
  const small = statusCard.querySelector("small");

  if (strong) strong.textContent = title;
  if (small) small.textContent = subtitle;
}

function updateRsuCard(title, subtitle) {
  const rsuCard = document.querySelector(".summary-card--warning");
  if (!rsuCard) return;

  const strong = rsuCard.querySelector("strong");
  const small = rsuCard.querySelector("small");

  if (strong) strong.textContent = title;
  if (small) small.textContent = subtitle;
}

/* =========================================================
   12. FEEDBACK DE EDICIÓN EN TABLA
========================================================= */

function initTableEditingFeedback() {
  const inputs = document.querySelectorAll(".budget-table input");

  inputs.forEach((input) => {
    if (input.closest(".other-description") || input.closest(".source-other-description")) return;
    if (input.closest("[data-section='investigacion']") && !input.closest(".source-breakdown-table")) return;

    input.addEventListener("focus", () => {
      input.dataset.previousValue = input.value;
    });

    input.addEventListener("change", () => {
      if (input.disabled) return;

      normalizeMoneyInput(input);

      const sourceTable = input.closest(".source-breakdown-table");
      const budgetTable = input.closest(".budget-table");

      if (sourceTable) {
        calculateResearchSourceTotals(sourceTable, Number(appState.selectedYear) > 0);
      } else if (budgetTable) {
        recalculateBudgetTableSubtotal(budgetTable);
      }

      updateStatusCard("En edición", "Cambios pendientes de conformidad.");
      updateTotalGeneralSummary("Con cambios", "Revise subtotales y alertas antes de declarar conformidad.");
      showToast("Monto actualizado. SIGMAT recalculó subtotales y total general.", "info");
    });
  });
}

function initOtherDescriptionFeedback() {
  const otherInputs = document.querySelectorAll(".other-description input, .source-other-description input");

  otherInputs.forEach((input) => {
    input.addEventListener("change", () => {
      updateStatusCard("En edición", "Campo Especificar pendiente de conformidad.");
      updateTotalGeneralSummary("Con cambios", "Revise los campos Especificar antes de declarar conformidad.");
      showToast("Detalle registrado en “Especificar” para mejorar la trazabilidad del concepto Otros.", "info");
    });
  });
}

function getCellValue(cell) {
  if (!cell) return "0";

  const input = cell.querySelector("input");
  if (input) return input.value;

  return cell.textContent || "0";
}

function normalizeMoneyInput(input) {
  if (!input || input.disabled) return;

  const rawValue = String(input.value || "").trim();
  if (!rawValue || normalizeText(rawValue).includes("no aplica")) return;

  input.value = formatMoney(parseMoney(rawValue));
}

/* =========================================================
   13. UTILITARIOS DE MONTO
========================================================= */

function parseMoney(value) {
  const normalized = String(value || "")
    .replace(/S\/?/gi, "")
    .replace(/\s/g, "")
    .replace(/,/g, "")
    .replace(/[^\d.-]/g, "");

  const number = Number(normalized);
  return Number.isFinite(number) ? number : 0;
}

function formatMoney(value) {
  const number = Number(value) || 0;

  return `S/ ${number.toLocaleString("es-PE", {
    maximumFractionDigits: 0,
  })}`;
}

/* =========================================================
   14. TOAST / MENSAJES TEMPORALES
========================================================= */

function showToast(message, type = "info") {
  removeExistingToast();

  const toast = document.createElement("div");
  toast.className = `sigmat-toast sigmat-toast--${type}`;
  toast.innerHTML = `
    <div class="sigmat-toast__icon">${getToastIcon(type)}</div>
    <div class="sigmat-toast__message">${message}</div>
  `;

  applyToastStyles(toast, type);
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateY(0)";
  }, 10);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";

    setTimeout(() => toast.remove(), 250);
  }, 3200);
}

function removeExistingToast() {
  const existingToast = document.querySelector(".sigmat-toast");
  if (existingToast) existingToast.remove();
}

function getToastIcon(type) {
  const icons = {
    success: "✓",
    error: "!",
    warning: "!",
    info: "i",
  };

  return icons[type] || "i";
}

function applyToastStyles(toast, type) {
  const colors = {
    success: { bg: "#DCFCE7", border: "#16A34A", text: "#166534", iconBg: "#16A34A" },
    error: { bg: "#FEE2E2", border: "#DC2626", text: "#991B1B", iconBg: "#DC2626" },
    warning: { bg: "#FEF3C7", border: "#F59E0B", text: "#92400E", iconBg: "#F59E0B" },
    info: { bg: "#EAF2FF", border: "#044BB1", text: "#033B8D", iconBg: "#044BB1" },
  };

  const color = colors[type] || colors.info;

  Object.assign(toast.style, {
    position: "fixed",
    right: "24px",
    bottom: "96px",
    minWidth: "280px",
    maxWidth: "420px",
    background: color.bg,
    border: `1px solid ${color.border}`,
    borderLeft: `5px solid ${color.border}`,
    color: color.text,
    borderRadius: "14px",
    padding: "12px 14px",
    boxShadow: "0 18px 40px rgba(15, 23, 42, 0.14)",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    zIndex: "9999",
    opacity: "0",
    transform: "translateY(10px)",
    transition: "0.22s ease",
    fontFamily: '"Segoe UI", Arial, sans-serif',
    fontSize: "13px",
    fontWeight: "700",
  });

  const icon = toast.querySelector(".sigmat-toast__icon");

  if (icon) {
    Object.assign(icon.style, {
      width: "26px",
      height: "26px",
      borderRadius: "50%",
      background: color.iconBg,
      color: "#FFFFFF",
      display: "grid",
      placeItems: "center",
      fontWeight: "900",
      flex: "0 0 auto",
    });
  }
}

/* Exposición controlada para pruebas del prototipo en consola. */
window.SIGMAT_S9 = {
  appState,
  updateYearContext,
  updateUniversityTypeView,
  initInstitutionDemoSwitch,
  syncInstitutionDemoSelect,
  updateTotalGeneralSummary,
  recalculateAllBudgetSubtotals,
  formatMoney,
  parseMoney,
};