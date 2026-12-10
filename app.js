/* ==========================================================================
   ECOHUELLA - LÓGICA INTERACTIVA (VANILLA JS)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  /* ------------------------------------------------------------------------
     1. NAVEGACIÓN POR TABS EN HEADER
     ------------------------------------------------------------------------ */
  const tabButtons = document.querySelectorAll(".tab-btn");
  const views = {
    transporte: document.getElementById("view-transporte"),
    recomendamos: document.getElementById("view-recomendamos"),
    habitos: document.getElementById("view-habitos"),
  };

  function switchTab(targetTab) {
    tabButtons.forEach((btn) => {
      const isMatch = btn.dataset.tab === targetTab;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", String(isMatch));
    });

    Object.entries(views).forEach(([key, section]) => {
      if (key === targetTab) {
        section.hidden = false;
        section.classList.add("active");
      } else {
        section.hidden = true;
        section.classList.remove("active");
      }
    });
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.querySelector(".brand").addEventListener("click", (e) => {
    e.preventDefault();
    switchTab("transporte");
  });

  /* ------------------------------------------------------------------------
     2. PÁGINA 1: TRANSPORTE
     ------------------------------------------------------------------------ */
  const transportLogs = [
    { label: "Auto particular", km: 52, co2: 10.9 },
    { label: "Autobús público", km: 60, co2: 5.4 },
    { label: "Metro / Tren eléctrico", km: 52.5, co2: 2.1 },
    { label: "Bicicleta", km: 28, co2: 0.0 },
  ];

  const breakdownEl = document.getElementById("transport-breakdown");
  const totalCo2El = document.getElementById("total-co2-value");

  function renderTransportSummary() {
    const total = transportLogs.reduce((acc, item) => acc + item.co2, 0);
    totalCo2El.textContent = total.toFixed(1);

    const maxCo2 = Math.max(...transportLogs.map((i) => i.co2), 1);
    breakdownEl.innerHTML = transportLogs
      .map((item) => {
        const pct = item.co2 === 0 ? 6 : Math.min(100, Math.round((item.co2 / maxCo2) * 100));
        return `
          <div class="bar-item">
            <div class="bar-item-header">
              <span>${item.label} (${item.km} km)</span>
              <strong>${item.co2.toFixed(1)} kg CO₂</strong>
            </div>
            <div class="bar-track">
              <div class="bar-fill" style="width: ${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  document.getElementById("form-add-transport").addEventListener("submit", (e) => {
    e.preventDefault();
    const select = document.getElementById("transport-type");
    const kmInput = document.getElementById("transport-km");
    const km = parseFloat(kmInput.value);
    if (isNaN(km) || km <= 0) return;

    const option = select.options[select.selectedIndex];
    const factor = parseFloat(option.dataset.factor);
    const label = option.text.split(" (")[0];
    const addedCo2 = km * factor;

    const existing = transportLogs.find((t) => t.label === label);
    if (existing) {
      existing.km += km;
      existing.co2 += addedCo2;
    } else {
      transportLogs.push({ label, km, co2: addedCo2 });
    }

    kmInput.value = "";
    renderTransportSummary();
  });

  renderTransportSummary();

  // Buscador de rutas entre dos puntos
  const routeForm = document.getElementById("form-route-finder");
  routeForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const origin = document.getElementById("route-origin").value.trim();
    const dest = document.getElementById("route-dest").value.trim();
    if (!origin || !dest) return;

    document.getElementById("vis-origin").textContent = origin;
    document.getElementById("vis-dest").textContent = dest;
    const estMin = Math.max(12, Math.min(48, (origin.length + dest.length) * 2));
    document.getElementById("vis-mode").textContent =
      `Ciclovía Segura + Bus Eléctrico · ${estMin} min · 0.15 kg CO₂ (-84% vs auto)`;
  });

  // Estacionamientos con filtros e imagen SVG embebida
  function createParkingSVG(title, bgAccent) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='130' viewBox='0 0 180 130'>
      <rect width='180' height='130' fill='${bgAccent}'/>
      <rect x='16' y='18' width='148' height='94' rx='10' fill='#ffffff' stroke='#111815' stroke-width='3'/>
      <text x='90' y='66' font-family='sans-serif' font-size='34' font-weight='800' fill='#111815' text-anchor='middle'>P</text>
      <text x='90' y='92' font-family='sans-serif' font-size='11' font-weight='700' fill='#1e7e48' text-anchor='middle'>${title}</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  const parkingsData = [
    {
      name: "EcoHub Ciclovía Central",
      zone: "Centro",
      price: 0,
      highAvailability: true,
      spots: "34 espacios libres",
      img: createParkingSVG("BICI + EV", "#d3ecd9"),
    },
    {
      name: "Park & Ride Estación Norte",
      zone: "Norte",
      price: 4,
      highAvailability: true,
      spots: "48 espacios libres",
      img: createParkingSVG("METRO NORTE", "#e6f4ea"),
    },
    {
      name: "Estacionamiento Solar Sur",
      zone: "Sur",
      price: 8,
      highAvailability: true,
      spots: "27 espacios libres",
      img: createParkingSVG("SOLAR SUR", "#d3ecd9"),
    },
    {
      name: "Garaje Plaza Mayor",
      zone: "Centro",
      price: 12,
      highAvailability: false,
      spots: "4 espacios libres",
      img: createParkingSVG("CENTRO", "#e6f4ea"),
    },
  ];

  const parkingListEl = document.getElementById("parking-list");
  const filterPriceEl = document.getElementById("filter-parking-price");
  const filterZoneEl = document.getElementById("filter-parking-zone");
  const filterHighEl = document.getElementById("filter-parking-high");

  function renderParkings() {
    const maxPrice = filterPriceEl.value;
    const zone = filterZoneEl.value;
    const onlyHigh = filterHighEl.checked;

    const filtered = parkingsData.filter((p) => {
      const matchPrice = maxPrice === "all" || p.price <= Number(maxPrice);
      const matchZone = zone === "all" || p.zone === zone;
      const matchAvail = !onlyHigh || p.highAvailability;
      return matchPrice && matchZone && matchAvail;
    });

    if (filtered.length === 0) {
      parkingListEl.innerHTML = `<p class="subtitle">No hay estacionamientos con esos filtros. Prueba ampliar el precio o zona.</p>`;
      return;
    }

    parkingListEl.innerHTML = filtered
      .map(
        (p) => `
        <div class="parking-item">
          <img class="parking-thumb" src="${p.img}" alt="Estacionamiento ${p.name}" />
          <div>
            <strong>${p.name}</strong>
            <div class="parking-meta">
              <span class="tag-mini">${p.price === 0 ? "Gratis" : `$${p.price}/h`}</span>
              <span class="tag-mini">Zona ${p.zone}</span>
              <span class="tag-mini">${p.spots}</span>
            </div>
          </div>
        </div>
      `
      )
      .join("");
  }

  [filterPriceEl, filterZoneEl, filterHighEl].forEach((el) =>
    el.addEventListener("change", renderParkings)
  );
  renderParkings();

  // IA Transporte según tu tiempo
  let lastSuggestedRoute = null;
  const aiTransportInput = document.getElementById("ai-transport-input");
  const aiTransportResp = document.getElementById("ai-transport-response");
  const btnGenRoute = document.getElementById("btn-ai-generate-route");

  document.getElementById("btn-ai-transport-send").addEventListener("click", () => {
    const text = aiTransportInput.value.trim();
    if (!text) {
      aiTransportResp.textContent = "Por favor escribe cuántos minutos tienes disponibles para recomendarte el transporte ideal.";
      return;
    }

    const minutesMatch = text.match(/(\d+)/);
    const mins = minutesMatch ? parseInt(minutesMatch[1], 10) : 25;

    if (mins <= 15) {
      lastSuggestedRoute = {
        origin: "Tu ubicación actual",
        dest: "Destino Express (2.5 km)",
        mode: `Scooter Eléctrico o Bicicleta · ${mins} min · 0.02 kg CO₂`,
      };
      aiTransportResp.innerHTML = `<strong>Con ${mins} min disponibles:</strong> Te recomiendo <strong>bicicleta o scooter eléctrico</strong> por ciclovía directa. Evitas tráfico y emites casi 0 kg de CO₂.`;
    } else if (mins <= 35) {
      lastSuggestedRoute = {
        origin: "Paradero Cercano",
        dest: "Estación Central",
        mode: `Metro / Bus Rápido + 5 min caminata · ${mins} min · 0.14 kg CO₂`,
      };
      aiTransportResp.innerHTML = `<strong>Con ${mins} min disponibles:</strong> La opción óptima es <strong>transporte público eléctrico (Metro/Bus)</strong> combinado con 5 minutos de caminata saludable.`;
    } else {
      lastSuggestedRoute = {
        origin: "Punto de partida",
        dest: "Destino Interdistrital",
        mode: `Bicicleta plegable + Tren ligero · ${mins} min · 0.18 kg CO₂`,
      };
      aiTransportResp.innerHTML = `<strong>Con ${mins} min disponibles:</strong> Puedes realizar un trayecto intermodal <strong>bici + tren</strong>, ahorrando hasta 3.2 kg de CO₂ frente al auto.`;
    }

    btnGenRoute.disabled = false;
  });

  btnGenRoute.addEventListener("click", () => {
    if (!lastSuggestedRoute) return;
    document.getElementById("vis-origin").textContent = lastSuggestedRoute.origin;
    document.getElementById("vis-dest").textContent = lastSuggestedRoute.dest;
    document.getElementById("vis-mode").textContent = lastSuggestedRoute.mode;
    document.getElementById("route-result").scrollIntoView({ behavior: "smooth", block: "center" });
  });

  /* ------------------------------------------------------------------------
     3. PÁGINA 2: TE RECOMENDAMOS
     ------------------------------------------------------------------------ */
  const trendingHabits = [
    {
      id: 1,
      title: "Lunes sin carne (Plant-Based Monday)",
      author: "Camila Ríos",
      stars: 5,
      zone: "Toda la ciudad",
      comments: [
        "Diego M.: Llevo 6 semanas haciéndolo y bajé muchísimo mi gasto semanal.",
        "Valeria P.: Las lentejas al curry son mi receta favorita para empezar.",
      ],
    },
    {
      id: 2,
      title: "Compras a granel con frascos propios",
      author: "Mateo Silva",
      stars: 4,
      zone: "Zona Centro y Barranco",
      comments: [
        "Lucía T.: En el mercado municipal te hacen 5% de descuento si llevas tus envases.",
      ],
    },
    {
      id: 3,
      title: "Lavado de ropa en ciclo frío y carga completa",
      author: "Sofía Mendoza",
      stars: 5,
      zone: "Hogar",
      comments: [
        "Andrés G.: El 80% de la energía de la lavadora se usa solo para calentar agua.",
      ],
    },
  ];

  const trendingListEl = document.getElementById("trending-habits-list");

  function renderStars(count) {
    return "★".repeat(count) + "☆".repeat(5 - count);
  }

  function renderTrendingHabits(openId = null) {
    trendingListEl.innerHTML = trendingHabits
      .map((item) => {
        const isOpen = item.id === openId;
        return `
          <div class="trending-item">
            <button type="button" class="trending-trigger" data-id="${item.id}" aria-expanded="${isOpen}">
              <span>${item.title}</span>
              <span>${isOpen ? "▲" : "▼"}</span>
            </button>
            ${
              isOpen
                ? `
              <div class="trending-forum">
                <div class="forum-meta">
                  <span>Por <strong>${item.author}</strong> · ${item.zone}</span>
                  <span class="stars" aria-label="${item.stars} de 5 estrellas">${renderStars(item.stars)} (${item.stars}/5)</span>
                </div>
                <ul class="forum-comments">
                  ${item.comments.map((c) => `<li>${c}</li>`).join("")}
                </ul>
                <form class="forum-reply-row" data-habit-id="${item.id}">
                  <input type="text" placeholder="Escribe un aporte en el foro..." required />
                  <button type="submit" class="btn btn-primary">Comentar</button>
                </form>
              </div>
            `
                : ""
            }
          </div>
        `;
      })
      .join("");

    trendingListEl.querySelectorAll(".trending-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.id);
        const currentlyOpen = btn.getAttribute("aria-expanded") === "true";
        renderTrendingHabits(currentlyOpen ? null : id);
      });
    });

    trendingListEl.querySelectorAll(".forum-reply-row").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = form.querySelector("input");
        const comment = input.value.trim();
        if (!comment) return;
        const id = Number(form.dataset.habitId);
        const habit = trendingHabits.find((h) => h.id === id);
        if (habit) {
          habit.comments.push(`Tú: ${comment}`);
          renderTrendingHabits(id);
        }
      });
    });
  }

  renderTrendingHabits();

  // T2: Recomendar hábito con confirmación
  document.getElementById("form-recommend-habit").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("rec-title").value.trim();
    const desc = document.getElementById("rec-desc").value.trim();
    const zone = document.getElementById("rec-zone").value.trim() || "Comunidad General";
    if (!title || !desc) return;

    const newId = trendingHabits.length + 1;
    trendingHabits.unshift({
      id: newId,
      title,
      author: "Tú (Comunidad)",
      stars: 5,
      zone,
      comments: [`Descripción: ${desc}`],
    });

    renderTrendingHabits(newId);
    e.target.reset();

    const conf = document.getElementById("rec-confirmation");
    conf.textContent = `✓ Recomendación "${title}" publicada con éxito en Hábitos en Tendencia.`;
    conf.hidden = false;
    setTimeout(() => {
      conf.hidden = true;
    }, 4500);
  });

  // T3: Objetos ecológicos con precio, URL, búsqueda y filtro
  const ecoProducts = [
    { name: "Botella Térmica Acero Inox 750ml", price: 18, url: "https://ejemplo-ecotienda.com/botella-inox" },
    { name: "Set 4 Cepillos de Bambú Biodegradables", price: 9, url: "https://ejemplo-ecotienda.com/cepillos-bambu" },
    { name: "Bolsa Reutilizable de Algodón Orgánico", price: 12, url: "https://ejemplo-ecotienda.com/bolsa-algodon" },
    { name: "Compostera Doméstica Compacta 15L", price: 42, url: "https://ejemplo-ecotienda.com/compostera" },
    { name: "Cargador Solar Portátil 10000mAh", price: 35, url: "https://ejemplo-ecotienda.com/cargador-solar" },
    { name: "Envoltorios de Cera de Abeja (Pack x3)", price: 14, url: "https://ejemplo-ecotienda.com/cera-abeja" },
  ];

  const productsGridEl = document.getElementById("eco-products-grid");
  const ecoSearchEl = document.getElementById("eco-search");
  const ecoPriceFilterEl = document.getElementById("eco-price-filter");

  function renderEcoProducts() {
    const query = ecoSearchEl.value.trim().toLowerCase();
    const maxPrice = ecoPriceFilterEl.value;

    const filtered = ecoProducts.filter((prod) => {
      const matchName = prod.name.toLowerCase().includes(query);
      const matchPrice = maxPrice === "all" || prod.price <= Number(maxPrice);
      return matchName && matchPrice;
    });

    if (filtered.length === 0) {
      productsGridEl.innerHTML = `<p class="subtitle">No se encontraron objetos ecológicos con ese criterio.</p>`;
      return;
    }

    productsGridEl.innerHTML = filtered
      .map(
        (p) => `
        <div class="product-card">
          <div>
            <h3>${p.name}</h3>
            <span class="product-price">$${p.price.toFixed(2)}</span>
          </div>
          <a href="${p.url}" target="_blank" rel="noopener noreferrer" class="product-link">
            Ver en tienda ↗
          </a>
        </div>
      `
      )
      .join("");
  }

  ecoSearchEl.addEventListener("input", renderEcoProducts);
  ecoPriceFilterEl.addEventListener("change", renderEcoProducts);
  renderEcoProducts();

  // IA Tendencia Paso a Paso
  const aiTrends = [
    {
      title: "Desconexión fantasma nocturna (Zero Standby)",
      steps: [
        "Identifica televisores, consolas y cargadores conectados sin uso durante la noche.",
        "Agrupa los equipos de escritorio y sala en una regleta con interruptor físico.",
        "Apaga la regleta cada noche antes de dormir para ahorrar hasta un 10% en electricidad.",
      ],
    },
    {
      title: "Batch Cooking Sostenible de Domingo",
      steps: [
        "Planifica 4 comidas semanales priorizando vegetales locales de temporada.",
        "Cocina legumbres y cereales en una sola tanda usando tapas para conservar calor.",
        "Guarda las porciones en recipientes de vidrio reutilizables para evitar desperdicio.",
      ],
    },
    {
      title: "Movilidad Activa de Última Milla",
      steps: [
        "Reemplaza los trayectos menores a 2 km en auto por caminata o bicicleta.",
        "Prepara una mochila ligera con calzado cómodo la noche anterior.",
        "Registra tus kilómetros sin emisiones en la pestaña Transporte de EcoHuella.",
      ],
    },
  ];

  let currentTrendIdx = 0;
  const aiTrendTitleEl = document.getElementById("ai-trend-title");
  const aiTrendStepsEl = document.getElementById("ai-trend-steps");

  document.getElementById("btn-ai-steps").addEventListener("click", () => {
    const steps = aiTrends[currentTrendIdx].steps;
    aiTrendStepsEl.innerHTML = steps.map((s) => `<li>${s}</li>`).join("");
    aiTrendStepsEl.hidden = false;
  });

  document.getElementById("btn-ai-next-trend").addEventListener("click", () => {
    currentTrendIdx = (currentTrendIdx + 1) % aiTrends.length;
    aiTrendTitleEl.textContent = aiTrends[currentTrendIdx].title;
    aiTrendStepsEl.hidden = true;
  });

  /* ------------------------------------------------------------------------
     4. PÁGINA 3: MANEJA TUS HÁBITOS
     ------------------------------------------------------------------------ */
  // T2: Palabras técnicas en celeste con definición simple
  const techDictionary = {
    huella_hidrica: {
      title: "Huella hídrica",
      desc: "Es la cantidad total de agua dulce que se utiliza para producir los alimentos, ropa y servicios que consumes cada día.",
    },
    consumo_vampiro: {
      title: "Consumo vampiro",
      desc: "Energía eléctrica que siguen gastando los aparatos apagados pero enchufados (como el televisor o el cargador del celular).",
    },
    emisiones_alcance_2: {
      title: "Emisiones de alcance 2",
      desc: "Gases contaminantes generados en las centrales eléctricas para producir la electricidad que llega a tu casa.",
    },
  };

  const termBox = document.getElementById("term-definition-box");
  document.querySelectorAll(".tech-term").forEach((btn) => {
    btn.addEventListener("click", () => {
      const entry = techDictionary[btn.dataset.term];
      if (!entry) return;
      document.getElementById("term-title").textContent = entry.title;
      document.getElementById("term-desc").textContent = entry.desc;
      termBox.hidden = false;
    });
  });

  document.getElementById("close-term-box").addEventListener("click", () => {
    termBox.hidden = true;
  });

  // T3: Hábitos guardados, detalle, editar y agregar
  let savedHabits = [
    {
      id: 1,
      title: "Termo reutilizable diario",
      freq: "Diario",
      detail: "Llevar botella propia al trabajo y universidad evita 5 botellas plásticas semanales (-0.9 kg CO₂).",
    },
    {
      id: 2,
      title: "Separación de residuos orgánicos",
      freq: "Diario",
      detail: "Clasificar cáscaras y restos vegetales para compostaje vecinal (-1.8 kg CO₂/sem).",
    },
    {
      id: 3,
      title: "Transporte en bicicleta al trabajo",
      freq: "3 veces/semana",
      detail: "Sustituir 15 km de auto por bicicleta urbana (-3.1 kg CO₂/sem).",
    },
  ];

  let selectedHabitId = savedHabits[0].id;
  const savedHabitsGrid = document.getElementById("saved-habits-grid");
  const detailPanel = document.getElementById("habit-detail-panel");
  const manageForm = document.getElementById("form-manage-habit");

  function renderSavedHabits() {
    savedHabitsGrid.innerHTML = savedHabits
      .map(
        (h) => `
        <button type="button" class="habit-tile ${h.id === selectedHabitId ? "selected" : ""}" data-id="${h.id}">
          <span class="habit-tile-title">${h.title}</span>
          <span class="habit-tile-freq">${h.freq}</span>
        </button>
      `
      )
      .join("");

    savedHabitsGrid.querySelectorAll(".habit-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        selectedHabitId = Number(tile.dataset.id);
        renderSavedHabits();
      });
    });

    const selected = savedHabits.find((h) => h.id === selectedHabitId);
    if (selected) {
      document.getElementById("detail-habit-title").textContent = selected.title;
      document.getElementById("detail-habit-freq").textContent = selected.freq;
      document.getElementById("detail-habit-desc").textContent = selected.detail;
      detailPanel.hidden = false;
    } else {
      detailPanel.hidden = true;
    }
  }

  renderSavedHabits();

  // Botón Editar hábito seleccionado
  document.getElementById("btn-edit-habit").addEventListener("click", () => {
    const selected = savedHabits.find((h) => h.id === selectedHabitId);
    if (!selected) return;
    document.getElementById("manage-habit-form-title").textContent = "Editar hábito";
    document.getElementById("edit-habit-id").value = selected.id;
    document.getElementById("habit-name-input").value = selected.title;
    document.getElementById("habit-freq-input").value = selected.freq;
    document.getElementById("habit-detail-input").value = selected.detail;
    manageForm.hidden = false;
  });

  // Botón Agregar hábito
  document.getElementById("btn-open-add-habit").addEventListener("click", () => {
    document.getElementById("manage-habit-form-title").textContent = "Agregar nuevo hábito";
    document.getElementById("edit-habit-id").value = "";
    manageForm.reset();
    manageForm.hidden = false;
  });

  document.getElementById("btn-cancel-habit-form").addEventListener("click", () => {
    manageForm.hidden = true;
  });

  manageForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const editId = document.getElementById("edit-habit-id").value;
    const title = document.getElementById("habit-name-input").value.trim();
    const freq = document.getElementById("habit-freq-input").value;
    const detail = document.getElementById("habit-detail-input").value.trim();
    if (!title || !detail) return;

    if (editId) {
      const habit = savedHabits.find((h) => h.id === Number(editId));
      if (habit) {
        habit.title = title;
        habit.freq = freq;
        habit.detail = detail;
      }
    } else {
      const newId = Date.now();
      savedHabits.push({ id: newId, title, freq, detail });
      selectedHabitId = newId;
    }

    manageForm.hidden = true;
    renderSavedHabits();
  });

  // Chatbot recomendador de creación de hábitos
  const aiHabitSuggestions = [
    {
      title: "Ducha eficiente de 5 minutos con temporizador",
      freq: "Diario",
      detail: "Ahorra hasta 45 litros de agua caliente por ducha y reduce 2.4 kg de CO₂ semanales.",
    },
    {
      title: "Día sin envases descartables",
      freq: "3 veces/semana",
      detail: "Lleva táper propio si compras comida para llevar (-1.2 kg CO₂/sem).",
    },
    {
      title: "Secado de ropa al aire libre",
      freq: "Semanal",
      detail: "Evita el uso de secadora eléctrica aprovechando luz solar (-2.8 kg CO₂/sem).",
    },
  ];

  let aiHabitIdx = 0;
  const aiHabitTitleEl = document.getElementById("ai-habit-suggestion-title");
  const aiHabitDescEl = document.getElementById("ai-habit-suggestion-desc");

  document.getElementById("btn-ai-another-habit").addEventListener("click", () => {
    aiHabitIdx = (aiHabitIdx + 1) % aiHabitSuggestions.length;
    aiHabitTitleEl.textContent = aiHabitSuggestions[aiHabitIdx].title;
    aiHabitDescEl.textContent = aiHabitSuggestions[aiHabitIdx].detail;
  });

  document.getElementById("btn-ai-create-habit").addEventListener("click", () => {
    const current = aiHabitSuggestions[aiHabitIdx];
    const newId = Date.now();
    savedHabits.push({
      id: newId,
      title: current.title,
      freq: current.freq,
      detail: current.detail,
    });
    selectedHabitId = newId;
    renderSavedHabits();
  });
});
