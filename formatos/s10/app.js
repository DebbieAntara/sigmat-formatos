/* =========================================================
   SIGMAT - S10 FLUJO OPERATIVO HISTÓRICO Y PROYECTADO V1.0
   Archivo: app.js
   Base UX: mockup oficial SIGMAT S9 adaptado a S10.
   Enfoque:
   - Carga Masiva + registro manual.
   - Selector de años reales.
   - Estado de Resultados, Situación Financiera y Flujo de Efectivo.
   - Validación condicional por tipo institucional.
   - Cálculos automáticos y alertas de cuadre.
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  initInstitutionDemoSwitch();
  initRoleSync();
  initYearTabs();
  initFinancialAccordions();
  initModals();
  initGlossarySearch();
  initRegistrationOptions();
  initPrimaryActions();
  initUploadSimulation();
  initTableEditingFeedback();
  initConformityFlow();
  initMenuGroups();
  updateInstitutionTypeView(false);
  updateYearContext(appState.selectedYear, appState.selectedRealYear, false);
  recalculateAllFinancials(false);
});

const appState = {
  institutionType: "asociativa",
  selectedYear: "0",
  selectedRealYear: "2026",
};

const YEAR_LABELS = {
  "-2": { title: "2024", detail: "Histórico -2", realYear: "2024" },
  "-1": { title: "2025", detail: "Histórico -1", realYear: "2025" },
  "0": { title: "2026", detail: "Año fiscal cerrado", realYear: "2026" },
  "1": { title: "2027", detail: "Proyectado +1", realYear: "2027" },
  "2": { title: "2028", detail: "Proyectado +2", realYear: "2028" },
  "3": { title: "2029", detail: "Proyectado +3", realYear: "2029" },
  "4": { title: "2030", detail: "Proyectado +4", realYear: "2030" },
  "5": { title: "2031", detail: "Proyectado +5", realYear: "2031" },
};

const INSTITUTION_DEMO_OPTIONS = {
  publica: {
    value: "unmsm",
    label: "Pública",
    rule: "Se aplican conceptos de patrimonio institucional. Los conceptos societarios quedan como “No aplica” salvo sustento específico.",
    toast: "Modo prueba PO: universidad pública configurada para S10.",
  },
  asociativa: {
    value: "pucp",
    label: "Privada asociativa",
    rule: "Los conceptos societarios quedan como “No aplica”. Se habilitan patrimonio institucional y fondo institucional.",
    toast: "Modo prueba PO: universidad privada asociativa configurada para S10.",
  },
  societaria: {
    value: "utp",
    label: "Privada societaria",
    rule: "Se habilitan participación, impuesto a la renta, dividendos, capital, capital adicional y reserva legal.",
    toast: "Modo prueba PO: universidad privada societaria configurada para S10.",
  },
};

/* =========================================================
   1. TIPO INSTITUCIONAL / CAMPOS CONDICIONALES
========================================================= */

function initInstitutionDemoSwitch() {
  const institutionSelect = document.getElementById("institutionDemoSelect");
  if (!institutionSelect) return;

  const selectedOption = institutionSelect.options[institutionSelect.selectedIndex];
  const selectedType = selectedOption?.dataset?.type;
  if (isValidInstitutionType(selectedType)) {
    appState.institutionType = selectedType;
  }

  institutionSelect.addEventListener("change", () => {
    const option = institutionSelect.options[institutionSelect.selectedIndex];
    const institutionType = option?.dataset?.type;
    if (!isValidInstitutionType(institutionType)) return;

    appState.institutionType = institutionType;
    updateInstitutionTypeView(true);
    recalculateAllFinancials();
  });
}

function isValidInstitutionType(type) {
  return type === "publica" || type === "asociativa" || type === "societaria";
}

