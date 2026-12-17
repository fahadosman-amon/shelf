/* ==========================================================================
   Shelf.io Redesign — Interactive Controller
   Handles: Talk to an Expert Form, Case Studies Carousel, How It Works Stages
   ========================================================================== */

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. Mobile Navigation Toggle
  // --------------------------------------------------------------------------
  const menuToggle = document.getElementById("mobile-menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // --------------------------------------------------------------------------
  // 2. Embedded "Talk to an Expert" Form Validation & Submission
  // --------------------------------------------------------------------------
  const expertForm = document.getElementById("expert-form");
  const formHeader = document.getElementById("form-header");
  const formSuccess = document.getElementById("form-success");
  const successSummary = document.getElementById("success-summary");
  const resetFormBtn = document.getElementById("reset-form-btn");
  const formCard = document.getElementById("expert-form-card");
  const interestSelect = document.getElementById("interest-select");

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setFieldError(inputEl, errorId, isInvalid, customMsg) {
    const errEl = document.getElementById(errorId);
    if (!inputEl || !errEl) return;
    if (customMsg) errEl.textContent = customMsg;
    inputEl.classList.toggle("is-invalid", isInvalid);
    errEl.classList.toggle("is-visible", isInvalid);
  }

  if (expertForm) {
    const emailInput = document.getElementById("work-email");
    const firstInput = document.getElementById("first-name");
    const lastInput = document.getElementById("last-name");
    const companyInput = document.getElementById("company-name");
    const honeypot = document.getElementById("leave-empty");

    // Clear inline validation state on user input
    [
      [emailInput, "error-work-email"],
      [firstInput, "error-first-name"],
      [lastInput, "error-last-name"],
      [companyInput, "error-company-name"],
      [interestSelect, "error-interest"],
    ].forEach(([el, errId]) => {
      if (!el) return;
      el.addEventListener("input", () => setFieldError(el, errId, false));
      el.addEventListener("change", () => setFieldError(el, errId, false));
    });

    expertForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (honeypot && honeypot.value.trim() !== "") {
        return; // Silent bot trap
      }

      const emailVal = emailInput.value.trim();
      const firstVal = firstInput.value.trim();
      const lastVal = lastInput.value.trim();
      const companyVal = companyInput.value.trim();
      const interestVal = interestSelect.value;

      let hasError = false;

      if (!emailRegex.test(emailVal)) {
        setFieldError(emailInput, "error-work-email", true, "Please enter a valid work email address.");
        hasError = true;
      }
      if (!firstVal) {
        setFieldError(firstInput, "error-first-name", true);
        hasError = true;
      }
      if (!lastVal) {
        setFieldError(lastInput, "error-last-name", true);
        hasError = true;
      }
      if (!companyVal) {
        setFieldError(companyInput, "error-company-name", true);
        hasError = true;
      }
      if (!interestVal) {
        setFieldError(interestSelect, "error-interest", true);
        hasError = true;
      }

      if (hasError) {
        const firstInvalid = expertForm.querySelector(".is-invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Render structured confirmation
      expertForm.style.display = "none";
      if (formHeader) formHeader.style.display = "none";
      if (successSummary) {
        successSummary.innerHTML = "";
        const rows = [
          ["Name", `${firstVal} ${lastVal}`],
          ["Work email", emailVal],
          ["Company", companyVal],
          ["Focus area", interestVal],
        ];
        rows.forEach(([label, val]) => {
          const div = document.createElement("div");
          const strong = document.createElement("strong");
          strong.textContent = `${label}: `;
          div.appendChild(strong);
          div.appendChild(document.createTextNode(val));
          successSummary.appendChild(div);
        });
      }
      formSuccess.classList.add("is-visible");
    });

    if (resetFormBtn) {
      resetFormBtn.addEventListener("click", () => {
        expertForm.reset();
        expertForm.style.display = "grid";
        if (formHeader) formHeader.style.display = "block";
        formSuccess.classList.remove("is-visible");
        emailInput.focus();
      });
    }
  }

  // Contextual CTA buttons across the page pre-select the interest & scroll to form
  document.querySelectorAll(".solution-cta").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetInterest = btn.getAttribute("data-interest");
      if (interestSelect && targetInterest) {
        interestSelect.value = targetInterest;
        setFieldError(interestSelect, "error-interest", false);
      }
      if (expertForm && expertForm.style.display === "none") {
        expertForm.style.display = "grid";
        if (formHeader) formHeader.style.display = "block";
        if (formSuccess) formSuccess.classList.remove("is-visible");
      }
      const hero = document.getElementById("talk-to-expert");
      if (hero) {
        hero.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      if (formCard) {
        formCard.classList.add("is-highlighted");
        window.setTimeout(() => formCard.classList.remove("is-highlighted"), 1600);
      }
      const emailEl = document.getElementById("work-email");
      if (emailEl) {
        window.setTimeout(() => emailEl.focus({ preventScroll: true }), 450);
      }
    });
  });

  // --------------------------------------------------------------------------
  // 3. Case Studies Carousel
  // --------------------------------------------------------------------------
  const track = document.getElementById("carousel-track");
  const prevBtn = document.getElementById("carousel-prev");
  const nextBtn = document.getElementById("carousel-next");
  const caseTabs = Array.from(document.querySelectorAll(".carousel-tab"));
  const carouselEl = document.getElementById("case-carousel");

  let activeSlide = 0;
  const totalSlides = caseTabs.length;
  let autoTimer = null;

  function goToSlide(index, userTriggered = false) {
    activeSlide = (index + totalSlides) % totalSlides;
    if (track) {
      track.style.transform = `translateX(-${activeSlide * 100}%)`;
    }
    caseTabs.forEach((tab, i) => {
      const isActive = i === activeSlide;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });
    if (userTriggered) {
      restartAutoAdvance();
    }
  }

  function startAutoAdvance() {
    stopAutoAdvance();
    autoTimer = window.setInterval(() => {
      goToSlide(activeSlide + 1, false);
    }, 8500);
  }

  function stopAutoAdvance() {
    if (autoTimer) {
      window.clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function restartAutoAdvance() {
    stopAutoAdvance();
    startAutoAdvance();
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => goToSlide(activeSlide - 1, true));
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", () => goToSlide(activeSlide + 1, true));
  }

  caseTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const idx = Number(tab.getAttribute("data-slide"));
      if (!Number.isNaN(idx)) goToSlide(idx, true);
    });
  });

  if (carouselEl) {
    carouselEl.addEventListener("mouseenter", stopAutoAdvance);
    carouselEl.addEventListener("mouseleave", startAutoAdvance);
    carouselEl.addEventListener("focusin", stopAutoAdvance);
    carouselEl.addEventListener("focusout", startAutoAdvance);

    // Touch swipe support
    let touchStartX = 0;
    carouselEl.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].screenX;
        stopAutoAdvance();
      },
      { passive: true }
    );
    carouselEl.addEventListener(
      "touchend",
      (e) => {
        const diff = touchStartX - e.changedTouches[0].screenX;
        if (Math.abs(diff) > 45) {
          goToSlide(diff > 0 ? activeSlide + 1 : activeSlide - 1, true);
        } else {
          startAutoAdvance();
        }
      },
      { passive: true }
    );
  }

  document.addEventListener("keydown", (e) => {
    if (!carouselEl) return;
    const rect = carouselEl.getBoundingClientRect();
    const inView = rect.top < window.innerHeight && rect.bottom > 0;
    const activeTag = document.activeElement ? document.activeElement.tagName : "";
    if (!inView || activeTag === "INPUT" || activeTag === "SELECT" || activeTag === "TEXTAREA") return;
    if (e.key === "ArrowLeft") goToSlide(activeSlide - 1, true);
    if (e.key === "ArrowRight") goToSlide(activeSlide + 1, true);
  });

  startAutoAdvance();

  // --------------------------------------------------------------------------
  // 4. How It Works — Interactive 4-Stage Cortex Pipeline
  // --------------------------------------------------------------------------
  const stages = [
    {
      badge: "STAGE 01 · TRANSLATE + STRUCTURE",
      status: "● Ingestion & Normalization",
      heading: "Normalize unstructured files into AI-readable knowledge units",
      copy: "Cortex ingests messy PDFs, SharePoint folders, Confluence pages, and legacy wikis—extracting structured sections, tables, and decision paths instead of blind token chunks.",
      inputLabel: "Raw Enterprise Input (3 disconnected files)",
      inputMeta: "Unstructured PDFs & Docs",
      inputCode:
        "• Returns_Policy_2023_FINAL_v2.pdf (42 pages, nested tables)\n• Regional_Support_Wiki_Export.docx (broken formatting)\n• Q4_Agent_Memo_Update.eml (unindexed attachment)",
      outputLabel: "Shelf Cortex Structured Knowledge Graph",
      outputMeta: "Schema-Normalized",
      outputCode:
        'unit_id: "POL-RET-042"\nsection: "Standard Return Eligibility & Exceptions"\nsteps: [verify_order_tier → check_region_window → issue_rma]\nsource_fidelity: 99.4% table & hierarchy preserved',
      tags: ["Prebuilt Connectors", "Hierarchy-Aware Parsing", "Decision Trees"],
      impact: "<strong>Result:</strong> Clean semantic units ready for deterministic retrieval.",
    },
    {
      badge: "STAGE 02 · ADD BUSINESS CONTEXT",
      status: "● AI Ontology Enrichment",
      heading: "Encode products, policies, regions, and operating rules",
      copy: "LLMs guess when business context lives outside the document. Cortex enriches every knowledge unit with your company’s ontology—binding exact markets, customer tiers, and domain terminology.",
      inputLabel: "Text Without Business Context",
      inputMeta: "Ambiguous to LLMs",
      inputCode:
        '"Eligible members receive expedited replacement within 30 days\n subject to tier rules and regional carrier cutoffs."',
      outputLabel: "Cortex AI Ontology & Business Digital Twin",
      outputMeta: "20+ Enrichments Applied",
      outputCode:
        'entity.policy: "Expedited Replacement"\napplies_to.tiers: ["Enterprise", "Premier"]\napplies_to.regions: ["US", "CA"]  // Excludes EU (14-day statutory)\nlinked_rules: ["CARRIER-CUTOFF-1700-EST", "RMA-AUTO-APPROVE"]',
      tags: ["Business Ontology", "Entity Relationships", "Regional Scope"],
      impact: "<strong>Result:</strong> AI agents know <em>which</em> rule applies to <em>which</em> customer.",
    },
    {
      badge: "STAGE 03 · GOVERN",
      status: "● Access Control & Lifecycle",
      heading: "Enforce permissions and ownership across every AI surface",
      copy: "Scale AI safely across internal copilots, customer-facing bots, and support desktops while inheriting exact role permissions, approval workflows, and compliance audit trails.",
      inputLabel: "Ungoverned Retrieval Risk",
      inputMeta: "No RBAC Enforcement",
      inputCode:
        "Query: Customer-facing chatbot asks about refund exceptions\nRisk: Draft internal escalation memo surfaced to external user",
      outputLabel: "Governed Cortex Retrieval Policy",
      outputMeta: "RBAC + Audit Enforced",
      outputCode:
        'access_scope: "internal_tier2_only"  // Blocked from public bot\napproval_state: "Verified · Owner: Legal Ops"\nreview_cadence: "90 days (Next review: Mar 2027)"\naudit_log: "Immutable provenance attached to every AI answer"',
      tags: ["Granular RBAC", "Approval Workflows", "Full Provenance"],
      impact: "<strong>Result:</strong> Zero unauthorized leaks across copilots and agents.",
    },
    {
      badge: "STAGE 04 · CONTINUOUSLY IMPROVE",
      status: "● Continuous Content QA",
      heading: "Catch conflicts and stale answers before they reach AI",
      copy: "Enterprise knowledge drifts every day. Cortex continuously scans your corpus to flag duplicates, contradictions, and stale policies—routing fixes to owners automatically.",
      inputLabel: "Detected Corpus Conflict",
      inputMeta: "3 Conflicting Articles",
      inputCode:
        "⚠ Policy Conflict Detected on [return_window_days]:\n  • Legacy_FAQ_v1.doc says 14 days (last edited 18 mo ago)\n  • Support_Playbook.pdf says 14 days (duplicate copy)\n  • 2026_Return_Policy.md says 30 days (verified source)",
      outputLabel: "Automated Cortex Resolution",
      outputMeta: "Auto-Quarantined",
      outputCode:
        'action: "2 outdated articles quarantined from AI index"\nowner_notified: "KM Lead & Policy Owner"\nactive_truth: "30-day return window (2026_Return_Policy.md)"\nrag_accuracy_delta: "+28% grounded answer consistency"',
      tags: ["Conflict Detection", "ROT Elimination", "Real-Time Telemetry"],
      impact: "<strong>Result:</strong> Self-healing knowledge that keeps AI accurate over time.",
    },
  ];

  const stageButtons = Array.from(document.querySelectorAll(".pipeline-step"));
  const elBadge = document.getElementById("stage-badge");
  const elStatus = document.getElementById("stage-status");
  const elHeading = document.getElementById("stage-heading");
  const elCopy = document.getElementById("stage-copy");
  const elInputLabel = document.getElementById("stage-input-label");
  const elInputMeta = document.getElementById("stage-input-meta");
  const elInputCode = document.getElementById("stage-input-code");
  const elOutputLabel = document.getElementById("stage-output-label");
  const elOutputMeta = document.getElementById("stage-output-meta");
  const elOutputCode = document.getElementById("stage-output-code");
  const elTags = document.getElementById("stage-tags");
  const elImpact = document.getElementById("stage-impact");

  function renderStage(idx) {
    const data = stages[idx];
    if (!data) return;

    stageButtons.forEach((btn, i) => {
      const active = i === idx;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (elBadge) elBadge.textContent = data.badge;
    if (elStatus) elStatus.textContent = data.status;
    if (elHeading) elHeading.textContent = data.heading;
    if (elCopy) elCopy.textContent = data.copy;
    if (elInputLabel) elInputLabel.textContent = data.inputLabel;
    if (elInputMeta) elInputMeta.textContent = data.inputMeta;
    if (elInputCode) elInputCode.textContent = data.inputCode;
    if (elOutputLabel) elOutputLabel.textContent = data.outputLabel;
    if (elOutputMeta) elOutputMeta.textContent = data.outputMeta;
    if (elOutputCode) elOutputCode.textContent = data.outputCode;
    if (elImpact) elImpact.innerHTML = data.impact;

    if (elTags) {
      elTags.innerHTML = "";
      data.tags.forEach((tagText) => {
        const span = document.createElement("span");
        span.className = "stage-tag";
        span.textContent = tagText;
        elTags.appendChild(span);
      });
    }
  }

  stageButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-stage"));
      if (!Number.isNaN(idx)) renderStage(idx);
    });
  });

  renderStage(0);
})();
