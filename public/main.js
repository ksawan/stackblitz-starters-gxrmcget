import { COUNTRIES, PRICING } from "./config.js";

async function loadPartials() {
  const headerTarget = document.querySelector("[data-include='header']");
  const footerTarget = document.querySelector("[data-include='footer']");

  const [header, footer] = await Promise.all([
    fetch("/partials/header.html").then(r => r.text()),
    fetch("/partials/footer.html").then(r => r.text())
  ]);

  if (headerTarget) headerTarget.innerHTML = header;
  if (footerTarget) footerTarget.innerHTML = footer;

  wireHeader();
  fillCountriesMenus();
  fillFooterCountries();
  setYear();
}

function wireHeader(){
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");

  if (navToggle && navMenu){
    navToggle.addEventListener("click", () => {
      const open = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
  }

  const dd = document.querySelector(".nav-dd");
  const btn = document.querySelector(".nav-dd-btn");
  if (dd && btn){
    btn.addEventListener("click", () => {
      dd.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(dd.classList.contains("open")));
    });

    document.addEventListener("click", (e) => {
      if (!dd.contains(e.target)){
        dd.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }
}

function fillCountriesMenus(){
  const menu = document.getElementById("countriesMenu");
  if (menu){
    menu.innerHTML = `
      <div class="dd-grid">
        ${COUNTRIES.map(c => `
          <a class="dd-item" href="/countries/${c.slug}.html">
            <strong>${c.name}</strong>
            <span>${c.blurb}</span>
          </a>
        `).join("")}
      </div>
    `;
  }

  document.querySelectorAll("[data-countries-grid]").forEach(grid => {
    grid.innerHTML = COUNTRIES.map(c => `
      <article class="card">
        <div class="card-img" style="background-image:url('${c.heroImg}')"></div>
        <div class="card-body">
          <h3>${c.name}</h3>
          <p>${c.blurb}</p>
        </div>
        <div class="card-actions">
          <a class="btn btn-outline" href="/countries/${c.slug}.html">View Details</a>
          <a class="btn btn-primary" href="/eligibility.html">Check Eligibility</a>
        </div>
      </article>
    `).join("");
  });

  document.querySelectorAll("[data-pricing-grid]").forEach(grid => {
    grid.innerHTML = PRICING.map(p => `
      <div class="price">
        <span class="tag">${p.highlight}</span>
        <h3>${p.name}</h3>
        <div class="amt">AED ${p.priceAed.toLocaleString()}</div>
        <div class="muted">One-time service fee</div>
        <ul>${p.features.map(f => `<li>${f}</li>`).join("")}</ul>
        <a class="btn btn-primary" href="/checkout.html?pkg=${encodeURIComponent(p.id)}">Continue</a>
      </div>
    `).join("");
  });
}

function fillFooterCountries(){
  const ul = document.getElementById("footerCountries");
  if (!ul) return;
  ul.innerHTML = COUNTRIES.map(c => `<li><a href="/countries/${c.slug}.html">${c.name}</a></li>`).join("");
}

function setYear(){
  const y = document.getElementById("yearNow");
  if (y) y.textContent = String(new Date().getFullYear());
}

function wireHeroTabs(){
  const tabs = document.querySelectorAll("[data-tab]");
  const panels = document.querySelectorAll("[data-panel]");
  if (!tabs.length || !panels.length) return;

  tabs.forEach(t => {
    t.addEventListener("click", () => {
      tabs.forEach(x => x.classList.remove("active"));
      t.classList.add("active");
      const key = t.getAttribute("data-tab");
      panels.forEach(p => {
        p.style.display = p.getAttribute("data-panel") === key ? "block" : "none";
      });
    });
  });
}

function wireEligibility(){
  const form = document.getElementById("eligibilityForm");
  const output = document.getElementById("eligibilityResult");
  if (!form || !output) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    output.innerHTML = `<div class="notice">Checking your profile…</div>`;

    const fd = new FormData(form);
    const payload = Object.fromEntries(fd.entries());

    try{
      const r = await fetch("/api/eligibility-check", {
        method: "POST",
        headers: { "Content-Type":"application/json" },
        body: JSON.stringify(payload)
      });
      const data = await r.json();
      if (!data.ok) throw new Error("failed");

      const slug = (data.recommendedCountry || "Portugal").toLowerCase();

      output.innerHTML = `
        <div class="notice">
          <strong>Score:</strong> ${data.score}/100<br/>
          <strong>Recommended:</strong> ${data.recommendedCountry}<br/>
          <span class="muted">${data.note}</span>
        </div>
        <div style="margin-top:12px; display:flex; gap:10px; flex-wrap:wrap;">
          <a class="btn btn-primary" href="/countries/${slug}.html">View ${data.recommendedCountry}</a>
          <a class="btn btn-outline" href="https://wa.me/971521361920" target="_blank" rel="noopener">
            <i class="fa-brands fa-whatsapp"></i> Talk on WhatsApp
          </a>
        </div>
      `;
    }catch(err){
      output.innerHTML = `<div class="notice">We couldn’t complete the check. Please try again or contact us on WhatsApp.</div>`;
    }
  });
}

function wireCheckout(){
  const holder = document.getElementById("checkoutBox");
  if (!holder) return;

  const params = new URLSearchParams(window.location.search);
  const pkgId = params.get("pkg") || "standard";
  const status = params.get("status");

  const pkg = PRICING.find(p => p.id === pkgId) || PRICING[1];
  const countryOptions = COUNTRIES.map(c => `<option value="${c.name}">${c.name}</option>`).join("");

  holder.innerHTML = `
    ${status ? `<div class="notice">Payment status: <strong>${status}</strong></div>` : ""}

    <div class="card">
      <div class="card-body">
        <h3>${pkg.name} Package </h3>
        <p class="muted">Total: <strong>AED ${pkg.priceAed.toLocaleString()}</strong></p>

        <div class="form" style="margin-top:14px;">
          <div class="field">
            <label>Full Name</label>
            <input id="coName" placeholder="Your name" required />
          </div>

          <div class="grid-2">
            <div class="field">
              <label>Email</label>
              <input id="coEmail" type="email" placeholder="you@email.com" required />
            </div>
            <div class="field">
              <label>Phone (with country code)</label>
              <input id="coPhone" placeholder="+971..." required />
            </div>
          </div>

          <div class="field">
            <label>Preferred Country</label>
            <select id="coCountry">${countryOptions}</select>
          </div>

          <div class="notice">
            <strong>Secure Card Payment</strong><br/>
            Pay by Card to confirm your Service Package
          </div>

          <div style="display:flex; gap:12px; flex-wrap:wrap;">
            <button class="btn btn-primary" id="payStripe">Pay by Card </button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById("payStripe").addEventListener("click", async (e) => {
    e.preventDefault();
    await startStripe(pkg);
  });

  async function startStripe(pkg){
    const customerEmail = document.getElementById("coEmail").value.trim();
    const packageName = `Access Abroad - ${pkg.name}`;

    try{
      const r = await fetch("/api/pay/stripe/create-session", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          amountAed: pkg.priceAed,
          packageName,
          customerEmail
        })
      });
      const data = await r.json();
      if (!data.ok) throw new Error(data.error || "Stripe failed");
      window.location.href = data.url;
    }catch(err){
      alert("Card payment is not configured yet. Add STRIPE_SECRET_KEY in your environment, then try again.");
    }
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  await loadPartials();
  wireHeroTabs();
  wireEligibility();
  wireCheckout();
});
