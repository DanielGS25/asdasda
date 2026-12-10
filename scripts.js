document.addEventListener("DOMContentLoaded", () => {
  const VIEWS = {
    "#mi-viaje": document.getElementById("mi-viaje"),
    "#ruta-sin-escalones": document.getElementById("ruta-sin-escalones"),
    "#planear-viaje": document.getElementById("planear-viaje")
  };

  const navPlanear = document.getElementById("nav-planear");
  const navMiViaje = document.getElementById("nav-mi-viaje");
  const navGuardados = document.getElementById("nav-guardados");
  const statusBanner = document.getElementById("status-banner");
  const panelGuardados = document.getElementById("panel-guardados");
  const listaGuardados = document.getElementById("lista-guardados");
  const btnCerrarGuardados = document.getElementById("btn-cerrar-guardados");

  let bannerTimer = null;

  function showStatus(message) {
    statusBanner.textContent = message;
    statusBanner.hidden = false;
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => {
      statusBanner.hidden = true;
    }, 4500);
  }

  /* =========================================================
     ENRUTAMIENTO POR HASH (#mi-viaje, #ruta-sin-escalones, #planear-viaje)
     ========================================================= */
  function renderView() {
    const rawHash = window.location.hash;
    const activeHash = Object.prototype.hasOwnProperty.call(VIEWS, rawHash)
      ? rawHash
      : "#mi-viaje";

    Object.entries(VIEWS).forEach(([hash, section]) => {
      section.hidden = hash !== activeHash;
    });

    navMiViaje.classList.toggle("active", activeHash === "#mi-viaje");
    navPlanear.classList.toggle(
      "active",
      activeHash === "#planear-viaje" || activeHash === "#ruta-sin-escalones"
    );

    if (activeHash === "#mi-viaje") {
      navMiViaje.setAttribute("aria-current", "page");
      navPlanear.removeAttribute("aria-current");
    } else {
      navPlanear.setAttribute("aria-current", "page");
      navMiViaje.removeAttribute("aria-current");
    }
  }

  window.addEventListener("hashchange", renderView);
  renderView();

  /* =========================================================
     PANTALLA 1 — MI VIAJE
     ========================================================= */
  const mvRutaTitulo = document.getElementById("mv-ruta-titulo");
  const mvRutaDetalle = document.getElementById("mv-ruta-detalle");
  const mvParadasLista = document.getElementById("mv-paradas-lista");
  const mvAlertaCard = document.getElementById("mv-alerta-card");
  const btnCambiarRuta = document.getElementById("btn-cambiar-ruta");
  const btnMantenerRuta = document.getElementById("btn-mantener-ruta");
  const btnCompartirViaje = document.getElementById("btn-compartir-viaje");

  btnCambiarRuta.addEventListener("click", () => {
    mvRutaTitulo.textContent = "Ruta actual · 36 min";
    mvRutaDetalle.textContent = "Metro Línea 2 · Directo sin transbordo";
    mvParadasLista.innerHTML = `
      <ul class="step-list">
        <li><strong>16:32</strong> · Ingresar a Estación Norte (Línea 2)</li>
        <li><strong>16:50</strong> · Paso directo por Estación Mirador (evita Av. Central)</li>
        <li><strong>17:08</strong> · Llegada a Destino: Centro</li>
      </ul>
    `;
    mvAlertaCard.hidden = true;
    showStatus("Ruta actualizada a 36 min.");
  });

  btnMantenerRuta.addEventListener("click", () => {
    mvAlertaCard.hidden = true;
    showStatus("Se mantiene tu ruta actual de 48 min.");
  });

  btnCompartirViaje.addEventListener("click", async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#mi-viaje`;

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        showStatus("Enlace del viaje copiado al portapapeles.");
        return;
      } catch (_err) {
        // Continúa con el respaldo local
      }
    }

    const tempInput = document.createElement("input");
    tempInput.value = shareUrl;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand("copy");
    document.body.removeChild(tempInput);
    showStatus("Enlace del viaje copiado.");
  });

  /* =========================================================
     PANTALLA 2 — RUTA SIN ESCALONES
     ========================================================= */
  const chkEvitarEscaleras = document.getElementById("chk-evitar-escaleras");
  const rseAltTitulo = document.getElementById("rse-alt-titulo");
  const rseAltDetalle = document.getElementById("rse-alt-detalle");
  const btnUsarAlternativa = document.getElementById("btn-usar-alternativa");
  const btnEditarFiltros = document.getElementById("btn-editar-filtros");
  const btnConservarRuta = document.getElementById("btn-conservar-ruta");

  function updateAccessibilityFilterUI() {
    if (chkEvitarEscaleras.checked) {
      rseAltTitulo.textContent = "Alternativa por Estación Parque";
      rseAltDetalle.textContent = "Ascensor operativo · +6 min";
      showStatus("Filtro activo: evitar escaleras. Mostrando ruta con ascensor operativo.");
    } else {
      rseAltTitulo.textContent = "Ruta directa por Estación Norte";
      rseAltDetalle.textContent = "Incluye escaleras fijas · Tiempo estándar";
      showStatus("Filtro desactivado: se incluyen rutas con escaleras.");
    }
  }

  chkEvitarEscaleras.addEventListener("change", updateAccessibilityFilterUI);

  btnEditarFiltros.addEventListener("click", () => {
    chkEvitarEscaleras.checked = !chkEvitarEscaleras.checked;
    chkEvitarEscaleras.focus();
    updateAccessibilityFilterUI();
  });

  btnUsarAlternativa.addEventListener("click", () => {
    if (chkEvitarEscaleras.checked) {
      showStatus("Ruta alternativa por Estación Parque seleccionada (ascensor operativo).");
    } else {
      showStatus("Ruta directa por Estación Norte seleccionada.");
    }
  });

  btnConservarRuta.addEventListener("click", () => {
    showStatus("Se conserva tu ruta original. Revisa el aviso del ascensor.");
  });

  /* =========================================================
     PANTALLA 3 — PLANEAR VIAJE
     ========================================================= */
  const inputDesde = document.getElementById("input-desde");
  const inputHasta = document.getElementById("input-hasta");
  const btnDictarDestino = document.getElementById("btn-dictar-destino");
  const pvDictadoCard = document.getElementById("pv-dictado-card");
  const pvDestinoEscuchado = document.getElementById("pv-destino-escuchado");
  const pvEditBox = document.getElementById("pv-edit-box");
  const pvDictadoBotones = document.getElementById("pv-dictado-botones");
  const inputCorregirDestino = document.getElementById("input-corregir-destino");
  const btnConfirmarDestino = document.getElementById("btn-confirmar-destino");
  const btnEditarCancelar = document.getElementById("btn-editar-cancelar");
  const btnAplicarEdicion = document.getElementById("btn-aplicar-edicion");
  const btnDescartarDictado = document.getElementById("btn-descartar-dictado");
  const pvRutaTitulo = document.getElementById("pv-ruta-titulo");
  const pvRutaSalida = document.getElementById("pv-ruta-salida");
  const pvPasosLista = document.getElementById("pv-pasos-lista");
  const btnGuardarRuta = document.getElementById("btn-guardar-ruta");

  let textoEscuchadoActual = "Centro de salud";

  function actualizarResumenPlanear(desde, hasta) {
    const origen = desde.trim() || "Casa";
    const destino = hasta.trim() || "Centro de salud";

    if (destino.toLowerCase() === "centro de salud" && origen.toLowerCase() === "casa") {
      pvRutaTitulo.textContent = "Bus 12 · 25 min";
      pvRutaSalida.textContent = "Sale de Plaza Norte";
      pvPasosLista.innerHTML = `
        <ol class="step-list">
          <li>Camina 4 minutos desde Casa hasta la parada Plaza Norte.</li>
          <li>Toma el Bus 12 en dirección Sur (duración aproximada: 18 min).</li>
          <li>Baja en la parada Hospital Municipal y camina 3 minutos hasta Centro de salud.</li>
        </ol>
      `;
    } else {
      pvRutaTitulo.textContent = "Bus 12 · 28 min";
      pvRutaSalida.textContent = `Sale cerca de ${origen}`;
      pvPasosLista.innerHTML = `
        <ol class="step-list">
          <li>Camina 4 minutos desde ${origen} hasta la parada principal.</li>
          <li>Toma el Bus 12 hacia el corredor central (20 min).</li>
          <li>Baja en la parada más cercana y camina 4 minutos hasta ${destino}.</li>
        </ol>
      `;
    }
  }

  inputDesde.addEventListener("input", () => {
    actualizarResumenPlanear(inputDesde.value, inputHasta.value);
  });

  inputHasta.addEventListener("input", () => {
    actualizarResumenPlanear(inputDesde.value, inputHasta.value);
  });

  btnDictarDestino.addEventListener("click", () => {
    textoEscuchadoActual = "Centro de salud";
    pvDestinoEscuchado.textContent = textoEscuchadoActual;
    inputCorregirDestino.value = textoEscuchadoActual;
    pvEditBox.hidden = true;
    pvDictadoBotones.hidden = false;
    pvDictadoCard.hidden = false;
    showStatus("Destino dictado: Centro de salud.");
  });

  btnConfirmarDestino.addEventListener("click", () => {
    inputHasta.value = textoEscuchadoActual;
    actualizarResumenPlanear(inputDesde.value, inputHasta.value);
    showStatus(`Destino confirmado: ${textoEscuchadoActual}.`);
  });

  btnEditarCancelar.addEventListener("click", () => {
    inputCorregirDestino.value = textoEscuchadoActual;
    pvEditBox.hidden = false;
    pvDictadoBotones.hidden = true;
    inputCorregirDestino.focus();
  });

  btnAplicarEdicion.addEventListener("click", () => {
    const corregido = inputCorregirDestino.value.trim();
    if (corregido) {
      textoEscuchadoActual = corregido;
      pvDestinoEscuchado.textContent = textoEscuchadoActual;
      inputHasta.value = textoEscuchadoActual;
      actualizarResumenPlanear(inputDesde.value, inputHasta.value);
      showStatus(`Destino corregido y aplicado: ${textoEscuchadoActual}.`);
    }
    pvEditBox.hidden = true;
    pvDictadoBotones.hidden = false;
  });

  btnDescartarDictado.addEventListener("click", () => {
    pvEditBox.hidden = true;
    pvDictadoBotones.hidden = false;
    pvDictadoCard.hidden = true;
    showStatus("Dictado cancelado. Se mantiene el destino anterior.");
  });

  /* =========================================================
     GUARDADOS (LOCALSTORAGE + PANEL DESPLEGABLE)
     ========================================================= */
  const STORAGE_KEY = "ciudad_en_movimiento_guardados";

  function getSavedRoutes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
      return [];
    }
  }

  function renderSavedRoutes() {
    const routes = getSavedRoutes();
    if (routes.length === 0) {
      listaGuardados.innerHTML = `
        <div class="saved-item">
          <p class="saved-item-title">Sin rutas guardadas aún</p>
          <p class="saved-item-meta">Usa "Guardar ruta" en Planear viaje para conservar un recorrido.</p>
        </div>
      `;
      return;
    }

    listaGuardados.innerHTML = routes
      .map(
        (route) => `
          <div class="saved-item">
            <p class="saved-item-title">${route.desde} → ${route.hasta}</p>
            <p class="saved-item-meta">${route.resumen} · ${route.salida}</p>
          </div>
        `
      )
      .join("");
  }

  btnGuardarRuta.addEventListener("click", () => {
    const routes = getSavedRoutes();
    const nuevaRuta = {
      desde: inputDesde.value.trim() || "Casa",
      hasta: inputHasta.value.trim() || "Centro de salud",
      resumen: pvRutaTitulo.textContent,
      salida: pvRutaSalida.textContent
    };

    routes.unshift(nuevaRuta);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(routes.slice(0, 10)));
    } catch (_err) {
      // Ignora error si el almacenamiento está restringido
    }

    renderSavedRoutes();
    showStatus("Ruta guardada");
  });

  function toggleGuardados(forceState) {
    const willOpen = typeof forceState === "boolean" ? forceState : panelGuardados.hidden;
    if (willOpen) {
      renderSavedRoutes();
    }
    panelGuardados.hidden = !willOpen;
    navGuardados.setAttribute("aria-expanded", String(willOpen));
  }

  navGuardados.addEventListener("click", () => {
    toggleGuardados();
  });

  btnCerrarGuardados.addEventListener("click", () => {
    toggleGuardados(false);
    navGuardados.focus();
  });
});