document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const closeMenu = () => {
    navMenu?.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
  };
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const open = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    navMenu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeMenu(); });
    window.addEventListener("resize", () => { if (window.innerWidth > 768) closeMenu(); });
  }

  const state = { area: 4500, size: "1 Kanal", rate: 4200, grade: "Turnkey Luxury Finish", floorFactor: 1, floors: "Double Story" };
  const byId = (id) => document.getElementById(id);
  const outArea = byId("outArea"), outRate = byId("outRate"), outTotal = byId("outTotal"), outTimeline = byId("outTimeline");
  const bars = [byId("barFoundation"), byId("barStructure"), byId("barFinishing")];

  function formatPKR(amount) {
    return amount >= 10000000 ? `PKR ${(amount / 10000000).toFixed(2)} Million` : `PKR ${(amount / 1000000).toFixed(2)} Million`;
  }
  function updateEstimator() {
    const coveredArea = Math.round(state.area * state.floorFactor);
    const total = coveredArea * state.rate;
    if (!outArea || !outRate || !outTotal || !outTimeline) return;
    outArea.textContent = `${coveredArea.toLocaleString()} sq.ft`;
    outRate.textContent = `Rs. ${state.rate.toLocaleString()}/sq.ft`;
    outTotal.textContent = formatPKR(total);
    let months = state.area === 4500 ? 12 : state.area === 2250 ? 10 : 8;
    if (state.floorFactor > 1) months += 2;
    if (state.floorFactor < 1) months -= 2;
    if (state.rate < 3000) months -= 2;
    months = Math.max(5, months);
    outTimeline.textContent = `${months}–${months + 2} Months`;
    const widths = state.rate < 3000 ? [76, 92, 22] : [68, 82, 90];
    bars.forEach((bar, i) => { if (bar) bar.style.width = `${widths[i]}%`; });
  }

  document.querySelectorAll(".pill-btn").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.classList.contains("is-active")));
    button.addEventListener("click", () => {
      const group = button.dataset.group;
      document.querySelectorAll(`.pill-btn[data-group="${group}"]`).forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      if (group === "size") { state.area = Number(button.dataset.area); state.size = button.dataset.label; }
      if (group === "grade") { state.rate = Number(button.dataset.rate); state.grade = button.dataset.label; }
      if (group === "floors") { state.floorFactor = Number(button.dataset.multiplier); state.floors = button.dataset.label; }
      updateEstimator();
    });
  });

  byId("generateBoqBtn")?.addEventListener("click", () => {
    const total = byId("outTotal")?.textContent ?? "";
    const plotSelect = byId("plotSize"), serviceSelect = byId("serviceType"), note = byId("boqPrefillNote");
    if (plotSelect) plotSelect.value = state.size;
    if (serviceSelect) serviceSelect.value = state.grade;
    if (note) { note.hidden = false; note.textContent = `Selected estimate: ${state.size} · ${state.floors} · ${state.grade} (${total})`; }
    byId("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  const filterButtons = [...document.querySelectorAll(".filter-btn")];
  const projectCards = [...document.querySelectorAll(".project-card")];
  filterButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.classList.contains("is-active")));
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      projectCards.forEach((card) => card.classList.toggle("is-hidden", filter !== "all" && card.dataset.category !== filter));
    });
  });

  const form = byId("consultationForm"), success = byId("formSuccess"), successText = byId("formSuccessText");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const name = byId("clientName")?.value.trim() || "there";
    const plot = byId("plotSize")?.value || "selected plot";
    const location = byId("projectLocation")?.value.trim() || "your area";
    if (successText) successText.textContent = `Thank you, ${name}. Your consultation request for a ${plot} project in ${location} is ready. Our team will contact you within 24 hours.`;
    if (success) { success.hidden = false; success.scrollIntoView({ behavior: "smooth", block: "nearest" }); }
    form.reset();
  });
  form?.addEventListener("input", () => { if (success) success.hidden = true; });
  updateEstimator();
});

