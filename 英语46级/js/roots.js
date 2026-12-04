/* ============================================================
 * roots.js —— 词根词缀板块（接在「背单词」页里，作为第二种模式）
 * 内容：常用前缀 18 / 词根 26 / 后缀 16，全部为通用构词知识
 * 交互：分类筛选 + 词根小测
 * ============================================================ */

var ROOT_DATA = {
    prefix: [
        { f: 'un-', m: '不、相反', w: [['unhappy', '不快乐的'], ['unfair', '不公平的'], ['unable', '不能的']] },
        { f: 'in- / im- / il- / ir-', m: '不、无（按后接字母变形）', w: [['invisible', '看不见的'], ['impossible', '不可能的'], ['illegal', '违法的'], ['irregular', '不规则的']] },
        { f: 'dis-', m: '否定、相反、分开', w: [['disagree', '不同意'], ['disappear', '消失'], ['discover', '发现']] },
        { f: 're-', m: '再、重新、向后', w: [['review', '复习'], ['return', '返回'], ['rebuild', '重建']] },
        { f: 'pre-', m: '在前、预先', w: [['predict', '预测'], ['prepare', '准备'], ['preview', '预习']] },
        { f: 'post-', m: '在后、之后', w: [['postpone', '推迟'], ['postwar', '战后的']] },
        { f: 'sub-', m: '在下、次级', w: [['submarine', '潜艇'], ['subtitle', '字幕'], ['subway', '地铁']] },
        { f: 'super-', m: '在上、超过', w: [['supervise', '监督'], ['supermarket', '超市'], ['supernatural', '超自然的']] },
        { f: 'trans-', m: '跨越、转变', w: [['transport', '运输'], ['translate', '翻译'], ['transform', '转变']] },
        { f: 'inter-', m: '之间、相互', w: [['international', '国际的'], ['interact', '互动'], ['interview', '面试']] },
        { f: 'ex-', m: '向外、出', w: [['export', '出口'], ['exclude', '排除'], ['exit', '出口']] },
        { f: 'mis-', m: '错误、坏', w: [['mistake', '错误'], ['misunderstand', '误解'], ['mislead', '误导']] },
        { f: 'over-', m: '过度、在上', w: [['overwork', '过度工作'], ['overcome', '克服'], ['overlook', '俯视；忽略']] },
        { f: 'under-', m: '不足、在下', w: [['underestimate', '低估'], ['underground', '地下的'], ['undergo', '经历']] },
        { f: 'anti-', m: '反对、抗', w: [['antibiotic', '抗生素'], ['antiwar', '反战的']] },
        { f: 'auto-', m: '自己、自动', w: [['automatic', '自动的'], ['autobiography', '自传']] },
        { f: 'co- / con- / com-', m: '共同、一起', w: [['cooperate', '合作'], ['connect', '连接'], ['combine', '结合']] },
        { f: 'multi-', m: '多', w: [['multimedia', '多媒体'], ['multiple', '多个的']] }
    ],
    root: [
        { f: 'spect', m: '看', w: [['inspect', '检查'], ['respect', '尊重'], ['spectator', '观众']] },
        { f: 'vis / vid', m: '看', w: [['visible', '可见的'], ['vision', '视力；愿景'], ['video', '视频']] },
        { f: 'port', m: '携带、运送', w: [['import', '进口'], ['export', '出口'], ['portable', '便携的']] },
        { f: 'dict', m: '说、断言', w: [['predict', '预测'], ['dictate', '口述；命令'], ['dictionary', '词典']] },
        { f: 'duc / duct', m: '引导、带领', w: [['introduce', '介绍'], ['produce', '生产'], ['conduct', '引导；实施']] },
        { f: 'ject', m: '投、扔', w: [['reject', '拒绝'], ['project', '项目；投射'], ['inject', '注射']] },
        { f: 'mit / miss', m: '送、派', w: [['transmit', '传输'], ['submit', '提交'], ['dismiss', '解散；驳回']] },
        { f: 'scrib / script', m: '写', w: [['describe', '描述'], ['prescribe', '开处方'], ['manuscript', '手稿']] },
        { f: 'cred', m: '相信', w: [['credit', '信用'], ['credible', '可信的'], ['incredible', '难以置信的']] },
        { f: 'tract', m: '拉、拖', w: [['attract', '吸引'], ['contract', '合同；收缩'], ['extract', '提取']] },
        { f: 'vert / vers', m: '转', w: [['convert', '转换'], ['reverse', '反转'], ['universe', '宇宙']] },
        { f: 'form', m: '形状、形成', w: [['reform', '改革'], ['transform', '转变'], ['uniform', '制服；统一的']] },
        { f: 'cap / cept', m: '拿、抓', w: [['capture', '捕获'], ['accept', '接受'], ['concept', '概念']] },
        { f: 'pos / pon', m: '放、置', w: [['position', '位置'], ['compose', '组成'], ['postpone', '推迟']] },
        { f: 'gen', m: '产生、出生', w: [['generate', '产生'], ['gene', '基因'], ['generous', '慷慨的']] },
        { f: 'manu', m: '手', w: [['manual', '手工的；手册'], ['manufacture', '制造'], ['manuscript', '手稿']] },
        { f: 'ped', m: '脚', w: [['pedal', '踏板'], ['pedestrian', '行人'], ['expedition', '远征']] },
        { f: 'bio', m: '生命', w: [['biology', '生物学'], ['biography', '传记'], ['antibiotic', '抗生素']] },
        { f: 'geo', m: '地球、土地', w: [['geography', '地理'], ['geology', '地质学']] },
        { f: 'tele', m: '远', w: [['telephone', '电话'], ['television', '电视'], ['telescope', '望远镜']] },
        { f: 'phon', m: '声音', w: [['phone', '电话'], ['symphony', '交响乐'], ['microphone', '麦克风']] },
        { f: 'chron', m: '时间', w: [['chronic', '慢性的'], ['synchronize', '同步'], ['chronology', '年代学']] },
        { f: 'graph', m: '写、画、记录', w: [['photograph', '照片'], ['biography', '传记'], ['graph', '图表']] },
        { f: 'log / logy', m: '言语、学科', w: [['dialogue', '对话'], ['biology', '生物学'], ['psychology', '心理学']] },
        { f: 'fin', m: '结束、界限', w: [['final', '最终的'], ['define', '定义'], ['infinite', '无限的']] },
        { f: 'struct', m: '建造', w: [['structure', '结构'], ['construct', '建造'], ['instruct', '指导']] }
    ],
    suffix: [
        { f: '-tion / -sion', m: '名词：动作、状态', w: [['education', '教育'], ['decision', '决定']] },
        { f: '-ment', m: '名词：行为、结果', w: [['development', '发展'], ['movement', '运动']] },
        { f: '-ness', m: '名词：性质、状态', w: [['happiness', '幸福'], ['kindness', '善良']] },
        { f: '-ity', m: '名词：性质、状态', w: [['ability', '能力'], ['activity', '活动']] },
        { f: '-ance / -ence', m: '名词：状态、行为', w: [['importance', '重要性'], ['difference', '差别']] },
        { f: '-er / -or', m: '名词：人、物', w: [['teacher', '教师'], ['actor', '演员']] },
        { f: '-ist', m: '名词：人、从事者', w: [['scientist', '科学家'], ['artist', '艺术家']] },
        { f: '-able / -ible', m: '形容词：可…的', w: [['readable', '可读的'], ['visible', '可见的']] },
        { f: '-al', m: '形容词：…的', w: [['natural', '自然的'], ['cultural', '文化的']] },
        { f: '-ive', m: '形容词：有…性质的', w: [['active', '积极的'], ['creative', '有创造力的']] },
        { f: '-ous', m: '形容词：充满…的', w: [['famous', '著名的'], ['dangerous', '危险的']] },
        { f: '-ful', m: '形容词：充满…的', w: [['useful', '有用的'], ['careful', '小心的']] },
        { f: '-less', m: '形容词：无…的', w: [['hopeless', '无望的'], ['careless', '粗心的']] },
        { f: '-ize / -ise', m: '动词：使…化', w: [['realize', '实现；意识到'], ['organize', '组织']] },
        { f: '-ify', m: '动词：使…', w: [['simplify', '简化'], ['classify', '分类']] },
        { f: '-ly', m: '副词：…地', w: [['quickly', '快速地'], ['carefully', '仔细地']] }
    ]
};

