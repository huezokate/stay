(function () {
  "use strict";

  var C = window.STAY_CONFIG;
  var $ = function (sel) { return document.querySelector(sel); };
  var isPlaceholder = function (v) { return !v || String(v).indexOf("REPLACE_ME") !== -1; };
  var money = function (n) { return "$" + Number(n).toLocaleString("en-US"); };

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    if (text != null) node.textContent = text;
    return node;
  }

  /* ---------- Indexing ---------- */
  if (!C.indexable) {
    document.head.appendChild(el("meta", { name: "robots", content: "noindex" }));
  }

  /* ---------- Prices from config ---------- */
  var callIsFree = !Number(C.callPrice);
  document.querySelectorAll("[data-call-price]").forEach(function (n) {
    n.textContent = callIsFree ? (n.getAttribute("data-free-text") || "Free") : money(C.callPrice);
  });
  document.querySelectorAll("[data-call-per]").forEach(function (n) {
    n.textContent = callIsFree ? ", 15 min" : " / 15 min";
  });

  /* ---------- Package cards ---------- */
  var cards = $("#package-cards");
  C.packages.forEach(function (p) {
    var card = el("article", { class: "package" + (p.featured ? " package--featured" : "") });
    if (p.featured) card.appendChild(el("span", { class: "package__tag" }, "Most loved"));
    card.appendChild(el("h3", null, p.name));
    var price = el("p", { class: "package__price" }, money(p.pricePerDay));
    price.appendChild(el("span", null, " / day"));
    card.appendChild(price);
    if (p.blurb) card.appendChild(el("p", { class: "package__blurb" }, p.blurb));
    var ul = el("ul");
    (p.bullets || []).forEach(function (b) { ul.appendChild(el("li", null, b)); });
    card.appendChild(ul);
    cards.appendChild(card);
  });

  /* ---------- Calendly ---------- */
  var cal = $("#calendly-link");
  if (isPlaceholder(C.calendlyUrl)) {
    cal.removeAttribute("href");
    cal.setAttribute("aria-disabled", "true");
    cal.setAttribute("role", "link");
    $("#calendly-note").hidden = false;
  } else {
    cal.href = C.calendlyUrl;
  }

  /* ---------- FAQ ---------- */
  var faq = $("#faq-list");
  C.faq.forEach(function (item) {
    var d = el("details");
    d.appendChild(el("summary", null, item.q));
    var p = el("p");
    p.innerHTML = item.a; // config is Kate-authored, allows <span lang>
    d.appendChild(p);
    faq.appendChild(d);
  });

  /* ---------- Footer ---------- */
  if (!isPlaceholder(C.contactEmail)) {
    var a = el("a", { href: "mailto:" + C.contactEmail }, C.contactEmail);
    $("#footer-contact").appendChild(a);
  }

  /* ---------- Form ---------- */
  var form = $("#booking-form");
  var f = {
    name: $("#f-name"),
    email: $("#f-email"),
    arriving: $("#f-arriving"),
    leaving: $("#f-leaving"),
    pkg: $("#f-package"),
    guests: $("#f-guests"),
  };

  C.packages.forEach(function (p) {
    var o = el("option", { value: p.id }, p.name + " · " + money(p.pricePerDay) + "/day");
    if (p.featured) o.selected = true;
    f.pkg.appendChild(o);
  });
  for (var g = 1; g <= C.maxGuests; g++) {
    f.guests.appendChild(el("option", { value: String(g) }, String(g)));
  }

  function isoLocal(d) {
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }
  function parseISO(s) {
    if (!s) return null;
    var p = s.split("-").map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }
  function addDays(s, n) {
    var d = parseISO(s); d.setDate(d.getDate() + n); return isoLocal(d);
  }

  var today = isoLocal(new Date());
  f.arriving.min = today;
  f.leaving.min = addDays(today, 1);

  function nights() {
    var a = parseISO(f.arriving.value), l = parseISO(f.leaving.value);
    if (!a || !l) return 0;
    return Math.max(0, Math.round((l - a) / 86400000));
  }
  function currentPackage() {
    return C.packages.filter(function (p) { return p.id === f.pkg.value; })[0] || C.packages[0];
  }
  function rate() {
    var extra = (Number(f.guests.value) - 1) * (C.extraGuestPerDay || 0);
    return currentPackage().pricePerDay + extra;
  }
  function total() { return nights() * rate(); }

  function updateTotal() {
    var n = nights();
    $("#total-breakdown").textContent = n
      ? n + (n === 1 ? " day" : " days") + " × " + money(rate())
      : "Pick your dates";
    $("#total-amount").textContent = money(total());
  }

  f.arriving.addEventListener("change", function () {
    if (f.arriving.value) {
      f.leaving.min = addDays(f.arriving.value, 1);
      if (f.leaving.value && f.leaving.value <= f.arriving.value) f.leaving.value = "";
    }
    updateTotal();
  });
  [f.leaving, f.pkg, f.guests].forEach(function (n) {
    n.addEventListener("change", updateTotal);
    n.addEventListener("input", updateTotal);
  });
  updateTotal();

  function setError(input, msg) {
    var err = document.getElementById("err-" + input.id.replace("f-", ""));
    err.textContent = msg || "";
    if (msg) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function validate() {
    var first = null;
    function check(input, msg) {
      setError(input, msg);
      if (msg && !first) first = input;
    }
    check(f.name, f.name.value.trim() ? "" : "Add your name so I know who's writing.");

    var email = f.email.value.trim();
    check(f.email, !email ? "Add your email so I can reply."
      : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "" : "That email looks off. Check for typos.");

    var a = f.arriving.value, l = f.leaving.value;
    check(f.arriving, !a ? "Pick the day you arrive."
      : a < today ? "Pick a date from today onward." : "");
    check(f.leaving, !l ? "Pick the day you leave."
      : a && l <= a ? "Leaving needs to be after arriving." : "");

    if (first) first.focus();
    return !first;
  }

  // Clear an error as soon as the field is fixed
  [f.name, f.email, f.arriving, f.leaving].forEach(function (n) {
    n.addEventListener("input", function () {
      if (n.getAttribute("aria-invalid")) setError(n, "");
    });
  });

  var status = $("#form-status");
  function setStatus(msg, kind) {
    status.textContent = msg;
    status.className = "status" + (kind ? " status--" + kind : "");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    setStatus("");
    if (!validate()) return;

    if (isPlaceholder(C.formspreeEndpoint)) {
      setStatus("This form isn't connected yet, so nothing was sent. Please email me instead.", "err");
      return;
    }

    var fd = new FormData(form);
    var interests = fd.getAll("interest");
    fd.delete("interest");
    fd.set("interests", interests.length ? interests.join(", ") : "None picked");
    fd.set("package", currentPackage().name);
    fd.set("reference", "stay-" + Date.now().toString(36));
    fd.set("days", String(nights()));
    fd.set("rate_per_day", money(rate()));
    fd.set("total", money(total()));
    fd.set("_subject", "New request: " + f.name.value.trim() + ", " + f.arriving.value + " to " + f.leaving.value);

    var btn = $("#submit-btn");
    btn.disabled = true;
    btn.textContent = "Sending…";

    fetch(C.formspreeEndpoint, {
      method: "POST",
      body: fd,
      headers: { Accept: "application/json" },
    })
      .then(function (res) {
        if (!res.ok) {
          // Formspree explains problems (blocked as spam, form not active) in JSON.
          return res.json().catch(function () { return {}; }).then(function (data) {
            var msg = data && data.errors && data.errors.length
              ? data.errors.map(function (x) { return x.message; }).join(" ")
              : "";
            var err = new Error("HTTP " + res.status);
            err.userMessage = msg;
            throw err;
          });
        }
        form.reset();
        f.leaving.min = addDays(today, 1);
        updateTotal();
        setStatus("Dates sent. If you haven't booked your call yet, grab a time above and I'll send your payment link after we talk.", "ok");
      })
      .catch(function (err) {
        setStatus(
          err && err.userMessage
            ? "Your details didn't send: " + err.userMessage
            : "Your details didn't send. Check your connection and try again.",
          "err"
        );
      })
      .then(function () {
        btn.disabled = false;
        btn.textContent = "Send my dates";
      });
  });
})();
