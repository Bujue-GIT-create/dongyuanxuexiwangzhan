/* ============================================================
 * study.js —— 学习引擎（借鉴"流程驱动"思路，接到原有页面之上）
 * 功能：间隔重复 SRS / 错题本 + 四类归因 / 每日三步环 /
 *       12 周热力图 / 五维雷达 / 成就 / 深浅主题
 * 原则：不新增导航页，不替换原有流程，只在原页面上叠加增强
 * ============================================================ */

/* ---------- 主题 ---------- */
(function initTheme() {
    try {
        var t = localStorage.getItem('cet_theme') || 'light';
        document.documentElement.setAttribute('data-theme', t);
    } catch (e) {}
})();

function toggleTheme() {
    var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    var next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('cet_theme', next); } catch (e) {}
    var btn = document.getElementById('themeToggle');
    if (btn) btn.textContent = next === 'dark' ? '☀️' : '🌙';
    if (typeof renderProgressExtras === 'function') {
        var page = document.getElementById('page-progress');
        if (page && page.classList.contains('active')) renderProgressExtras();
    }
}

/* ---------- 日期工具（本地时区，避免 toISOString 的 UTC 偏差） ---------- */
function dayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function addDays(n) {
    var d = new Date();
    d.setDate(d.getDate() + n);
    return d;
}
function shiftDay(key, n) {
    var p = key.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    d.setDate(d.getDate() + n);
    return dayKey(d);
}

/* ---------- 每日步骤（6 步，对应原有页面，不新增页面） ---------- */
var DAILY_STEPS = [
    { k: 'assess',    label: '定向',   page: 'assess' },
    { k: 'words',     label: '单词',   page: 'words' },
    { k: 'quiz',      label: '刷题',   page: 'quiz' },
    { k: 'listening', label: '听力',   page: 'listening' },
    { k: 'exam',      label: '模考',   page: 'exam' },
    { k: 'review',    label: '复盘',   page: 'progress' }
];

function getDailySteps() {
    if (typeof loadData !== 'function') return {};
    return loadData('dailySteps', {}) || {};
}
function markDailyStep(k) {
    if (!k) return;
    var all = getDailySteps();
    var key = dayKey();
    if (!all[key]) all[key] = [];
    if (all[key].indexOf(k) < 0) {
        all[key].push(k);
        if (typeof saveData === 'function') saveData('dailySteps', all);
        var home = document.getElementById('page-home');
        if (home && home.classList.contains('active') && typeof renderTodayPanel === 'function') {
            renderTodayPanel();
        }
    }
}
function doneToday() { return getDailySteps()[dayKey()] || []; }
function streakDays() {
    var all = getDailySteps(), n = 0, key = dayKey(), d = new Date();
    if (!(all[key] && all[key].length)) { d.setDate(d.getDate() - 1); key = dayKey(d); }
    for (var i = 0; i < 400; i++) {
        if (all[key] && all[key].length) { n++; d.setDate(d.getDate() - 1); key = dayKey(d); }
        else break;
    }
    return n;
}

/* ---------- 间隔重复 SRS（1-3-7-14-30，带难度系数） ---------- */
var SRS_STEPS = [1, 3, 7, 14, 30];
function getSrs() { return (typeof loadData === 'function' ? loadData('srsCards', {}) : {}) || {}; }
function saveSrs(cards) { if (typeof saveData === 'function') saveData('srsCards', cards); }

function srsMark(word, status) {
    if (!word || !word.en) return;
    var cards = getSrs();
    var c = cards[word.en] || { step: 0, ease: 2.5, lapses: 0 };
    var q = status === 'known' ? 3 : (status === 'fuzzy' ? 2 : 0);
    if (q >= 2) {
        c.step = Math.min((c.step || 0) + 1, SRS_STEPS.length - 1);
        c.ease = Math.max(1.3, Math.min(2.8, (c.ease || 2.5) + (q === 3 ? 0.1 : -0.05)));
    } else {
        c.step = 0;
        c.lapses = (c.lapses || 0) + 1;
        c.ease = Math.max(1.3, (c.ease || 2.5) - 0.2);
    }
    var interval = Math.max(1, Math.round(SRS_STEPS[c.step] * (c.ease || 2.5) / 2.5));
    c.interval = interval;
    c.due = dayKey(addDays(interval));
    c.last = dayKey();
    c.cn = word.cn || c.cn || '';
    cards[word.en] = c;
    saveSrs(cards);
    renderSrsBar();
}