var rootFilter = 'all';
var rootQuiz = null;

/* 去掉词缀后仍是独立单词的原型（只收录能确认的，避免编造词源） */
var ROOT_BASE = {
    /* 前缀 */
    unhappy: 'happy', unfair: 'fair', unable: 'able',
    invisible: 'visible', impossible: 'possible', illegal: 'legal', irregular: 'regular',
    disagree: 'agree', disappear: 'appear', discover: 'cover',
    review: 'view', return: 'turn', rebuild: 'build',
    preview: 'view', postwar: 'war',
    submarine: 'marine', subtitle: 'title', subway: 'way',
    supermarket: 'market', supernatural: 'natural',
    transform: 'form',
    international: 'national', interact: 'act', interview: 'view',
    mistake: 'take', misunderstand: 'understand', mislead: 'lead',
    overwork: 'work', overcome: 'come', overlook: 'look',
    underestimate: 'estimate', underground: 'ground', undergo: 'go',
    antiwar: 'war', autobiography: 'biography', cooperate: 'operate', multimedia: 'media',
    /* 词根 */
    reform: 'form',
    /* 后缀 */
    education: 'educate', decision: 'decide',
    development: 'develop', movement: 'move',
    happiness: 'happy', kindness: 'kind',
    ability: 'able', activity: 'active',
    importance: 'important', difference: 'differ',
    teacher: 'teach', actor: 'act',
    scientist: 'science', artist: 'art',
    readable: 'read',
    natural: 'nature', cultural: 'culture',
    active: 'act', creative: 'create',
    famous: 'fame', dangerous: 'danger',
    useful: 'use', careful: 'care',
    hopeless: 'hope', careless: 'care',
    realize: 'real', organize: 'organ',
    simplify: 'simple', classify: 'class',
    quickly: 'quick', carefully: 'careful'
};

