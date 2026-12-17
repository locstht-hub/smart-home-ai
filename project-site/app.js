const knowledge = window.PROJECT_KNOWLEDGE;
const webAssistant = window.WebAssistant;

const metricGrid = document.querySelector("#metricGrid");
const workflowList = document.querySelector("#workflowList");
const heroChatOpen = document.querySelector("#heroChatOpen");
const floatingChatToggle = document.querySelector("#floatingChatToggle");
const floatingChatClose = document.querySelector("#floatingChatClose");
const floatingChatReset = document.querySelector("#floatingChatReset");
const floatingChatPanel = document.querySelector("#floatingChatPanel");
const floatingChatLog = document.querySelector("#floatingChatLog");
const floatingChatForm = document.querySelector("#floatingChatForm");
const floatingChatInput = document.querySelector("#floatingChatInput");
const quickPromptButtons = document.querySelectorAll("[data-question]");

const chatSessionState = {
  lastEntry: null,
};

const EVIDENCE_BADGE_LABELS = {
  resident_guide: "Hướng dẫn",
  software_verified: "Phần mềm đã có",
  offline_benchmark: "Benchmark offline",
  hardware_pending: "Chờ kiểm chứng PLC",
  verified_calc: "Tính EVN 5 bậc",
  defense_qa: "Phản biện KLTN",
  safety_guard: "Bảo vệ an toàn",
  uncertain: "Chưa đủ căn cứ",
};

const WELCOME_RESPONSE = {
  type: "faq",
  evidenceLevel: "resident_guide",
  sourceLabel: "Tri thức tĩnh Smart Home AI · 309 câu phản biện",
  summary:
    "Xin chào! Mình là trợ lý Smart Home AI đã nạp đủ 309 câu hỏi phản biện KLTN (tủ PLC, đo lường, Supabase, EVN, AI/SHAP) và bộ tính tiền điện EVN 5 bậc (QĐ 2892/QĐ-BCT) tại chỗ.",
  steps: [
    "Hỏi trực tiếp câu phản biện (ví dụ: SHAP là gì?, Q309, So với app EVN thì khác gì?).",
    "Gõ số điện (ví dụ: \"250 kWh hết bao nhiêu tiền điện?\") để xem ước tính 5 bậc hoặc hỏi cách dùng App.",
  ],
  followUps: ["Cách dùng App?", "250 kWh hết bao nhiêu tiền điện?", "SHAP là gì?"],
};

function renderMetrics() {
  metricGrid.innerHTML = `
    <article class="metric-card">
      <span>Điện áp (V)</span>
      <strong>—</strong>
      <small>Chờ tag V1N từ MFM384/PLC</small>
    </article>
    <article class="metric-card">
      <span>Dòng điện (I)</span>
      <strong>—</strong>
      <small>Chờ dòng tải tổng từ phần cứng</small>
    </article>
    <article class="metric-card">
      <span>Công suất (P)</span>
      <strong>—</strong>
      <small>Chờ công suất tức thời từ PLC</small>
    </article>
    <article class="metric-card">
      <span>Điện năng (E)</span>
      <strong>—</strong>
      <small>Chờ chỉ số điện năng tích lũy</small>
    </article>
    <article class="metric-card">
      <span>Hạn mức (Quota)</span>
      <strong>Chưa thiết lập</strong>
      <small>Hạn mức do chủ nhà cấu hình trên hệ thống</small>
    </article>
    <article class="metric-card">
      <span>Dự báo (Forecast)</span>
      <strong>Benchmark offline</strong>
      <small>Không trình bày như dự báo vận hành thật</small>
    </article>
  `;
}

function renderWorkflow() {
  workflowList.innerHTML = knowledge.workflow
    .map(
      (item, index) => `
        <article class="workflow-item">
          <div class="workflow-index">${index + 1}</div>
          <strong>${item.title}</strong>
          <span>${item.text}</span>
        </article>
      `,
    )
    .join("");
}

function createStructuredBotBody(result) {
  const fragment = document.createDocumentFragment();

  const meta = document.createElement("div");
  meta.className = "bot-card-meta";

  const level = result.evidenceLevel || "software_verified";
  const badge = document.createElement("span");
  badge.className = `bot-evidence-badge bot-evidence-${level}`;
  badge.textContent = EVIDENCE_BADGE_LABELS[level] || "Thông tin dự án";
  meta.appendChild(badge);

  if (result.sourceLabel) {
    const source = document.createElement("span");
    source.className = "bot-source-label";
    source.textContent = result.sourceLabel;
    meta.appendChild(source);
  }
  fragment.appendChild(meta);

  const summary = document.createElement("p");
  summary.className = "bot-summary";
  summary.textContent = result.summary || "";
  fragment.appendChild(summary);

  if (Array.isArray(result.steps) && result.steps.length > 0) {
    const list = document.createElement("ol");
    list.className = "bot-steps";
    for (const stepText of result.steps) {
      const li = document.createElement("li");
      li.textContent = stepText;
      list.appendChild(li);
    }
    fragment.appendChild(list);
  }

  if (result.note) {
    const note = document.createElement("p");
    note.className = "bot-note";
    note.textContent = result.note;
    fragment.appendChild(note);
  }

  if (result.sectionHref) {
    const jumpBtn = document.createElement("button");
    jumpBtn.type = "button";
    jumpBtn.className = "bot-jump-link";
    jumpBtn.textContent = `${result.sectionLabel || "Đi tới mục liên quan"} →`;
    jumpBtn.addEventListener("click", () => {
      const target = document.querySelector(result.sectionHref);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      if (window.innerWidth <= 640) {
        setFloatingChatOpen(false);
      }
    });
    fragment.appendChild(jumpBtn);
  }

  if (Array.isArray(result.followUps) && result.followUps.length > 0) {
    const followWrap = document.createElement("div");
    followWrap.className = "bot-followups";
    followWrap.setAttribute("role", "group");
    followWrap.setAttribute("aria-label", "Câu hỏi gợi ý tiếp theo");
    for (const q of result.followUps.slice(0, 3)) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "bot-followup-chip";
      chip.textContent = q;
      chip.addEventListener("click", () => {
        askQuestion(q);
      });
      followWrap.appendChild(chip);
    }
    fragment.appendChild(followWrap);
  }

  return fragment;
}

