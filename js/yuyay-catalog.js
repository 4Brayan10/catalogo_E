(function () {
  "use strict";

  var STORAGE_KEY_CUSTOM = "yuyay_custom_data_v1";
  var STORAGE_KEY_WISH = "yuyay_wish_v1";
  var STORAGE_KEY_QUOTES = "yuyay_quotes_v1";

  var baseConfig = window.YUYAY_CONFIG || {
    brand: {},
    theme: {},
    categories: [],
    customUpgrades: [],
    products: [],
  };

  var state = {
    config: loadMergedConfig(),
    activeCategory: "all",
    searchQuery: "",
    wishlist: loadJson(STORAGE_KEY_WISH, []),
    quotes: loadJson(STORAGE_KEY_QUOTES, []),
    previewStyle: "verde",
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
      // Ignorar si localStorage no está disponible
    }
  }

  function loadMergedConfig() {
    var saved = loadJson(STORAGE_KEY_CUSTOM, null);
    var merged = JSON.parse(JSON.stringify(baseConfig));
    if (saved) {
      if (saved.theme) {
        merged.theme = Object.assign({}, merged.theme, saved.theme);
      }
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
      holidayRed: "--yuyay-holiday-red",
      headerBg: "--yuyay-header-bg",
      topHeaderBg: "--yuyay-top-header-bg",
      navBg: "--yuyay-nav-bg",
      navText: "--yuyay-nav-text",
      footerBg: "--yuyay-footer-bg",
      surface: "--yuyay-surface",
    };
    Object.keys(map).forEach(function (key) {
      if (t[key]) root.setProperty(map[key], t[key]);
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
    var cur = (state.config.brand && state.config.brand.currency) || "$";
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
    var num = String(customNumber || (state.config.brand && state.config.brand.whatsappNumber) || "").replace(/\D+/g, "");
    var encoded = encodeURIComponent(message || "Hola Yuyay, quisiera información sobre el catálogo.");
    return num ? "https://wa.me/" + num + "?text=" + encoded : "#";
  }

  function renderBrandInfo() {
    var b = state.config.brand || {};
    document.title = (b.name || "Yuyay") + " | " + (b.tagline || "Momentos que cobran vida");

    var logoEl = document.getElementById("yuyay-logo-img");
    if (logoEl && b.logo) {
      logoEl.src = b.logo;
      logoEl.alt = (b.name || "Yuyay") + " - " + (b.tagline || "");
    }

    setText("#yuyay-footer-desc", b.description || "");
    setText("#yuyay-footer-copy", b.name || "Yuyay");

    setHtml("#yuyay-top-phone", '<i class="fa fa-phone"></i> ' + escapeHtml(b.phoneDisplay || ""));
    setHtml("#yuyay-top-email", '<i class="fa fa-envelope-o"></i> ' + escapeHtml(b.email || ""));
    setHtml("#yuyay-top-location", '<i class="fa fa-map-marker"></i> ' + escapeHtml(b.location || ""));

    var waFloat = document.getElementById("yuyay-wa-float");
    if (waFloat) {
      waFloat.href = whatsappUrl("Hola " + (b.name || "Yuyay") + ", quisiera consultar sobre sus tarjetas e invitaciones.");
    }

    setHtml(
      "#yuyay-footer-contact",
      '<li><a href="#"><i class="fa fa-map-marker"></i>' + escapeHtml(b.location || "") + "</a></li>" +
        '<li><a href="' + whatsappUrl("Hola, quiero consultar por el catálogo.") + '" target="_blank"><i class="fa fa-whatsapp"></i>' + escapeHtml(b.phoneDisplay || "") + "</a></li>" +
        '<li><a href="mailto:' + escapeHtml(b.email || "") + '"><i class="fa fa-envelope-o"></i>' + escapeHtml(b.email || "") + "</a></li>"
    );

    var social = b.social || {};
    var waLink = social.whatsapp || whatsappUrl();
    setHtml(
      "#yuyay-social-links",
      '<li><a href="' + escapeHtml(social.facebook || "#") + '" target="_blank" title="Facebook"><i class="fa fa-facebook"></i></a></li>' +
        '<li><a href="' + escapeHtml(social.instagram || "#") + '" target="_blank" title="Instagram"><i class="fa fa-instagram"></i></a></li>' +
        '<li><a href="' + escapeHtml(waLink) + '" target="_blank" title="WhatsApp"><i class="fa fa-whatsapp"></i></a></li>'
    );
  }

  function renderNavigationAndSelects() {
    var cats = state.config.categories;

    // Dropdown de búsqueda
    var selHtml = '<option value="all">Todas las categorías</option>';
    cats.forEach(function (c) {
      var selected = state.activeCategory === c.id ? " selected" : "";
      selHtml += '<option value="' + escapeHtml(c.id) + '"' + selected + ">" + escapeHtml(c.name) + "</option>";
    });
    setHtml("#yuyay-search-category", selHtml);

    // Selects en modales (nuevo producto y cotización personalizada)
    var optHtml = "";
    cats.forEach(function (c) {
      optHtml += '<option value="' + escapeHtml(c.id) + '">' + escapeHtml(c.name) + "</option>";
    });
    setHtml("#yuyay-prod-category", optHtml);
    setHtml("#yuyay-req-category", optHtml);

    // Footer categorías
    var footHtml = '<li><a href="#catalogo" data-category="all">Todo el catálogo</a></li>';
    cats.forEach(function (c) {
      footHtml +=
        '<li><a href="#catalogo" data-category="' + escapeHtml(c.id) + '">' +
        escapeHtml(c.name) +
        "</a></li>";
    });
    setHtml("#yuyay-footer-categories", footHtml);
  }

  function renderSidebarCategories() {
    var cats = state.config.categories;
    var html =
      '<div class="yuyay-cat-panel-title"><i class="fa fa-list-ul"></i> Categorías</div>' +
      '<div class="yuyay-cat-list-item ' + (state.activeCategory === "all" ? "active" : "") + '" data-category="all">' +
      '<span>Todas las categorías</span>' +
      '<span class="badge-count">' + state.config.products.length + "</span>" +
      "</div>";

    cats.forEach(function (c) {
      var count = state.config.products.filter(function (p) {
        return p.category === c.id;
      }).length;
      html +=
        '<div class="yuyay-cat-list-item ' + (state.activeCategory === c.id ? "active" : "") + '" data-category="' + escapeHtml(c.id) + '">' +
        "<span>" + escapeHtml(c.name) + "</span>" +
        '<span class="badge-count">' + count + "</span>" +
        "</div>";
    });

    setHtml("#yuyay-cat-sidebar", html);
  }

  function renderFeaturedCategories() {
    var cats = state.config.categories.slice(0, 3);
    var html = "";
    cats.forEach(function (c) {
      html +=
        '<div class="col-md-4 col-sm-6 col-xs-12">' +
        '<div class="shop" data-category="' + escapeHtml(c.id) + '">' +
        '<div class="shop-img">' +
        '<img src="' + escapeHtml(c.image || "img/yuyay/cat-empresariales.svg") + '" alt="' + escapeHtml(c.name) + '">' +
        "</div>" +
        '<div class="shop-body">' +
        "<h3>" + escapeHtml(c.name) + "</h3>" +
        '<a href="#catalogo" class="cta-btn" data-category="' + escapeHtml(c.id) + '">' +
        'Ver colección <i class="fa fa-arrow-circle-right"></i>' +
        "</a>" +
        "</div>" +
        "</div>" +
        "</div>";
    });
    setHtml("#yuyay-collections-row", html);
  }

  function renderFilterPills() {
    var html =
      '<button type="button" class="yuyay-pill ' +
      (state.activeCategory === "all" ? "active" : "") +
      '" data-category="all">Todas (' + state.config.products.length + ")</button>";

    state.config.categories.forEach(function (c) {
      var count = state.config.products.filter(function (p) {
        return p.category === c.id;
      }).length;
      html +=
        '<button type="button" class="yuyay-pill ' +
        (state.activeCategory === c.id ? "active" : "") +
        '" data-category="' + escapeHtml(c.id) + '">' +
        escapeHtml(c.shortName || c.name) + " (" + count + ")" +
        "</button>";
    });

    setHtml("#yuyay-filter-pills", html);
  }

  function renderCustomRequestBanner() {
    setHtml("#yuyay-custom-banner", "");
  }

  function getFilteredProducts() {
    var q = state.searchQuery.trim().toLowerCase();
    return state.config.products.filter(function (p) {
      var matchCat = state.activeCategory === "all" || p.category === state.activeCategory;
      if (!matchCat) return false;
      if (!q) return true;
      var haystack = (p.name + " " + p.description + " " + getCategoryName(p.category)).toLowerCase();
      return haystack.indexOf(q) !== -1;
    });
  }

  function renderProducts() {
    var items = getFilteredProducts();
    var titleText =
      state.activeCategory === "all"
        ? "Catálogo de Tarjetas Electrónicas e Invitaciones"
        : getCategoryName(state.activeCategory);
    setText("#yuyay-catalog-title", titleText);

    if (!items.length) {
      setHtml(
        "#yuyay-products-grid",
        '<div class="col-md-12">' +
          '<div class="yuyay-empty">' +
          '<i class="fa fa-folder-open-o"></i>' +
          "<h4>Aún no hay diseños en esta búsqueda o categoría</h4>" +
          "<p>Prueba con otra categoría o limpia el filtro de búsqueda.</p>" +
          "</div>" +
          "</div>"
      );
      return;
    }

    var html = "";
    items.forEach(function (p) {
      var isWish = state.wishlist.indexOf(p.id) !== -1;

      var labels = "";
      if (p.badge) labels += '<span class="new">' + escapeHtml(p.badge) + "</span>";
      if (p.sale) labels += '<span class="sale">' + escapeHtml(p.sale) + "</span>";

      var imgSrc = p.image || getCategoryFallbackImage(p.category);

      var previewPill = p.demoUrl
        ? '<span class="yuyay-preview-pill is-3d"><i class="fa fa-cube"></i> Vista 3D</span>'
        : '<span class="yuyay-preview-pill"><i class="fa fa-eye"></i> Vista previa</span>';

      var mediaHtml = p.demoUrl
        ? '<div class="yuyay-card-frame">' +
          '<iframe src="' + escapeHtml(p.demoUrl) + '?preview=1" title="' + escapeHtml(p.name) + '" loading="lazy" scrolling="no"></iframe>' +
          "</div>"
        : '<img src="' + escapeHtml(imgSrc) + '" alt="' + escapeHtml(p.name) + '">';

      html +=
        '<div class="col-md-6 col-sm-6 col-xs-12 yuyay-product-col">' +
        '<div class="product">' +
        '<div class="product-img" data-view-product="' + escapeHtml(p.id) + '">' +
        mediaHtml +
        (labels ? '<div class="product-label">' + labels + "</div>" : "") +
        previewPill +
        "</div>" +
        '<div class="product-body">' +
        '<p class="product-category">' + escapeHtml(getCategoryName(p.category)) + "</p>" +
        '<h3 class="product-name"><a href="#" data-view-product="' + escapeHtml(p.id) + '">' + escapeHtml(p.name) + "</a></h3>" +
        (p.description ? '<p class="yuyay-card-desc">' + escapeHtml(p.description) + "</p>" : "") +
        (p.format ? '<div class="yuyay-card-meta"><span>' + escapeHtml(p.format) + "</span></div>" : "") +
        "</div>" +
        '<div class="add-to-cart">' +
        '<div class="yuyay-card-actions">' +
        '<button type="button" data-view-product="' + escapeHtml(p.id) + '" class="add-to-cart-btn yuyay-btn-expand">' +
        '<i class="fa fa-expand"></i> Ver más grande' +
        "</button>" +
        '<button type="button" class="yuyay-btn-wish ' + (isWish ? "active-wish" : "") + '" data-toggle-wish="' + escapeHtml(p.id) + '" title="Guardar en favoritos">' +
        '<i class="fa ' + (isWish ? "fa-heart" : "fa-heart-o") + '"></i>' +
        "</button>" +
        "</div>" +
        "</div>" +
        "</div>" +
        "</div>";
    });

    setHtml("#yuyay-products-grid", html);
  }

  function renderWish() {
    setText("#yuyay-wish-qty", String(state.wishlist.length));
  }

  function renderUpgradesCheckboxes() {
    var upgrades = state.config.customUpgrades || [];
    var html = upgrades
      .map(function (u) {
        return (
          '<label class="yuyay-upgrade-item">' +
          '<input type="checkbox" name="yuyay-upgrades" value="' + escapeHtml(u.label) + '"> ' +
          "<span>" + escapeHtml(u.label) + "</span>" +
          "</label>"
        );
      })
      .join("");
    setHtml("#yuyay-upgrades-grid", html);
  }

  function renderQuotesBadgeAndList() {
    var pendingCount = state.quotes.filter(function (q) {
      return q.status === "pendiente";
    }).length;
    setText("#yuyay-quotes-badge", pendingCount > 0 ? String(pendingCount) : "");
    setText("#yuyay-admin-quotes-count", String(state.quotes.length));

    if (!state.quotes.length) {
      setHtml(
        "#yuyay-quotes-list",
        '<div class="yuyay-empty" style="padding:26px;">' +
          '<i class="fa fa-inbox"></i>' +
          "<h4>No hay solicitudes de diseño personalizado aún</h4>" +
          "<p>Cuando un cliente pida mejoras desde cualquier categoría, aparecerá aquí para que puedas cotizarlo por separado.</p>" +
          "</div>"
      );
      return;
    }

    var html = state.quotes
      .map(function (q) {
        var statusClass = q.status === "aprobado" ? "approved" : q.status === "cotizado" ? "quoted" : "";
        var upgradesHtml =
          q.upgrades && q.upgrades.length
            ? "<p style='margin:6px 0; font-size:13px;'><strong>Mejoras solicitadas:</strong> " +
              escapeHtml(q.upgrades.join(", ")) +
              "</p>"
            : "";

        var replyMsg =
          "Hola " +
          q.clientName +
          ", gracias por escribir a Yuyay. Sobre tu solicitud personalizada en *" +
          getCategoryName(q.category) +
          "*" +
          (q.baseProduct ? " (base: " + q.baseProduct + ")" : "") +
          ":\n" +
          (q.upgrades && q.upgrades.length ? "- Mejoras: " + q.upgrades.join(", ") + "\n" : "") +
          (q.quotedPrice ? "💰 *Cotización estimada:* " + formatPrice(q.quotedPrice) + "\n" : "") +
          (q.adminNotes ? "📝 *Notas:* " + q.adminNotes + "\n" : "") +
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
          upgradesHtml +
          (q.details ? "<p style='margin:4px 0 8px; font-size:13px;'><strong>Detalles:</strong> " + escapeHtml(q.details) + "</p>" : "") +
          '<div class="row" style="margin-top:8px;">' +
          '<div class="col-sm-4">' +
          '<label style="font-size:11px; margin-bottom:2px;">Cotización (' + escapeHtml((state.config.brand && state.config.brand.currency) || "Bs.") + ")</label>" +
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
          '<label style="font-size:11px; margin-bottom:2px;">Nota interna / al cliente</label>' +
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

    setHtml("#yuyay-quotes-list", html);
  }

  function renderColorInputs() {
    var t = state.config.theme || {};
    setValue("#yuyay-color-primary", t.primary || "#0E4D3A");
    setValue("#yuyay-color-primary-dark", t.primaryDark || "#093326");
    setValue("#yuyay-color-accent", t.accent || "#C99A2E");
    setValue("#yuyay-color-nav", t.navBg || "#0E2B22");
    setValue("#yuyay-color-footer", t.footerBg || "#0B241D");
  }

  function renderAll() {
    applyTheme();
    renderBrandInfo();
    renderNavigationAndSelects();
    renderSidebarCategories();
    renderCustomRequestBanner();
    renderProducts();
    renderWish();
    renderUpgradesCheckboxes();
    renderQuotesBadgeAndList();
    renderColorInputs();
  }

  function setCategory(catId, scrollToCatalog) {
    state.activeCategory = catId || "all";
    var searchSel = document.getElementById("yuyay-search-category");
    if (searchSel) searchSel.value = state.activeCategory;
    renderNavigationAndSelects();
    renderSidebarCategories();
    renderCustomRequestBanner();
    renderProducts();
    if (scrollToCatalog) {
      var el = document.getElementById("catalogo");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  }

  function openProductModal(productId) {
    var p = state.config.products.find(function (x) {
      return x.id === productId;
    });
    if (!p) return;

    var imgSrc = p.image || getCategoryFallbackImage(p.category);
    var featuresHtml = "";
    if (Array.isArray(p.features) && p.features.length) {
      featuresHtml =
        '<ul class="yuyay-modal-features">' +
        p.features
          .map(function (f) {
            return '<li><i class="fa fa-check-circle"></i>' + escapeHtml(f) + "</li>";
          })
          .join("") +
        "</ul>";
    }

    var waDetailUrl = whatsappUrl(
      "Hola " +
        ((state.config.brand && state.config.brand.name) || "Yuyay") +
        ", me interesa el diseño: *" +
        p.name +
        "* (" +
        getCategoryName(p.category) +
        "). Quisiera consultar precio y disponibilidad."
    );

    var previewHtml = p.demoUrl
      ? '<div style="position:relative; border-radius:12px; overflow:hidden; border:1px solid #cfe0d7; background:#07140f; box-shadow:0 12px 30px rgba(15,23,42,0.16);">' +
        '<iframe src="' + escapeHtml(p.demoUrl) + '" title="' + escapeHtml(p.name) + '" style="width:100%; height:540px; border:0; display:block;" allowfullscreen></iframe>' +
        "</div>" +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:8px; flex-wrap:wrap;">' +
        '<span style="font-size:12px; color:#5b6970;"><i class="fa fa-hand-pointer-o"></i> Arrastra o toca la tarjeta para interactuar en 3D</span>' +
        '<a href="' + escapeHtml(p.demoUrl) + '" target="_blank" rel="noopener" class="btn btn-default btn-sm" style="border-radius:999px; font-weight:600;">' +
        '<i class="fa fa-external-link"></i> Abrir en pantalla completa' +
        "</a>" +
        "</div>"
      : '<div style="background:#f8faf9; padding:12px; border-radius:10px; border:1px solid #dbe3df;">' +
        '<img src="' + escapeHtml(imgSrc) + '" alt="' + escapeHtml(p.name) + '" style="max-width:100%; max-height:380px; object-fit:contain; border-radius:6px;">' +
        "</div>";

    var bodyHtml =
      '<div class="row">' +
      '<div class="' + (p.demoUrl ? "col-md-7" : "col-sm-6") + ' text-center" style="margin-bottom:15px;">' +
      previewHtml +
      "</div>" +
      '<div class="' + (p.demoUrl ? "col-md-5" : "col-sm-6") + '">' +
      '<p class="text-uppercase text-muted" style="font-size:11px; margin-bottom:4px;">' + escapeHtml(getCategoryName(p.category)) + "</p>" +
      '<h3 style="margin-top:0;">' + escapeHtml(p.name) + "</h3>" +
      "<p>" + escapeHtml(p.description || "") + "</p>" +
      '<div class="yuyay-meta-row">' +
      (p.format ? '<span class="yuyay-meta-tag"><strong>Formato:</strong> ' + escapeHtml(p.format) + "</span>" : "") +
      (p.delivery ? '<span class="yuyay-meta-tag"><strong>Entrega:</strong> ' + escapeHtml(p.delivery) + "</span>" : "") +
      "</div>" +
      featuresHtml +
      '<div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:16px;">' +
      '<a href="' + escapeHtml(waDetailUrl) + '" target="_blank" rel="noopener" class="btn btn-success" style="border-radius:40px; padding:11px 20px; font-weight:700; background:#25d366; border-color:#25d366; color:#fff;">' +
      '<i class="fa fa-whatsapp"></i> Consultar por WhatsApp' +
      "</a>" +
      "</div>" +
      "</div>" +
      "</div>";

    setHtml("#yuyay-product-modal-body", bodyHtml);
    if (window.jQuery) {
      window.jQuery("#yuyay-product-modal")
        .off("hidden.bs.modal.yuyayDemo")
        .on("hidden.bs.modal.yuyayDemo", function () {
          setHtml("#yuyay-product-modal-body", "");
        })
        .modal("show");
    }
  }

  function getCategoryDefaultCopy(categoryId) {
    var copy = {
      "tarjetas-navidenas": {
        title: "¡Feliz Navidad y Próspero Año Nuevo!",
        message: "Que esta Navidad llene tu hogar de paz, amor y momentos que cobran vida.",
        sender: "Con cariño, Tu Familia o Empresa",
      },
      bodas: {
        title: "¡Nos casamos!",
        message: "Con mucha alegría te invitamos a celebrar nuestra boda y compartir este día inolvidable.",
        sender: "Ana & Luis",
      },
      "xv-anos": {
        title: "Mis XV Años",
        message: "Acompáñame a celebrar una noche mágica llena de sueños y alegría.",
        sender: "Camila",
      },
      cumpleanos: {
        title: "¡Te invito a mi cumpleaños!",
        message: "Ven a celebrar juntos con música, diversión y grandes recuerdos.",
        sender: "Festejado/a",
      },
      bautizos: {
        title: "Mi Bautizo",
        message: "Con la bendición de Dios, te invitamos a celebrar este día tan especial.",
        sender: "Con cariño, la Familia",
      },
      graduaciones: {
        title: "¡Lo logramos! Graduación",
        message: "Te invito a compartir el orgullo de culminar esta etapa tan importante.",
        sender: "Promoción",
      },
      "eventos-empresariales": {
        title: "Invitación Especial",
        message: "Tenemos el agrado de invitarle a nuestro próximo evento corporativo.",
        sender: "Dirección General",
      },
      "catalogos-digitales": {
        title: "Catálogo Digital",
        message: "Explora nuestros productos organizados por categorías y haz tu pedido por WhatsApp.",
        sender: "Tu Marca",
      },
    };
    return (
      copy[categoryId] || {
        title: "Diseño Personalizado",
        message: "Personaliza este espacio con tu mensaje, fecha y mejoras favoritas.",
        sender: "Yuyay",
      }
    );
  }

  function updateLivePreview() {
    var card = document.getElementById("yuyay-live-card");
    if (!card) return;

    var catSel = document.getElementById("yuyay-req-category");
    var categoryId = (catSel && catSel.value) || state.activeCategory || "tarjetas-navidenas";
    var defaults = getCategoryDefaultCopy(categoryId);

    var baseName = (document.getElementById("yuyay-req-base-product") || {}).value || "";
    var titleVal = (document.getElementById("yuyay-req-card-title") || {}).value || "";
    var msgVal = (document.getElementById("yuyay-req-card-message") || {}).value || "";
    var senderVal = (document.getElementById("yuyay-req-card-sender") || {}).value || "";
    var dateVal = (document.getElementById("yuyay-req-date") || {}).value || "";

    card.className = "yuyay-live-card style-" + (state.previewStyle || "verde");

    setText("#yuyay-live-tag", getCategoryName(categoryId).toUpperCase());
    setText("#yuyay-live-title", titleVal.trim() || defaults.title);
    setText("#yuyay-live-message", msgVal.trim() || defaults.message);
    setText("#yuyay-live-sender", "— " + (senderVal.trim() || defaults.sender));
    setText("#yuyay-live-meta", dateVal ? "Fecha: " + dateVal : "");

    var thumb = document.getElementById("yuyay-live-thumb");
    if (thumb) {
      var foundProd = baseName
        ? state.config.products.find(function (p) {
            return p.name.toLowerCase() === baseName.trim().toLowerCase();
          })
        : null;
      thumb.src = (foundProd && foundProd.image) || getCategoryFallbackImage(categoryId);
      thumb.alt = baseName || getCategoryName(categoryId);
    }

    var form = document.getElementById("yuyay-custom-request-form");
    var checked = form
      ? Array.prototype.slice
          .call(form.querySelectorAll('input[name="yuyay-upgrades"]:checked'))
          .map(function (cb) {
            return cb.value;
          })
      : [];

    var chipsHtml = checked.length
      ? checked
          .map(function (label) {
            return '<span class="yuyay-live-chip"><i class="fa fa-check"></i> ' + escapeHtml(label) + "</span>";
          })
          .join("")
      : '<span class="yuyay-live-chip" style="opacity:0.7;">Selecciona mejoras a la derecha</span>';
    setHtml("#yuyay-live-chips", chipsHtml);
  }

  function openCustomRequestModal(categoryId, baseProductName) {
    renderNavigationAndSelects();
    var targetCat =
      categoryId && categoryId !== "all"
        ? categoryId
        : state.config.categories[0]
          ? state.config.categories[0].id
          : "";
    setValue("#yuyay-req-category", targetCat);
    setValue("#yuyay-req-base-product", baseProductName || "");

    var form = document.getElementById("yuyay-custom-request-form");
    if (form) {
      var checkboxes = form.querySelectorAll('input[name="yuyay-upgrades"]');
      checkboxes.forEach(function (cb) {
        cb.checked = false;
      });
    }

    state.previewStyle = "verde";
    document.querySelectorAll("[data-card-style]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-card-style") === "verde");
    });

    updateLivePreview();
    if (window.jQuery) {
      window.jQuery("#yuyay-custom-modal").modal("show");
    }
  }

  function toggleWish(productId) {
    var idx = state.wishlist.indexOf(productId);
    if (idx === -1) {
      state.wishlist.push(productId);
    } else {
      state.wishlist.splice(idx, 1);
    }
    saveJson(STORAGE_KEY_WISH, state.wishlist);
    renderProducts();
    renderWish();
  }

  function openManageModal(tab) {
    if (!window.jQuery) return;
    renderQuotesBadgeAndList();
    window.jQuery("#yuyay-manage-modal").modal("show");
    if (tab === "product") {
      window.jQuery('a[href="#tab-add-product"]').tab("show");
    } else if (tab === "colors") {
      window.jQuery('a[href="#tab-colors-export"]').tab("show");
    } else if (tab === "quotes") {
      window.jQuery('a[href="#tab-quotes"]').tab("show");
    } else {
      window.jQuery('a[href="#tab-add-category"]').tab("show");
    }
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
    // Menú móvil
    var menuToggle = document.getElementById("yuyay-menu-toggle");
    if (menuToggle) {
      menuToggle.addEventListener("click", function (e) {
        e.preventDefault();
        var nav = document.getElementById("responsive-nav");
        if (nav) nav.classList.toggle("active");
      });
    }

    document.addEventListener("click", function (e) {
      var catEl = e.target.closest("[data-category]");
      if (catEl && catEl.tagName !== "SELECT") {
        e.preventDefault();
        setCategory(catEl.getAttribute("data-category"), true);
        if (window.jQuery) window.jQuery("#responsive-nav").removeClass("active");
        return;
      }

      var styleBtn = e.target.closest("[data-card-style]");
      if (styleBtn) {
        state.previewStyle = styleBtn.getAttribute("data-card-style") || "verde";
        document.querySelectorAll("[data-card-style]").forEach(function (btn) {
          btn.classList.toggle("active", btn === styleBtn);
        });
        updateLivePreview();
        return;
      }

      var customEl = e.target.closest("[data-open-custom]");
      if (customEl) {
        e.preventDefault();
        openCustomRequestModal(
          customEl.getAttribute("data-open-custom"),
          customEl.getAttribute("data-base-product") || ""
        );
        return;
      }

      var viewEl = e.target.closest("[data-view-product]");
      if (viewEl) {
        e.preventDefault();
        openProductModal(viewEl.getAttribute("data-view-product"));
        return;
      }

      var wishEl = e.target.closest("[data-toggle-wish]");
      if (wishEl) {
        e.preventDefault();
        toggleWish(wishEl.getAttribute("data-toggle-wish"));
        return;
      }

      var manageEl = e.target.closest("[data-open-manage]");
      if (manageEl) {
        e.preventDefault();
        openManageModal(manageEl.getAttribute("data-open-manage"));
        return;
      }

      var saveQuoteEl = e.target.closest("[data-save-quote]");
      if (saveQuoteEl) {
        var qId = saveQuoteEl.getAttribute("data-save-quote");
        var q = state.quotes.find(function (x) { return x.id === qId; });
        if (!q) return;
        var priceEl = document.querySelector('[data-quote-price="' + qId + '"]');
        var statusEl = document.querySelector('[data-quote-status="' + qId + '"]');
        var noteEl = document.querySelector('[data-quote-note="' + qId + '"]');
        q.quotedPrice = priceEl ? priceEl.value : q.quotedPrice;
        q.status = statusEl ? statusEl.value : q.status;
        q.adminNotes = noteEl ? noteEl.value.trim() : q.adminNotes;
        saveJson(STORAGE_KEY_QUOTES, state.quotes);
        renderQuotesBadgeAndList();
        alert("Cotización guardada.");
        return;
      }

      var delQuoteEl = e.target.closest("[data-delete-quote]");
      if (delQuoteEl) {
        var dId = delQuoteEl.getAttribute("data-delete-quote");
        if (confirm("¿Eliminar esta solicitud de cotización?")) {
          state.quotes = state.quotes.filter(function (x) { return x.id !== dId; });
          saveJson(STORAGE_KEY_QUOTES, state.quotes);
          renderQuotesBadgeAndList();
        }
        return;
      }
    });

    // Búsqueda
    var searchForm = document.getElementById("yuyay-search-form");
    if (searchForm) {
      searchForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var catVal = document.getElementById("yuyay-search-category").value;
        var qVal = document.getElementById("yuyay-search-input").value;
        state.searchQuery = qVal;
        setCategory(catVal, true);
      });
    }

    var searchInput = document.getElementById("yuyay-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        state.searchQuery = searchInput.value;
        renderProducts();
      });
    }

    // Solicitud personalizada / mejoras (con vista previa en vivo)
    var reqForm = document.getElementById("yuyay-custom-request-form");
    if (reqForm) {
      reqForm.addEventListener("input", updateLivePreview);
      reqForm.addEventListener("change", updateLivePreview);

      reqForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var category = document.getElementById("yuyay-req-category").value;
        var baseProduct = document.getElementById("yuyay-req-base-product").value.trim();
        var cardTitle = document.getElementById("yuyay-req-card-title").value.trim();
        var cardMessage = document.getElementById("yuyay-req-card-message").value.trim();
        var cardSender = document.getElementById("yuyay-req-card-sender").value.trim();
        var clientName = document.getElementById("yuyay-req-name").value.trim();
        var clientPhone = document.getElementById("yuyay-req-phone").value.trim();
        var eventDate = document.getElementById("yuyay-req-date").value;
        var details = document.getElementById("yuyay-req-details").value.trim();

        var checked = Array.prototype.slice
          .call(reqForm.querySelectorAll('input[name="yuyay-upgrades"]:checked'))
          .map(function (cb) { return cb.value; });

        if (!clientName) return;

        var combinedDetails = [
          cardTitle ? "Título en tarjeta: " + cardTitle : "",
          cardMessage ? "Mensaje: " + cardMessage : "",
          cardSender ? "Firma: " + cardSender : "",
          "Estilo visual: " + (state.previewStyle || "verde"),
          details,
        ]
          .filter(Boolean)
          .join(" | ");

        var newQuote = {
          id: "cot-" + Date.now(),
          createdAt: new Date().toLocaleDateString("es-BO"),
          category: category,
          baseProduct: baseProduct,
          clientName: clientName,
          clientPhone: clientPhone,
          eventDate: eventDate,
          upgrades: checked,
          details: combinedDetails,
          quotedPrice: "",
          adminNotes: "",
          status: "pendiente",
        };

        state.quotes.unshift(newQuote);
        saveJson(STORAGE_KEY_QUOTES, state.quotes);
        renderQuotesBadgeAndList();

        var matchedProduct = baseProduct
          ? state.config.products.find(function (p) {
              return p.name && p.name.toLowerCase() === baseProduct.toLowerCase();
            })
          : null;
        var refImageUrl = "";
        if (matchedProduct && matchedProduct.image) {
          if (/^https?:\/\//i.test(matchedProduct.image)) {
            refImageUrl = matchedProduct.image;
          } else if (window.location && window.location.href) {
            try {
              refImageUrl = new URL(matchedProduct.image, window.location.href).href;
            } catch (err) {
              refImageUrl = matchedProduct.image;
            }
          }
        }

        var waMsg =
          "Hola Yuyay, quiero solicitar un *diseño personalizado / mejoras*:\n" +
          "- Nombre: " + clientName + "\n" +
          "- Categoría: " + getCategoryName(category) + "\n" +
          (baseProduct ? "- Diseño base: " + baseProduct + "\n" : "") +
          (matchedProduct ? "- Código: " + matchedProduct.id + "\n" : "") +
          (refImageUrl ? "- Imagen de referencia: " + refImageUrl + "\n" : "") +
          (cardTitle ? "- Título en tarjeta: " + cardTitle + "\n" : "") +
          (cardMessage ? "- Mensaje: " + cardMessage + "\n" : "") +
          (cardSender ? "- Firma: " + cardSender + "\n" : "") +
          "- Estilo visual: " + (state.previewStyle || "verde") + "\n" +
          (eventDate ? "- Fecha del evento: " + eventDate + "\n" : "") +
          (checked.length ? "- Mejoras solicitadas: " + checked.join(", ") + "\n" : "") +
          (details ? "- Notas extra: " + details + "\n" : "") +
          "Quedo atento a su respuesta.";

        reqForm.reset();
        updateLivePreview();
        if (window.jQuery) window.jQuery("#yuyay-custom-modal").modal("hide");

        window.open(whatsappUrl(waMsg), "_blank", "noopener");
      });
    }

    // Agregar categoría
    var catForm = document.getElementById("yuyay-add-category-form");
    if (catForm) {
      catForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var name = document.getElementById("yuyay-cat-name").value.trim();
        var shortName = document.getElementById("yuyay-cat-short").value.trim() || name;
        var desc = document.getElementById("yuyay-cat-desc").value.trim();
        var icon = document.getElementById("yuyay-cat-icon").value || "fa-star-o";
        if (!name) return;

        var id = slugify(name) || "cat-" + Date.now();
        if (state.config.categories.some(function (c) { return c.id === id; })) {
          id = id + "-" + Math.floor(Math.random() * 100);
        }

        state.config.categories.push({
          id: id,
          name: name,
          shortName: shortName,
          description: desc || "Colección personalizada de " + name,
          icon: icon,
          image: "img/yuyay/cat-empresariales.svg",
          featured: false,
        });
        persistCustomData();
        catForm.reset();
        setCategory(id, false);
        alert('Categoría "' + name + '" agregada correctamente.');
      });
    }

    // Agregar producto / diseño
    var prodForm = document.getElementById("yuyay-add-product-form");
    if (prodForm) {
      prodForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var name = document.getElementById("yuyay-prod-name").value.trim();
        var category = document.getElementById("yuyay-prod-category").value;
        var price = Number(document.getElementById("yuyay-prod-price").value) || 0;
        var format = document.getElementById("yuyay-prod-format").value.trim() || "Imagen HD / Enlace";
        var desc = document.getElementById("yuyay-prod-desc").value.trim();
        var image = document.getElementById("yuyay-prod-image").value.trim();
        if (!name) return;

        state.config.products.unshift({
          id: slugify(name) + "-" + Date.now(),
          name: name,
          category: category,
          price: price,
          oldPrice: 0,
          badge: "Nuevo",
          sale: "",
          rating: 5,
          format: format,
          delivery: "24 a 48 horas",
          image: image || getCategoryFallbackImage(category),
          description: desc || "Diseño personalizado listo para compartir.",
          features: [
            "Personalización de texto y detalles",
            "Opción de solicitar mejoras y cotización aparte",
          ],
        });
        persistCustomData();
        prodForm.reset();
        setCategory(category, false);
        alert('Diseño "' + name + '" agregado correctamente.');
      });
    }

    // Colores en vivo
    var colorApply = document.getElementById("yuyay-apply-colors");
    if (colorApply) {
      colorApply.addEventListener("click", function () {
        state.config.theme.primary = document.getElementById("yuyay-color-primary").value;
        state.config.theme.primaryDark = document.getElementById("yuyay-color-primary-dark").value;
        state.config.theme.accent = document.getElementById("yuyay-color-accent").value;
        state.config.theme.navBg = document.getElementById("yuyay-color-nav").value;
        state.config.theme.footerBg = document.getElementById("yuyay-color-footer").value;
        applyTheme();
        persistCustomData();
        alert("Colores actualizados. Cuando quieras dejarlos fijos, descarga catalog-data.js.");
      });
    }

    var exportBtn = document.getElementById("yuyay-export-config");
    if (exportBtn) exportBtn.addEventListener("click", downloadConfigFile);

    var resetBtn = document.getElementById("yuyay-reset-config");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (confirm("¿Restablecer catálogo y colores a los valores del archivo js/catalog-data.js?")) {
          localStorage.removeItem(STORAGE_KEY_CUSTOM);
          state.config = JSON.parse(JSON.stringify(baseConfig));
          state.activeCategory = "all";
          renderAll();
        }
      });
    }

    var newsForm = document.getElementById("yuyay-newsletter-form");
    if (newsForm) {
      newsForm.addEventListener("submit", function (e) {
        e.preventDefault();
        alert("¡Gracias! Te mantendremos al tanto de nuestras nuevas colecciones en Yuyay.");
        newsForm.reset();
      });
    }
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
    renderAll();
    bindEvents();
  });
})();