/* 词典索引：用于查单词释义、音标、以及判断原型是不是真实单词 */
var __rootWordIndex = null;
function buildRootWordIndex() {
    if (__rootWordIndex) return __rootWordIndex;
    var idx = {};
    var lists = [cet4FullWords, cet6FullWords, cet4Words, cet6Words, cet4SyllabusWords, cet6SyllabusWords];
    for (var n = 0; n < lists.length; n++) {
        var list = lists[n];
        if (!list || !list.length) continue;
        for (var i = 0; i < list.length; i++) {
            var w = list[i];
            if (!w || !w.en) continue;
            var k = String(w.en).toLowerCase();
            if (!idx[k]) idx[k] = { cn: w.cn || '', phonetic: w.phonetic || '' };
        }
    }
    __rootWordIndex = idx;
    return idx;
}

/* 在一张词根卡里找出这个词的归属 */
function findRootEntry(word) {
    var groups = ['prefix', 'root', 'suffix'];
    for (var g = 0; g < groups.length; g++) {
        var list = ROOT_DATA[groups[g]];
        for (var i = 0; i < list.length; i++) {
            var item = list[i];
            for (var j = 0; j < item.w.length; j++) {
                if (item.w[j][0] === word) {
                    return { group: groups[g], item: item, gloss: item.w[j][1] };
                }
            }
        }
    }
    return null;
}

/* 从 "in- / im- / il- / ir-" 里挑出这个词实际用的那一个（取最长匹配） */
function matchAffixVariant(form, word, isPrefix) {
    var parts = form.split('/');
    var best = '';
    for (var i = 0; i < parts.length; i++) {
        var v = parts[i].trim().replace(/^-+|-+$/g, '');
        if (!v) continue;
        var hit = isPrefix ? word.indexOf(v) === 0 : word.slice(-v.length) === v;
        if (hit && v.length > best.length) best = v;
    }
    return best;
}