function dueWordCards() {
    var cards = getSrs(), today = dayKey(), list = [];
    Object.keys(cards).forEach(function (en) {
        var c = cards[en];
        if (!c.due || c.due <= today) list.push({ en: en, cn: c.cn || '' });
    });
    return list;
}

function renderSrsBar() {
    var bar = document.getElementById('srsBar');
    if (!bar) return;
    var due = dueWordCards().length;
    var total = Object.keys(getSrs()).length;
    if (!total) {
        bar.innerHTML = '<span class="srs-hint">💡 用下面的「认识 / 模糊 / 不认识」标记单词，系统会自动按 1-3-7-14-30 天安排复习。</span>';
        return;
    }
    bar.innerHTML = '<span class="srs-hint">📅 已进入记忆计划 <b>' + total + '</b> 词 · 今天待复习 <b>' + due + '</b> 词</span>' +
        (due > 0 ? '<button class="btn btn-primary btn-sm" onclick="startSrsReview()">开始今日复习 →</button>' : '<span class="srs-done">✅ 今日复习已完成</span>');
}

function findWordObj(en) {
    var banks = [];
    if (typeof cet4Words !== 'undefined') banks.push(cet4Words);
    if (typeof cet6Words !== 'undefined') banks.push(cet6Words);
    if (typeof cet4SyllabusWords !== 'undefined') banks.push(cet4SyllabusWords);
    if (typeof cet6SyllabusWords !== 'undefined') banks.push(cet6SyllabusWords);
    if (typeof cet4FullWords !== 'undefined') banks.push(cet4FullWords);
    if (typeof cet6FullWords !== 'undefined') banks.push(cet6FullWords);
    for (var i = 0; i < banks.length; i++) {
        var arr = banks[i];
        if (!arr || !arr.length) continue;
        for (var j = 0; j < arr.length; j++) {
            if (arr[j] && arr[j].en === en) return arr[j];
        }
    }
    return null;
}

/* 唯一复习入口：打开背单词页的复习面板，由它按记忆计划安排今日复习。
   不再临时替换 currentWordList，避免把词库进度和复习范围搅在一起。 */
function startSrsReview() {
    if (typeof openWordReview === 'function') {
        var page = document.getElementById('page-words');
        if (typeof showPage === 'function' && (!page || !page.classList.contains('active'))) showPage('words');
        if (typeof switchWordMode === 'function') switchWordMode('flash');
        openWordReview();
        var s = (typeof srsPlanStats === 'function') ? srsPlanStats() : { today: [] };
        if (s.today && s.today.length) {
            if (typeof startWordReview === 'function') startWordReview('cards');
        } else {
            if (typeof showToast === 'function') showToast('今天没有到期的单词，可以在下面自由练习');
        }
        return;
    }
    var due = dueWordCards();
    if (!due.length) { if (typeof showToast === 'function') showToast('今天没有待复习的单词'); return; }
    var list = [];
    due.forEach(function (d) {
        var w = findWordObj(d.en);
        list.push(w || { en: d.en, cn: d.cn || '', phonetic: '', example: '' });
    });
    currentWordList = list;
    currentWordIndex = 0;
    if (typeof showWord === 'function') showWord();
    markDailyStep('review');
}

/* ---------- 错题本 + 四类归因 ---------- */
var MISTAKE_REASONS = [
    { k: 'concept',    name: '概念', tip: '单词/语法点不认识' },
    { k: 'logic',      name: '逻辑', tip: '看懂了但推理错' },
    { k: 'memory',     name: '记忆', tip: '学过但想不起来' },
    { k: 'expression', name: '表达', tip: '意思懂但写/译不出' }
];

function getMistakes() { return (typeof loadData === 'function' ? loadData('mistakes', []) : []) || []; }
function saveMistakes(list) { if (typeof saveData === 'function') saveData('mistakes', list); }

