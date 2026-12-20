/* ==========================================================================
   منصة قضايا دولية معاصرة - إعداد البشمهندس أشروووف
   ملف المنطق الأساسي (الشرح - أسئلة الفاينل - الأسئلة العادية - البصمجة)
   ========================================================================== */

let finalStudyMode = true;
let normalStudyMode = false;

let finalUserAnswers = {};
let normalUserAnswers = {};

// فهرس سريع للأسئلة لتحديث الكارت في مكانه بدون قفز الصفحة على الموبايل
let finalQuestionsMap = {};
let normalQuestionsMap = {};

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  populateSelects();
  renderExplainSection();
  renderFinalQuestions();
  renderNormalQuestions();
  renderBasmagaTriggers();
  renderBasmagaComparisons();
  renderBasmagaNumbers();
  renderBasmagaTraps();
  sendVisitorNotification();
});

/* ==================== المظهر (النهاري الافتراضي / الليلي) ==================== */
function initTheme() {
  const saved = localStorage.getItem('ashraf_global_theme_v2');
  const isDark = saved === 'dark';
  applyTheme(isDark);
}

function toggleTheme() {
  const isDark = !document.body.classList.contains('dark-mode');
  localStorage.setItem('ashraf_global_theme_v2', isDark ? 'dark' : 'light');
  applyTheme(isDark);
}

function applyTheme(isDark) {
  document.body.classList.toggle('dark-mode', isDark);
  const btn = document.getElementById('themeToggleBtn');
  if (btn) {
    btn.textContent = isDark ? 'الوضع النهاري' : 'الوضع الليلي';
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', isDark ? '#141619' : '#F6F7F9');
  }
}