function openRootWordDetail(word) {
    var hit = findRootEntry(word);
    var idx = buildRootWordIndex();
    var dict = idx[word.toLowerCase()] || null;
    var cn = (dict && dict.cn) ? dict.cn : (hit ? hit.gloss : '');
    var phon = dict ? dict.phonetic : '';

    var isPrefix = hit && hit.group === 'prefix';
    var isSuffix = hit && hit.group === 'suffix';
    var variant = hit ? matchAffixVariant(hit.item.f, word, isPrefix) : '';
    var rest = '';
    if (isPrefix && variant) rest = word.slice(variant.length);
    if (isSuffix && variant) rest = word.slice(0, word.length - variant.length);

    var base = ROOT_BASE[word] || '';
    var baseCn = base ? ((idx[base] && idx[base].cn) || BASE_CN[base] || '') : '';

    var html = '<div class="rwd-mask" onclick="closeRootWordDetail()">' +
        '<div class="rwd-box" onclick="event.stopPropagation()">' +
        '<button class="rwd-close" onclick="closeRootWordDetail()" aria-label="关闭">×</button>' +
        '<div class="rwd-word">' + word + '</div>' +
        (phon ? '<div class="rwd-phon">' + phon + '</div>' : '') +
        '<div class="rwd-cn">' + (cn || '（词库中暂无释义）') + '</div>';

    if (hit) {
        var tag = hit.group === 'prefix' ? '前缀' : (hit.group === 'suffix' ? '后缀' : '词根');
        html += '<div class="rwd-sec"><div class="rwd-label">它在卡片中的成分</div>' +
            '<div class="rwd-break"><span class="rwd-tag">' + tag + '</span><b>' + hit.item.f + '</b>' +
            '<span class="rwd-m">' + hit.item.m + '</span></div></div>';

        if (isPrefix || isSuffix) {
            html += '<div class="rwd-sec"><div class="rwd-label">拆解</div><div class="rwd-break">' +
                (isPrefix
                    ? '<b>' + variant + '-</b><span class="rwd-m">' + hit.item.m + '</span> + <b>' + rest + '</b>'
                    : '<b>' + rest + '</b> + <b>-' + variant + '</b><span class="rwd-m">' + hit.item.m + '</span>') +
                '</div></div>';
        }
    }

    html += '<div class="rwd-sec"><div class="rwd-label">去掉词根词缀后的原型</div>';
    if (base) {
        html += '<div class="rwd-base"><b>' + base + '</b>' + (baseCn ? '<span class="rwd-m">' + baseCn + '</span>' : '') + '</div>';
    } else if (hit && hit.group === 'root') {
        html += '<div class="rwd-note">「' + hit.item.f + '」是词根，本身不能单独成词，要和其他成分组合才构成单词。</div>';
    } else if (rest) {
        html += '<div class="rwd-note">去掉后剩下的「' + rest + '」不是能单独使用的单词，它属于词根/词干，需要和词缀组合才有完整意思。</div>';
    } else {
        html += '<div class="rwd-note">这个词没有可单独使用的原型。</div>';
    }
    html += '</div>';

    html += '<div class="rwd-actions">' +
        '<button class="btn btn-primary btn-sm" onclick="speakEnglish(\'' + word + '\')">🔊 朗读这个词</button>' +
        '</div></div></div>';

    closeRootWordDetail();
    var box = document.createElement('div');
    box.id = 'rootWordDetail';
    box.innerHTML = html;
    document.body.appendChild(box);
}

function closeRootWordDetail() {
    var old = document.getElementById('rootWordDetail');
    if (old) old.parentNode.removeChild(old);
}

window.currentWordMode = 'flash';
function switchWordMode(mode) {
    window.currentWordMode = mode;
    // 切换模式时退出翻卡复习，避免切回来还停在复习界面
    if (window.wordQuiz && typeof showWordReviewUI === 'function') {
        window.wordQuiz = null;
        showWordReviewUI(false);
    }
    document.querySelectorAll('.mode-tab').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-wmode') === mode);
    });
    var flash = document.getElementById('wordModeFlash');
    var roots = document.getElementById('wordModeRoot');
    if (flash) flash.style.display = mode === 'flash' ? '' : 'none';
    if (roots) roots.style.display = mode === 'roots' ? '' : 'none';
    if (mode === 'roots') renderRoots();
}

function setRootFilter(f) {
    rootFilter = f;
    rootQuiz = null;
    renderRoots();
}

/* 原型的释义。四六级词库不含 happy、war 这类基础词，查不到时用这里的释义兜底 */
var BASE_CN = {
    happy: '快乐的', fair: '公平的', able: '能够的', visible: '看得见的',
    possible: '可能的', legal: '合法的', regular: '规则的',
    agree: '同意', appear: '出现', cover: '覆盖',
    view: '看；景色', turn: '转；轮次', build: '建造',
    war: '战争', marine: '海洋的', title: '标题', way: '道路；方式',
    market: '市场', natural: '自然的', form: '形式；形成', national: '国家的',
    act: '行动；表演', take: '拿；取', understand: '理解', lead: '带领',
    work: '工作', come: '来', look: '看', estimate: '估计', ground: '地面', go: '去',
    biography: '传记', operate: '操作；运转', media: '媒体',
    educate: '教育', decide: '决定', develop: '发展', move: '移动',
    kind: '友善的；种类', active: '积极的', important: '重要的', differ: '不同',
    teach: '教', science: '科学', art: '艺术', read: '读',
    nature: '自然', culture: '文化', create: '创造',
    fame: '名声', danger: '危险', use: '使用', care: '关心；在意',
    hope: '希望', real: '真实的', organ: '器官',
    simple: '简单的', class: '班级；类别', quick: '快的', careful: '小心的'
};

