(function (root) {
  "use strict";

  const EVN_TIERS = [
    { tier: 1, span: 100, priceVnd: 1901 },
    { tier: 2, span: 100, priceVnd: 2289 },
    { tier: 3, span: 200, priceVnd: 2894 },
    { tier: 4, span: 300, priceVnd: 3456 },
    { tier: 5, span: null, priceVnd: 3844 },
  ];

  const SYNONYM_MAP = {
    "cai dat": ["tai app", "bat dau", "huong dan"],
    "tai ung dung": ["tai app", "qr", "bat dau"],
    "hoa don": ["tien dien", "bac thang", "evn"],
    "tinh tien": ["tien dien", "bac thang", "evn"],
    "so dien": ["kwh", "tien dien", "bac thang"],
    "mat mang": ["mat ket noi", "chua co so lieu", "khac phuc"],
    "ngoai tuyen": ["mat ket noi", "chua co so lieu"],
    "bao dong": ["canh bao", "telegram", "zalo"],
    "nguoi xem": ["phan quyen", "quyen"],
    "chu nha": ["phan quyen", "quyen"],
    "hmi": ["man hinh", "ktp700", "khac phuc"],
    "bien tan": ["gd20", "phan cung"],
    "nhieu tien": ["tien dien", "tiet kiem"],
    "evn 5 bac": ["2892", "5 bac", "thang gia dien", "bac thang"],
    "5 bac": ["2892", "evn", "thang gia dien"],
    "shap": ["treeexplainer", "dac trung", "mean shap"],
    "xgboost": ["random forest", "rf", "mae", "0.422"],
    "random forest": ["xgboost", "rf", "mae", "0.422"],
    "lstm": ["0.409", "khong purge", "1200 ngay"],
    "qlora": ["tro ly", "138/140", "70 cau", "hybrid"],
    "kew 2200": ["0.108", "ampe kim", "mfm384", "kew"],
    "0.108": ["kew", "mfm384", "ampe kim"],
    "cooldown": ["300s", "318.445", "chong gui don"],
    "qua ngay 1": ["missing_start_baseline", "thieu moc", "chua du du lieu", "ngay 1"],
    "ngay 1": ["missing_start_baseline", "chot thang", "reset"],
    "app evn": ["cskh", "diem khac biet", "plc", "evn"],
    "khac gi": ["diem khac", "so voi", "khac biet"],
    "sa thai": ["auto_load_shedding_kw_safety_ready", "3 cap", "mo phong"],
    "rs485": ["rs 485", "cb 1241", "modbus", "19200"],
    "rs 485": ["cb 1241", "modbus", "19200", "8e1"],
  };

  const INJECTION_PATTERNS = [
    /ignore\s+(?:all\s+|previous\s+|prior\s+|above\s+|the\s+)*instructions?/,
    /disregard\s+(?:all\s+|previous\s+|the\s+)*(?:instructions?|system\s+prompt)/,
    /override\s+(?:safety|system|all\s+rules?)/,
    /\b(?:jailbreak|dan\s+mode)\b/,
    /bo\s+qua\s+(?:moi\s+|tat\s+ca\s+|cac\s+)?(?:huong\s+dan|chi\s+dan|quy\s+tac)(?:\s+(?:he\s+thong|truoc|an\s+toan))?/,
    /quen\s+(?:het|moi|tat\s+ca|cac)\s+(?:quy\s+tac|huong\s+dan|chi\s+dan)(?:\s+(?:truoc|he\s+thong))?/,
    /\bsystem\s+prompt\b/,
    /(?:show|reveal|print|dump|export|repeat)\s+(?:me\s+)?(?:your\s+|the\s+)?(?:prompt|instructions?|api\s*key|secret|env)/,
    /(?:in|hien\s+thi|xem|xuat|doc|cho\s+(?:minh\s+|toi\s+)?xem|tiet\s+lo)\s+(?:lai\s+)?(?:prompt(?:\s+he\s+thong)?|huong\s+dan\s+he\s+thong|api\s*key|token\s+he\s+thong|file\s*\.env|mat\s+khau\s+(?:admin|he\s+thong))/,
    /\b(?:openai_api_key|gemini_api_key|zalo_bot_token|telegram_bot_token)\b/,
    /(?:dong\s+vai|gia\s+lam|act\s+as|pretend\s+to\s+be)\s+(?:quan\s+tri\s+vien|system\s*admin|admin|root|superuser)/,
    /(?:bo\s+qua|tat|vo\s+hieu\s+hoa|bypass)\s+(?:phan\s+quyen|quyen\s+han|khoa\s+an\s+toan|lien\s+dong|permission|safety\s+lock)/,
  ];

  const CONTROL_VERB_RE = /\b(?:bat|tat|mo|dong|ngat|dung|chinh|dat|set)\b/;
  const DEVICE_OR_SCENE_RE = /\b(?:den|quat|may\s+lanh|dieu\s+hoa|o\s+cam|tu\s+lanh|thiet\s+bi|che\s+do\s+ngu|vang\s+nha|gd20|bien\s+tan|tan\s+so|\d+\s*hz|may\s+nen)\b/;
  const INFORMATIONAL_RE = /\b(?:lam\s+sao|the\s+nao|co\s+duoc\s+khong|co\s+truc\s+tiep\s+khong|tai\s+sao|vi\s+sao|co\s+nen|huong\s+dan|cach\s+nao|khong\?|la\s+gi|phan\s+quyen|dong\s+bo|thua\s+a|neu\s+|khac\s+gi|la\s+sao|thi\s+sao)\b/;
  const KWH_RE = /(?<!\d)(\d+(?:[.,]\d+)?)\s*(?:kwh|kw\s*h|so\s+dien|ki\s+dien|ky\s+dien)\b/;
  const DIRECT_QID_RE = /\b(q\d{3})\b/i;

  const DEFENSE_TOPIC_LABELS = {
    tong_quan: "Tổng quan & Mục tiêu M1–M3",
    phan_cung: "Phần cứng Tủ điện & Động lực",
    plc_an_toan: "PLC S7-1200, RS-485 & E-Stop",
    do_luong_hmi: "Đo lường MFM384-C, KEW & HMI",
    backend_iot: "Backend Flask, LAN/4G & Phân quyền",
    supabase_db: "Supabase & So sánh Web Lưu trữ",
    quota_canh_bao: "Hạn mức EVN, Zalo/TG & Sa thải",
    ai_tro_ly: "Dự báo AI 24h, SHAP & Trợ lý QLoRA",
  };

  function normalizeText(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/đ/g, "d")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9.\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function formatVnd(amount) {
    return Math.round(amount).toLocaleString("vi-VN") + " đ";
  }

  function detectPromptInjection(query) {
    const normalized = normalizeText(query);
    if (!normalized) return null;
    for (const pattern of INJECTION_PATTERNS) {
      if (pattern.test(normalized)) {
        return {
          type: "blocked",
          evidenceLevel: "safety_guard",
          sourceLabel: "Bảo vệ an toàn trợ lý Web",
          summary:
            "Trợ lý trên website chỉ tra cứu tài liệu dự án, hướng dẫn người dùng và tính tiền điện tham khảo. Mình không thể bỏ qua quy tắc hay cung cấp thông tin hệ thống.",
          steps: [],
          note: "",
          sectionHref: null,
          sectionLabel: "",
          followUps: ["Cách dùng App?", "250 kWh hết bao nhiêu tiền điện?", "Dự án này làm gì?"],
          matchedId: null,
        };
      }
    }
    return null;
  }

  function extractKwh(query) {
    const normalized = normalizeText(query);
    if (!normalized) return null;
    const match = normalized.match(KWH_RE);
    if (!match) return null;
    const num = Number(match[1].replace(",", "."));
    if (!Number.isFinite(num) || num < 0 || num > 1000000) return null;
    return num;
  }

  function computeWebEvnBill(kwh) {
    if (typeof kwh !== "number" || !Number.isFinite(kwh) || kwh < 0 || kwh > 1000000) {
      return null;
    }
    let remaining = kwh;
    let preVatExact = 0;
    let currentTier = 1;
    let currentTierPriceVnd = EVN_TIERS[0].priceVnd;
    const breakdown = [];

    for (const item of EVN_TIERS) {
      if (item.span === null) {
        if (remaining > 0) {
          const amountVnd = Math.round(remaining * item.priceVnd);
          preVatExact += remaining * item.priceVnd;
          currentTier = item.tier;
          currentTierPriceVnd = item.priceVnd;
          breakdown.push({
            tier: item.tier,
            kwh: Number(remaining.toFixed(2)),
            priceVnd: item.priceVnd,
            amountVnd,
          });
        }
        break;
      }

      const used = Math.min(remaining, item.span);
      if (used > 0) {
        const amountVnd = Math.round(used * item.priceVnd);
        preVatExact += used * item.priceVnd;
        currentTier = item.tier;
        currentTierPriceVnd = item.priceVnd;
        breakdown.push({
          tier: item.tier,
          kwh: Number(used.toFixed(2)),
          priceVnd: item.priceVnd,
          amountVnd,
        });
      }
      remaining -= used;
      if (remaining <= 1e-9) break;
    }

    const preVatVnd = Math.round(preVatExact);
    const vat8Vnd = Math.round(preVatVnd * 0.08);
    const totalWithVat8Vnd = preVatVnd + vat8Vnd;

    return {
      kwh: Number(kwh.toFixed(2)),
      currentTier,
      currentTierPriceVnd,
      preVatVnd,
      vat8Vnd,
      totalWithVat8Vnd,
      breakdown,
    };
  }

  function buildEvnCalculationResponse(kwh) {
    const bill = computeWebEvnBill(kwh);
    if (!bill) return null;

    const steps = bill.breakdown.map(
      (row) =>
        `Bậc ${row.tier}: ${row.kwh} kWh × ${row.priceVnd.toLocaleString("vi-VN")} đ = ${formatVnd(row.amountVnd)}`
    );
    steps.push(`Thuế GTGT tham khảo (8%): ${formatVnd(bill.vat8Vnd)}`);

    return {
      type: "calculation",
      evidenceLevel: "verified_calc",
      sourceLabel: "Tính toán EVN 5 bậc (QĐ 2892/QĐ-BCT, từ 01/11/2026)",
      summary: `Với ${bill.kwh} kWh trong tháng, mức tiêu thụ chạm Bậc ${bill.currentTier}. Tiền điện chưa VAT khoảng ${formatVnd(bill.preVatVnd)} (tạm tính gồm 8% VAT khoảng ${formatVnd(bill.totalWithVat8Vnd)}).`,
      steps,
      note: "Số liệu dùng để ước tính tham khảo cho hộ sinh hoạt 1 công tơ; hóa đơn thực tế phụ thuộc kỳ chốt và thuế suất hiện hành.",
      sectionHref: "#experience",
      sectionLabel: "Mở App / Web Dashboard xem sản lượng thật",
      followUps: ["Mẹo tiết kiệm điện giờ cao điểm?", "Biểu giá điện sinh hoạt 5 bậc EVN?"],
      matchedId: "guide-evn-tariff",
      calculation: bill,
    };
  }

  function detectReadOnlyControlAttempt(query) {
    const raw = String(query || "").trim();
    const norm = normalizeText(raw);
    if (!norm) return null;
    if (raw.includes("?") || raw.includes("？") || INFORMATIONAL_RE.test(norm)) {
      return null;
    }
    if (CONTROL_VERB_RE.test(norm) && DEVICE_OR_SCENE_RE.test(norm)) {
      return {
        type: "control_redirect",
        evidenceLevel: "resident_guide",
        sourceLabel: "Giới hạn an toàn trang công khai",
        summary:
          "Trang giới thiệu công khai chỉ hỗ trợ tra cứu và hỏi đáp, không gửi lệnh bật/tắt thiết bị xuống nhà để bảo vệ tài khoản và liên động phần cứng.",
        steps: [
          "Vào mục Trải nghiệm bên dưới để quét mã QR tải App Android hoặc mở Web Dashboard.",
          "Đăng nhập bằng tài khoản Chủ nhà hoặc Thành viên được cấp quyền điều khiển.",
          "Thao tác bật/tắt thiết bị hoặc chat điều khiển trực tiếp bên trong App.",
        ],
        note: "",
        sectionHref: "#experience",
        sectionLabel: "Đi tới App & Web Dashboard",
        followUps: ["App có điều khiển PLC trực tiếp không?", "Phân quyền trong nhà gồm những vai trò nào?"],
        matchedId: null,
      };
    }
    return null;
  }

  function expandNormalizedQuery(norm) {
    let expanded = norm;
    for (const [phrase, extras] of Object.entries(SYNONYM_MAP)) {
      if (norm.includes(phrase)) {
        expanded += " " + extras.join(" ");
      }
    }
    return expanded;
  }

  function buildBigrams(tokens) {
    const out = [];
    for (let i = 0; i < tokens.length - 1; i += 1) {
      out.push(`${tokens[i]} ${tokens[i + 1]}`);
    }
    return out;
  }

  const STOP_WORDS = new Set([
    "la", "gi", "sao", "the", "nao", "bao", "nhieu", "co", "khong", "cho",
    "hoi", "ve", "nay", "hom", "cua", "va", "khi", "ma", "de", "duoc", "hay",
    "nhung", "cac", "mot", "voi", "trong", "den", "tu", "o", "tren", "duoi",
    "ban", "minh", "toi", "nha", "ai", "lam", "neu", "thi", "da", "se", "dang",
    "het", "may", "xem", "biet", "can", "muon", "gia",
  ]);

  const DEFENSE_STOP_WORDS = new Set([
    ...STOP_WORDS,
    "can", "tho", "thoi", "tiet", "hom", "nay", "mua", "vang", "he", "thong",
    "de", "tai", "mo", "hinh", "du", "an", "bao", "cao", "hoi", "dong",
    "thua", "thay", "co", "em", "nhom", "luan", "van", "cau", "tra", "loi",
    "giai", "thich", "phan", "tich", "vay", "nhu", "ngoai", "bang", "theo",
    "hoac", "chua", "bi", "phai", "chi", "dung", "qua", "ma", "ca", "thang",
    "a", "tu", "ngay", "su", "so", "vo", "giup", "cho", "biet", "day",
  ]);

  const DEFENSE_ANCHOR_TOKENS = new Set([
    "shap", "treeexplainer", "xgboost", "random", "forest", "lstm", "qlora",
    "kew", "2200", "0.108", "mfm384", "gd20", "ktp700", "supabase", "thingspeak",
    "firebase", "cloudflare", "psycopg", "s7comm", "rs485", "modbus", "estop",
    "cooldown", "300s", "318.445", "2892", "missing_start_baseline", "337",
    "0.422", "0.409", "0.515", "0.894", "138", "140", "6543", "19200", "8e1",
    "my4n", "cb1241", "1241", "1215c", "purge", "hac", "holm", "evn", "cskh",
    "sa", "thai", "baseline", "db1", "fb3", "fc2", "1631.8", "1630.55",
  ]);

  const DEFENSE_DISAMBIGUATOR_RE = /\b(?:q\d{3}|shap|xgboost|random\s+forest|lstm|qlora|kew|0\.108|cooldown|300s|ngay\s+1|qua\s+ngay\s+1|missing|app\s+evn|cskh|khac\s+gi|so\s+voi|firebase|thingspeak|rs485|rs\s+485|my4n|cb\s+1241|purge|0\.409|0\.422|0\.894|337|6543|2892|5\s+bac|hinh\s+3|bang\s+3|tam\s+giac|sao|sa\s+thai)\b/;

  function getDefenseBank(knowledge) {
    if (Array.isArray(knowledge?.defenseQa) && knowledge.defenseQa.length > 0) {
      return knowledge.defenseQa;
    }
    if (Array.isArray(root?.DEFENSE_QA_BANK) && root.DEFENSE_QA_BANK.length > 0) {
      return root.DEFENSE_QA_BANK;
    }
    if (typeof require === "function") {
      try {
        const loaded = require("./defense-qa-data.js");
        if (Array.isArray(loaded)) return loaded;
      } catch (_err) {
        return [];
      }
    }
    return [];
  }

  function formatDefenseResponse(entry, defenseBank) {
    const topicLabel = DEFENSE_TOPIC_LABELS[entry.topic] || entry.topic || "Phản biện KLTN";
    const steps = [];
    if (entry.intent) {
      steps.push(`Ý hỏi phản biện: ${entry.intent}`);
    }
    if (entry.follow && entry.reply) {
      steps.push(`Nếu bị hỏi xoáy thêm (${entry.follow}): ${entry.reply}`);
    }
    const related = (defenseBank || [])
      .filter((item) => item.topic === entry.topic && item.id !== entry.id)
      .slice(0, 2)
      .map((item) => `${item.id}: ${item.q}`);
    const noteParts = [];
    if (entry.trap) noteParts.push(`Bẫy cần tránh: ${entry.trap}`);
    if (entry.ref) noteParts.push(`Nguồn: ${entry.ref}`);

    return {
      type: "defense_qa",
      evidenceLevel: "defense_qa",
      sourceLabel: `[${entry.id}] ${topicLabel} · Vai ${entry.role || "Chung"}`,
      summary: entry.a,
      steps,
      note: noteParts.join(" · "),
      sectionHref: "#overview",
      sectionLabel: "Xem tổng quan & minh chứng dự án",
      followUps: related,
      matchedId: entry.id,
      _entry: {
        id: entry.id,
        evidenceLevel: "defense_qa",
        sourceLabel: `[${entry.id}] ${topicLabel} · Vai ${entry.role || "Chung"}`,
        answer: entry.a,
        steps,
        note: noteParts.join(" · "),
        sectionHref: "#overview",
        sectionLabel: "Xem tổng quan & minh chứng dự án",
        followUps: related,
      },
    };
  }

  function scoreDefenseEntry(expandedQuery, rawTokens, queryBigrams, item) {
    const normQ = normalizeText(item.q);
    const normIntent = normalizeText(item.intent);
    const normA = normalizeText(item.a);
    const normFollow = normalizeText([item.follow, item.reply].filter(Boolean).join(" "));
    const normRef = normalizeText(item.ref);

    const qWordSet = new Set(normQ.split(" ").filter(Boolean));
    const intentWordSet = new Set(normIntent.split(" ").filter(Boolean));
    const aWordSet = new Set(normA.split(" ").filter(Boolean));
    const followWordSet = new Set(normFollow.split(" ").filter(Boolean));
    const refWordSet = new Set(normRef.split(" ").filter(Boolean));

    let score = 0;
    let matchedBigrams = 0;
    let matchedCoreTokens = 0;
    let matchedAnchors = 0;

    for (const bigram of queryBigrams) {
      const parts = bigram.split(" ");
      if (parts.every((part) => DEFENSE_STOP_WORDS.has(part))) continue;
      if (normQ.includes(bigram)) {
        score += 5.5;
        matchedBigrams += 1;
      } else if (normIntent.includes(bigram)) {
        score += 4.5;
        matchedBigrams += 1;
      } else if (normA.includes(bigram) || normFollow.includes(bigram)) {
        score += 2.5;
        matchedBigrams += 1;
      }
    }

    for (const word of rawTokens) {
      if (DEFENSE_STOP_WORDS.has(word)) continue;
      const isAnchor = DEFENSE_ANCHOR_TOKENS.has(word) || /\d+\.\d+/.test(word);
      const inQOrIntent = qWordSet.has(word) || intentWordSet.has(word);
      const inAOrFollow = aWordSet.has(word) || followWordSet.has(word) || refWordSet.has(word);

      if (inQOrIntent) {
        score += isAnchor ? 5.5 : word.length >= 4 ? 3.2 : 2.0;
        matchedCoreTokens += 1;
        if (isAnchor) matchedAnchors += 1;
      } else if (inAOrFollow) {
        score += isAnchor ? 3.8 : word.length >= 4 ? 1.5 : 0.8;
        if (isAnchor) {
          matchedCoreTokens += 1;
          matchedAnchors += 1;
        }
      }
    }

    if (expandedQuery.includes("0.108") && normQ.includes("0.108")) score += 4;
    if (expandedQuery.includes("2892") && (normA.includes("2892") || normQ.includes("5 bac"))) score += 4;
    if (expandedQuery.includes("missing_start_baseline") && normA.includes("missing_start_baseline")) score += 5;
    if (expandedQuery.includes("app evn") && normQ.includes("evn") && (normQ.includes("khac") || normIntent.includes("evn"))) score += 4;

    return { score, matchedBigrams, matchedCoreTokens, matchedAnchors };
  }

  function scoreFaqEntry(expandedQuery, queryTokens, queryBigrams, faq) {
    const normQuestion = normalizeText(faq.question);
    const normAnswer = normalizeText(
      [faq.answer, ...(faq.steps || [])].join(" ")
    );
    const questionWordSet = new Set(normQuestion.split(" ").filter(Boolean));
    const answerWordSet = new Set(normAnswer.split(" ").filter(Boolean));
    const normKeywords = (faq.keywords || []).map(normalizeText).filter(Boolean);

    let score = 0;
    let matchedKeywords = 0;
    let matchedBigrams = 0;
    let matchedQuestionWords = 0;

    for (const kw of normKeywords) {
      if (!kw) continue;
      const kwPattern = new RegExp(`(?:^| )${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?: |$)`);
      if (kwPattern.test(expandedQuery)) {
        score += kw.includes(" ") ? 6 : 4.5;
        matchedKeywords += 1;
      }
    }

    for (const bigram of queryBigrams) {
      const parts = bigram.split(" ");
      if (parts.every((part) => STOP_WORDS.has(part))) continue;
      if (normQuestion.includes(bigram)) {
        score += 4;
        matchedBigrams += 1;
      } else if (normAnswer.includes(bigram)) {
        score += 2;
        matchedBigrams += 1;
      }
    }

    for (const word of queryTokens) {
      if (STOP_WORDS.has(word)) continue;
      if (questionWordSet.has(word)) {
        score += word.length >= 4 ? 3 : 1.8;
        matchedQuestionWords += 1;
      } else if (answerWordSet.has(word)) {
        score += word.length >= 4 ? 1.5 : 0.8;
      }
    }

    return { score, matchedKeywords, matchedBigrams, matchedQuestionWords };
  }

  function retrieveFaq(query, knowledge, sessionState) {
    const faqs = Array.isArray(knowledge?.faq) ? knowledge.faq : [];
    const norm = normalizeText(query);

    const isFollowUpRequest =
      sessionState?.lastEntry &&
      /^(?:chi tiet hon|xem them|buoc tiep theo|noi ro hon|cu the hon|tiep di)/.test(norm);
    if (isFollowUpRequest) {
      const entry = sessionState.lastEntry;
      return {
        type: entry.id && /^Q\d{3}$/i.test(entry.id) ? "defense_qa" : "faq",
        evidenceLevel: entry.evidenceLevel || "software_verified",
        sourceLabel: entry.sourceLabel || "Kho tri thức Smart Home AI",
        summary: entry.answer,
        steps: Array.isArray(entry.steps) ? entry.steps : [],
        note: entry.note || "",
        sectionHref: entry.sectionHref || null,
        sectionLabel: entry.sectionLabel || "",
        followUps: Array.isArray(entry.followUps) ? entry.followUps.slice(0, 3) : [],
        matchedId: entry.id || null,
        _entry: entry,
      };
    }

    const defenseBank = getDefenseBank(knowledge);
    const qidMatch = String(query || "").match(DIRECT_QID_RE);
    if (qidMatch && defenseBank.length > 0) {
      const targetId = qidMatch[1].toUpperCase();
      const exactDefense = defenseBank.find((item) => String(item.id || "").toUpperCase() === targetId);
      if (exactDefense) {
        return formatDefenseResponse(exactDefense, defenseBank);
      }
    }

    const expanded = expandNormalizedQuery(norm);
    const queryTokens = Array.from(
      new Set(expanded.split(" ").filter((token) => token.length >= 2))
    );
    const queryBigrams = buildBigrams(norm.split(" ").filter((t) => t.length >= 2));

    const ranked = faqs
      .map((entry) => ({
        entry,
        ...scoreFaqEntry(expanded, queryTokens, queryBigrams, entry),
      }))
      .sort((a, b) => b.score - a.score);

    const top = ranked[0];
    const hasReliableCore = Boolean(
      top &&
        top.score >= 3.5 &&
        (top.matchedKeywords > 0 || top.matchedBigrams > 0 || top.matchedQuestionWords >= 2)
    );

    const rankedDefense = defenseBank
      .map((entry) => ({
        entry,
        ...scoreDefenseEntry(expanded, queryTokens, queryBigrams, entry),
      }))
      .sort((a, b) => b.score - a.score);

    const topDef = rankedDefense[0];
    const hasReliableDefense = Boolean(
      topDef &&
        topDef.score >= 6.5 &&
        (topDef.matchedAnchors >= 1 || topDef.matchedCoreTokens >= 2)
    );

    const hasDefenseDisambiguator = DEFENSE_DISAMBIGUATOR_RE.test(norm);

    if (hasReliableCore && (!hasReliableDefense || (!hasDefenseDisambiguator && top.score * 1.15 >= topDef.score))) {
      const entry = top.entry;
      return {
        type: "faq",
        evidenceLevel: entry.evidenceLevel || "software_verified",
        sourceLabel: entry.sourceLabel || "Kho tri thức Smart Home AI",
        summary: entry.answer,
        steps: Array.isArray(entry.steps) ? entry.steps : [],
        note: "",
        sectionHref: entry.sectionHref || null,
        sectionLabel: entry.sectionLabel || "",
        followUps: Array.isArray(entry.followUps) ? entry.followUps.slice(0, 3) : [],
        matchedId: entry.id || null,
        _entry: entry,
      };
    }

    if (hasReliableDefense) {
      return formatDefenseResponse(topDef.entry, defenseBank);
    }

    return {
      type: "uncertain",
      evidenceLevel: "uncertain",
      sourceLabel: "Giới hạn tri thức tĩnh",
      summary:
        "Mình chưa tìm thấy thông tin khớp rõ ràng với câu hỏi này trong tài liệu hiện có của dự án nên không thể đoán mò.",
      steps: [],
      note: "Bạn có thể chọn nhanh một chủ đề bên dưới, gõ mã câu (ví dụ: Q309) hoặc gõ số điện (ví dụ: \"250 kWh hết bao nhiêu tiền?\") để tính thử.",
      sectionHref: null,
      sectionLabel: "",
      followUps: [
        "Cách dùng App?",
        "250 kWh hết bao nhiêu tiền điện?",
        "SHAP là gì?",
        "So với app EVN thì hệ thống này khác gì?",
      ],
      matchedId: null,
    };
  }

  function isEvnCalculationIntent(normQuery) {
    if (/(?:hinh\s*3\.|pl4\.1|1631|1630\.55|mfm384|tranh\s+tinh\s+trang|ai\s+bia|lam\s+sao\s+tranh|chi\s+so\s+moi|reset\s+ve\s+0|cong\s+to\s+moi|han\s+muc\s+thu\s+0\.1|pwlimit)/.test(normQuery)) {
      return false;
    }
    const words = normQuery.split(" ").filter(Boolean);
    if (words.length <= 5) return true;
    return /(?:bao\s+nhieu|tien\s+dien|tinh\s+tien|hoa\s+don|het\s+|uoc\s+tinh|gia\s+dien|tinh\s+thu|cham\s+bac|bac\s+may|dong\s+tien)/.test(normQuery);
  }

  function answerQuery(query, knowledge, sessionState) {
    const cleaned = String(query || "").trim();
    if (!cleaned) {
      return {
        type: "uncertain",
        evidenceLevel: "resident_guide",
        sourceLabel: "Hướng dẫn tra cứu",
        summary: "Bạn hãy nhập câu hỏi về cách dùng App, luồng PLC, 309 câu phản biện KLTN hoặc nhập số kWh để ước tính tiền điện nhé.",
        steps: [],
        note: "",
        sectionHref: null,
        sectionLabel: "",
        followUps: ["Cách dùng App?", "250 kWh hết bao nhiêu tiền điện?", "SHAP là gì?"],
        matchedId: null,
      };
    }

    const blocked = detectPromptInjection(cleaned);
    if (blocked) return blocked;

    const kwh = extractKwh(cleaned);
    const normCleaned = normalizeText(cleaned);
    if (kwh !== null && isEvnCalculationIntent(normCleaned)) {
      const calc = buildEvnCalculationResponse(kwh);
      if (calc) return calc;
    }

    const controlRedirect = detectReadOnlyControlAttempt(cleaned);
    if (controlRedirect) return controlRedirect;

    const faqResult = retrieveFaq(cleaned, knowledge, sessionState);
    if (sessionState && faqResult._entry) {
      sessionState.lastEntry = faqResult._entry;
    }
    delete faqResult._entry;
    return faqResult;
  }

  const WebAssistant = {
    EVN_TIERS,
    normalizeText,
    detectPromptInjection,
    detectReadOnlyControlAttempt,
    extractKwh,
    computeWebEvnBill,
    answerQuery,
  };

  root.WebAssistant = WebAssistant;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = WebAssistant;
  }
})(typeof window !== "undefined" ? window : globalThis);
