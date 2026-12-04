/* ============================================================
 * preraph-fx.js —— 拉斐尔前派三段交互（来自用户提供的成品片段）
 *   01 BrushPen / BrushPath  : 手写默写板 + 沿路径自动书写
 *   02 WaterBloom            : 点击处水彩绽开
 *   03 ScrollVine            : 两侧藤蔓随滚动生长
 * 全部零依赖、无外链；尊重 prefers-reduced-motion。
 * ============================================================ */
(function () {
    'use strict';
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var PALETTE = ['#4a6b4f', '#6b9a92', '#d9b878', '#8e2f3a', '#7fae8a', '#84906b'];

    /* 这四个学习页关闭「水彩绽开 + 藤蔓」，避免干扰注意力 */
    var QUIET_PAGES = { words: 1, quiz: 1, listening: 1, exam: 1 };
    function activePageName() {
        var el = document.querySelector('.page.active');
        return el ? el.id.replace('page-', '') : 'home';
    }
    function isQuietPage() { return !!QUIET_PAGES[activePageName()]; }
    /* 手机 / 触屏：水彩走轻量参数，避免掉帧 */
    function isMobileFx() {
        if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return true;
        return window.innerWidth <= 768;
    }
    function syncFxQuiet() {
        var quiet = isQuietPage();
        document.documentElement.classList.toggle('fx-quiet', quiet);
        if (quiet && wbInst) {
            wbInst.blooms = [];
            if (wbInst.raf) { cancelAnimationFrame(wbInst.raf); wbInst.raf = 0; }
            wbInst.ctx.clearRect(0, 0, wbInst.W, wbInst.H);
        }
    }

    function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
    function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
    function dpr() { return Math.min(window.devicePixelRatio || 1, 2); }
    function hex2rgb(h) {
        h = (h || '#4a6b4f').replace('#', '');
        if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
        return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }

    /* ==========================================================
       01 · BrushPen：交互式毛笔（双层 canvas）
       ========================================================== */
    function BrushPen(canvas, opt) {
        opt = opt || {};
        var wrap = canvas.parentNode;
        if (getComputedStyle(wrap).position === 'static') wrap.style.position = 'relative';
        this.wrap = wrap;
        this.base = canvas;
        this.bctx = canvas.getContext('2d');
        this.live = document.createElement('canvas');
        this.live.className = 'bp-live';
        this.live.style.pointerEvents = 'none';
        wrap.appendChild(this.live);
        this.lctx = this.live.getContext('2d');
        this.color = opt.color || '#4a6b4f';
        this.width = opt.width || 16;
        this.pts = [];
        this.drawing = false;
        this.snaps = [];
        this._cssW = 0; this._cssH = 0;
        this._fit(true);
        this._bind();
    }
    BrushPen.prototype._fit = function (first) {
        var r = this.base.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var d = dpr(), w = Math.round(r.width * d), h = Math.round(r.height * d), tmp = null;
        if (!first && this.base.width && this.base.height) {
            tmp = document.createElement('canvas');
            tmp.width = this.base.width; tmp.height = this.base.height;
            tmp.getContext('2d').drawImage(this.base, 0, 0);
        }
        this._cssW = r.width; this._cssH = r.height;
        this.base.width = w; this.base.height = h;
        this.live.width = w; this.live.height = h;
        this.bctx.setTransform(d, 0, 0, d, 0, 0);
        this.lctx.setTransform(d, 0, 0, d, 0, 0);
        if (tmp) this.bctx.drawImage(tmp, 0, 0, tmp.width, tmp.height, 0, 0, r.width, r.height);
    };
    BrushPen.prototype._pos = function (e) {
        var r = this.base.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top, t: Date.now() };
    };
    BrushPen.prototype._push = function (p) {
        var n = this.pts.length;
        if (n) {
            var q = this.pts[n - 1], dx = p.x - q.x, dy = p.y - q.y;
            var dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 0.8) return;
            var dt = Math.max(1, p.t - q.t);
            var v = dist / dt;
            var w = this.width * (1 - clamp(v * 0.85, 0, 0.62));
            p.w = w * 0.45 + (q.w || this.width) * 0.55;
        } else {
            p.w = this.width * 0.7;
        }
        this.pts.push(p);
        if (this.pts.length > 420) this.pts.shift();
    };
    BrushPen.prototype._quad = function (c, a, b, w1, w2, scale) {
        var dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy) || 0.001;
        var nx = -dy / len, ny = dx / len;
        w1 *= scale; w2 *= scale;
        c.beginPath();
        c.moveTo(a.x + nx * w1 / 2, a.y + ny * w1 / 2);
        c.lineTo(b.x + nx * w2 / 2, b.y + ny * w2 / 2);
        c.lineTo(b.x - nx * w2 / 2, b.y - ny * w2 / 2);
        c.lineTo(a.x - nx * w1 / 2, a.y - ny * w1 / 2);
        c.closePath(); c.fill();
    };
    BrushPen.prototype._render = function () {
        var c = this.lctx, raw = this.pts;
        c.clearRect(0, 0, this._cssW, this._cssH);
        if (raw.length < 1) return;
        var pts = raw;
        if (raw.length > 2) {
            pts = [];
            for (var s = 0; s < raw.length - 1; s++) {
                var p0 = raw[Math.max(0, s - 1)], p1 = raw[s], p2 = raw[s + 1],
                    p3 = raw[Math.min(raw.length - 1, s + 2)];
                var d = Math.sqrt((p2.x - p1.x) * (p2.x - p1.x) + (p2.y - p1.y) * (p2.y - p1.y));
                var steps = Math.max(1, Math.ceil(d / 4));
                for (var q = (s === 0 ? 0 : 1); q <= steps; q++) {
                    var t = q / steps, t2 = t * t, t3 = t2 * t;
                    pts.push({
                        x: .5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
                        y: .5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
                        w: p1.w + (p2.w - p1.w) * t
                    });
                }
            }
        }
        c.fillStyle = this.color;
        c.globalAlpha = .16;
        for (var i = 1; i < pts.length; i++) this._quad(c, pts[i - 1], pts[i], pts[i - 1].w, pts[i].w, 1.9);
        c.globalAlpha = 1;
        for (var j = 1; j < pts.length; j++) this._quad(c, pts[j - 1], pts[j], pts[j - 1].w, pts[j].w, 1);
        c.beginPath(); c.arc(raw[0].x, raw[0].y, raw[0].w / 2, 0, 6.2832); c.fill();
        c.globalCompositeOperation = 'destination-out';
        for (var k = 1; k < pts.length; k++) {
            var a = pts[k - 1], b = pts[k], seg = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
            var dx = (b.x - a.x) / (seg || 1), dy = (b.y - a.y) / (seg || 1), nx = -dy, ny = dx;
            var dry = clamp((this.width - (a.w + b.w) / 2) / this.width, 0, 1);
            var cnt = seg > 3 ? (hash(k * 3.1) < 0.16 + dry * 0.5 ? 1 : 0) : 0;
            for (var m = 0; m < cnt; m++) {
                var tt = hash(k * 7.7 + m), off = (hash(k * 11.3 + m) - .5) * ((a.w + b.w) / 2) * .8;
                var x = a.x + (b.x - a.x) * tt + nx * off, y = a.y + (b.y - a.y) * tt + ny * off;
                c.beginPath(); c.ellipse(x, y, 0.6 + hash(k * 5.5) * 1.3, 0.5 + hash(k * 2.2) * 0.9,
                    hash(k) * 3.14, 0, 6.2832); c.fill();
            }
        }
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
    };
    BrushPen.prototype._bind = function () {
        var self = this, cv = this.base;
        this._onDown = function (e) {
            if (e.button !== undefined && e.button !== 0) return;
            e.preventDefault();
            if (!self._cssW || !self._cssH) self._fit(true);
            self._snap();
            self.drawing = true; self.pts = [];
            self._push(self._pos(e)); self._render();
            try { cv.setPointerCapture(e.pointerId); } catch (err) {}
        };
        this._onMove = function (e) {
            if (!self.drawing) return;
            e.preventDefault();
            var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
            if (!evs || !evs.length) evs = [e];
            for (var i = 0; i < evs.length; i++) self._push(self._pos(evs[i]));
            self._render();
        };
        this._onUp = function () {
            if (!self.drawing) return;
            self.drawing = false;
            var n = self.pts.length;
            for (var i = 1; i <= 3 && n - i >= 0; i++) self.pts[n - i].w *= (0.72 - 0.2 * (i - 1));
            self._render();
            self.bctx.globalAlpha = .9;
            self.bctx.drawImage(self.live, 0, 0, self.live.width, self.live.height, 0, 0, self._cssW, self._cssH);
            self.bctx.globalAlpha = 1;
            self.lctx.clearRect(0, 0, self._cssW, self._cssH);
            self.pts = [];
        };
        this._onResize = function () { self._fit(false); };
        cv.addEventListener('pointerdown', this._onDown);
        cv.addEventListener('pointermove', this._onMove);
        cv.addEventListener('pointerup', this._onUp);
        cv.addEventListener('pointercancel', this._onUp);
        cv.addEventListener('pointerleave', this._onUp);
        window.addEventListener('resize', this._onResize);
    };
    BrushPen.prototype._snap = function () {
        if (!this.base.width) return;
        var t = document.createElement('canvas');
        t.width = this.base.width; t.height = this.base.height;
        t.getContext('2d').drawImage(this.base, 0, 0);
        this.snaps.push(t);
        if (this.snaps.length > 10) this.snaps.shift();
    };
    BrushPen.prototype.setColor = function (c) { this.color = c; };
    BrushPen.prototype.setWidth = function (w) { this.width = w; };
    BrushPen.prototype.clear = function () { this._snap(); this.bctx.clearRect(0, 0, this._cssW, this._cssH); };
    BrushPen.prototype.undo = function () {
        var t = this.snaps.pop(); if (!t) return;
        this.bctx.clearRect(0, 0, this._cssW, this._cssH);
        this.bctx.drawImage(t, 0, 0, t.width, t.height, 0, 0, this._cssW, this._cssH);
    };
    window.BrushPen = { mount: function (c, o) { return new BrushPen(c, o); } };

    /* ==========================================================
       BrushPath：沿 SVG 路径自动书写
       ========================================================== */
    var BrushPath = (function () {
        function paths(svg) { return Array.prototype.slice.call(svg.querySelectorAll('[data-bp]')); }
        function setup(svg) {
            paths(svg).forEach(function (p) {
                var L = p.getTotalLength();
                p.__L = L;
                p.style.strokeDasharray = L + ' ' + L;
                p.style.strokeDashoffset = L;
            });
            var tip = svg.querySelector('[data-bp-tip]');
            if (tip) { tip.style.opacity = '0'; tip.setAttribute('cx', -20); tip.setAttribute('cy', -20); }
        }
        function showAll(svg) {
            paths(svg).forEach(function (p) { p.style.strokeDashoffset = '0'; });
            var tip = svg.querySelector('[data-bp-tip]'); if (tip) tip.style.opacity = '0';
        }
        function play(svg) {
            if (!svg) return;
            var ps = paths(svg), tip = svg.querySelector('[data-bp-tip]');
            if (RM) { showAll(svg); return; }
            ps.forEach(function (p) {
                if (!p.__L) {
                    var L = p.getTotalLength(); p.__L = L;
                    p.style.strokeDasharray = L + ' ' + L;
                }
                p.style.strokeDashoffset = p.__L;
            });
            var st = svg.__bpState || (svg.__bpState = { i: 0, start: 0, raf: 0 });
            cancelAnimationFrame(st.raf);
            st.i = 0; st.start = 0;
            function frame(ts) {
                if (!st.start) st.start = ts;
                while (st.i < ps.length) {
                    var p = ps[st.i], dur = +(p.getAttribute('data-bp-dur') || 800);
                    var t = clamp((ts - st.start) / dur, 0, 1);
                    var e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
                    p.style.strokeDashoffset = (p.__L * (1 - e)).toFixed(2);
                    if (tip) {
                        var q = p.getPointAtLength(p.__L * e);
                        tip.setAttribute('cx', q.x.toFixed(1)); tip.setAttribute('cy', q.y.toFixed(1));
                        tip.style.opacity = '1';
                    }
                    if (t < 1) break;
                    st.start = ts; st.i++;
                }
                if (st.i < ps.length) st.raf = requestAnimationFrame(frame);
                else if (tip) tip.style.opacity = '0';
            }
            frame(performance.now());
        }
        function auto(svg) {
            if (!svg) return;
            setup(svg);
            if (RM) { showAll(svg); return; }
            if (!('IntersectionObserver' in window)) { play(svg); return; }
            var ob = new IntersectionObserver(function (es) {
                es.forEach(function (en) { if (en.isIntersecting) { ob.disconnect(); play(svg); } });
            }, { threshold: .35 });
            ob.observe(svg);
        }
        return { play: play, auto: auto, setup: setup, showAll: showAll };
    })();
    window.BrushPath = BrushPath;

    /* ==========================================================
       02 · WaterBloom：点击处水彩绽开
       ========================================================== */
    function WaterBloom(canvas) {
        this.cv = canvas; this.ctx = canvas.getContext('2d');
        this.blooms = []; this.raf = 0;
        this.lite = isMobileFx();
        this.lastSplash = 0;
        this._fit();
    }
    WaterBloom.prototype._fit = function () {
        /* 轻量模式把画布分辨率降到 1x，像素量减少约 3/4 */
        var d = this.lite ? 1 : dpr(), w = window.innerWidth, h = window.innerHeight;
        this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d);
        this.ctx.setTransform(d, 0, 0, d, 0, 0);
        this.W = w; this.H = h;
    };
    WaterBloom.prototype._contour = function (seed, n) {
        var a = new Array(n), p1 = hash(seed) * 6.283, p2 = hash(seed + 9.1) * 6.283, p3 = hash(seed + 21.7) * 6.283;
        for (var i = 0; i < n; i++) {
            var t = i / n * 6.283;
            a[i] = 1 + 0.115 * Math.sin(3 * t + p1) + 0.075 * Math.sin(5 * t + p2)
                + 0.045 * Math.sin(8 * t + p3) + (hash(seed * 13 + i) - 0.5) * 0.045;
        }
        return a;
    };
    WaterBloom.prototype._path = function (c, cx, cy, R, shape, rot) {
        var n = shape.length, pts = [], i;
        for (i = 0; i < n; i++) {
            var ang = rot + i / n * 6.283, r = R * shape[i];
            pts.push([cx + Math.cos(ang) * r, cy + Math.sin(ang) * r]);
        }
        var mx = (pts[n - 1][0] + pts[0][0]) / 2, my = (pts[n - 1][1] + pts[0][1]) / 2;
        c.beginPath(); c.moveTo(mx, my);
        for (i = 0; i < n; i++) {
            var p = pts[i], q = pts[(i + 1) % n];
            c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
        }
        c.closePath();
    };
    WaterBloom.prototype.splash = function (x, y, opt) {
        opt = opt || {};
        var lite = this.lite;
        var now = performance.now();
        /* 轻量模式节流：160ms 内只允许一次 */
        if (lite && now - this.lastSplash < 160) return;
        if (lite) this.lastSplash = now;

        var seed = opt.seed || Math.random() * 1000;
        var color = opt.color || PALETTE[Math.floor(Math.random() * PALETTE.length)];
        var rgb = hex2rgb(color);
        var R = opt.radius || (lite ? 18 + Math.random() * 10 : 58 + Math.random() * 46);
        var petals = opt.petals || (lite ? 1 : 3);
        var life = opt.life || (lite ? 620 : 1450);
        var layers = [], i;
        for (i = 0; i < petals; i++) {
            layers.push({
                seed: seed + i * 7.3,
                scale: 0.62 + i * 0.19 + (hash(seed + i) * 0.12),
                dx: (hash(seed + i * 3.3) - 0.5) * R * 0.34,
                dy: (hash(seed + i * 5.7) - 0.5) * R * 0.34,
                rot: hash(seed + i * 2.9) * 6.283,
                shape: this._contour(seed + i * 7.3, lite ? 12 : 26),
                delay: i * 95,
                alpha: lite ? 0.26 : (0.20 + 0.07 * i)
            });
        }
        var drops = [];
        var dn = (RM || lite) ? 0 : (4 + Math.floor(hash(seed) * 5));
        for (i = 0; i < dn; i++) {
            var a = hash(seed + i * 1.7) * 6.283, dist = R * (0.85 + hash(seed + i * 4.1) * 0.95);
            drops.push({
                x: Math.cos(a) * dist, y: Math.sin(a) * dist,
                r: 2 + hash(seed + i * 8.3) * 7, delay: 180 + hash(seed + i * 6.1) * 260,
                alpha: 0.16 + hash(seed + i * 2.2) * 0.16
            });
        }
        var grains = [];
        var gn = (RM || lite) ? 0 : 34;
        for (i = 0; i < gn; i++) {
            var ga = hash(seed + i * 3.9) * 6.283, gr = Math.sqrt(hash(seed + i * 7.7)) * R * 0.88;
            grains.push({
                x: Math.cos(ga) * gr, y: Math.sin(ga) * gr,
                r: 0.5 + hash(seed + i * 11.1) * 1.4, alpha: 0.08 + hash(seed + i * 13.3) * 0.12
            });
        }
        this.blooms.push({ x: x, y: y, R: R, rgb: rgb, life: life, t0: performance.now() - 140, layers: layers, drops: drops, grains: grains, seed: seed });
        var cap = lite ? 3 : 14;
        if (this.blooms.length > cap) this.blooms.shift();
        this._draw(performance.now());
        if (!this.raf) {
            var self = this;
            this.raf = requestAnimationFrame(function (t2) { self._loop(t2); });
        }
    };
    WaterBloom.prototype._draw = function (ts) {
        var c = this.ctx;
        c.clearRect(0, 0, this.W, this.H);
        var alive = false;
        for (var b = 0; b < this.blooms.length; b++) {
            var B = this.blooms[b];
            if (!B.t0) B.t0 = ts;
            var t = ts - B.t0;
            if (t > B.life + 320) continue;
            alive = true;
            var p = clamp(t / B.life, 0, 1);
            var global = (p < 0.14 ? p / 0.14 : 1) * (p > 0.6 ? (1 - (p - 0.6) / 0.4) * 0.9 + 0.1 : 1);
            c.globalCompositeOperation = 'multiply';
            var rgb = B.rgb;
            for (var i = 0; i < B.layers.length; i++) {
                var L = B.layers[i], lt = clamp((t - L.delay) / (B.life * 0.62), 0, 1);
                if (lt <= 0) continue;
                var e = 1 - Math.pow(1 - lt, 3);
                var R = B.R * L.scale * e;
                var alpha = L.alpha * global * (0.55 + 0.45 * e);
                var cx = B.x + L.dx * e, cy = B.y + L.dy * e;
                var g = c.createRadialGradient(cx, cy, R * 0.08, cx, cy, R);
                g.addColorStop(0, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + Math.min(1, alpha * 1.15).toFixed(3) + ')');
                g.addColorStop(0.55, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + (alpha * 0.9).toFixed(3) + ')');
                g.addColorStop(1, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0)');
                this._path(c, cx, cy, R, L.shape, L.rot);
                c.fillStyle = g; c.fill();
                if (!this.lite) {
                    c.globalAlpha = global * 0.5;
                    c.strokeStyle = 'rgba(' + Math.round(rgb[0] * 0.72) + ',' + Math.round(rgb[1] * 0.72) + ',' +
                        Math.round(rgb[2] * 0.72) + ',' + (L.alpha * 0.9).toFixed(3) + ')';
                    c.lineWidth = 1.2; c.stroke();
                    c.globalAlpha = 1;
                }
            }
            c.globalCompositeOperation = 'multiply';
            for (var k = 0; k < B.grains.length; k++) {
                var G = B.grains[k], gp = clamp((t - 140) / (B.life * 0.5), 0, 1);
                if (gp <= 0) continue;
                c.beginPath(); c.arc(B.x + G.x * gp, B.y + G.y * gp, G.r, 0, 6.2832);
                c.fillStyle = 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + (G.alpha * global).toFixed(3) + ')'; c.fill();
            }
            for (var j = 0; j < B.drops.length; j++) {
                var D = B.drops[j], dt = clamp((t - D.delay) / 320, 0, 1);
                if (dt <= 0) continue;
                var ee = 1 - Math.pow(1 - dt, 3);
                c.beginPath(); c.arc(B.x + D.x * ee, B.y + D.y * ee, D.r * ee, 0, 6.2832);
                c.fillStyle = 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + (D.alpha * global).toFixed(3) + ')'; c.fill();
            }
        }
        c.globalCompositeOperation = 'source-over';
        this.blooms = this.blooms.filter(function (B) { return ts - B.t0 <= B.life + 320; });
        return alive || this.blooms.length > 0;
    };
    WaterBloom.prototype._loop = function (ts) {
        var self = this;
        var more = this._draw(ts);
        if (more) this.raf = requestAnimationFrame(function (t2) { self._loop(t2); });
        else { this.raf = 0; this.ctx.clearRect(0, 0, this.W, this.H); }
    };
    WaterBloom.prototype.auto = function () {
        var self = this;
        if (this._onDown) return;
        this._onDown = function (e) {
            if (e.button !== undefined && e.button !== 0) return;
            if (document.documentElement.classList.contains('fx-quiet')) return;
            var tg = e.target;
            if (tg && tg.closest && tg.closest('[data-wc-off], input, select, textarea, .bp-wrap')) return;
            self.splash(e.clientX, e.clientY);
        };
        this._onResize = function () { self._fit(); };
        document.addEventListener('pointerdown', this._onDown, { passive: true });
        window.addEventListener('resize', this._onResize);
    };
    var wbInst = null;
    window.WaterBloom = {
        boot: function (id) {
            var cv = document.getElementById(id || 'wcLayer');
            if (!cv) return null;
            if (!wbInst) wbInst = new WaterBloom(cv);
            wbInst.auto();
            return wbInst;
        },
        splash: function (x, y, o) { return wbInst ? wbInst.splash(x, y, o) : null; }
    };

    /* ==========================================================
       03 · ScrollVine：藤蔓随滚动生长
       ========================================================== */
    var NS = 'http://www.w3.org/2000/svg';
    function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
    function mk(tag, attrs) {
        var e = document.createElementNS(NS, tag);
        for (var k in attrs) if (attrs.hasOwnProperty(k)) e.setAttribute(k, attrs[k]);
        return e;
    }
    var LEAF_D = 'M0,0 C7,-9 20,-11 27,-2 C20,8 7,9 0,0 Z';
    var TENDRIL_D = 'M0,0 C10,-2 16,-9 13,-16 C10,-22 2,-21 1,-15 C0,-10 6,-8 9,-11';

    function Vine(host) {
        this.host = host;
        this.mode = host.getAttribute('data-vine-mode') || 'page';
        this.H = +(host.getAttribute('data-vine-height') || 900);
        this.W = this.mode === 'element' ? 1000 : 150;
        this._build();
    }
    Vine.prototype._build = function () {
        var svg = mk('svg', {
            class: 'vine-svg', viewBox: '0 0 ' + this.W + ' ' + this.H,
            preserveAspectRatio: this.mode === 'element' ? 'none' : 'xMidYMin meet',
            'aria-hidden': 'true'
        });
        var H = this.H, W = this.W;
        var cx = this.mode === 'element' ? W * 0.5 : W * 0.26;
        if (this.mode === 'element') {
            this.stemD = 'M0,' + (H * 0.55) + ' C' + W * 0.12 + ',' + (H * 0.16) + ' ' + W * 0.22 + ',' + (H * 0.88) +
                ' ' + W * 0.34 + ',' + (H * 0.5) + ' C' + W * 0.46 + ',' + (H * 0.12) + ' ' + W * 0.58 + ',' + (H * 0.9) +
                ' ' + W * 0.7 + ',' + (H * 0.5) + ' C' + W * 0.82 + ',' + (H * 0.16) + ' ' + W * 0.92 + ',' + (H * 0.84) +
                ' ' + W + ',' + (H * 0.5);
        } else {
            this.stemD = 'M' + cx + ',0 C' + (cx + 34) + ',' + (H * 0.08) + ' ' + (cx - 30) + ',' + (H * 0.16) + ' ' + cx + ',' + (H * 0.26) +
                ' C' + (cx + 32) + ',' + (H * 0.36) + ' ' + (cx - 32) + ',' + (H * 0.45) + ' ' + cx + ',' + (H * 0.55) +
                ' C' + (cx + 30) + ',' + (H * 0.65) + ' ' + (cx - 30) + ',' + (H * 0.74) + ' ' + cx + ',' + (H * 0.84) +
                ' C' + (cx + 24) + ',' + (H * 0.91) + ' ' + (cx - 18) + ',' + (H * 0.96) + ' ' + cx + ',' + H;
        }
        this.stem = mk('path', { class: 'v-stem', d: this.stemD });
        this.stem2 = mk('path', { class: 'v-stem2', d: this.stemD });
        svg.appendChild(this.stem2); svg.appendChild(this.stem);
        this.host.appendChild(svg);
        this.svg = svg;
        try { this.L = this.stem.getTotalLength(); } catch (e) { this.L = this.mode === 'element' ? W * 1.2 : H * 1.2; }
        this.stem.style.strokeDasharray = this.L + ' ' + this.L;
        this.stem.style.strokeDashoffset = this.L;
        this.stem2.style.strokeDasharray = this.L + ' ' + this.L;
        this.stem2.style.strokeDashoffset = this.L;
        this._decor();
    };
    Vine.prototype._decor = function () {
        var n = this.mode === 'element' ? 11 : 14;
        this.items = [];
        for (var i = 0; i < n; i++) {
            var t = (i + 0.6) / (n + 0.6);
            var p = this._point(t), ang = p.a * 180 / Math.PI;
            var side = (i % 2) ? 1 : -1;
            var g = mk('g', { transform: 'translate(' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')' });
            var leaf = mk('path', {
                class: 'v-leaf', d: LEAF_D,
                transform: 'rotate(' + (side * 52 + (i % 3) * 8).toFixed(1) + ') scale(0)'
            });
            g.appendChild(leaf);
            var tend = null;
            if (i % 3 === 1) {
                tend = mk('path', {
                    class: 'v-tendril', d: TENDRIL_D,
                    transform: 'rotate(' + (-side * 70).toFixed(1) + ') scale(0)'
                });
                g.appendChild(tend);
            }
            var flower = null;
            if (i === n - 2 || i === n - 3) {
                flower = mk('g', { transform: 'scale(0)' });
                for (var k = 0; k < 5; k++) {
                    flower.appendChild(mk('path', {
                        class: 'v-flower', d: 'M0,0 C5,-4 10,-2 10,3 C7,7 2,6 0,0 Z',
                        transform: 'rotate(' + (k * 72) + ')'
                    }));
                }
                flower.appendChild(mk('circle', { class: 'v-bud', cx: 0, cy: 0, r: 2.4 }));
                g.appendChild(flower);
            }
            this.svg.appendChild(g);
            this.items.push({ t: t, leaf: leaf, tend: tend, flower: flower, side: side });
        }
    };
    Vine.prototype._point = function (t) {
        var L = this.L, d = Math.max(1.5, L * 0.004);
        var a = this.stem.getPointAtLength(clamp(L * t - d, 0, L));
        var b = this.stem.getPointAtLength(clamp(L * t + d, 0, L));
        var m = this.stem.getPointAtLength(clamp(L * t, 0, L));
        return { x: m.x, y: m.y, a: Math.atan2(b.y - a.y, b.x - a.x) };
    };
    Vine.prototype.setProgress = function (p) {
        p = clamp(p, 0, 1); this.p = p;
        this.stem.style.strokeDashoffset = (this.L * (1 - p)).toFixed(1);
        this.stem2.style.strokeDashoffset = (this.L * (1 - clamp(p * 0.94 - 0.03, 0, 1))).toFixed(1);
        for (var i = 0; i < this.items.length; i++) {
            var it = this.items[i];
            var s = smooth((p - it.t) / 0.09);
            it.leaf.setAttribute('transform', 'rotate(' + (it.side * 52 + (i % 3) * 8) + ') scale(' + (s * 0.92).toFixed(3) + ')');
            it.leaf.style.opacity = s.toFixed(2);
            if (it.tend) {
                var st = smooth((p - it.t - 0.02) / 0.1);
                it.tend.setAttribute('transform', 'rotate(' + (-it.side * 70) + ') scale(' + (st * 0.9).toFixed(3) + ')');
            }
            if (it.flower) {
                var sf = smooth((p - it.t - 0.03) / 0.08);
                it.flower.setAttribute('transform', 'scale(' + sf.toFixed(3) + ')');
            }
        }
    };

    var vines = [], vineRaf = 0;
    function vineMeasure() {
        var doc = document.documentElement;
        var max = Math.max(1, doc.scrollHeight - window.innerHeight);
        return { page: clamp(window.scrollY / max, 0, 1), vh: window.innerHeight };
    }
    function vineFrame() {
        vineRaf = 0;
        var m = vineMeasure();
        for (var i = 0; i < vines.length; i++) {
            var v = vines[i];
            if (v.mode === 'page') v.setProgress(m.page);
            else {
                var r = v.host.getBoundingClientRect();
                v.setProgress(clamp((m.vh - r.top) / (m.vh + r.height * 0.55), 0, 1));
            }
        }
    }
    function vineRequest() { if (!vineRaf) vineRaf = requestAnimationFrame(vineFrame); }
    function initVines() {
        var hosts = Array.prototype.slice.call(document.querySelectorAll('[data-vine]'));
        hosts.forEach(function (h) {
            if (h.__vineDone) return;
            h.__vineDone = true;
            vines.push(new Vine(h));
        });
        if (!vines.length) return;
        if (RM) { vines.forEach(function (v) { v.setProgress(1); }); return; }
        window.addEventListener('scroll', vineRequest, { passive: true });
        window.addEventListener('resize', vineRequest);
        if ('ResizeObserver' in window) {
            try { new ResizeObserver(vineRequest).observe(document.body); } catch (e) {}
        }
        vineFrame();
        setTimeout(vineRequest, 300);
        setTimeout(vineRequest, 1200);
    }
    window.ScrollVine = {
        refresh: function () { vineFrame(); },
        setPageProgress: function (p) { vines.forEach(function (v) { if (v.mode === 'page') v.setProgress(p); }); }
    };

    /* ==========================================================
       启动
       ========================================================== */
    function initPen() {
        var cv = document.getElementById('bpCanvas');
        if (!cv || cv.__penMounted) return;
        cv.__penMounted = true;
        var pen = new BrushPen(cv, { color: '#4a6b4f', width: 16 });
        var det = cv.closest('details');
        if (det) {
            det.addEventListener('toggle', function () {
                if (det.open) setTimeout(function () { pen._fit(false); }, 30);
            });
        }
        var tools = cv.closest('.bp-details') || cv.parentNode;
        if (tools) {
            tools.addEventListener('click', function (e) {
                var sw = e.target.closest('.bp-sw');
                if (!sw) return;
                Array.prototype.forEach.call(tools.querySelectorAll('.bp-sw'), function (b) { b.classList.remove('on'); });
                sw.classList.add('on');
                pen.setColor(sw.getAttribute('data-color'));
            });
        }
        var s = document.getElementById('bpSize');
        if (s) s.addEventListener('input', function () { pen.setWidth(+s.value); });
        var u = document.getElementById('bpUndo');
        if (u) u.addEventListener('click', function () { pen.undo(); });
        var c = document.getElementById('bpClear');
        if (c) c.addEventListener('click', function () { pen.clear(); });
    }

    function boot() {
        initPen();
        Array.prototype.forEach.call(document.querySelectorAll('[data-bp-svg]'), function (svg) { BrushPath.auto(svg); });
        window.WaterBloom.boot('wcLayer');
        initVines();
        // 页面切换时同步「安静模式」
        syncFxQuiet();
        var _showPage = window.showPage;
        if (typeof _showPage === 'function') {
            window.showPage = function () {
                var r = _showPage.apply(this, arguments);
                syncFxQuiet();
                return r;
            };
        }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
})();