/* ---------- 词根卡片的"已学"状态（按用户保存在本地） ---------- */
function rootStateKey() {
    return 'cet_rootlearned_' + (currentUserId || 'guest');
}
function loadRootLearned() {
    try {
        var raw = localStorage.getItem(rootStateKey());
        var obj = raw ? JSON.parse(raw) : null;
        return (obj && typeof obj === 'object') ? obj : {};
    } catch (e) { return {}; }
}
function saveRootLearned(obj) {
    try { localStorage.setItem(rootStateKey(), JSON.stringify(obj)); } catch (e) {}
}
function rootItemKey(group, form) { return group + '|' + form; }
function isRootLearned(group, form) {
    return !!loadRootLearned()[rootItemKey(group, form)];
}
function markRootLearned(group, form, on) {
    var obj = loadRootLearned();
    var k = rootItemKey(group, form);
    if (on) obj[k] = 1; else delete obj[k];
    saveRootLearned(obj);
}
function toggleRootLearned(group, form) {
    markRootLearned(group, form, !isRootLearned(group, form));
    renderRoots();
}
function countRootTotal() {
    var n = 0;
    ['prefix', 'root', 'suffix'].forEach(function (g) { n += ROOT_DATA[g].length; });
    return n;
}
function countRootLearned() {
    var obj = loadRootLearned(), n = 0;
    ['prefix', 'root', 'suffix'].forEach(function (g) {
        ROOT_DATA[g].forEach(function (item) { if (obj[rootItemKey(g, item.f)]) n++; });
    });
    return n;
}

function buildRootPool() {
    var pool = [];
    ['prefix', 'root', 'suffix'].forEach(function (g) {
        ROOT_DATA[g].forEach(function (item) {
            pool.push({ group: g, form: item.f, meaning: item.m, word: item.w[0][0], cn: item.w[0][1], words: item.w });
        });
    });
    return pool;
}

function renderRoots() {
    var box = document.getElementById('wordModeRoot');
    if (!box) return;

    if (rootQuiz) { renderRootSession(); return; }

    var groups = rootFilter === 'all' ? ['prefix', 'root', 'suffix'] : [rootFilter];
    var names = { prefix: '前缀（改方向）', root: '词根（定核心义）', suffix: '后缀（定词性）' };
    var learned = loadRootLearned();
    var total = countRootTotal();
    var learnedN = countRootLearned();
    var pct = total ? Math.round(learnedN / total * 100) : 0;

    var html = '<div class="root-head">' +
        '<p>长单词 = <b>前缀</b>（方向）+ <b>词根</b>（核心义）+ <b>后缀</b>（词性）。先认词根，再记同族词，比死记硬背快得多。</p>' +
        '</div>' +
        '<div class="root-learn-bar">' +
        '<div class="root-learn-text">已学 <b>' + learnedN + '</b> / ' + total + ' 个　<span>点击卡片右上角可标记已学</span></div>' +
        '<div class="root-learn-track"><i style="width:' + pct + '%"></i></div>' +
        '<div class="root-learn-acts">' +
        '<button class="btn btn-primary btn-sm" onclick="openRootReview()">🎯 复习与小测</button>' +
        '</div>' +
        '</div>' +
        '<div class="root-tabs">' +
        [['all', '全部'], ['prefix', '前缀'], ['root', '词根'], ['suffix', '后缀']].map(function (x) {
            return '<button class="root-tab' + (rootFilter === x[0] ? ' on' : '') + '" onclick="setRootFilter(\'' + x[0] + '\')">' + x[1] + '</button>';
        }).join('') +
        '</div>';

    groups.forEach(function (g) {
        html += '<div class="sub-title">' + names[g] + '</div><div class="root-grid">';
        ROOT_DATA[g].forEach(function (item) {
            var on = !!learned[rootItemKey(g, item.f)];
            html += '<div class="root-card' + (on ? ' learned' : '') + '">' +
                '<button class="root-learned' + (on ? ' on' : '') + '" onclick="toggleRootLearned(\'' + g + '\',\'' + item.f + '\')" ' +
                'title="' + (on ? '取消已学标记' : '标记为已学') + '">' + (on ? '✓ 已学' : '标记已学') + '</button>' +
                '<div class="root-form">' + item.f + '</div>' +
                '<div class="root-meaning">' + item.m + '</div>' +
                '<div class="root-words">' + item.w.map(function (w) {
                    return '<div class="root-word" role="button" tabindex="0" onclick="openRootWordDetail(\'' + w[0] + '\')" ' +
                        'onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();openRootWordDetail(\'' + w[0] + '\');}">' +
                        '<b>' + w[0] + '</b><span>' + w[1] + '</span></div>';
                }).join('') + '</div></div>';
        });
        html += '</div>';
    });
    html += '<p class="muted-sm" style="margin-top:14px;">⚠️ 说明：词根法对拉丁/希腊来源的词最有效，短小的本土词（go、eat、house）拆不了；它帮你猜义和记拼写，不能替代语境与搭配。</p>';
    box.innerHTML = html;
}