function updateInstitutionTypeView(showMessage = true) {
  const config = INSTITUTION_DEMO_OPTIONS[appState.institutionType] || INSTITUTION_DEMO_OPTIONS.asociativa;
  document.body.dataset.institutionType = appState.institutionType;

  const hiddenInput = document.getElementById("institutionTypeSelect");
  if (hiddenInput) hiddenInput.value = appState.institutionType;

  const institutionSelect = document.getElementById("institutionDemoSelect");
  if (institutionSelect && institutionSelect.value !== config.value) {
    institutionSelect.value = config.value;
  }

  const label = document.getElementById("institutionTypeLabel");
  const rule = document.getElementById("institutionTypeRule");
  if (label) label.textContent = config.label;
  if (rule) rule.textContent = config.rule;

  updateConditionalRows();
  updateProjectionRequirementView();
  updateYearContext(appState.selectedYear, appState.selectedRealYear, false);

  if (showMessage) {
    showToast(config.toast, "info");
    updateStatusCard("En edición", "Cambios pendientes de conformidad institucional.");
  }
}

function updateConditionalRows() {
  const type = appState.institutionType;
  document.querySelectorAll("[data-applies]").forEach((row) => {
    const applies = row.dataset.applies;
    const shouldApply = applies === "societaria" ? type === "societaria" : type !== "societaria";
    row.classList.toggle("is-inactive-row", !shouldApply);
    row.setAttribute("aria-disabled", String(!shouldApply));

    const input = row.querySelector("input");
    const badge = row.querySelector(".source-badge");
    if (input) {
      if (!shouldApply) {
        if (!input.dataset.previousValue) input.dataset.previousValue = input.value;
        input.value = "No aplica";
        input.disabled = true;
      } else {
        input.disabled = false;
        if (input.dataset.previousValue) input.value = input.dataset.previousValue;
      }
    }

    if (badge) {
      badge.textContent = shouldApply ? "Condicional" : "No aplica";
      badge.classList.toggle("source-badge--inactive", !shouldApply);
    }
  });
}

/* =========================================================
   2. ROLES, MENÚS Y ACORDEONES
========================================================= */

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

function initFinancialAccordions() {
  document.querySelectorAll(".budget-section__title").forEach((button) => {
    button.addEventListener("click", () => {
      const section = button.closest(".budget-section");
      if (!section) return;
      section.classList.toggle("is-open");
      updateAccordionIcon(section.querySelector(".section-status i"), section.classList.contains("is-open"));
    });
  });
}

function updateAccordionIcon(icon, isOpen) {
  if (!icon) return;
  icon.classList.toggle("bi-chevron-up", isOpen);
  icon.classList.toggle("bi-chevron-down", !isOpen);
}

