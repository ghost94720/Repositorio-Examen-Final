document.addEventListener("DOMContentLoaded", () => {
  const globalStatus = document.getElementById("global-status");

  function announceStatus(htmlMessage) {
    globalStatus.innerHTML = htmlMessage;
  }

  /* ========================================================================
     1. NAVEGACIÓN ENTRE LAS 3 PANTALLAS Y ETIQUETAS HCI
     ======================================================================== */
  const navTabs = document.querySelectorAll(".nav-tab");
  const viewSections = document.querySelectorAll(".view-section");

  navTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = tab.dataset.target;

      navTabs.forEach((btn) => {
        btn.classList.remove("active");
        btn.setAttribute("aria-selected", "false");
        btn.removeAttribute("aria-current");
      });

      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      tab.setAttribute("aria-current", "page");

      viewSections.forEach((sec) => {
        const isTarget = sec.id === targetId;
        sec.hidden = !isTarget;
        sec.classList.toggle("active", isTarget);
      });

      announceStatus(`Vista cambiada a: <strong>${tab.textContent.trim()}</strong>.`);
    });
  });

  const toggleHciBtn = document.getElementById("toggle-hci-btn");
  toggleHciBtn.addEventListener("click", () => {
    const active = document.body.classList.toggle("show-hci");
    toggleHciBtn.setAttribute("aria-pressed", String(active));
    toggleHciBtn.textContent = active
      ? "Ocultar etiquetas HCI (Rúbrica)"
      : "Mostrar etiquetas HCI (Rúbrica)";
    announceStatus(
      active
        ? "Etiquetas de principios HCI activadas en pantalla."
        : "Etiquetas de principios HCI ocultadas."
    );
  });

  /* ========================================================================
     2. PANTALLA 1: ESTUDIANTES Y RECIÉN EGRESADOS
     ======================================================================== */
  const seg1Jobs = [
    {
      id: "j1",
      title: "Practicante Preprofesional UX/UI",
      company: "Lab Digital Perú",
      modality: "Híbrido",
      noExp: true,
      deadlineDays: 2,
      requirements: [
        { text: "Estudiante de 8.º a 10.º ciclo de Sistemas/Diseño", met: true },
        { text: "Figma y Diseño Accesible", met: false, skillKey: "Figma Accesible" }
      ]
    },
    {
      id: "j2",
      title: "Trainee de Analítica y Datos",
      company: "Norte Financiero",
      modality: "Remoto",
      noExp: true,
      deadlineDays: 5,
      requirements: [
        { text: "Conocimientos básicos de hojas de cálculo", met: true },
        { text: "SQL Básico", met: false, skillKey: "SQL Básico" }
      ]
    },
    {
      id: "j3",
      title: "Asistente Junior de Soporte Web",
      company: "Comercio Conecta",
      modality: "Presencial",
      noExp: false,
      deadlineDays: 4,
      requirements: [
        { text: "HTML5 y CSS3 semántico", met: true },
        { text: "6 meses de experiencia previa en soporte", met: false }
      ]
    }
  ];

  const savedJobIds = new Set(["j1"]);
  const appliedJobIds = new Set();
  const acquiredSkills = new Set();
  let currentApplyJobId = null;

  const jobsListEl = document.getElementById("seg1-jobs-list");
  const savedListEl = document.getElementById("saved-jobs-list");
  const seg1CountEl = document.getElementById("seg1-count");
  const savedCountEl = document.getElementById("saved-count");
  const modalityFilter = document.getElementById("seg1-modality");
  const noExpFilter = document.getElementById("seg1-no-exp");
  const eligibleFilter = document.getElementById("seg1-eligible-only");

  function evaluateJobEligibility(job) {
    const evaluatedReqs = job.requirements.map((req) => {
      const fulfilled = req.met || (req.skillKey && acquiredSkills.has(req.skillKey));
      return { ...req, fulfilled };
    });
    const allMet = evaluatedReqs.every((r) => r.fulfilled);
    return { evaluatedReqs, allMet };
  }

  function renderSeg1Jobs() {
    const modVal = modalityFilter.value;
    const onlyNoExp = noExpFilter.checked;
    const onlyEligible = eligibleFilter.checked;

    const filtered = seg1Jobs.filter((job) => {
      const { allMet } = evaluateJobEligibility(job);
      if (modVal !== "todas" && job.modality !== modVal) return false;
      if (onlyNoExp && !job.noExp) return false;
      if (onlyEligible && !allMet) return false;
      return true;
    });

    seg1CountEl.textContent = filtered.length;
    jobsListEl.innerHTML = "";

    if (filtered.length === 0) {
      jobsListEl.innerHTML = `<div class="card"><p>No hay convocatorias con esos filtros. Prueba limpiar los criterios.</p></div>`;
      return;
    }

    filtered.forEach((job) => {
      const { evaluatedReqs, allMet } = evaluateJobEligibility(job);
      const isSaved = savedJobIds.has(job.id);
      const isApplied = appliedJobIds.has(job.id);

      const reqHtml = evaluatedReqs
        .map(
          (r) =>
            `<li>${
              r.fulfilled
                ? `<span style="color:var(--color-success);font-weight:700;">✓ Cumples:</span>`
                : `<span style="color:var(--color-warning);font-weight:700;">⚠ Requisito pendiente:</span>`
            } ${r.text}</li>`
        )
        .join("");

      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <div class="job-card-top">
          <div>
            <h4 class="job-title">${job.title}</h4>
            <p class="text-small text-muted">${job.company} · Modalidad: <strong>${job.modality}</strong> · Cierra en ${job.deadlineDays} días</p>
          </div>
          <span class="badge-status ${allMet ? "badge-ok" : "badge-warn"}">
            ${allMet ? "✓ Perfil compatible" : "⚠ Falta 1 requisito"}
          </span>
        </div>

        <ul class="req-list" aria-label="Verificación previa de requisitos">
          ${reqHtml}
        </ul>

        <div class="job-actions">
          <button type="button" class="btn ${isApplied ? "btn-secondary" : "btn-accent"} btn-sm btn-open-apply" data-id="${job.id}" ${isApplied ? "disabled" : ""}>
            ${isApplied ? "✓ Postulación registrada" : "Postular rápido"}
          </button>
          <button type="button" class="btn btn-secondary btn-sm btn-toggle-save" data-id="${job.id}" aria-pressed="${isSaved}">
            ${isSaved ? "★ Guardado" : "☆ Guardar"}
          </button>
        </div>
      `;
      jobsListEl.appendChild(card);
    });
  }

  function renderSavedJobs() {
    savedCountEl.textContent = savedJobIds.size;
    savedListEl.innerHTML = "";

    if (savedJobIds.size === 0) {
      savedListEl.innerHTML = `<li class="text-small text-muted">Aún no tienes oportunidades guardadas.</li>`;
      return;
    }

    savedJobIds.forEach((id) => {
      const job = seg1Jobs.find((j) => j.id === id);
      if (!job) return;
      const li = document.createElement("li");
      li.className = "saved-item";
      li.innerHTML = `
        <div>
          <strong class="text-small">${job.title}</strong><br>
          <span class="deadline-tag">Vence en ${job.deadlineDays} días</span>
        </div>
        <button type="button" class="btn-link-sm btn-remove-saved" data-id="${job.id}" aria-label="Quitar ${job.title} de guardados">
          Quitar
        </button>
      `;
      savedListEl.appendChild(li);
    });
  }

  jobsListEl.addEventListener("click", (e) => {
    const saveBtn = e.target.closest(".btn-toggle-save");
    const applyBtn = e.target.closest(".btn-open-apply");

    if (saveBtn) {
      const id = saveBtn.dataset.id;
      if (savedJobIds.has(id)) {
        savedJobIds.delete(id);
        announceStatus("Convocatoria retirada de tu lista de guardados.");
      } else {
        savedJobIds.add(id);
        announceStatus("Convocatoria guardada con recordatorio de fecha límite.");
      }
      renderSeg1Jobs();
      renderSavedJobs();
    }

    if (applyBtn) {
      const id = applyBtn.dataset.id;
      const job = seg1Jobs.find((j) => j.id === id);
      const { allMet } = evaluateJobEligibility(job);
      currentApplyJobId = id;

      const panel = document.getElementById("quick-apply-panel");
      const subtitle = document.getElementById("apply-job-subtitle");
      subtitle.innerHTML = allMet
        ? `Postulando a: <strong>${job.title}</strong> (${job.company}) — ✓ Cumples todos los requisitos.`
        : `Postulando a: <strong>${job.title}</strong> — ⚠ Aviso preventivo: aún tienes 1 requisito pendiente.`;
      panel.hidden = false;
      document.getElementById("applicant-phone").focus();
    }
  });

  savedListEl.addEventListener("click", (e) => {
    const remBtn = e.target.closest(".btn-remove-saved");
    if (remBtn) {
      savedJobIds.delete(remBtn.dataset.id);
      renderSeg1Jobs();
      renderSavedJobs();
      announceStatus("Elemento eliminado de oportunidades guardadas.");
    }
  });

  [modalityFilter, noExpFilter, eligibleFilter].forEach((el) =>
    el.addEventListener("change", renderSeg1Jobs)
  );

  document.getElementById("seg1-reset-filters").addEventListener("click", () => {
    modalityFilter.value = "todas";
    noExpFilter.checked = false;
    eligibleFilter.checked = false;
    renderSeg1Jobs();
    announceStatus("Filtros restablecidos.");
  });

  // Formulario de postulación rápida con validación accesible
  const quickApplyForm = document.getElementById("quick-apply-form");
  const phoneInput = document.getElementById("applicant-phone");
  const phoneError = document.getElementById("phone-error");

  document.getElementById("close-apply-btn").addEventListener("click", () => {
    document.getElementById("quick-apply-panel").hidden = true;
  });

  quickApplyForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = phoneInput.value.trim();
    const validPhone = /^[0-9]{9}$/.test(val);

    if (!validPhone) {
      phoneInput.setAttribute("aria-invalid", "true");
      phoneError.textContent = "Ingresa un número celular válido de 9 dígitos (ejemplo: 987654321).";
      phoneError.hidden = false;
      phoneInput.focus();
      return;
    }

    phoneInput.setAttribute("aria-invalid", "false");
    phoneError.hidden = true;

    if (currentApplyJobId) {
      appliedJobIds.add(currentApplyJobId);
      const job = seg1Jobs.find((j) => j.id === currentApplyJobId);
      document.getElementById("quick-apply-panel").hidden = true;
      quickApplyForm.reset();
      renderSeg1Jobs();
      announceStatus(
        `✓ <strong>Postulación confirmada</strong> para "${job.title}". Se bloqueó el reenvío duplicado.`
      );
    }
  });

  // Controles de IA Segmento 1
  document.querySelectorAll(".ai-skill-toggle").forEach((chk) => {
    chk.addEventListener("change", () => {
      if (chk.checked) {
        acquiredSkills.add(chk.value);
      } else {
        acquiredSkills.delete(chk.value);
      }
      renderSeg1Jobs();
      announceStatus(`Ruta IA actualizada: se recalculó tu compatibilidad con <strong>${chk.value}</strong>.`);
    });
  });

  const btnWhyAi1 = document.getElementById("btn-why-ai1");
  const ai1Exp = document.getElementById("ai1-explanation");
  btnWhyAi1.addEventListener("click", () => {
    const isHidden = ai1Exp.hidden;
    ai1Exp.hidden = !isHidden;
    btnWhyAi1.setAttribute("aria-expanded", String(isHidden));
  });

  const toggleAiSeg1Btn = document.getElementById("toggle-ai-seg1");
  const aiSeg1Body = document.getElementById("ai-seg1-body");
  toggleAiSeg1Btn.addEventListener("click", () => {
    const isHidden = aiSeg1Body.hidden;
    aiSeg1Body.hidden = !isHidden;
    toggleAiSeg1Btn.setAttribute("aria-expanded", String(isHidden));
    toggleAiSeg1Btn.textContent = isHidden ? "Ocultar sugerencias" : "Mostrar sugerencias";
  });

  renderSeg1Jobs();
  renderSavedJobs();

  /* ========================================================================
     3. PANTALLA 2: PROFESIONALES CON EXPERIENCIA
     ======================================================================== */
  const seg2Offers = [
    {
      id: "o1",
      title: "Product Designer Senior",
      company: "FinTech Andina",
      salary: 7500,
      modality: "Híbrido",
      location: "San Isidro, Lima",
      benefits: "Seguro EPS 100% + Bono anual",
      growth: "Liderazgo de Design System"
    },
    {
      id: "o2",
      title: "UX Researcher Lead",
      company: "Banca Digital Sur",
      salary: 8500,
      modality: "Remoto",
      location: "100% Remoto (Perú)",
      benefits: "Bono conectividad + 20 días libres",
      growth: "Jefatura de Investigación UX"
    },
    {
      id: "o3",
      title: "Especialista en Accesibilidad Web",
      company: "EduTech Global",
      salary: 6000,
      modality: "Remoto",
      location: "100% Remoto",
      benefits: "Certificaciones pagadas + Horario flexible",
      growth: "Consultor Principal WCAG"
    }
  ];

  const selectedCompareIds = new Set(["o1", "o2"]);
  const salarySlider = document.getElementById("ai2-salary");
  const salaryValLabel = document.getElementById("ai2-salary-val");
  const modSelectSeg2 = document.getElementById("ai2-modality");
  const selectorsContainer = document.getElementById("seg2-offer-selectors");
  const compareThead = document.getElementById("compare-thead");
  const compareTbody = document.getElementById("compare-tbody");

  function renderSeg2SelectorsAndTable() {
    const minSal = Number(salarySlider.value);
    const modPref = modSelectSeg2.value;
    salaryValLabel.textContent = `S/ ${minSal.toLocaleString("es-PE")}`;

    const matchingOffers = seg2Offers.filter((of) => {
      if (of.salary < minSal) return false;
      if (modPref !== "todas" && of.modality !== modPref) return false;
      return true;
    });

    selectorsContainer.innerHTML = "";
    if (matchingOffers.length === 0) {
      selectorsContainer.innerHTML = `<p class="text-small">Ninguna oferta supera S/ ${minSal}. Reduce el filtro salarial para explorar opciones.</p>`;
    }

    matchingOffers.forEach((of) => {
      const checked = selectedCompareIds.has(of.id);
      const label = document.createElement("label");
      label.className = "offer-check-card";
      label.innerHTML = `
        <input type="checkbox" value="${of.id}" ${checked ? "checked" : ""}>
        <div>
          <strong>${of.title}</strong><br>
          <span class="text-small text-muted">${of.company} · S/ ${of.salary} (${of.modality})</span>
        </div>
      `;
      selectorsContainer.appendChild(label);
    });

    const activeOffers = seg2Offers.filter((of) => selectedCompareIds.has(of.id));
    if (activeOffers.length === 0) {
      compareThead.innerHTML = "";
      compareTbody.innerHTML = `<tr><td>Selecciona al menos una oferta arriba para comparar sus condiciones.</td></tr>`;
      return;
    }

    compareThead.innerHTML = `
      <tr>
        <th>Criterio de decisión</th>
        ${activeOffers.map((of) => `<th>${of.title}<br><small>${of.company}</small></th>`).join("")}
      </tr>
    `;

    const rows = [
      { label: "Remuneración mensual", key: (o) => `<strong>S/ ${o.salary.toLocaleString("es-PE")}</strong>` },
      { label: "Modalidad", key: (o) => o.modality },
      { label: "Ubicación", key: (o) => o.location },
      { label: "Beneficios clave", key: (o) => o.benefits },
      { label: "Crecimiento profesional", key: (o) => o.growth }
    ];

    compareTbody.innerHTML = rows
      .map(
        (r) => `
        <tr>
          <td><strong>${r.label}</strong></td>
          ${activeOffers.map((of) => `<td>${r.key(of)}</td>`).join("")}
        </tr>
      `
      )
      .join("");
  }

  selectorsContainer.addEventListener("change", (e) => {
    const chk = e.target;
    if (chk.type !== "checkbox") return;
    if (chk.checked) {
      if (selectedCompareIds.size >= 3) {
        chk.checked = false;
        announceStatus("⚠ Puedes comparar hasta 3 ofertas simultáneamente para mantener la claridad visual.");
        return;
      }
      selectedCompareIds.add(chk.value);
    } else {
      selectedCompareIds.delete(chk.value);
    }
    renderSeg2SelectorsAndTable();
  });

  salarySlider.addEventListener("input", renderSeg2SelectorsAndTable);
  modSelectSeg2.addEventListener("change", renderSeg2SelectorsAndTable);

  document.getElementById("reset-ai2-btn").addEventListener("click", () => {
    salarySlider.value = 5500;
    modSelectSeg2.value = "todas";
    selectedCompareIds.clear();
    selectedCompareIds.add("o1");
    selectedCompareIds.add("o2");
    renderSeg2SelectorsAndTable();
    announceStatus("Criterios del Curador IA restablecidos a valores iniciales.");
  });

  document.querySelectorAll(".privacy-toggle").forEach((sw) => {
    sw.addEventListener("change", () => {
      announceStatus(
        `Privacidad actualizada: <strong>${sw.dataset.doc}</strong> ahora está ${
          sw.checked ? "visible según tus reglas" : "oculto para organizaciones"
        }.`
      );
    });
  });

  renderSeg2SelectorsAndTable();

  /* ========================================================================
     4. PANTALLA 3: CAMBIO DE SECTOR E INCLUSIÓN
     ======================================================================== */
  // Controles de accesibilidad rápida
  const btnLargeText = document.getElementById("btn-large-text");
  const btnHighContrast = document.getElementById("btn-high-contrast");
  const btnVoiceRead = document.getElementById("btn-voice-read");

  btnLargeText.addEventListener("click", () => {
    const active = document.body.classList.toggle("large-text");
    btnLargeText.setAttribute("aria-pressed", String(active));
    announceStatus(active ? "Tamaño de texto ampliado activado." : "Tamaño de texto estándar restaurado.");
  });

  btnHighContrast.addEventListener("click", () => {
    const active = document.body.classList.toggle("high-contrast");
    btnHighContrast.setAttribute("aria-pressed", String(active));
    announceStatus(active ? "Modo de alto contraste activado." : "Modo de contraste estándar restaurado.");
  });

  btnVoiceRead.addEventListener("click", () => {
    const msg =
      "Lectura guiada activa: Describe tu experiencia actual con voz o texto, revisa tus habilidades detectadas y explora sectores compatibles.";
    announceStatus(`🔊 <strong>Asistente de voz:</strong> ${msg}`);
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(msg);
      utterance.lang = "es-PE";
      window.speechSynthesis.speak(utterance);
    }
  });

  // Orientador IA + Voz con chips editables (Control del usuario)
  const detectedSkills = ["Atención al cliente", "Control de inventarios", "Coordinación logística"];
  const chipsContainer = document.getElementById("skill-chips-container");
  const sectorsResultEl = document.getElementById("seg3-sectors-result");

  function renderSkillChips() {
    chipsContainer.innerHTML = "";
    detectedSkills.forEach((skill, idx) => {
      const span = document.createElement("span");
      span.className = "skill-chip";
      span.innerHTML = `
        <span>${skill}</span>
        <button type="button" class="chip-remove" data-index="${idx}" aria-label="Eliminar habilidad ${skill}">×</button>
      `;
      chipsContainer.appendChild(span);
    });
  }

  chipsContainer.addEventListener("click", (e) => {
    const rem = e.target.closest(".chip-remove");
    if (rem) {
      const removed = detectedSkills.splice(Number(rem.dataset.index), 1);
      renderSkillChips();
      announceStatus(`Habilidad <strong>${removed[0]}</strong> eliminada por el usuario.`);
    }
  });

  document.getElementById("btn-add-chip").addEventListener("click", () => {
    const input = document.getElementById("new-skill-input");
    const val = input.value.trim();
    if (val) {
      detectedSkills.push(val);
      input.value = "";
      renderSkillChips();
      announceStatus(`Habilidad <strong>${val}</strong> añadida manualmente.`);
    }
  });

  document.getElementById("btn-simulate-voice").addEventListener("click", () => {
    const voiceInput = document.getElementById("voice-exp-input");
    voiceInput.value =
      "Trabajé 4 años en caja y atención al público, resolviendo reclamos y organizando pedidos diarios.";
    if (!detectedSkills.includes("Resolución de problemas")) {
      detectedSkills.push("Resolución de problemas");
      renderSkillChips();
    }
    announceStatus("🎙 Dictado por voz transcrito. Revisa o edita las habilidades detectadas antes de confirmar.");
  });

  document.getElementById("btn-confirm-ai3").addEventListener("click", () => {
    sectorsResultEl.hidden = false;
    sectorsResultEl.innerHTML = `
      <div class="sector-card">
        <h4>1. Operaciones y Comercio Electrónico</h4>
        <p class="text-small">Compatibilidad alta gracias a: <strong>${detectedSkills.slice(0, 2).join(", ") || "tu experiencia"}</strong>.</p>
        <button type="button" class="btn btn-secondary btn-sm btn-book-mentor" data-sector="Operaciones E-commerce">
          Agendar mentoría gratuita
        </button>
      </div>
      <div class="sector-card">
        <h4>2. Soporte y Éxito del Cliente Digital</h4>
        <p class="text-small">Rol enfocado en guiar usuarios nuevos con capacitación inicial pagada.</p>
        <button type="button" class="btn btn-secondary btn-sm btn-book-mentor" data-sector="Éxito del Cliente">
          Agendar mentoría gratuita
        </button>
      </div>
    `;
    announceStatus("Sectores compatibles generados tras tu confirmación manual.");
  });

  sectorsResultEl.addEventListener("click", (e) => {
    const mentorBtn = e.target.closest(".btn-book-mentor");
    if (mentorBtn) {
      mentorBtn.textContent = "✓ Mentoría solicitada";
      mentorBtn.disabled = true;
      announceStatus(
        `✓ <strong>Mentoría reservada</strong> en el área de <strong>${mentorBtn.dataset.sector}</strong>.`
      );
    }
  });

  renderSkillChips();

  // Glosario interactivo en lenguaje claro
  const glossaryData = {
    onboarding:
      "<strong>Onboarding (Inducción guiada):</strong> Es el proceso inicial de bienvenida y capacitación donde la empresa te enseña tus funciones, herramientas y equipo durante tus primeros días.",
    kpi:
      "<strong>KPIs (Indicadores de desempeño):</strong> Son metas simples y medibles para saber si el trabajo avanza bien (por ejemplo: cantidad de clientes atendidos con éxito).",
    asincrono:
      "<strong>Trabajo asíncrono:</strong> Significa que puedes avanzar tus tareas en horarios flexibles sin necesidad de estar conectado en videollamada al mismo tiempo que todo el equipo.",
    crm:
      "<strong>Gestión CRM:</strong> Es un programa donde se guarda de forma ordenada el historial y consultas de cada cliente para darle mejor seguimiento."
  };

  const defBox = document.getElementById("glossary-definition");
  document.querySelectorAll(".term-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".term-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      defBox.innerHTML = glossaryData[btn.dataset.term];
    });
  });

  // Registro progresivo en 2 pasos cortos
  const step1Box = document.getElementById("reg-step-1");
  const step2Box = document.getElementById("reg-step-2");
  const stepIndicator = document.getElementById("reg-step-indicator");
  const regNameInput = document.getElementById("reg-fullname");
  const regSectorInput = document.getElementById("reg-sector");
  const regNameErr = document.getElementById("reg-name-err");
  const regSectorErr = document.getElementById("reg-sector-err");

  document.getElementById("btn-next-step").addEventListener("click", () => {
    let valid = true;

    if (!regNameInput.value.trim()) {
      regNameInput.setAttribute("aria-invalid", "true");
      regNameErr.textContent = "Escribe tu nombre para personalizar tu guía.";
      regNameErr.hidden = false;
      valid = false;
    } else {
      regNameInput.setAttribute("aria-invalid", "false");
      regNameErr.hidden = true;
    }

    if (!regSectorInput.value.trim()) {
      regSectorInput.setAttribute("aria-invalid", "true");
      regSectorErr.textContent = "Indica tu ocupación o sector actual (ejemplo: Ventas o Administración).";
      regSectorErr.hidden = false;
      valid = false;
    } else {
      regSectorInput.setAttribute("aria-invalid", "false");
      regSectorErr.hidden = true;
    }

    if (valid) {
      step1Box.hidden = true;
      step2Box.hidden = false;
      stepIndicator.textContent = "Paso 2 de 2";
      announceStatus("Avanzaste al paso 2 de 2. Tus datos del paso 1 están guardados.");
    }
  });

  document.getElementById("btn-prev-step").addEventListener("click", () => {
    step2Box.hidden = true;
    step1Box.hidden = false;
    stepIndicator.textContent = "Paso 1 de 2";
    announceStatus("Regresaste al paso 1 de 2 sin perder la información ingresada.");
  });

  document.getElementById("progressive-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const goal = document.getElementById("reg-goal").value;
    announceStatus(
      `✓ <strong>Perfil registrado con éxito</strong> para ${regNameInput.value.trim()} (${regSectorInput.value.trim()}) con prioridad en: <strong>${goal}</strong>.`
    );
  });
});