/* ---------- 复习 / 小测 流程 ---------- */
function startRootReview(list) {
    var pool;
    if (list && list.length) {
        pool = list.slice();
    } else {
        var all = buildRootPool();
        var learned = all.filter(function (x) { return isRootLearned(x.group, x.form); });
        var rest = all.filter(function (x) { return !isRootLearned(x.group, x.form); });
        rest.sort(function () { return Math.random() - 0.5; });
        pool = learned.concat(rest.slice(0, Math.max(4, 12 - learned.length)));
    }
    if (!pool.length) { showToast('暂时没有可以复习的内容'); return; }
    rootQuiz = { mode: 'review', list: pool, i: 0, right: 0, wrong: [], flipped: false };
    renderRoots();
}

/* ---------- 复习入口 ---------- */
function openRootReview() {
    rootQuiz = { mode: 'home' };
    renderRoots();
}

function renderRootHome() {
    var box = document.getElementById('wordModeRoot');
    var learnedN = countRootLearned();
    var total = countRootTotal();
    box.innerHTML = '<div class="q-paper">' +
        '<div class="root-session-top"><span class="q-tag">词根复习</span>' +
        '<button class="btn btn-outline btn-sm" onclick="exitRootSession()">返回词根表</button></div>' +
        '<p class="muted-sm" style="margin:6px 0 12px;">已学 ' + learnedN + ' / ' + total +
        ' 个词根词缀。先选一种方式开始，做完可以复习错题：</p>' +
        '<div class="rev-grid">' +
        '<button class="rev-btn" onclick="startRootReview()"><b>📖 再看一遍</b><span>翻卡过一遍，可标记已学</span></button>' +
        '<button class="rev-btn" onclick="startRootQuiz(\'cn\')"><b>🈶 汉语选择</b><span>看词根，选中文含义</span></button>' +
        '<button class="rev-btn" onclick="startRootQuiz(\'en\')"><b>🔤 英文选择</b><span>看含义，选对应词根</span></button>' +
        '<button class="rev-btn" onclick="startRootQuiz(\'spell\')"><b>⌨️ 填空拼写</b><span>看含义，写出词根</span></button>' +
        '</div></div>';
}

function startRootQuiz(mode) {
    var all = buildRootPool();
    var learned = all.filter(function (x) { return isRootLearned(x.group, x.form); });
    // 有 4 个以上已学就只考已学的，否则考全部，避免刚开始就考没学过的东西
    var base = learned.length >= 4 ? learned.slice() : all.slice();
    base.sort(function () { return Math.random() - 0.5; });
    rootQuiz = {
        mode: mode || 'cn', list: base.slice(0, 10), i: 0, right: 0, wrong: [],
        answered: false, picked: null, opts: null, optsFor: -1, spellOk: false
    };
    renderRoots();
}

function exitRootSession() {
    rootQuiz = null;
    renderRoots();
}

function renderRootSession() {
    if (!rootQuiz) { renderRoots(); return; }
    if (rootQuiz.mode === 'home') { renderRootHome(); return; }
    if (rootQuiz.i >= rootQuiz.list.length) { renderRootDone(); return; }
    if (rootQuiz.mode === 'review') renderRootReview(); else renderRootQuiz();
}

function rootWordsHtml(item, limit) {
    return '<div class="root-words">' + item.words.slice(0, limit || 4).map(function (w) {
        return '<div class="root-word" role="button" tabindex="0" onclick="openRootWordDetail(\'' + w[0] + '\')">' +
            '<b>' + w[0] + '</b><span>' + w[1] + '</span></div>';
    }).join('') + '</div>';
}

function renderRootReview() {
    var box = document.getElementById('wordModeRoot');
    var z = rootQuiz, q = z.list[z.i];
    box.innerHTML = '<div class="q-paper root-flash">' +
        '<div class="root-session-top"><span class="q-tag">复习 ' + (z.i + 1) + ' / ' + z.list.length + '</span>' +
        '<button class="btn btn-outline btn-sm" onclick="exitRootSession()">退出</button></div>' +
        '<div class="root-flash-form">' + q.form + '</div>' +
        (z.flipped
            ? '<div class="root-flash-back"><div class="root-flash-meaning">' + q.meaning + '</div>' + rootWordsHtml(q, 4) + '</div>'
            : '<div class="root-flash-tip" onclick="flipRootCard()">先自己回想它的意思，再点这里看答案</div>') +
        '<div class="root-flash-acts">' +
        (z.flipped
            ? '<button class="btn btn-outline" onclick="reviewRoot(false)">还没记牢</button>' +
              '<button class="btn btn-primary" onclick="reviewRoot(true)">记住了 ✓</button>'
            : '<button class="btn btn-primary" onclick="flipRootCard()">显示答案</button>') +
        '</div></div>';
}

