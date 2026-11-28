(() => {
  const catalog = [
    { name: "Flor inflable", image: "flor.webp", price: 18000 },
    { name: "Gota saltarina", image: "gota.webp", price: 16500 },
    { name: "Títere de mano", image: "titere.webp", price: 12500 }
  ];
  const money = value => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(value);
  const qs = selector => document.querySelector(selector);
  const cart = catalog.map(() => 0);
  const key = "lcf-carrito-demo-v1";
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) cart.forEach((_, i) => { if (Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] <= 99) cart[i] = saved[i]; });
  } catch {}
  const products = qs(".products");
  const basket = qs("#basket");
  const feedback = qs("#basket .feedback");
  const booking = qs("#booking");
  const animationsOn = () => window.gsap && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  catalog.forEach((toy, i) => {
    const card = document.createElement("article");
    card.className = "product";
    card.innerHTML = '<img alt="" loading="lazy"><h3></h3><p></p><button class="buy"></button>';
    card.querySelector("img").src = "assets/primaria/" + toy.image;
    card.querySelector("h3").textContent = toy.name;
    card.querySelector("p").textContent = money(toy.price);
    const buy = card.querySelector("button");
    buy.textContent = "Agregar al carrito";
    buy.setAttribute("aria-label", "Agregar " + toy.name + " al carrito");
    buy.onclick = () => {
      if (cart[i] === 99) { qs("#shop-status").textContent = "Ya agregaste 99 unidades de este juguete."; return; }
      cart[i]++;
      refresh();
      qs("#shop-status").textContent = toy.name + " en tu carrito · " + cart[i] + " un.";
      if (animationsOn()) gsap.fromTo(card.querySelector("img"), { scaleY: .88, rotation: -5 }, { scaleY: 1, rotation: 0, duration: .45, ease: "elastic.out(1,.5)", overwrite: true });
    };
    products.append(card);
  });
  function refresh() {
    try { localStorage.setItem(key, JSON.stringify(cart)); } catch {}
    const count = cart.reduce((a,b) => a+b, 0);
    qs("#bag span").textContent = count;
    const lines = basket.querySelector(".lines");
    lines.replaceChildren();
    if (!count) lines.textContent = "Tu carrito está vacío.";
    cart.forEach((qty,i) => {
      if (!qty) return;
      const row = document.createElement("div");
      row.className = "line";
      const label = document.createElement("span");
      label.textContent = catalog[i].name + " · " + money(catalog[i].price * qty);
      row.append(label);
      for (const delta of [-1,1]) {
        if (delta === 1) row.append(document.createTextNode(String(qty)));
        const button = document.createElement("button");
        button.className = "qty";
        button.dataset.key = i + ":" + delta;
        button.textContent = delta === 1 ? "+" : "−";
        button.setAttribute("aria-label", (delta === 1 ? "Sumar " : "Quitar ") + catalog[i].name);
        button.disabled = qty === 99 && delta === 1;
        button.onclick = () => {
          cart[i] += delta;
          refresh();
          (lines.querySelector('[data-key="' + button.dataset.key + '"]:not(:disabled)') || lines.querySelector("button") || basket.querySelector(".x")).focus();
        };
        row.append(button);
      }
      lines.append(row);
    });
    basket.querySelector(".total").textContent = "Total · " + money(cart.reduce((sum,q,i) => sum + q * catalog[i].price,0));
    qs("#checkout").disabled = !count;
  }
  refresh();
  function show(panel) {
    panel.showModal();
    if (animationsOn()) gsap.fromTo(panel, { y: 18, scale: .97 }, { y: 0, scale: 1, duration: .35, ease: "back.out(1.4)", overwrite: true });
  }
  qs("#bag").onclick = () => { feedback.textContent = ""; show(basket); };
  qs("#checkout").onclick = () => {
    const total = basket.querySelector(".total").textContent;
    feedback.textContent = "Pedido de prueba completado. " + total + ". Sin cobro ni envío.";
    cart.fill(0);
    refresh();
    basket.querySelector(".x").focus();
  };
  [basket,booking].forEach(d => d.querySelector(".x").onclick = () => d.close());
  const dateForm = qs("#request-date");
  qs("[data-book]").onclick = () => {
    const today = new Date();
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    dateForm.elements.fecha.min = today.toISOString().slice(0,10);
    qs("#inquiry").hidden = true;
    show(booking);
  };
  dateForm.oninput = () => { qs("#inquiry").hidden = true; };
  dateForm.onsubmit = event => {
    event.preventDefault();
    const data = new FormData(dateForm);
    const date = data.get("fecha").split("-").reverse().join("/");
    const message = "¡Hola, La Casa Fantástica! Soy " + data.get("nombre").trim() + ". Quería consultar disponibilidad para festejar el " + date + " con " + data.get("cantidad") + " invitados.";
    qs(".message").textContent = message;
    qs("#share").href = "https://wa.me/?text=" + encodeURIComponent(message);
    qs("#inquiry").hidden = false;
    qs("#share").focus();
  };
  if (window.gsap && window.ScrollTrigger) gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    const journey = gsap.timeline({ scrollTrigger: {trigger: ".ride", start: "top 40%", end: "bottom 42%", scrub: .45} });
    journey.from(".jaw", {scaleY:.055, ease:"power1.inOut",duration:1},0)
      .from(".monster", {rotation:-9, scale:.82, yPercent:12,duration:1},0)
      .from(".ride-copy", {xPercent:-7,duration:.65},0);
    gsap.from(".product", {scrollTrigger:{trigger:".products", start:"top 92%", once:true}, y:40, rotation:3, stagger:.09, duration:.55, ease:"back.out(1.4)"});
  });
})();