function recordMistake(info) {
    if (!info || !info.stem) return null;
    var list = getMistakes();
    var hit = null;
    for (var i = 0; i < list.length; i++) {
        if (list[i].stem === info.stem) { hit = list[i]; break; }
    }
    if (hit) {
        hit.wrongCount = (hit.wrongCount || 1) + 1;
        hit.lastWrong = dayKey();
    } else {
        hit = {
            id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            stem: info.stem, options: info.options || [], answer: info.answer,
            chosen: info.chosen, source: info.source || '', kp: info.kp || '',
            reason: '', at: dayKey(), lastWrong: dayKey(), wrongCount: 1, mastered: false
        };
        list.push(hit);
    }
    saveMistakes(list);
    return hit.id;
}

function reasonChipsHTML(id) {
    return '<div class="reason-box" id="reason-' + id + '"><div class="reason-title">这笔错在哪？（点一个，便于复盘）</div>' +
        '<div class="reason-chips">' +
        MISTAKE_REASONS.map(function (r) {
            return '<button class="reason-chip" onclick="setMistakeReason(\'' + id + '\',\'' + r.k + '\')">' +
                r.name + '<span>' + r.tip + '</span></button>';
        }).join('') + '</div></div>';
}

function setMistakeReason(id, reason) {
    var list = getMistakes();
    list.forEach(function (m) { if (m.id === id) m.reason = reason; });
    saveMistakes(list);
    var box = document.getElementById('reason-' + id);
    if (box) {
        var name = (MISTAKE_REASONS.filter(function (r) { return r.k === reason; })[0] || {}).name || reason;
        box.innerHTML = '<div class="reason-done">✅ 已归因：' + name + '（可在「学习进度 → 错题本」查看）</div>';
    }
    if (typeof showToast === 'function') showToast('已记入错题本 · 归因：' + reason);
}

function toggleMistakeMastered(id) {
    var list = getMistakes();
    list.forEach(function (m) { if (m.id === id) m.mastered = !m.mastered; });
    saveMistakes(list);
    renderProgressExtras();
}

/* ---------- 首页：今日面板 ---------- */
function renderTodayPanel() {
    var box = document.getElementById('todayPanel');
    if (!box) return;
    var done = doneToday();
    var due = dueWordCards().length;
    var mistakes = getMistakes().filter(function (m) { return !m.mastered; }).length;
    var streak = streakDays();

    var r = 62, C = 2 * Math.PI * r, seg = C / DAILY_STEPS.length;
    var arcs = DAILY_STEPS.map(function (s, i) {
        var on = done.indexOf(s.k) >= 0;
        return '<circle class="ring-seg' + (on ? ' done' : '') + '" cx="80" cy="80" r="' + r + '"' +
            ' stroke-dasharray="' + (seg - 7) + ' ' + (C - seg + 7) + '"' +
            ' stroke-dashoffset="' + (-i * seg) + '"' +
            ' onclick="showPage(\'' + s.page + '\')"><title>' + s.label + '</title></circle>';
    }).join('');

    var tips = [];
    if (due > 0) tips.push({ t: '复习 ' + due + ' 个到期单词', d: '按 1-3-7-14-30 天节奏，趁热打铁', p: 'words', b: '去复习' });
    if (mistakes > 0) tips.push({ t: '消化 ' + mistakes + ' 道错题', d: '错题本里有归因记录，重做一遍', p: 'progress', b: '看错题' });
    if (done.length === 0) tips.push({ t: '今天还没开始', d: '从 10 个单词热身，5 分钟就够', p: 'words', b: '开始' });
    if (tips.length < 2) tips.push({ t: '刷一套真题阅读', d: '限时训练，做完立刻看解析', p: 'quiz', b: '去刷题' });
    if (tips.length < 3) tips.push({ t: '精听一段听力', d: '先盲听，再对照原文跟读', p: 'listening', b: '去听力' });

    box.innerHTML = '<div class="card today-card">' +
        '<div class="today-top">' +
            '<div class="ring-wrap">' + '<svg viewBox="0 0 160 160" class="ring-svg">' + arcs + '</svg>' +
                '<div class="ring-ctr"><b>' + done.length + '<i>/6</i></b><span>今日进度</span></div>' +
            '</div>' +
            '<div class="today-info">' +
                '<h3>今日学习</h3>' +
                '<p class="today-sub">按顺序点亮外圈 6 步：定向 → 单词 → 刷题 → 听力 → 模考 → 复盘。点圆环任意一段可直达。</p>' +
                '<div class="today-chips">' +
                    '<span class="mini-chip">🔥 连续 ' + streak + ' 天</span>' +
                    '<span class="mini-chip">📅 待复习 ' + due + ' 词</span>' +
                    '<span class="mini-chip">📕 错题 ' + mistakes + '</span>' +
                '</div>' +
            '</div>' +
        '</div>' +
        '<div class="today-grid">' +
            tips.slice(0, 3).map(function (x) {
                return '<div class="today-tip" onclick="showPage(\'' + x.p + '\')">' +
                    '<div class="today-tip-t">' + x.t + '</div>' +
                    '<div class="today-tip-d">' + x.d + '</div>' +
                    '<div class="today-tip-b">' + x.b + ' →</div></div>';
            }).join('') +
        '</div>' +
    '</div>';
}

