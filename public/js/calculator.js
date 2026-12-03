(function () {
  "use strict";

  var modal = document.getElementById("calculator");
  if (!modal) return;

  var elResult = document.getElementById("calc-result");
  var elExpr = document.getElementById("calc-expr");
  var btnMC = modal.querySelector('[data-action="mc"]');
  var btnMR = modal.querySelector('[data-action="mr"]');

  var SYMBOL = { "+": "+", "-": "\u2212", "*": "\u00d7", "/": "\u00f7" };
  var MAX_DIGITS = 16;

  // ---------- stav ----------
  var cur = "0";        // právě zadávané / zobrazené číslo (interně s tečkou)
  var acc = null;       // první operand
  var op = null;        // čekající operace
  var expr = "";        // řádek nad displejem
  var fresh = false;    // další číslice začne nové číslo
  var afterEquals = false;
  var lastOp = null, lastB = null; // opakované stisknutí "="
  var error = null;     // text chyby
  var mem = 0, hasMem = false;

  // ---------- pomocné funkce ----------
  function clean(n) {
    if (!isFinite(n)) return null;
    return parseFloat(n.toPrecision(15));
  }
  function toStr(n) { return String(n); }

  function fmt(str) {
    str = String(str);
    var neg = str.charAt(0) === "-";
    if (neg) str = str.slice(1);
    if (/e/i.test(str)) return (neg ? "-" : "") + str.replace(".", ",");
    var parts = str.split(".");
    var int = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
    var out = int + (parts.length > 1 ? "," + parts[1] : "");
    return (neg ? "-" : "") + out;
  }

  function compute(a, o, b) {
    var r;
    if (o === "+") r = a + b;
    else if (o === "-") r = a - b;
    else if (o === "*") r = a * b;
    else if (o === "/") {
      if (b === 0) return null;
      r = a / b;
    }
    return clean(r);
  }

  function setError(msg) {
    error = msg;
    acc = null; op = null; expr = ""; fresh = true; afterEquals = false;
    lastOp = null; lastB = null;
    render();
  }

  function render() {
    var text = error ? error : fmt(cur);
    elResult.textContent = text;
    elExpr.textContent = expr;

    var len = text.length;
    elResult.className = "calc-result" +
      (error ? " err" : len > 19 ? " xxs" : len > 15 ? " xs" : len > 11 ? " sm" : "");

    btnMC.disabled = !hasMem;
    btnMR.disabled = !hasMem;
  }

  function startNew() {
    if (error) { resetAll(); }
    if (afterEquals) { expr = ""; lastOp = null; lastB = null; afterEquals = false; }
    if (fresh) { cur = "0"; fresh = false; }
  }

  function resetAll() {
    cur = "0"; acc = null; op = null; expr = "";
    fresh = false; afterEquals = false; lastOp = null; lastB = null; error = null;
  }

  // ---------- akce ----------
  var actions = {
    digit: function (d) {
      startNew();
      if (cur.replace(/[-.]/g, "").length >= MAX_DIGITS) return;
      cur = cur === "0" ? d : cur + d;
    },

    decimal: function () {
      startNew();
      if (cur.indexOf(".") === -1) cur += ".";
    },

    op: function (o) {
      if (error) return;
      if (op && fresh && !afterEquals) {          // jen výměna operace
        op = o;
        expr = fmt(toStr(acc)) + " " + SYMBOL[o];
        return;
      }
      var val = parseFloat(cur);
      if (op && !fresh) {
        var r = compute(acc, op, val);
        if (r === null) return setError("Nelze dělit nulou");
        acc = r;
        cur = toStr(acc);
      } else {
        acc = val;
      }
      op = o;
      expr = fmt(toStr(acc)) + " " + SYMBOL[o];
      fresh = true;
      afterEquals = false;
      lastOp = null; lastB = null;
    },

    equals: function () {
      if (error) return;
      var val = parseFloat(cur), r;
      if (op) {
        r = compute(acc, op, val);
        if (r === null) return setError("Nelze dělit nulou");
        expr = fmt(toStr(acc)) + " " + SYMBOL[op] + " " + fmt(toStr(val)) + " =";
        lastOp = op; lastB = val;
        op = null; acc = null;
      } else if (lastOp) {
        r = compute(val, lastOp, lastB);
        if (r === null) return setError("Nelze dělit nulou");
        expr = fmt(toStr(val)) + " " + SYMBOL[lastOp] + " " + fmt(toStr(lastB)) + " =";
      } else {
        expr = fmt(toStr(val)) + " =";
        r = val;
      }
      cur = toStr(r);
      fresh = true;
      afterEquals = true;
    },

    percent: function () {
      if (error) return;
      var val = parseFloat(cur), r;
      if (op) {
        r = clean(acc * val / 100);
        expr = fmt(toStr(acc)) + " " + SYMBOL[op] + " " + fmt(toStr(r));
      } else {
        r = 0;
        expr = "0";
      }
      cur = toStr(r);
      fresh = true;
    },

    recip: function () { unary("recip"); },
    sqr: function () { unary("sqr"); },
    sqrt: function () { unary("sqrt"); },

    neg: function () {
      if (error || cur === "0") return;
      cur = cur.charAt(0) === "-" ? cur.slice(1) : "-" + cur;
    },

    ce: function () {
      if (error || afterEquals) return resetAll(), void 0;
      cur = "0"; fresh = false;
    },

    c: function () { resetAll(); },

    back: function () {
      if (error) return resetAll();
      if (fresh) return;
      cur = cur.length > 1 && !(cur.length === 2 && cur.charAt(0) === "-")
        ? cur.slice(0, -1) : "0";
    },

    mc: function () { mem = 0; hasMem = false; },
    mr: function () {
      if (!hasMem) return;
      if (error) resetAll();
      cur = toStr(mem); fresh = true;
    },
    mplus: function () {
      if (error) return;
      mem = clean(mem + parseFloat(cur)); hasMem = true; fresh = true;
    },
    mminus: function () {
      if (error) return;
      mem = clean(mem - parseFloat(cur)); hasMem = true; fresh = true;
    },
    ms: function () {
      if (error) return;
      mem = parseFloat(cur); hasMem = true; fresh = true;
    }
  };

  function unary(kind) {
    if (error) return;
    var val = parseFloat(cur), r, label, shown = fmt(toStr(val));
    if (kind === "sqr") { r = val * val; label = "sqr(" + shown + ")"; }
    else if (kind === "recip") {
      if (val === 0) return setError("Nelze dělit nulou");
      r = 1 / val; label = "1/(" + shown + ")";
    } else {
      if (val < 0) return setError("Neplatný vstup");
      r = Math.sqrt(val); label = "\u221a(" + shown + ")";
    }
    r = clean(r);
    if (r === null) return setError("Přetečení");
    expr = (op ? fmt(toStr(acc)) + " " + SYMBOL[op] + " " : "") + label;
    cur = toStr(r);
    fresh = true;
  }

  function run(action, value) {
    if (!actions[action]) return;
    actions[action](value);
    render();
  }

  // ---------- klikání myší ----------
  modal.addEventListener("mousedown", function (e) {
    // tlačítko nezíská fokus, takže Enter nespustí poslední kliknuté tlačítko
    if (e.target.closest(".calc-btn")) e.preventDefault();
  });
  modal.addEventListener("click", function (e) {
    if (e.target === modal) return close();                 // klik mimo okno
    if (e.target.closest("[data-calc-close]")) return close();
    var btn = e.target.closest(".calc-btn");
    if (btn && !btn.disabled) run(btn.dataset.action, btn.dataset.value);
  });

  // ---------- klávesnice ----------
  var KEYMAP = {
    "+": ["op", "+"], "-": ["op", "-"], "*": ["op", "*"], "/": ["op", "/"],
    "Enter": ["equals"], "=": ["equals"],
    ",": ["decimal"], ".": ["decimal"],
    "%": ["percent"],
    "Backspace": ["back"], "Delete": ["ce"]
  };

  function flash(action, value) {
    var sel = '.calc-btn[data-action="' + action + '"]' +
      (value !== undefined ? '[data-value="' + value + '"]' : "");
    var btn = modal.querySelector(sel);
    if (!btn) return;
    btn.classList.add("is-pressed");
    setTimeout(function () { btn.classList.remove("is-pressed"); }, 120);
  }

  document.addEventListener("keydown", function (e) {
    if (modal.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); return close(); }
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    var m = null;
    if (/^[0-9]$/.test(e.key)) m = ["digit", e.key];
    else if (KEYMAP[e.key]) m = KEYMAP[e.key];
    else if (e.key === "c" || e.key === "C") m = ["c"];
    if (!m) return;

    e.preventDefault();
    flash(m[0], m[1]);
    run(m[0], m[1]);
  });

  // ---------- otevření / zavření ----------
  var lastFocus = null, closeTimer = null;

  function open() {
    clearTimeout(closeTimer);
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("calc-lock");
    requestAnimationFrame(function () { modal.classList.add("is-open"); });
    render();
    modal.querySelector(".calc-window").focus({ preventScroll: true });
  }

  function close() {
    modal.classList.remove("is-open");
    document.body.classList.remove("calc-lock");
    closeTimer = setTimeout(function () { modal.hidden = true; }, 150);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener("click", function (e) {
    var trigger = e.target.closest("[data-open-calculator]");
    if (trigger) { e.preventDefault(); open(); }
  });

  render();
})();