function initMenuGroups() {
  document.querySelectorAll(".menu-group__title").forEach((title) => {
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
   3. SELECTOR DE AÑOS
========================================================= */

function initYearTabs() {
  const yearTabs = document.querySelectorAll(".year-tab");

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
  }
}

function updateYearContext(selectedYear, realYear, showMessage = true) {
  const label = getYearLabel(selectedYear, realYear);
  const isProjected = Number(selectedYear) > 0;
  const isPublicOptional = appState.institutionType === "publica" && Number(selectedYear) >= 4;
  const panelDescription = document.getElementById("s10PanelDescription");

  document.querySelectorAll(".amount-header").forEach((header) => {
    header.textContent = isProjected ? "Monto proyectado" : "Monto declarado";
  });

  if (panelDescription) {
    panelDescription.textContent = isPublicOptional
      ? `${label}. Este periodo es opcional para universidades públicas; si se declara, debe sustentarse en premisas financieras.`
      : isProjected
        ? `${label}. Registre importes proyectados sustentados en premisas financieras. Los cálculos se actualizan automáticamente.`
        : `${label}. Registre importes históricos o del año fiscal cerrado según estados financieros auditados.`;
  }

  updateSummaryYearNotes(label, isProjected);

  if (showMessage) {
    showToast(isProjected ? `${label}: registro proyectado habilitado.` : `Se visualiza información de ${label}.`, "info");
  }
}

function getYearLabel(year, realYear) {
  const item = YEAR_LABELS[year];
  const resolvedYear = realYear || item?.realYear || item?.title || "Año seleccionado";
  const detail = item?.detail || "";
  return detail ? `${resolvedYear} · ${detail}` : resolvedYear;
}

function updateSummaryYearNotes(label, isProjected) {
  const operativoNote = document.getElementById("summaryResultadoOperativoNote");
  const flujoNote = document.getElementById("summaryFlujoOperativoNote");
  if (operativoNote) operativoNote.textContent = label;
  if (flujoNote) flujoNote.textContent = isProjected ? "Flujo proyectado por método directo" : "Flujo histórico por método directo";
}

/* =========================================================
   4. MODALES Y BÚSQUEDA
========================================================= */

function initModals() {
  document.querySelectorAll("[data-open-modal]").forEach((button) => {
    button.addEventListener("click", () => openModal(button.dataset.openModal));
  });

  document.querySelectorAll("[data-close-modal]").forEach((button) => {
    button.addEventListener("click", () => closeModal(button.closest(".modal")));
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
  const closeButton = modal.querySelector(".modal__close");
  if (closeButton) closeButton.focus({ preventScroll: true });
}

function closeModal(modal) {
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  if (!document.querySelector(".modal.is-open")) document.body.style.overflow = "";
}

function closeAllModals() {
  document.querySelectorAll(".modal.is-open").forEach((modal) => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  });
  document.body.style.overflow = "";
}

function initGlossarySearch() {
  document.querySelectorAll("#modalGlosario").forEach((modal) => {
    const searchInput = modal.querySelector(".glossary-search");
    const cards = Array.from(modal.querySelectorAll(".glossary-card"));
    const sections = Array.from(modal.querySelectorAll(".glossary-section"));
    const filters = Array.from(modal.querySelectorAll("[data-glossary-filter]"));
    const emptyMessage = createGlossaryEmptyMessage(modal);
    let activeFilter = "all";

    const applyFilters = () => {
      const searchTerm = normalizeText(searchInput?.value || "");
      let totalMatches = 0;

      cards.forEach((card) => {
        const category = card.dataset.category || "otros";
        const text = normalizeText(card.dataset.keywords || card.textContent);
        const matchesSearch = !searchTerm || text.includes(searchTerm);
        const matchesFilter = activeFilter === "all" || category === activeFilter;
        const isVisible = matchesSearch && matchesFilter;
        card.style.display = isVisible ? "" : "none";
        if (isVisible) totalMatches += 1;
      });

      sections.forEach((section) => {
        const visibleCards = Array.from(section.querySelectorAll(".glossary-card")).some((card) => card.style.display !== "none");
        section.style.display = visibleCards ? "" : "none";
      });

      if (emptyMessage) emptyMessage.style.display = totalMatches === 0 ? "block" : "none";
    };

    if (searchInput) searchInput.addEventListener("input", applyFilters);

    filters.forEach((filter) => {
      filter.addEventListener("click", () => {
        activeFilter = filter.dataset.glossaryFilter || "all";
        filters.forEach((item) => item.classList.toggle("is-active", item === filter));
        applyFilters();
      });
    });

    applyFilters();
  });
}

function createGlossaryEmptyMessage(modal) {
  if (!modal) return null;
  const container = modal.querySelector(".glossary-sections") || modal.querySelector(".glossary-grid");
  if (!container) return null;

  let empty = modal.querySelector(".glossary-empty");
  if (!empty) {
    empty = document.createElement("p");
    empty.className = "glossary-empty";
    empty.textContent = "No se encontraron conceptos relacionados. Intente con otra palabra o cambie el filtro.";
    empty.style.display = "none";
    container.insertAdjacentElement("afterend", empty);
  }
  return empty;
}

function updateProjectionRequirementView() {
  const isPublic = appState.institutionType === "publica";
  const projectionLabel = document.getElementById("projectionRequirementLabel");
  const projectionChip = document.getElementById("projectionRequirementChip");

  if (projectionLabel) {
    projectionLabel.textContent = isPublic ? "Año +4 y +5 opcionales" : "Proyección +1 a +5";
  }

  if (projectionChip) {
    projectionChip.classList.toggle("institution-context-chip--optional", isPublic);
    projectionChip.title = isPublic
      ? "Para universidades públicas, la proyección obligatoria llega hasta Año +3. Año +4 y Año +5 son opcionales."
      : "Para universidades privadas, se mantiene la proyección del Año +1 al Año +5.";
  }

  document.querySelectorAll(".year-tab[data-public-optional='true']").forEach((tab) => {
    const span = tab.querySelector("span");
    tab.classList.toggle("is-optional", isPublic);
    tab.classList.toggle("is-public-optional", isPublic);
    if (span) {
      const year = tab.dataset.year;
      span.textContent = isPublic ? `Opcional +${year}` : `Proyectado +${year}`;
    }
    tab.title = isPublic
      ? "Opcional para universidades públicas; obligatorio si la institución decide declarar proyección extendida."
      : "Proyección requerida para el horizonte financiero privado.";
  });
}

/* =========================================================
   5. ACCIONES PRINCIPALES Y CARGA MASIVA
========================================================= */

function initRegistrationOptions() {
  const massiveOption = document.querySelector(".registration-option--massive");
  const manualOption = document.querySelector(".registration-option--manual");

  if (massiveOption) {
    massiveOption.addEventListener("click", () => {
      openModal("modalCarga");
      showToast("Carga Masiva: cargue el archivo S10 completado por la universidad.", "info");
    });
    enableKeyboardActivation(massiveOption, () => openModal("modalCarga"));
  }

  if (manualOption) {
    manualOption.addEventListener("click", () => {
      scrollToS10Panel();
      openFirstEditableSection();
      showToast("Registro manual habilitado: seleccione el año y edite los importes financieros.", "info");
    });
    enableKeyboardActivation(manualOption, () => {
      scrollToS10Panel();
      openFirstEditableSection();
    });
  }
}

function initPrimaryActions() {
  document.addEventListener("click", (event) => {
    const action = event.target.closest("button, a.btn");
    if (!action) return;

    const text = normalizeText(action.textContent);

    if (text.includes("descargar plantilla")) {
      showToast("Descarga de la plantilla S10 iniciada. Esta plantilla se usa para Carga Masiva.", "info");
    }

    if (text.includes("cargar archivo s10")) {
      showToast("Seleccione la plantilla S10 completada para iniciar la validación.", "info");
    }

    if (text.includes("exportar")) {
      showToast("Exportación iniciada con la información registrada del Formato S10.", "info");
    }
  });
}

function initUploadSimulation() {
  document.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    const text = normalizeText(button.textContent);
    if (text.includes("registrar informacion de la carga masiva")) {
      simulateMassiveLoadRegistration();
    }
  });
}

function simulateMassiveLoadRegistration() {
  closeAllModals();
  updateStatusCard("En revisión", "Carga Masiva S10 registrada con alertas de cuadre.");
  openBalanceSection();
  recalculateAllFinancials();
  showToast("Carga Masiva registrada. Revise el cuadre financiero antes de declarar conformidad.", "success");
  setTimeout(scrollToS10Panel, 250);
}

function enableKeyboardActivation(element, callback) {
  element.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    callback();
  });
}

