(function () {
  "use strict";

  var modal = document.getElementById("calculator");
  if (!modal) return;

  var elResult = document.getElementById("calc-result");
  var btnMC = modal.querySelector('[data-action="mc"]');
  var btnMR = modal.querySelector('[data-action="mr"]');
  var MAX_DIGITS = 16;

  // ---------- stav ----------
  var cur = "0";        // právě zadávané / zobrazené číslo (interně s tečkou)
  var acc = null;       // první operand
  var op = null;        // čekající operace
  var fresh = false;    // další číslice začne nové číslo
  var afterEquals = false;
  var justOp = false;   // těsně po stisku operátoru (jen výměna operace)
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
    acc = null; op = null; fresh = true; afterEquals = false;
    lastOp = null; lastB = null;
    render();
  }

  function render() {
    var text = error ? error : fmt(cur);
    elResult.textContent = text;

    var len = text.length;
    elResult.className = "calc-result" +
      (error ? " err" : len > 19 ? " xxs" : len > 15 ? " xs" : len > 11 ? " sm" : "");

    btnMC.disabled = !hasMem;
    btnMR.disabled = !hasMem;
  }

  function startNew() {
    if (error) { resetAll(); }
    if (afterEquals) { lastOp = null; lastB = null; afterEquals = false; }
    if (fresh) { cur = "0"; fresh = false; }
  }

  function resetAll() {
    cur = "0"; acc = null; op = null;     fresh = false; afterEquals = false; lastOp = null; lastB = null; error = null;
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
      if (op && justOp) {          // jen výměna operace
        op = o;
        return;
      }
      var val = parseFloat(cur);
      if (op) {
        var r = compute(acc, op, val);
        if (r === null) return setError("Nelze dělit nulou");
        acc = r;
        cur = toStr(acc);
      } else {
        acc = val;
      }
      op = o;
      justOp = true;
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
                lastOp = op; lastB = val;
        op = null; acc = null;
      } else if (lastOp) {
        r = compute(val, lastOp, lastB);
        if (r === null) return setError("Nelze dělit nulou");
              } else {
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
              } else {
        r = 0;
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
        cur = toStr(r);
    fresh = true;
  }

  function run(action, value) {
    if (!actions[action]) return;
    if (action !== "op") justOp = false;
    actions[action](value);
    render();
  }

  // ---------- klikání myší ----------
  modal.addEventListener("mousedown", function (e) {
    // tlačítko nezíská fokus, takže Enter nespustí poslední kliknuté tlačítko
    if (e.target.closest(".calc-btn")) e.preventDefault();
  });
  modal.addEventListener("click", function (e) {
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

  // ---------- zavření okna ----------
  function close() {
    window.close();
    // když okno nešlo zavřít (otevřeno jako běžná záložka), vrať se na web
    setTimeout(function () { if (!window.closed) window.location.href = "/"; }, 150);
  }

  render();
})();
