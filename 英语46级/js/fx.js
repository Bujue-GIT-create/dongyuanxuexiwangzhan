/* ============================================================
 * fx.js —— 拉斐尔前派交互层
 * 1) 头部高度同步（修复吸顶导航被压住）
 * 2) 首页 / 游戏卡片：新拟态配合局部聚光与 3D 倾斜
 * 3) 卡片进场（IntersectionObserver，带笔触感）
 * 全部可降级：系统开启"减少动画"时自动关闭
 * ============================================================ */

var PRERAPH_REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 头部高度 → CSS 变量 ---------- */
function syncHeaderHeight() {
    var h = document.querySelector('.header');
    if (!h) return;
    document.documentElement.style.setProperty('--header-h', h.offsetHeight + 'px');
}

/* ---------- 水彩光晕 ---------- */
function initWatercolorHalo() {
    if (PRERAPH_REDUCE) return;
    if (!window.matchMedia || !window.matchMedia('(pointer: fine)').matches) return;
    if (document.querySelector('.wc-halo')) return;
    var halo = document.createElement('div');
    halo.className = 'wc-halo';
    document.body.appendChild(halo);

    var tx = window.innerWidth / 2, ty = window.innerHeight / 2;
    var x = tx, y = ty;
    var active = false;

    document.addEventListener('mousemove', function (e) {
        tx = e.clientX; ty = e.clientY;
        if (!active) { active = true; halo.classList.add('on'); }
    }, { passive: true });
    document.addEventListener('mouseleave', function () {
        active = false;
        halo.classList.remove('on');
    });

    (function loop() {
        x += (tx - x) * 0.08;
        y += (ty - y) * 0.08;
        halo.style.left = x + 'px';
        halo.style.top = y + 'px';
        requestAnimationFrame(loop);
    })();
}

/* ---------- 进场观察 ---------- */
var prVineObserver = null;
function observeReveal(root) {
    if (PRERAPH_REDUCE || !('IntersectionObserver' in window)) return;
    if (!prVineObserver) {
        prVineObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) {
                    en.target.classList.add('rv-in');
                    prVineObserver.unobserve(en.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    }
    var nodes = (root || document).querySelectorAll('.card, .today-tip, .root-card, .feature-card, .paper-card');
    Array.prototype.forEach.call(nodes, function (n, i) {
        if (n.dataset.rvReady) return;
        n.dataset.rvReady = '1';
        n.classList.add('rv');
        n.style.transitionDelay = Math.min(i % 6, 5) * 40 + 'ms';
        prVineObserver.observe(n);
    });
}

/* ---------- DOM 变化后补挂（页面由 JS 渲染） ---------- */
function initRevealWatcher() {
    if (PRERAPH_REDUCE || !('MutationObserver' in window)) return;
    var timer = null;
    var mo = new MutationObserver(function () {
        clearTimeout(timer);
        timer = setTimeout(function () { observeReveal(document); }, 120);
    });
    mo.observe(document.body, { childList: true, subtree: true });
}

/* ---------- 首页 / 游戏卡片：局部聚光 + 3D 倾斜 ---------- */
function initInteractiveCards() {
    if (PRERAPH_REDUCE) return;
    var isFine = !!(window.matchMedia && window.matchMedia('(pointer: fine)').matches);
    var cards = document.querySelectorAll('#page-home .fx-card, #page-games .fx-card');
    Array.prototype.forEach.call(cards, function (card) {
        if (card.dataset.fxReady) return;
        card.dataset.fxReady = '1';

        function applySpot(x, y, px, py) {
            card.style.transitionDelay = '0ms';
            card.style.setProperty('--spot-x', x.toFixed(1) + 'px');
            card.style.setProperty('--spot-y', y.toFixed(1) + 'px');
            card.classList.add('fx-spot-on');
            card.style.transform = 'perspective(800px) translateY(-4px) rotateX(' +
                (-py * 8).toFixed(2) + 'deg) rotateY(' + (px * 10).toFixed(2) + 'deg)';
        }
        function resetCard() {
            card.classList.remove('fx-spot-on');
            card.style.transform = '';
        }

        if (isFine) {
            /* 精细指针：跟随鼠标移动 */
            card.addEventListener('pointermove', function (e) {
                var r = card.getBoundingClientRect();
                if (!r.width || !r.height) return;
                var x = e.clientX - r.left, y = e.clientY - r.top;
                applySpot(x, y, x / r.width - .5, y / r.height - .5);
            });
            card.addEventListener('pointerleave', resetCard);
            card.addEventListener('pointercancel', resetCard);
        } else {
            /* 粗指针（手机触摸）：按下一次给一次反馈，不跟随手指 */
            card.addEventListener('pointerdown', function (e) {
                var r = card.getBoundingClientRect();
                if (!r.width || !r.height) return;
                var x = e.clientX - r.left, y = e.clientY - r.top;
                applySpot(x, y, x / r.width - .5, y / r.height - .5);
            });
            card.addEventListener('pointerup', resetCard);
            card.addEventListener('pointerleave', resetCard);
            card.addEventListener('pointercancel', resetCard);
        }
    });
}

/* ---------- 启动 ---------- */
function initPreRaphaeliteFX() {
    syncHeaderHeight();
    // 全屏光标柔光已被「点击水彩绽开」取代；卡片聚光独立保留
    observeReveal(document);
    initRevealWatcher();
    initInteractiveCards();
    var h = document.querySelector('.header');
    if (h && 'ResizeObserver' in window) {
        try { new ResizeObserver(syncHeaderHeight).observe(h); } catch (e) {}
    }
}

window.addEventListener('resize', function () {
    clearTimeout(window.__prHdrT);
    window.__prHdrT = setTimeout(syncHeaderHeight, 120);
});
window.addEventListener('load', function () {
    syncHeaderHeight();
    setTimeout(syncHeaderHeight, 400);
});
document.addEventListener('DOMContentLoaded', initPreRaphaeliteFX);