/* ---------- 学习进度：热力图 / 雷达 / 成就 / 错题本 ---------- */
function radarData() {
    var wordProgress = (typeof loadData === 'function' ? loadData('wordProgress', {}) : {}) || {};
    var known = Object.keys(wordProgress).filter(function (k) { return wordProgress[k] === 'known'; }).length;
    var records = (typeof loadData === 'function' ? loadData('quizRecord', []) : []) || [];
    var correct = records.filter(function (r) { return r.correct === true; }).length;
    var acc = records.length ? correct / records.length : 0;
    var days = getDailySteps();
    var listenDays = 0, quizDays = 0;
    Object.keys(days).forEach(function (k) {
        if (days[k].indexOf('listening') >= 0) listenDays++;
        if (days[k].indexOf('quiz') >= 0) quizDays++;
    });
    var score = (typeof loadData === 'function' ? loadData('assessmentScore', null) : null);
    var base = score === null ? 0 : Math.round(score / 32 * 100);

    return {
        vocab: Math.min(100, Math.round(known / 500 * 100)),
        listening: Math.min(100, listenDays * 12),
        reading: Math.min(100, Math.round(quizDays * 8 + acc * 40)),
        writing: Math.min(100, Math.round(base * 0.7)),
        translation: Math.min(100, Math.round(base * 0.7))
    };
}