function flipRootCard() {
    if (!rootQuiz) return;
    rootQuiz.flipped = true;
    renderRoots();
}

function reviewRoot(known) {
    if (!rootQuiz || rootQuiz.mode !== 'review') return;
    var q = rootQuiz.list[rootQuiz.i];
    markRootLearned(q.group, q.form, !!known);
    if (known) rootQuiz.right++; else rootQuiz.wrong.push(q);
    rootQuiz.i++;
    rootQuiz.flipped = false;
    renderRoots();
}

function rootQuizTitle(mode) {
    return mode === 'cn' ? '🈶 汉语选择' : mode === 'en' ? '🔤 英文选择' : '⌨️ 填空拼写';
}

function rootSpellAnswer(form) {
    var first = String(form || '').split('/')[0];
    return first.replace(/[^a-zA-Z]/g, '').toLowerCase();
}

function buildRootOptions(mode, q) {
    var all = [];
    ['prefix', 'root', 'suffix'].forEach(function (g) {
        ROOT_DATA[g].forEach(function (item) {
            var v = mode === 'cn' ? item.m : item.f;
            if (all.indexOf(v) < 0) all.push(v);
        });
    });
    var correct = mode === 'cn' ? q.meaning : q.form;
    var distract = all.filter(function (v) { return v !== correct; })
        .sort(function () { return Math.random() - 0.5; }).slice(0, 3);
    return [correct].concat(distract).sort(function () { return Math.random() - 0.5; });
}

function renderRootQuiz() {
    var box = document.getElementById('wordModeRoot');
    var z = rootQuiz, q = z.list[z.i];
    var mode = z.mode;

    if (mode === 'spell') {
        box.innerHTML = '<div class="q-paper">' +
            '<div class="root-session-top"><span class="q-tag">' + rootQuizTitle(mode) + ' ' + (z.i + 1) + ' / ' + z.list.length + '</span>' +
            '<button class="btn btn-outline btn-sm" onclick="exitRootSession()">退出</button></div>' +
            '<div class="wq-cn" style="margin:10px 0;">' + q.meaning + '</div>' +
            '<div class="q-stem">例词 <b>' + q.word + '</b>（' + q.cn + '）　写出这个词的核心成分</div>' +
            '<div class="ovl-tip" style="margin:6px 0;">只填字母，不用管连字符（例如 -tion 填 tion）</div>' +
            '<input id="wqInput" class="wq-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="输入词根或词缀" value="' +
            (z.answered ? (z.picked || '') : '') + '" ' +
            (z.answered ? 'disabled' : 'onkeydown="if(event.key===\'Enter\')checkRootSpell()"') + '>' +
            (z.answered
                ? '<div class="q-analysis"><strong>' + (z.spellOk ? '✔ 正确' : '✘ 正确答案：' + q.form) + '</strong></div>' +
                  '<div class="wq-acts"><button class="btn btn-primary" onclick="nextRootQuiz()">' + (z.i === z.list.length - 1 ? '看结果' : '下一题 →') + '</button></div>'
                : '<div class="wq-acts"><button class="btn btn-primary" onclick="checkRootSpell()">提交</button></div>') +
            '</div>';
        return;
    }

    if (!z.opts || z.optsFor !== z.i) {
        z.opts = buildRootOptions(mode, q);
        z.optsFor = z.i;
    }
    var correct = mode === 'cn' ? q.meaning : q.form;
    var stem = mode === 'cn'
        ? '<div class="root-quiz-word">' + q.word + '<span>' + q.cn + '</span></div>' +
          '<div class="q-stem">这个词的核心成分 <b>' + q.form + '</b> 表示什么意思？</div>'
        : '<div class="wq-cn" style="margin:10px 0;">' + q.meaning + '</div>' +
          '<div class="q-stem">例词 <b>' + q.word + '</b>（' + q.cn + '）　哪个词根词缀表示这个意思？</div>';

    box.innerHTML = '<div class="q-paper">' +
        '<div class="root-session-top"><span class="q-tag">' + rootQuizTitle(mode) + ' ' + (z.i + 1) + ' / ' + z.list.length + '</span>' +
        '<button class="btn btn-outline btn-sm" onclick="exitRootSession()">退出</button></div>' +
        stem +
        '<div class="q-options">' + z.opts.map(function (o, idx) {
            var cls = '';
            if (z.answered) {
                if (o === correct) cls = 'q-opt-correct';
                else if (o === z.picked) cls = 'q-opt-wrong';
            }
            return '<div class="q-opt ' + cls + '" onclick="' + (z.answered ? '' : 'answerRoot(' + idx + ')') + '">' + o + '</div>';
        }).join('') + '</div>' +
        (z.answered ? '<div class="q-analysis"><strong>' + (z.picked === correct ? '✔ 答对了' : '✘ 正确答案：' + correct) + '</strong>　' +
            q.word + ' = ' + q.form + '（' + q.meaning + '）</div>' +
            '<div class="wq-acts"><button class="btn btn-primary" onclick="nextRootQuiz()">' + (z.i === z.list.length - 1 ? '看结果' : '下一题 →') + '</button></div>' : '') +
        '</div>';
}