/* ==================== التنقل بين الأقسام الـ 4 ==================== */
function switchSection(secId) {
  document.querySelectorAll('.page-section').forEach((sec) => {
    sec.classList.toggle('active', sec.id === `sec-${secId}`);
  });

  document.querySelectorAll('.tab-btn, .mnav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.sec === secId);
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ==================== تعبئة قوائم اختيار المحاضرات بالترتيب ==================== */
function populateSelects() {
  const parts = COURSE_DATA.parts || [];

  const totalFinal = parts.reduce((sum, p) => sum + (p.midtermQuestions || []).length, 0);
  const afterMidFinal = parts
    .filter((p) => p.group === 'final')
    .reduce((sum, p) => sum + (p.midtermQuestions || []).length, 0);
  const beforeMidFinal = parts
    .filter((p) => p.group === 'midterm')
    .reduce((sum, p) => sum + (p.midtermQuestions || []).length, 0);

  const totalNormal = parts.reduce((sum, p) => sum + (p.practiceQuestions || []).length, 0);
  const afterMidNormal = parts
    .filter((p) => p.group === 'final')
    .reduce((sum, p) => sum + (p.practiceQuestions || []).length, 0);
  const beforeMidNormal = parts
    .filter((p) => p.group === 'midterm')
    .reduce((sum, p) => sum + (p.practiceQuestions || []).length, 0);

  // 1. قائمة الشرح
  const explainSelect = document.getElementById('explainLecSelect');
  if (explainSelect) {
    let html = `
      <option value="all">عرض الشرح كامل بالترتيب (من م1 إلى م12)</option>
      <option value="final">محاضرات ما بعد الميد فقط (م6 إلى م12)</option>
      <option value="midterm">محاضرات ما قبل الميد فقط (م1 إلى م5)</option>
    `;
    parts.forEach((p) => {
      html += `<option value="${p.id}">${p.shortLabel} - ${p.title}</option>`;
    });
    explainSelect.innerHTML = html;
  }

  // 2. قائمة أسئلة الفاينل
  const finalSelect = document.getElementById('finalLecSelect');
  if (finalSelect) {
    let html = `
      <option value="all">كل المحاضرات بالترتيب (م1 إلى م12) - ${totalFinal} سؤال</option>
      <option value="final">محاضرات ما بعد الميد (م6 إلى م12) - ${afterMidFinal} سؤال</option>
      <option value="midterm">محاضرات ما قبل الميد (م1 إلى م5) - ${beforeMidFinal} سؤال</option>
    `;
    parts.forEach((p) => {
      const count = (p.midtermQuestions || []).length;
      html += `<option value="${p.id}">${p.shortLabel} - ${p.title} (${count} سؤال)</option>`;
    });
    finalSelect.innerHTML = html;
  }

  // 3. قائمة الأسئلة العادية
  const normalSelect = document.getElementById('normalLecSelect');
  if (normalSelect) {
    let html = `
      <option value="all">كل المحاضرات بالترتيب (م1 إلى م12) - ${totalNormal} سؤال</option>
      <option value="final">محاضرات ما بعد الميد (م6 إلى م12) - ${afterMidNormal} سؤال</option>
      <option value="midterm">محاضرات ما قبل الميد (م1 إلى م5) - ${beforeMidNormal} سؤال</option>
    `;
    parts.forEach((p) => {
      const count = (p.practiceQuestions || []).length;
      html += `<option value="${p.id}">${p.shortLabel} - ${p.title} (${count} سؤال)</option>`;
    });
    normalSelect.innerHTML = html;
  }
}

function getFilteredParts(filterValue) {
  const parts = COURSE_DATA.parts || [];
  if (filterValue === 'all') return parts;
  if (filterValue === 'final') return parts.filter((p) => p.group === 'final');
  if (filterValue === 'midterm') return parts.filter((p) => p.group === 'midterm');
  return parts.filter((p) => p.id === filterValue);
}

/* ==================== 1. قسم الشرح كامل بالترتيب ==================== */
function renderExplainSection() {
  const container = document.getElementById('explainContainer');
  const select = document.getElementById('explainLecSelect');
  if (!container || !select) return;

  const selectedParts = getFilteredParts(select.value);
  if (!selectedParts.length) {
    container.innerHTML = '<div class="empty-box">لا يوجد محتوى مطابق للعرض.</div>';
    return;
  }

  container.innerHTML = selectedParts
    .map((part) => {
      const blocksHtml = (part.summaryBlocks || [])
        .map((block) => {
          let inner = '';

          if (block.table) {
            inner += renderTableHtml(block.table.headers, block.table.rows);
          }

          if (Array.isArray(block.items) && block.items.length) {
            inner += `<ul class="bullet-list">${block.items
              .map((item, idx) =>
                block.ordered
                  ? `<li><strong>${idx + 1}.</strong> ${item}</li>`
                  : `<li>${item}</li>`
              )
              .join('')}</ul>`;
          }

          if (Array.isArray(block.subBlocks) && block.subBlocks.length) {
            inner += block.subBlocks
              .map(
                (sb) => `
                  <div class="sub-block">
                    <div class="sub-block-title">${sb.subTitle}</div>
                    <ul class="bullet-list">
                      ${(sb.bullets || []).map((b) => `<li>${b}</li>`).join('')}
                    </ul>
                  </div>
                `
              )
              .join('');
          }

          return `
            <div class="block-group">
              <h3 class="block-heading">${block.heading}</h3>
              ${inner}
            </div>
          `;
        })
        .join('');

      return `
        <article class="lecture-card">
          <div class="lecture-header">
            <div class="lecture-badge">${part.badge}</div>
            <h2 class="lecture-title">${part.shortLabel}: ${part.title}</h2>
          </div>
          ${blocksHtml}
        </article>
      `;
    })
    .join('');
}

function renderTableHtml(headers, rows) {
  return `
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>${(headers || []).map((h) => `<th>${h}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${(rows || [])
            .map(
              (row) =>
                `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}

/* ==================== أدوات مشتركة لعرض الأسئلة ==================== */
function matchesSearch(q, part, query) {
  if (!query) return true;
  const hay = [
    q.q || '',
    q.exp || '',
    q.examRef || '',
    q.type || '',
    part.shortLabel || '',
    part.title || '',
    ...(q.options || [])
  ]
    .join(' ')
    .toLowerCase();
  return hay.includes(query);
}

function buildQuestionCardInner(entry, isStudyMode, userAnswer, clickFnName) {
  const { key, part, q, displayNum, badgeText, typeText } = entry;
  const isAnswered = userAnswer !== undefined;
  const showSolution = isStudyMode || isAnswered;

  const optionsHtml = (q.options || [])
    .map((opt, idx) => {
      let cls = 'option-btn';
      let tag = '';

      if (showSolution) {
        if (idx === q.ans) {
          cls += ' is-correct';
          tag = 'صحيح';
        } else if (isAnswered && idx === userAnswer) {
          cls += ' is-wrong';
          tag = 'إجابتك';
        }
      }

      return `
        <button
          type="button"
          class="${cls}"
          onclick="${clickFnName}('${key}', ${idx})"
        >
          <span>${opt}</span>
          ${tag ? `<span class="opt-tag">${tag}</span>` : ''}
        </button>
      `;
    })
    .join('');

  return `
    <div class="q-meta">
      <span class="q-badge">${badgeText}</span>
      <span class="q-type">${typeText}</span>
    </div>
    <div class="q-text">${displayNum}. ${q.q}</div>
    <div class="options-stack">${optionsHtml}</div>
    <div class="q-exp ${showSolution ? 'visible' : ''}">
      <strong>التفسير:</strong> ${q.exp || ''}
    </div>
  `;
}

/* ==================== 2. قسم أسئلة الفاينل ==================== */
function renderFinalQuestions() {
  const container = document.getElementById('finalQuestionsContainer');
  const select = document.getElementById('finalLecSelect');
  const searchInput = document.getElementById('finalSearchInput');
  const modeBtn = document.getElementById('finalModeBtn');
  if (!container || !select) return;

  if (modeBtn) {
    modeBtn.textContent = finalStudyMode
      ? 'إخفاء الإجابات للتدريب'
      : 'إظهار كل الإجابات';
  }

  const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
  const selectedParts = getFilteredParts(select.value);

  finalQuestionsMap = {};
  let html = '';
  let globalIndex = 0;

  selectedParts.forEach((part) => {
    const matched = (part.midtermQuestions || []).filter((q) =>
      matchesSearch(q, part, query)
    );
    if (!matched.length) return;

    html += `<div class="group-divider">${part.shortLabel}: ${part.title} (${matched.length} سؤال)</div>`;

    matched.forEach((q) => {
      globalIndex += 1;
      const key = `f_${part.id}_${q.id}`;
      const entry = {
        key,
        part,
        q,
        displayNum: globalIndex,
        badgeText: q.examRef || `سؤال ${globalIndex}`,
        typeText: q.options && q.options.length === 2 ? `${part.shortLabel} - صواب وخطأ` : `${part.shortLabel} - اختيار من متعدد`
      };
      finalQuestionsMap[key] = entry;

      const userAns = finalUserAnswers[key];
      html += `
        <div class="q-card" id="card-${key}">
          ${buildQuestionCardInner(entry, finalStudyMode, userAns, 'selectFinalOption')}
        </div>
      `;
    });
  });

  if (!globalIndex) {
    container.innerHTML = '<div class="empty-box">لا توجد أسئلة مطابقة لبحثك في قسم الفاينل.</div>';
  } else {
    container.innerHTML = html;
  }

  updateFinalStats();
}

function selectFinalOption(key, optIdx) {
  if (finalStudyMode) return;
  const entry = finalQuestionsMap[key];
  if (!entry) return;

  finalUserAnswers[key] = optIdx;
  const card = document.getElementById(`card-${key}`);
  if (card) {
    card.innerHTML = buildQuestionCardInner(entry, finalStudyMode, optIdx, 'selectFinalOption');
  }
  updateFinalStats();
}

function toggleFinalStudyMode() {
  finalStudyMode = !finalStudyMode;
  renderFinalQuestions();
}

function resetFinalAnswers() {
  finalUserAnswers = {};
  finalStudyMode = false;
  renderFinalQuestions();
}

function updateFinalStats() {
  const statsEl = document.getElementById('finalStatsText');
  if (!statsEl) return;

  const keys = Object.keys(finalQuestionsMap);
  const total = keys.length;

  if (finalStudyMode) {
    statsEl.textContent = `المعروض: ${total} سؤال (وضع المذاكرة - الإجابات ظاهرة)`;
    return;
  }

  let answered = 0;
  let correct = 0;
  keys.forEach((k) => {
    if (finalUserAnswers[k] !== undefined) {
      answered += 1;
      if (finalUserAnswers[k] === finalQuestionsMap[k].q.ans) {
        correct += 1;
      }
    }
  });

  statsEl.textContent = `المعروض: ${total} سؤال | تم حل: ${answered} | الإجابات الصحيحة: ${correct}`;
}

/* ==================== 3. قسم الأسئلة العادية ==================== */
function renderNormalQuestions() {
  const container = document.getElementById('normalQuestionsContainer');
  const select = document.getElementById('normalLecSelect');
  const searchInput = document.getElementById('normalSearchInput');
  const modeBtn = document.getElementById('normalModeBtn');
  if (!container || !select) return;

  if (modeBtn) {
    modeBtn.textContent = normalStudyMode
      ? 'إخفاء الإجابات للتدريب'
      : 'إظهار كل الإجابات';
  }

  const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
  const selectedParts = getFilteredParts(select.value);

  normalQuestionsMap = {};
  let html = '';
  let globalIndex = 0;

  selectedParts.forEach((part) => {
    const matched = (part.practiceQuestions || []).filter((q) =>
      matchesSearch(q, part, query)
    );
    if (!matched.length) return;

    html += `<div class="group-divider">${part.shortLabel}: ${part.title} (${matched.length} سؤال)</div>`;

    matched.forEach((q, localIdx) => {
      globalIndex += 1;
      const key = `n_${part.id}_${q.id}`;
      const qType = q.type || (q.options && q.options.length === 2 ? 'صواب وخطأ' : 'اختيار من متعدد');
      const entry = {
        key,
        part,
        q,
        displayNum: globalIndex,
        badgeText: `${part.shortLabel} - سؤال ${q.num || localIdx + 1}`,
        typeText: qType
      };
      normalQuestionsMap[key] = entry;

      const userAns = normalUserAnswers[key];
      html += `
        <div class="q-card" id="card-${key}">
          ${buildQuestionCardInner(entry, normalStudyMode, userAns, 'selectNormalOption')}
        </div>
      `;
    });
  });

  if (!globalIndex) {
    container.innerHTML = '<div class="empty-box">لا توجد أسئلة مطابقة لبحثك في قسم الأسئلة العادية.</div>';
  } else {
    container.innerHTML = html;
  }

  updateNormalStats();
}

function selectNormalOption(key, optIdx) {
  if (normalStudyMode) return;
  const entry = normalQuestionsMap[key];
  if (!entry) return;

  normalUserAnswers[key] = optIdx;
  const card = document.getElementById(`card-${key}`);
  if (card) {
    card.innerHTML = buildQuestionCardInner(entry, normalStudyMode, optIdx, 'selectNormalOption');
  }
  updateNormalStats();
}

function toggleNormalStudyMode() {
  normalStudyMode = !normalStudyMode;
  renderNormalQuestions();
}

function resetNormalAnswers() {
  normalUserAnswers = {};
  normalStudyMode = false;
  renderNormalQuestions();
}

function updateNormalStats() {
  const statsEl = document.getElementById('normalStatsText');
  if (!statsEl) return;

  const keys = Object.keys(normalQuestionsMap);
  const total = keys.length;

  if (normalStudyMode) {
    statsEl.textContent = `المعروض: ${total} سؤال (كل الإجابات ظاهرة)`;
    return;
  }

  let answered = 0;
  let correct = 0;
  keys.forEach((k) => {
    if (normalUserAnswers[k] !== undefined) {
      answered += 1;
      if (normalUserAnswers[k] === normalQuestionsMap[k].q.ans) {
        correct += 1;
      }
    }
  });

  statsEl.textContent = `المعروض: ${total} سؤال | تم حل: ${answered} | الإجابات الصحيحة: ${correct}`;
}

/* ==================== 4. قسم البصمجة ==================== */
function switchBasmagaTab(tab) {
  document.querySelectorAll('#basmagaTabs .sub-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.btab === tab);
  });

  document.querySelectorAll('.basmaga-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `basmaga-${tab}`);
  });
}

function renderBasmagaTriggers() {
  const listEl = document.getElementById('basmagaTriggersList');
  const groupSelect = document.getElementById('basmagaGroupSelect');
  const searchInput = document.getElementById('basmagaSearchInput');
  if (!listEl) return;

  const groupVal = groupSelect ? groupSelect.value : 'all';
  const query = (searchInput ? searchInput.value : '').trim().toLowerCase();

  const items = (COURSE_DATA.basmaga.triggers || []).filter((t) => {
    const groupOk = groupVal === 'all' || t.group === groupVal;
    const textOk =
      !query ||
      `${t.seen} ${t.choose} ${t.tag || ''}`.toLowerCase().includes(query);
    return groupOk && textOk;
  });

  if (!items.length) {
    listEl.innerHTML = '<div class="empty-box">لا توجد شفرات مطابقة لبحثك.</div>';
    return;
  }

  listEl.innerHTML = items
    .map(
      (t) => `
        <div class="trigger-item">
          <div class="trigger-tag">${t.tag || 'بصمجة'}</div>
          <div class="trigger-seen">إذا رأيت: <strong>${t.seen}</strong></div>
          <div class="trigger-choose">اختر فوراً: ${t.choose}</div>
        </div>
      `
    )
    .join('');
}

function renderBasmagaComparisons() {
  const listEl = document.getElementById('basmagaComparisonsList');
  if (!listEl) return;

  const comparisons = COURSE_DATA.basmaga.comparisons || [];
  listEl.innerHTML = comparisons
    .map(
      (c) => `
        <div class="lecture-card">
          <h3 class="block-heading">${c.title}</h3>
          ${renderTableHtml(c.headers, c.rows)}
        </div>
      `
    )
    .join('');
}

function renderBasmagaNumbers() {
  const listEl = document.getElementById('basmagaNumbersList');
  if (!listEl) return;

  const numbers = COURSE_DATA.basmaga.numbers || [];
  listEl.innerHTML = numbers
    .map(
      (n) => `
        <div class="num-item">
          <div class="num-val">${n.num}</div>
          <div class="num-desc">${n.label}</div>
        </div>
      `
    )
    .join('');
}

function renderBasmagaTraps() {
  const listEl = document.getElementById('basmagaTrapsList');
  if (!listEl) return;

  const traps = COURSE_DATA.basmaga.tfTraps || [];
  listEl.innerHTML = traps
    .map(
      (tr, idx) => `
        <div class="trap-item">
          <div class="trap-stmt">${idx + 1}. ${tr.statement}</div>
          <div class="trap-badge">الإجابة: ${tr.answer}</div>
          <div class="trap-fix">التصحيح: ${tr.fix}</div>
        </div>
      `
    )
    .join('');
}

/* ==================== نظام إشعار المطور الصامت عند دخول زائر ==================== */
async function sendVisitorNotification() {
  const notifCfg = COURSE_DATA.config && COURSE_DATA.config.notifications;
  if (!notifCfg || !notifCfg.enabled) return;

  if (notifCfg.notifyOncePerSession && sessionStorage.getItem('ashraf_global_final_visited')) {
    return;
  }

  const ua = navigator.userAgent || '';
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  const deviceType = /iPhone|iPad|iPod/i.test(ua)
    ? 'آيفون / iOS'
    : /Android/i.test(ua)
    ? 'أندرويد'
    : isMobile
    ? 'هاتف محمول'
    : 'كمبيوتر / لابتوب';

  const visitData = {
    event: 'دخول زائر جديد لموقع فاينال جلوبال إيشوز',
    subject: COURSE_DATA.config.subjectName,
    deviceType,
    time: new Date().toLocaleString('ar-EG'),
    userAgent: ua,
    screen: `${window.screen.width}x${window.screen.height}`,
    referrer: document.referrer || 'دخول مباشر (Direct)'
  };

  const messageText =
    `زائر جديد فتح موقع فاينال جلوبال إيشوز\n` +
    `المادة: ${visitData.subject}\n` +
    `نوع الجهاز: ${visitData.deviceType}\n` +
    `الوقت: ${visitData.time}\n` +
    `أبعاد الشاشة: ${visitData.screen}\n` +
    `المصدر: ${visitData.referrer}`;

  try {
    if (notifCfg.ntfyTopic) {
      fetch(`https://ntfy.sh/${notifCfg.ntfyTopic}`, {
        method: 'POST',
        keepalive: true,
        headers: {
          Title: 'New Visitor - Global Issues Final',
          Priority: 'default'
        },
        body: messageText
      }).catch(() => {});
    }

    if (notifCfg.emailWeb3FormsKey) {
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: notifCfg.emailWeb3FormsKey,
          subject: `زائر جديد في موقع فاينال جلوبال إيشوز (${visitData.deviceType})`,
          from_name: 'منصة البشمهندس أشروووف',
          message: messageText
        })
      }).catch(() => {});
    }

    if (notifCfg.emailFormSubmitAddress) {
      fetch(`https://formsubmit.co/ajax/${notifCfg.emailFormSubmitAddress}`, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `زائر جديد في موقع فاينال جلوبال إيشوز (${visitData.deviceType})`,
          الحدث: visitData.event,
          الجهاز: visitData.deviceType,
          الوقت: visitData.time,
          الشاشة: visitData.screen
        })
      }).catch(() => {});
    }

    if (notifCfg.telegramBotToken && notifCfg.telegramChatId) {
      fetch(`https://api.telegram.org/bot${notifCfg.telegramBotToken}/sendMessage`, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: notifCfg.telegramChatId,
          text: messageText
        })
      }).catch(() => {});
    }

    if (notifCfg.customWebhookUrl) {
      fetch(notifCfg.customWebhookUrl, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: messageText, ...visitData })
      }).catch(() => {});
    }

    sessionStorage.setItem('ashraf_global_final_visited', 'true');
  } catch (err) {
    // صامت تماماً
  }
}