function radarSVG(r) {
    var dims = [['词汇', r.vocab], ['听力', r.listening], ['阅读', r.reading], ['写作', r.writing], ['翻译', r.translation]];
    var cx = 110, cy = 110, R = 78;
    function pt(i, ratio) {
        var a = -Math.PI / 2 + i * (Math.PI * 2 / 5);
        return [cx + Math.cos(a) * R * ratio, cy + Math.sin(a) * R * ratio];
    }
    var rings = [0.25, 0.5, 0.75, 1].map(function (k) {
        var pts = dims.map(function (_, i) { var p = pt(i, k); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
        return '<polygon points="' + pts + '" class="radar-grid"/>';
    }).join('');
    var axes = dims.map(function (_, i) {
        var p = pt(i, 1);
        return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" class="radar-axis"/>';
    }).join('');
    var poly = dims.map(function (d, i) { var p = pt(i, Math.max(0.03, d[1] / 100)); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    var labels = dims.map(function (d, i) {
        var p = pt(i, 1.2);
        return '<text x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" class="radar-label" text-anchor="middle" dominant-baseline="middle">' + d[0] + '</text>';
    }).join('');
    return '<svg viewBox="0 0 220 220" class="radar-svg">' + rings + axes +
        '<polygon points="' + poly + '" class="radar-fill"/>' + labels + '</svg>';
}

function heatmapHTML() {
    var days = getDailySteps();
    var cells = '';
    var start = new Date();
    start.setDate(start.getDate() - 83);
    while (start.getDay() !== 1) start.setDate(start.getDate() - 1);
    for (var i = 0; i < 84; i++) {
        var key = dayKey(start);
        var n = (days[key] || []).length;
        var lv = n === 0 ? '' : (n <= 2 ? 'l1' : (n <= 4 ? 'l2' : (n <= 5 ? 'l3' : 'l4')));
        cells += '<i class="heat-cell ' + lv + '" title="' + key + '：完成 ' + n + ' 步"></i>';
        start.setDate(start.getDate() + 1);
    }
    return '<div class="heat">' + cells + '</div>';
}

function renderProgressExtras() {
    var box = document.getElementById('progressExtras');
    if (!box) return;
    if (typeof loadData !== 'function' || !currentUserId) {
        box.innerHTML = '<div class="card"><div class="card-title">📈 学习分析</div><p class="muted">请先选择用户后再查看分析。</p></div>';
        return;
    }
    var r = radarData();
    var mistakes = getMistakes();
    var openMistakes = mistakes.filter(function (m) { return !m.mastered; });
    var days = getDailySteps();
    var totalDays = Object.keys(days).length;
    var badges = DAILY_STEPS.map(function (s) {
        var on = false;
        Object.keys(days).forEach(function (k) { if (days[k].indexOf(s.k) >= 0) on = true; });
        return { label: s.label, on: on };
    });

    box.innerHTML = '<div class="card">' +
        '<div class="card-title">📈 学习分析</div>' +
        '<div class="analysis-grid">' +
            '<div>' +
                '<div class="sub-title">五维掌握度</div>' + radarSVG(r) +
                '<p class="muted-sm">数据来自你的背单词、刷题、听力与评估记录；没练过的维度会偏低，多练即上涨。</p>' +
            '</div>' +
            '<div>' +
                '<div class="sub-title">最近 12 周学习热力</div>' + heatmapHTML() +
                '<div class="heat-legend"><span>少</span><i class="heat-cell l1"></i><i class="heat-cell l2"></i><i class="heat-cell l3"></i><i class="heat-cell l4"></i><span>多</span></div>' +
                '<div class="stat-row">' +
                    '<div class="stat-box"><b>' + streakDays() + '</b><span>连续天数</span></div>' +
                    '<div class="stat-box"><b>' + totalDays + '</b><span>累计学习日</span></div>' +
                    '<div class="stat-box"><b>' + badges.filter(function (b) { return b.on; }).length + '/6</b><span>成就解锁</span></div>' +
                '</div>' +
                '<div class="badge-row">' + badges.map(function (b) {
                    return '<span class="badge' + (b.on ? ' on' : '') + '">' + (b.on ? '🏅 ' : '○ ') + b.label + '</span>';
                }).join('') + '</div>' +
            '</div>' +
        '</div>' +
    '</div>' +
    '<div class="card">' +
        '<div class="card-title">📕 错题本 <span class="muted-sm">（待消化 ' + openMistakes.length + ' 道）</span></div>' +
        (mistakes.length ? mistakes.slice().reverse().map(function (m) {
            var opts = (m.options || []).map(function (o, i) {
                var cls = '';
                if (typeof m.answer === 'number' && i === m.answer) cls = 'ok';
                else if (typeof m.chosen === 'number' && i === m.chosen) cls = 'no';
                return '<div class="mistake-opt ' + cls + '">' + String.fromCharCode(65 + i) + '. ' + o + '</div>';
            }).join('');
            var reasonName = (MISTAKE_REASONS.filter(function (x) { return x.k === m.reason; })[0] || {}).name;
            return '<div class="mistake-item' + (m.mastered ? ' mastered' : '') + '">' +
                '<div class="mistake-hd"><span class="mistake-src">' + (m.source || '练习') + '</span>' +
                '<span class="mistake-kp">' + (m.kp || '') + '</span>' +
                '<span class="mistake-cnt">错 ' + m.wrongCount + ' 次</span></div>' +
                '<div class="mistake-stem">' + m.stem + '</div>' +
                (opts ? '<div class="mistake-opts">' + opts + '</div>' : '') +
                '<div class="mistake-ft">' +
                    (reasonName ? '<span class="reason-tag">归因：' + reasonName + '</span>' : '<span class="reason-tag none">未归因</span>') +
                    '<button class="btn btn-outline btn-sm" onclick="toggleMistakeMastered(\'' + m.id + '\')">' +
                        (m.mastered ? '↩️ 移回待消化' : '✅ 标记已掌握') + '</button>' +
                '</div></div>';
        }).join('') : '<p class="muted">还没有错题。做真题或优质题库答错后会自动记录到这里。</p>') +
    '</div>';
}

/* ---------- 启动 ---------- */
(function boot() {
    var t = 'light';
    try { t = localStorage.getItem('cet_theme') || 'light'; } catch (e) {}
    var btn = document.getElementById('themeToggle');
    if (btn) btn.textContent = t === 'dark' ? '☀️' : '🌙';
    if (document.getElementById('page-home') && document.getElementById('page-home').classList.contains('active')) {
        renderTodayPanel();
    }
})();