function addMessage(role, payload, isTyping = false) {
  const message = document.createElement("div");
  message.className = `message ${role}`;
  if (isTyping) {
    message.classList.add("typing-indicator-msg");
    message.innerHTML = `
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
    `;
  } else if (role === "bot" && payload && typeof payload === "object") {
    message.classList.add("bot-structured");
    message.appendChild(createStructuredBotBody(payload));
  } else {
    message.textContent = String(payload || "");
  }
  floatingChatLog.appendChild(message);
  floatingChatLog.scrollTop = floatingChatLog.scrollHeight;
  return message;
}

function responseDelayMs() {
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const paused = document.documentElement.dataset.motion === "paused";
  if (reduceMotion || paused) return 0;
  return 220 + Math.round(Math.random() * 140);
}

function askQuestion(question) {
  const cleaned = String(question || "").trim();
  if (!cleaned) return;

  addMessage("user", cleaned);

  const delay = responseDelayMs();
  const resolveResult = () =>
    webAssistant
      ? webAssistant.answerQuery(cleaned, knowledge, chatSessionState)
      : { evidenceLevel: "software_verified", summary: "Trợ lý chưa sẵn sàng." };

  if (delay === 0) {
    addMessage("bot", resolveResult());
    return;
  }

  const typingIndicator = addMessage("bot", "", true);
  window.setTimeout(() => {
    typingIndicator.remove();
    addMessage("bot", resolveResult());
  }, delay);
}

function resetChatSession() {
  chatSessionState.lastEntry = null;
  floatingChatLog.replaceChildren();
  addMessage("bot", WELCOME_RESPONSE);
}

function setFloatingChatOpen(isOpen) {
  floatingChatPanel.hidden = !isOpen;
  if (isOpen) {
    floatingChatPanel.style.display = "flex";
    setTimeout(() => {
      floatingChatPanel.classList.add("is-open");
      floatingChatToggle.setAttribute("aria-expanded", "true");
      floatingChatInput.focus();
    }, 20);
  } else {
    floatingChatPanel.classList.remove("is-open");
    floatingChatToggle.setAttribute("aria-expanded", "false");
    setTimeout(() => {
      floatingChatPanel.style.display = "none";
    }, 300);
  }
}

const forecastScenarios = {
  morning: [42, 48, 55, 60, 50, 45, 38, 30, 28, 24, 20, 18],
  noon: [48, 58, 65, 72, 75, 78, 80, 85, 88, 82, 74, 65],
  peak: [65, 72, 78, 84, 88, 92, 95, 90, 88, 92, 74, 64],
  night: [40, 35, 30, 28, 25, 22, 20, 18, 15, 12, 10, 12],
};

function applyForecastScenario(name) {
  const chart = document.querySelector(".forecast-chart");
  if (!chart) return;
  const bars = chart.querySelectorAll("span");
  const heights = forecastScenarios[name] || forecastScenarios.morning;

  bars.forEach((bar, idx) => {
    if (heights[idx] !== undefined) {
      bar.style.height = `${heights[idx]}%`;
    }
  });
}

function animateForecastChart() {
  const chart = document.querySelector(".forecast-chart");
  if (!chart) return;
  const bars = chart.querySelectorAll("span");

  bars.forEach((bar) => {
    bar.style.height = "0%";
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const heights = forecastScenarios.morning;
          bars.forEach((bar, idx) => {
            setTimeout(() => {
              bar.style.height = `${heights[idx]}%`;
            }, idx * 60);
          });
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 },
  );

  observer.observe(chart);
}

function bindEvents() {
  heroChatOpen.addEventListener("click", () => {
    setFloatingChatOpen(true);
  });

  floatingChatToggle.addEventListener("click", () => {
    const isOpen = floatingChatPanel.classList.contains("is-open");
    setFloatingChatOpen(!isOpen);
  });

  floatingChatClose.addEventListener("click", () => {
    setFloatingChatOpen(false);
  });

  floatingChatReset?.addEventListener("click", () => {
    resetChatSession();
    floatingChatInput?.focus();
  });

  floatingChatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = floatingChatInput.value;
    floatingChatInput.value = "";
    askQuestion(value);
  });

  quickPromptButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const question = button.dataset.question || button.textContent || "";
      askQuestion(question);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setFloatingChatOpen(false);
    }
  });

  window.addEventListener("hashchange", () => {
    if (window.location.hash === "#assistant") {
      setFloatingChatOpen(true);
    }
  });

  const forecastTabs = document.querySelectorAll(".forecast-tab");
  forecastTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      forecastTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      const scenario = tab.dataset.scenario;
      applyForecastScenario(scenario);
    });
  });
}

// Initial setup
renderMetrics();
renderWorkflow();
bindEvents();
animateForecastChart();
addMessage("bot", WELCOME_RESPONSE);

if (window.location.hash === "#assistant") {
  setFloatingChatOpen(true);
}