function scrollToS10Panel() {
  const panel = document.getElementById("detalleS10") || document.querySelector(".s10-panel");
  if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function openFirstEditableSection() {
  const section = document.querySelector(".budget-section[data-section='estado-resultados']") || document.querySelector(".budget-section");
  if (!section) return;
  section.classList.add("is-open");
  updateAccordionIcon(section.querySelector(".section-status i"), true);
}

function openBalanceSection() {
  const section = document.querySelector(".budget-section[data-section='situacion-financiera']");
  if (!section) return;
  section.classList.add("is-open");
  updateAccordionIcon(section.querySelector(".section-status i"), true);
}

/* =========================================================
   6. CONFORMIDAD
========================================================= */

function initConformityFlow() {
  const check = document.getElementById("checkConformidad");
  const nextButton = document.getElementById("btnSiguiente");
  if (!check || !nextButton) return;

  check.addEventListener("change", () => {
    if (check.checked) {
      const difference = Math.abs(getCalculatedNumber("diferencia_cuadre"));
      if (difference > 1) {
        check.checked = false;
        highlightConformityCheck();
        showToast("No se puede declarar conformidad si el Estado de Situación Financiera no cuadra.", "error");
        return;
      }
      updateStatusCard("Listo para continuar", "Conformidad institucional marcada.");
      showToast("Conformidad institucional marcada. Puede continuar con S11.", "success");
      return;
    }
    updateStatusCard("En revisión", "Pendiente de conformidad institucional.");
    showToast("Conformidad institucional retirada.", "warning");
  });

  nextButton.addEventListener("click", () => {
    if (!check.checked) {
      highlightConformityCheck();
      showToast("Debe marcar la conformidad institucional para continuar con S11.", "error");
      return;
    }
    showToast("Información del S10 registrada. Continúe con el Formato S11.", "success");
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
   7. EDICIÓN Y CÁLCULOS
========================================================= */

function initTableEditingFeedback() {
  document.querySelectorAll(".financial-table input").forEach((input) => {
    input.addEventListener("focus", () => {
      input.dataset.previousFocusValue = input.value;
    });

    input.addEventListener("change", () => {
      if (input.disabled) return;
      normalizeMoneyInput(input);
      recalculateAllFinancials();
      updateStatusCard("En edición", "Cambios pendientes de conformidad institucional.");
      showToast("Monto actualizado. SIGMAT recalculó resultados, flujos y cuadre.", "info");
    });
  });
}

function recalculateAllFinancials(showToastMessage = false) {
  updateConditionalRows();

  const resultadoOperativo =
    valueOf("ventas_netas") +
    valueOf("otros_ingresos_gestion") -
    valueOf("gastos_personal") -
    valueOf("gastos_servicios") -
    valueOf("otros_gastos_gestion") -
    valueOf("deterioro_provisiones");

  const resultadoEjercicio =
    resultadoOperativo +
    valueOf("otros_ingresos_no_operativos") -
    valueOf("otros_gastos_no_operativos") +
    valueOf("ingresos_financieros") -
    valueOf("gastos_financieros") -
    valueOf("participacion_trabajadores") -
    valueOf("impuesto_renta");

  setCalculated("resultado_operativo", resultadoOperativo);
  setCalculated("resultado_ejercicio", resultadoEjercicio);

  const activoCorriente =
    valueOf("ac_efectivo") +
    valueOf("ac_inversiones") +
    valueOf("ac_cxc_comerciales") -
    valueOf("ac_estimacion_dudosa") +
    valueOf("ac_cxc_diversas") +
    valueOf("ac_cxc_personal") +
    valueOf("ac_activos_venta") +
    valueOf("ac_otras");

  const activoNoCorriente =
    valueOf("anc_inmuebles") +
    valueOf("anc_intangibles") -
    valueOf("anc_depreciacion") +
    valueOf("anc_derecho_uso") +
    valueOf("anc_otros");

  const activoTotal = activoCorriente + activoNoCorriente;

  const pasivoCorriente =
    valueOf("pc_tributos") +
    valueOf("pc_remuneraciones") +
    valueOf("pc_cxp_comerciales") +
    valueOf("pc_cxp_relacionadas") +
    valueOf("pc_cxp_accionistas") +
    valueOf("pc_obligaciones") +
    valueOf("pc_arrendamientos") +
    valueOf("pc_provisiones") +
    valueOf("pc_anticipos") +
    valueOf("pc_otros");

  const pasivoNoCorriente =
    valueOf("pnc_cxp_relacionadas") +
    valueOf("pnc_cxp_accionistas") +
    valueOf("pnc_obligaciones") +
    valueOf("pnc_arrendamientos") +
    valueOf("pnc_provisiones") +
    valueOf("pnc_otros");

  const pasivoTotal = pasivoCorriente + pasivoNoCorriente;

  const patrimonioTotal =
    valueOf("pat_capital") +
    valueOf("pat_capital_adicional") +
    valueOf("pat_fondo_institucional") +
    valueOf("pat_excedente_revaluacion") +
    valueOf("pat_reserva_legal") +
    valueOf("pat_resultados_acumulados");

  const diferenciaCuadre = activoTotal - pasivoTotal - patrimonioTotal;

  setCalculated("activo_corriente", activoCorriente);
  setCalculated("activo_no_corriente", activoNoCorriente);
  setCalculated("activo_total", activoTotal);
  setCalculated("activo_total_card", activoTotal);
  setCalculated("pasivo_corriente", pasivoCorriente);
  setCalculated("pasivo_no_corriente", pasivoNoCorriente);
  setCalculated("pasivo_total", pasivoTotal);
  setCalculated("patrimonio_total", patrimonioTotal);
  setCalculated("pasivo_patrimonio_card", pasivoTotal + patrimonioTotal);
  setCalculated("diferencia_cuadre", diferenciaCuadre);

  const flujoOperativo =
    valueOf("fo_cobranza") +
    valueOf("fo_otros_ingresos") -
    valueOf("fo_pagos_proveedores") -
    valueOf("fo_pagos_empleados") -
    valueOf("fo_otros_pagos");

  const flujoInversiones =
    -valueOf("fi_compra_activos") +
    valueOf("fi_venta_activos") +
    valueOf("fi_otros_ingresos") -
    valueOf("fi_otros_egresos");

  const flujoFinanciamiento =
    valueOf("ff_aportes") +
    valueOf("ff_prestamos") -
    valueOf("ff_amortizacion") -
    valueOf("ff_intereses") -
    valueOf("ff_dividendos");

  const saldoFinal = valueOf("saldo_inicial") + flujoOperativo + flujoInversiones + flujoFinanciamiento;

  setCalculated("flujo_operativo_header", flujoOperativo);
  setCalculated("flujo_operativo", flujoOperativo);
  setCalculated("flujo_inversiones_header", flujoInversiones);
  setCalculated("flujo_inversiones", flujoInversiones);
  setCalculated("flujo_financiamiento_header", flujoFinanciamiento);
  setCalculated("flujo_financiamiento", flujoFinanciamiento);
  setCalculated("saldo_final", saldoFinal);

  updateSummaryCards({ resultadoOperativo, flujoOperativo, diferenciaCuadre, saldoFinal });
  updateSectionStatuses({ resultadoOperativo, diferenciaCuadre, saldoFinal });

  if (showToastMessage) showToast("Cálculos actualizados correctamente.", "success");
}

function valueOf(key) {
  const input = document.querySelector(`[data-key='${key}']`);
  if (!input || input.disabled) return 0;
  return parseMoney(input.value);
}

function setCalculated(name, value) {
  document.querySelectorAll(`[data-calc='${name}']`).forEach((element) => {
    element.textContent = formatMoney(value);
    element.dataset.numericValue = String(Number(value) || 0);
    element.classList.toggle("is-negative", Number(value) < 0);
  });
}

function getCalculatedNumber(name) {
  const element = document.querySelector(`[data-calc='${name}']`);
  if (!element) return 0;
  return Number(element.dataset.numericValue || parseMoney(element.textContent));
}

function updateSummaryCards({ resultadoOperativo, flujoOperativo, diferenciaCuadre, saldoFinal }) {
  setText("summaryResultadoOperativo", formatMoney(resultadoOperativo));
  setText("summaryFlujoOperativo", formatMoney(flujoOperativo));

  const isBalanced = Math.abs(diferenciaCuadre) <= 1;
  setText("summaryCuadre", isBalanced ? "Cuadrado" : "Observado");
  setText("summaryCuadreNote", isBalanced ? "Activo total = Pasivo total + Patrimonio." : `Diferencia: ${formatMoney(diferenciaCuadre)}.`);

  const card = document.getElementById("summaryCuadreCard");
  if (card) {
    card.classList.toggle("summary-card--warning", !isBalanced);
    card.classList.toggle("summary-card--ok", isBalanced);
  }

  const statusTitle = document.getElementById("balanceStatusTitle");
  const statusText = document.getElementById("balanceStatusText");
  const statusCard = document.getElementById("balanceControlCard");
  const differenceBadge = document.getElementById("balanceDifferenceBadge");

  if (statusTitle) statusTitle.textContent = isBalanced ? "Cuadrado" : "Observado";
  if (statusText) statusText.textContent = isBalanced ? "Sin diferencia de cuadre." : `Diferencia detectada: ${formatMoney(diferenciaCuadre)}.`;
  if (statusCard) statusCard.classList.toggle("is-balanced", isBalanced);
  if (differenceBadge) {
    differenceBadge.textContent = isBalanced ? "Cuadrado" : "Revisar";
    differenceBadge.classList.toggle("source-badge--income", isBalanced);
    differenceBadge.classList.toggle("source-badge--conditional", !isBalanced);
  }

  const saldoFinalElement = document.querySelector("[data-calc='saldo_final']");
  if (saldoFinalElement) saldoFinalElement.title = `Saldo final calculado: ${formatMoney(saldoFinal)}`;
}

function updateSectionStatuses({ resultadoOperativo, diferenciaCuadre, saldoFinal }) {
  const resultStatus = document.querySelector("[data-status-for='estado-resultados']");
  const balanceStatus = document.querySelector("[data-status-for='situacion-financiera']");
  const cashflowStatus = document.querySelector("[data-status-for='flujo-efectivo']");

  updateStatusPill(resultStatus, resultadoOperativo >= 0 ? "Completo" : "Revisión", resultadoOperativo >= 0 ? "ok" : "warning");
  updateStatusPill(balanceStatus, Math.abs(diferenciaCuadre) <= 1 ? "Cuadrado" : "Observado", Math.abs(diferenciaCuadre) <= 1 ? "ok" : "error");
  updateStatusPill(cashflowStatus, saldoFinal >= 0 ? "Completo" : "Revisión", saldoFinal >= 0 ? "ok" : "warning");
}

function updateStatusPill(element, text, type) {
  if (!element) return;
  const label = element.querySelector("span");
  if (label) label.textContent = text;
  element.classList.remove("section-status--ok", "section-status--warning", "section-status--error");
  element.classList.add(`section-status--${type}`);
}

function updateStatusCard(title, subtitle) {
  setText("summaryEstado", title);
  setText("summaryEstadoNote", subtitle);
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = value;
}

/* =========================================================
   8. UTILITARIOS
========================================================= */

function normalizeMoneyInput(input) {
  if (!input || input.disabled) return;
  const raw = String(input.value || "").trim();
  if (!raw || normalizeText(raw).includes("no aplica")) return;
  input.value = formatMoney(parseMoney(raw));
}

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
  const sign = number < 0 ? "-" : "";
  const absolute = Math.abs(number);
  return `${sign}S/ ${absolute.toLocaleString("es-PE", { maximumFractionDigits: 0 })}`;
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
   9. TOAST
========================================================= */

function showToast(message, type = "info") {
  removeExistingToast();

  const toast = document.createElement("div");
  toast.className = `sigmat-toast sigmat-toast--${type}`;
  toast.innerHTML = `<div class="sigmat-toast__icon">${getToastIcon(type)}</div><div class="sigmat-toast__message">${message}</div>`;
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
  const existing = document.querySelector(".sigmat-toast");
  if (existing) existing.remove();
}

function getToastIcon(type) {
  const icons = { success: "✓", error: "!", warning: "!", info: "i" };
  return icons[type] || "i";
}

function applyToastStyles(toast, type) {
  const colors = {
    success: { bg: "#DCFCE7", border: "#86EFAC", color: "#166534" },
    error: { bg: "#FEE2E2", border: "#FCA5A5", color: "#991B1B" },
    warning: { bg: "#FEF3C7", border: "#FDE68A", color: "#92400E" },
    info: { bg: "#EAF2FF", border: "#BFD5FA", color: "#044BB1" },
  };

  const selected = colors[type] || colors.info;
  Object.assign(toast.style, {
    position: "fixed",
    right: "24px",
    bottom: "94px",
    zIndex: "200",
    minWidth: "280px",
    maxWidth: "420px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "12px 14px",
    borderRadius: "14px",
    border: `1px solid ${selected.border}`,
    background: selected.bg,
    color: selected.color,
    boxShadow: "0 18px 40px rgba(15, 23, 42, 0.14)",
    opacity: "0",
    transform: "translateY(10px)",
    transition: "0.22s ease",
    fontWeight: "800",
    fontSize: "13px",
  });

  const icon = toast.querySelector(".sigmat-toast__icon");
  if (icon) {
    Object.assign(icon.style, {
      width: "24px",
      height: "24px",
      borderRadius: "50%",
      display: "grid",
      placeItems: "center",
      background: "rgba(255,255,255,0.72)",
      fontWeight: "900",
      flex: "0 0 auto",
    });
  }
}
