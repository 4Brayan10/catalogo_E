(function () {
  "use strict";

  var STORAGE_KEY_CUSTOM = "yuyay_custom_data_v1";
  var STORAGE_KEY_QUOTES = "yuyay_quotes_v1";
  var SESSION_KEY_AUTH = "yuyay_admin_auth_v1";

  var baseConfig = window.YUYAY_CONFIG || {
    admin: { pin: "yuyay2026" },
    brand: {},
    theme: {},
    categories: [],
    products: [],
  };

  var state = {
    config: loadMergedConfig(),
    quotes: loadJson(STORAGE_KEY_QUOTES, []),
  };

  function loadJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // Ignorar
    }
  }

  function loadMergedConfig() {
    var saved = loadJson(STORAGE_KEY_CUSTOM, null);
    var merged = JSON.parse(JSON.stringify(baseConfig));
    if (saved) {
      if (saved.theme) merged.theme = Object.assign({}, merged.theme, saved.theme);
      if (Array.isArray(saved.categories) && saved.categories.length) {
        merged.categories = saved.categories;
      }
      if (Array.isArray(saved.products) && saved.products.length) {
        merged.products = saved.products;
      }
    }
    return merged;
  }

  function persistCustomData() {
    saveJson(STORAGE_KEY_CUSTOM, {
      theme: state.config.theme,
      categories: state.config.categories,
      products: state.config.products,
    });
  }

  function applyTheme() {
    var t = state.config.theme || {};
    var root = document.documentElement.style;
    var map = {
      primary: "--yuyay-primary",
      primaryDark: "--yuyay-primary-dark",
      accent: "--yuyay-accent",
      topHeaderBg: "--yuyay-top-header-bg",
      navBg: "--yuyay-nav-bg",
      footerBg: "--yuyay-footer-bg",
      surface: "--yuyay-surface",
    };
    Object.keys(map).forEach(function (k) {
      if (t[k]) root.setProperty(map[k], t[k]);
    });
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function slugify(text) {
    return String(text || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function formatPrice(value) {
    var cur = (state.config.brand && state.config.brand.currency) || "Bs.";
    var num = Number(value) || 0;
    return cur + " " + num.toLocaleString("es-BO", { maximumFractionDigits: 2 });
  }

  function getCategoryName(id) {
    var found = state.config.categories.find(function (c) {
      return c.id === id;
    });
    return found ? found.name : "General";
  }

  function getCategoryFallbackImage(categoryId) {
    var found = state.config.categories.find(function (c) {
      return c.id === categoryId;
    });
    return (found && found.image) || "img/yuyay/cat-empresariales.svg";
  }

  function whatsappUrl(message, customNumber) {
    var num = String(
      customNumber || (state.config.brand && state.config.brand.whatsappNumber) || ""
    ).replace(/\D+/g, "");
    var encoded = encodeURIComponent(message || "Hola, te escribimos desde Yuyay.");
    return num ? "https://wa.me/" + num + "?text=" + encoded : "#";
  }

  function isAuthenticated() {
    try {
      return sessionStorage.getItem(SESSION_KEY_AUTH) === "1";
    } catch (e) {
      return false;
    }
  }

  function showPanel(loggedIn) {
    document.getElementById("yuyay-admin-login").style.display = loggedIn ? "none" : "block";
    document.getElementById("yuyay-admin-panel").style.display = loggedIn ? "block" : "none";
    document.getElementById("yuyay-admin-logout").style.display = loggedIn ? "inline-block" : "none";
    if (loggedIn) renderAll();
  }

  function renderStats() {
    setText("#stat-categories", String(state.config.categories.length));
    setText("#stat-products", String(state.config.products.length));
    setText("#stat-quotes", String(state.quotes.length));
    setText("#adm-quotes-count", String(state.quotes.length));
  }

  function renderQuotes() {
    if (!state.quotes.length) {
      setHtml(
        "#adm-quotes-list",
        '<div class="yuyay-empty" style="padding:26px;">' +
          '<i class="fa fa-inbox"></i>' +
          "<h4>No hay solicitudes de cotización todavía</h4>" +
          "<p>Cuando un cliente pida mejoras o un diseño personalizado en el catálogo público, aparecerá aquí.</p>" +
          "</div>"
      );
      return;
    }

    var cur = (state.config.brand && state.config.brand.currency) || "Bs.";
    var html = state.quotes
      .map(function (q) {
        var statusClass = q.status === "aprobado" ? "approved" : q.status === "cotizado" ? "quoted" : "";
        var replyMsg =
          "Hola " +
          q.clientName +
          ", gracias por escribir a Yuyay. Sobre tu solicitud personalizada en *" +
          getCategoryName(q.category) +
          "*" +
          (q.baseProduct ? " (base: " + q.baseProduct + ")" : "") +
          ":\n" +
          (q.upgrades && q.upgrades.length ? "- Mejoras: " + q.upgrades.join(", ") + "\n" : "") +
          (q.quotedPrice ? "- Cotización: " + formatPrice(q.quotedPrice) + "\n" : "") +
          (q.adminNotes ? "- Notas: " + q.adminNotes + "\n" : "") +
          "Quedamos atentos para confirmar tu pedido.";

        return (
          '<div class="yuyay-quote-card ' + statusClass + '">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">' +
          "<strong>" + escapeHtml(q.clientName) + " — " + escapeHtml(getCategoryName(q.category)) + "</strong>" +
          '<span class="yuyay-status-badge ' + escapeHtml(q.status) + '">' + escapeHtml(q.status) + "</span>" +
          "</div>" +
          '<div class="yuyay-quote-meta">' +
          '<i class="fa fa-calendar"></i> ' + escapeHtml(q.createdAt) +
          (q.eventDate ? " · Fecha evento: " + escapeHtml(q.eventDate) : "") +
          (q.clientPhone ? " · Tel/WhatsApp: " + escapeHtml(q.clientPhone) : "") +
          "</div>" +
          (q.baseProduct ? "<p style='margin:4px 0; font-size:13px;'><strong>Diseño base:</strong> " + escapeHtml(q.baseProduct) + "</p>" : "") +
          (q.upgrades && q.upgrades.length
            ? "<p style='margin:4px 0; font-size:13px;'><strong>Mejoras solicitadas:</strong> " + escapeHtml(q.upgrades.join(", ")) + "</p>"
            : "") +
          (q.details ? "<p style='margin:4px 0 8px; font-size:13px;'><strong>Detalles:</strong> " + escapeHtml(q.details) + "</p>" : "") +
          '<div class="row" style="margin-top:8px;">' +
          '<div class="col-sm-4">' +
          '<label style="font-size:11px; margin-bottom:2px;">Cotización privada (' + escapeHtml(cur) + ")</label>" +
          '<input type="number" step="0.01" min="0" class="form-control input-sm" data-quote-price="' + escapeHtml(q.id) + '" value="' + escapeHtml(q.quotedPrice || "") + '" placeholder="Ej: 180">' +
          "</div>" +
          '<div class="col-sm-4">' +
          '<label style="font-size:11px; margin-bottom:2px;">Estado</label>' +
          '<select class="form-control input-sm" data-quote-status="' + escapeHtml(q.id) + '">' +
          '<option value="pendiente"' + (q.status === "pendiente" ? " selected" : "") + ">Pendiente</option>" +
          '<option value="cotizado"' + (q.status === "cotizado" ? " selected" : "") + ">Cotizado</option>" +
          '<option value="aprobado"' + (q.status === "aprobado" ? " selected" : "") + ">Aprobado</option>" +
          "</select>" +
          "</div>" +
          '<div class="col-sm-4">' +
          '<label style="font-size:11px; margin-bottom:2px;">Nota</label>' +
          '<input type="text" class="form-control input-sm" data-quote-note="' + escapeHtml(q.id) + '" value="' + escapeHtml(q.adminNotes || "") + '" placeholder="Ej: Incluye 2 revisiones">' +
          "</div>" +
          "</div>" +
          '<div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:10px;">' +
          '<button type="button" class="btn btn-xs btn-primary" style="background:var(--yuyay-primary); border-color:var(--yuyay-primary);" data-save-quote="' + escapeHtml(q.id) + '"><i class="fa fa-save"></i> Guardar cotización</button>' +
          '<a class="btn btn-xs btn-success" target="_blank" rel="noopener" href="' + whatsappUrl(replyMsg, q.clientPhone) + '"><i class="fa fa-whatsapp"></i> Enviar cotización</a>' +
          '<button type="button" class="btn btn-xs btn-link text-danger" data-delete-quote="' + escapeHtml(q.id) + '"><i class="fa fa-trash"></i> Eliminar</button>' +
          "</div>" +
          "</div>"
        );
      })
      .join("");
    setHtml("#adm-quotes-list", html);
  }

  function renderCategories() {
    var cats = state.config.categories;
    var optHtml = cats
      .map(function (c) {
        return '<option value="' + escapeHtml(c.id) + '">' + escapeHtml(c.name) + "</option>";
      })
      .join("");
    setHtml("#adm-prod-category", optHtml);

    var listHtml = cats
      .map(function (c) {
        var count = state.config.products.filter(function (p) {
          return p.category === c.id;
        }).length;
        return (
          '<div class="yuyay-admin-list-row">' +
          '<div style="display:flex; align-items:center; gap:10px;">' +
          '<i class="fa ' + escapeHtml(c.icon || "fa-folder-o") + '" style="color:var(--yuyay-primary); width:18px;"></i>' +
          "<div><strong>" + escapeHtml(c.name) + "</strong><br /><small class='text-muted'>" + count + " diseño(s)</small></div>" +
          "</div>" +
          '<button type="button" class="btn btn-xs btn-link text-danger" data-delete-cat="' + escapeHtml(c.id) + '" title="Eliminar categoría">' +
          '<i class="fa fa-trash"></i></button>' +
          "</div>"
        );
      })
      .join("");
    setHtml("#adm-categories-list", listHtml || '<p class="text-muted">Sin categorías.</p>');
  }

  function renderProducts() {
    var listHtml = state.config.products
      .map(function (p) {
        var img = p.image || getCategoryFallbackImage(p.category);
        return (
          '<div class="yuyay-admin-list-row">' +
          '<div style="display:flex; align-items:center; gap:10px;">' +
          '<img src="' + escapeHtml(img) + '" alt="' + escapeHtml(p.name) + '" />' +
          "<div><strong>" + escapeHtml(p.name) + "</strong><br /><small class='text-muted'>" + escapeHtml(getCategoryName(p.category)) + (p.format ? " · " + escapeHtml(p.format) : "") + "</small></div>" +
          "</div>" +
          '<button type="button" class="btn btn-xs btn-link text-danger" data-delete-prod="' + escapeHtml(p.id) + '" title="Eliminar diseño">' +
          '<i class="fa fa-trash"></i></button>' +
          "</div>"
        );
      })
      .join("");
    setHtml("#adm-products-list", listHtml || '<p class="text-muted">Sin diseños aún.</p>');
  }

  function renderColors() {
    var t = state.config.theme || {};
    setValue("#adm-color-primary", t.primary || "#0E4D3A");
    setValue("#adm-color-primary-dark", t.primaryDark || "#093326");
    setValue("#adm-color-accent", t.accent || "#C99A2E");
    setValue("#adm-color-nav", t.navBg || "#0E2B22");
    setValue("#adm-color-footer", t.footerBg || "#0B241D");
  }

  function renderAll() {
    applyTheme();
    renderStats();
    renderQuotes();
    renderCategories();
    renderProducts();
    renderColors();
  }

  function downloadConfigFile() {
    var content =
      "/**\n" +
      " * CONFIGURACIÓN EXPORTADA DEL CATÁLOGO - YUYAY\n" +
      " * Reemplaza el archivo js/catalog-data.js con este contenido.\n" +
      " */\n\n" +
      "window.YUYAY_CONFIG = " +
      JSON.stringify(state.config, null, 2) +
      ";\n";
    var blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "catalog-data.js";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function bindEvents() {
    // Login
    document.getElementById("yuyay-login-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var entered = document.getElementById("yuyay-login-pin").value.trim();
      var expected = (state.config.admin && state.config.admin.pin) || "yuyay2026";
      var err = document.getElementById("yuyay-login-error");
      if (entered === expected) {
        err.style.display = "none";
        try { sessionStorage.setItem(SESSION_KEY_AUTH, "1"); } catch (ex) {}
        showPanel(true);
      } else {
        err.style.display = "block";
      }
    });

    // Logout
    document.getElementById("yuyay-admin-logout").addEventListener("click", function () {
      try { sessionStorage.removeItem(SESSION_KEY_AUTH); } catch (ex) {}
      document.getElementById("yuyay-login-pin").value = "";
      showPanel(false);
    });

    // Agregar categoría
    document.getElementById("adm-add-category-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("adm-cat-name").value.trim();
      var shortName = document.getElementById("adm-cat-short").value.trim() || name;
      var desc = document.getElementById("adm-cat-desc").value.trim();
      var icon = document.getElementById("adm-cat-icon").value || "fa-envelope-open-o";
      if (!name) return;

      var id = slugify(name) || "cat-" + Date.now();
      if (state.config.categories.some(function (c) { return c.id === id; })) {
        id = id + "-" + Math.floor(Math.random() * 100);
      }
      state.config.categories.push({
        id: id,
        name: name,
        shortName: shortName,
        description: desc || "Colección de " + name,
        icon: icon,
        image: "img/yuyay/cat-empresariales.svg",
        featured: false,
      });
      persistCustomData();
      e.target.reset();
      renderAll();
      alert('Categoría "' + name + '" agregada. Ya está visible en el catálogo cliente.');
    });

    // Agregar diseño
    document.getElementById("adm-add-product-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("adm-prod-name").value.trim();
      var category = document.getElementById("adm-prod-category").value;
      var format = document.getElementById("adm-prod-format").value.trim() || "Imagen HD / Enlace";
      var delivery = document.getElementById("adm-prod-delivery").value.trim() || "24 a 48 horas";
      var image = document.getElementById("adm-prod-image").value.trim();
      var desc = document.getElementById("adm-prod-desc").value.trim();
      if (!name) return;

      state.config.products.unshift({
        id: slugify(name) + "-" + Date.now(),
        name: name,
        category: category,
        price: 0,
        oldPrice: 0,
        badge: "Nuevo",
        sale: "",
        rating: 5,
        format: format,
        delivery: delivery,
        image: image || getCategoryFallbackImage(category),
        description: desc || "Diseño personalizado listo para consultar por WhatsApp.",
        features: [
          "Personalización de texto y detalles",
          "Cotización directa por WhatsApp",
        ],
      });
      persistCustomData();
      e.target.reset();
      renderAll();
      alert('Diseño "' + name + '" agregado. Ya aparece en el catálogo cliente.');
    });

    // Delegación de acciones
    document.addEventListener("click", function (e) {
      var saveQ = e.target.closest("[data-save-quote]");
      if (saveQ) {
        var qId = saveQ.getAttribute("data-save-quote");
        var q = state.quotes.find(function (x) { return x.id === qId; });
        if (!q) return;
        q.quotedPrice = (document.querySelector('[data-quote-price="' + qId + '"]') || {}).value || "";
        q.status = (document.querySelector('[data-quote-status="' + qId + '"]') || {}).value || q.status;
        q.adminNotes = ((document.querySelector('[data-quote-note="' + qId + '"]') || {}).value || "").trim();
        saveJson(STORAGE_KEY_QUOTES, state.quotes);
        renderQuotes();
        alert("Cotización guardada.");
        return;
      }

      var delQ = e.target.closest("[data-delete-quote]");
      if (delQ) {
        var dqId = delQ.getAttribute("data-delete-quote");
        if (confirm("¿Eliminar esta solicitud de cotización?")) {
          state.quotes = state.quotes.filter(function (x) { return x.id !== dqId; });
          saveJson(STORAGE_KEY_QUOTES, state.quotes);
          renderStats();
          renderQuotes();
        }
        return;
      }

      var delCat = e.target.closest("[data-delete-cat]");
      if (delCat) {
        var cId = delCat.getAttribute("data-delete-cat");
        if (confirm("¿Eliminar esta categoría del catálogo?")) {
          state.config.categories = state.config.categories.filter(function (c) { return c.id !== cId; });
          persistCustomData();
          renderAll();
        }
        return;
      }

      var delProd = e.target.closest("[data-delete-prod]");
      if (delProd) {
        var pId = delProd.getAttribute("data-delete-prod");
        if (confirm("¿Eliminar este diseño del catálogo?")) {
          state.config.products = state.config.products.filter(function (p) { return p.id !== pId; });
          persistCustomData();
          renderAll();
        }
      }
    });

    // Colores
    document.getElementById("adm-apply-colors").addEventListener("click", function () {
      state.config.theme.primary = document.getElementById("adm-color-primary").value;
      state.config.theme.primaryDark = document.getElementById("adm-color-primary-dark").value;
      state.config.theme.accent = document.getElementById("adm-color-accent").value;
      state.config.theme.navBg = document.getElementById("adm-color-nav").value;
      state.config.theme.footerBg = document.getElementById("adm-color-footer").value;
      applyTheme();
      persistCustomData();
      alert("Colores actualizados en el panel y el catálogo cliente.");
    });

    document.getElementById("adm-export-config").addEventListener("click", downloadConfigFile);

    document.getElementById("adm-reset-config").addEventListener("click", function () {
      if (confirm("¿Restablecer categorías, diseños y colores a los valores de js/catalog-data.js?")) {
        localStorage.removeItem(STORAGE_KEY_CUSTOM);
        state.config = JSON.parse(JSON.stringify(baseConfig));
        renderAll();
      }
    });
  }

  function setText(selector, text) {
    var el = document.querySelector(selector);
    if (el) el.textContent = text;
  }

  function setHtml(selector, html) {
    var el = document.querySelector(selector);
    if (el) el.innerHTML = html;
  }

  function setValue(selector, val) {
    var el = document.querySelector(selector);
    if (el) el.value = val;
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyTheme();
    bindEvents();
    showPanel(isAuthenticated());
  });
})();