function answerRoot(idx) {
    if (!rootQuiz || rootQuiz.answered) return;
    var q = rootQuiz.list[rootQuiz.i];
    var correct = rootQuiz.mode === 'cn' ? q.meaning : q.form;
    rootQuiz.answered = true;
    rootQuiz.picked = rootQuiz.opts[idx];
    if (rootQuiz.picked === correct) {
        rootQuiz.right++;
        markRootLearned(q.group, q.form, true);   // 答对即视为已学
    } else {
        rootQuiz.wrong.push(q);
    }
    renderRoots();
}

function checkRootSpell() {
    if (!rootQuiz || rootQuiz.answered) return;
    var el = document.getElementById('wqInput');
    var val = (el ? el.value : '').trim().toLowerCase().replace(/[^a-z]/g, '');
    var q = rootQuiz.list[rootQuiz.i];
    rootQuiz.answered = true;
    rootQuiz.picked = val;
    rootQuiz.spellOk = val !== '' && val === rootSpellAnswer(q.form);
    if (rootQuiz.spellOk) {
        rootQuiz.right++;
        markRootLearned(q.group, q.form, true);
    } else {
        rootQuiz.wrong.push(q);
    }
    renderRoots();
}

function nextRootQuiz() {
    if (!rootQuiz) return;
    rootQuiz.i++;
    rootQuiz.answered = false;
    rootQuiz.picked = null;
    rootQuiz.opts = null;
    rootQuiz.optsFor = -1;
    rootQuiz.spellOk = false;
    renderRoots();
}

function renderRootDone() {
    var box = document.getElementById('wordModeRoot');
    var z = rootQuiz;
    var n = z.list.length;
    var pct = n ? Math.round(z.right / n * 100) : 0;
    var title = z.mode === 'review' ? '复习完成' : (rootQuizTitle(z.mode) + ' 完成');
    var wrongHtml = z.wrong.length
        ? '<div class="root-done-wrong"><div class="root-done-label">还要再看一遍（' + z.wrong.length + '）</div>' +
          z.wrong.map(function (q) {
              return '<div class="root-done-item"><b>' + q.form + '</b><span>' + q.meaning + '</span><i>' + q.word + ' ' + q.cn + '</i></div>';
          }).join('') + '</div>'
        : '<p class="muted-sm">这一组全部拿下，没有需要重看的。</p>';

    box.innerHTML = '<div class="root-quiz-done"><h3>' + title + '！</h3>' +
        '<p class="root-done-score">' + z.right + ' / ' + n + ' 正确（' + pct + '%）</p>' +
        wrongHtml +
        '<div class="root-done-acts">' +
        (z.wrong.length ? '<button class="btn btn-primary" onclick="reviewRootWrong()">复习错题</button> ' : '') +
        (z.mode !== 'review'
            ? '<button class="btn btn-outline" onclick="startRootQuiz(\'' + z.mode + '\')">再测一次</button> '
            : '<button class="btn btn-outline" onclick="startRootReview()">再复习一组</button> ') +
        '<button class="btn btn-outline" onclick="openRootReview()">换个方式</button> ' +
        '<button class="btn btn-outline" onclick="exitRootSession()">返回词根表</button>' +
        '</div></div>';
}

function reviewRootWrong() {
    if (!rootQuiz || !rootQuiz.wrong.length) return;
    var list = rootQuiz.wrong.slice();
    rootQuiz = { mode: 'review', list: list, i: 0, right: 0, wrong: [], flipped: false };
    renderRoots();
}
