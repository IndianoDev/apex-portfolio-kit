/* ==========================================================================
   SOFIA-COASIS (App 219 · Oracle APEX 23.2.0) — Motor Global de Preferências
   Arquivo estático: #APP_FILES#sofia_tema_global.js
   Sincroniza Institucional Claro, Modo Escuro, Escala de Fonte,
   Régua de Leitura e Modo Reunião em todas as páginas da SOFIA sem flash branco.
   ========================================================================== */
(function () {
  "use strict";

  if (window.__SOFIA_TEMA_LOADED && window.SOFIA_TEMA) {
    window.SOFIA_TEMA.aplicar(window.SOFIA_TEMA.lerPreferencias());
    return;
  }
  window.__SOFIA_TEMA_LOADED = true;

  var KEY_PREFIX = "sofia_prefs_v1_";
  var KEY_ACTIVE = "sofia_prefs_v1_active";
  var COOKIE_KEY = "sofia_prefs_v1";
  var KEY_GLOBAL_BANNER = "sofia_global_banner_v1";

  var DEFAULTS = {
    tema: "claro", // claro | escuro
    escalaFonte: "padrao", // compacta | padrao | ampliada
    paginaInicial: "inicio",
    modoReuniao: false,
    reguaLeitura: true,
    reduzirMovimento: false,
    periodoPadrao: "tudo",
    moedaFormato: "curto",
    csvFormato: "ptbr",
    criteriosLocal: "2",
    alertaOpme: true,
    alertaProcessos: true,
    alertaLembretes: true,
    avisoSessaoMin: "5",
    atalhosFavoritos: ["Painel de Controle de OPME", "Central de Lembretes"],
    _updatedAt: 0,
  };

  // Lista central de painéis (dashboards) que permanecem sempre com visual claro,
  // sem sobrescrever a preferência salva do usuário (data-sofia-theme-choice / cache / banco).
  // Para incluir novos painéis no futuro, basta adicionar o número da página APEX em pageIds
  // ou o seletor/classe raiz do painel em seletores.
  var PAGINAS_SEMPRE_CLARAS = {
    pageIds: ["20"],
    seletores: [
      "#coasis-opme-root",
      "#coasis-opme-region",
      ".page-sofia-sds-dashboards",
      'link[href*="coasis_dash"]',
      '[data-sofia-painel-claro="1"]',
    ],
  };

  function obterPageIdAtual() {
    try {
      if (window.apex && window.apex.env && window.apex.env.APP_PAGE_ID) {
        return String(window.apex.env.APP_PAGE_ID).trim();
      }
      var elStep = document.getElementById("pFlowStepId");
      if (elStep && elStep.value) {
        return String(elStep.value).trim();
      }
      if (document.body && document.body.className) {
        var mCls = String(document.body.className).match(
          /(?:^|\s)(?:apex-page-|page-)(\d+)(?:\s|$)/i
        );
        if (mCls && mCls[1]) return mCls[1];
      }
      var href = String((window.location && window.location.href) || "");
      var mUrl = href.match(/[?&]p=[^:&]+:(\d+):/i);
      if (mUrl && mUrl[1]) return mUrl[1];
    } catch (e) {}
    return "";
  }

  function ehPaginaSempreClara() {
    try {
      var rootHtml = document.documentElement;
      if (
        rootHtml &&
        rootHtml.getAttribute("data-sofia-painel-claro") === "1"
      ) {
        return true;
      }
      var pid = obterPageIdAtual();
      if (pid && PAGINAS_SEMPRE_CLARAS.pageIds.indexOf(pid) !== -1) {
        return true;
      }
      if (
        PAGINAS_SEMPRE_CLARAS.seletores.length &&
        document.querySelector(PAGINAS_SEMPRE_CLARAS.seletores.join(", "))
      ) {
        return true;
      }
      if (
        document.body &&
        /\bpage-sofia-sds-dashboards\b/i.test(document.body.className || "")
      ) {
        return true;
      }
      // Suporte zero-flash para simulador HTML local do painel antes da leitura do <body>
      var styles = document.querySelectorAll("head style");
      for (var i = 0; i < styles.length; i++) {
        if (
          /#coasis-opme-root\s*\{/.test(String(styles[i].textContent || ""))
        ) {
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  function resolverTemaEfetivo(temaEscolhido) {
    var t = String(temaEscolhido || "claro").toLowerCase();
    if (t === "escuro" || t === "claro") {
      return t;
    }
    return "claro";
  }

  function mesclarComPadrao(obj) {
    var res = {};
    var k;
    for (k in DEFAULTS) {
      if (Object.prototype.hasOwnProperty.call(DEFAULTS, k)) {
        res[k] =
          obj && obj[k] !== undefined && obj[k] !== null ? obj[k] : DEFAULTS[k];
      }
    }
    res.tema = resolverTemaEfetivo(res.tema);
    res._updatedAt = Number(res._updatedAt || 0) || 0;
    if (!Array.isArray(res.atalhosFavoritos)) {
      res.atalhosFavoritos = DEFAULTS.atalhosFavoritos.slice();
    }
    return res;
  }

  function obterUsuarioAtivoStorage() {
    try {
      if (
        window.__SOFIA_PREFS_PREPAINTED &&
        window.__SOFIA_PREFS_PREPAINTED.userKey
      ) {
        return String(window.__SOFIA_PREFS_PREPAINTED.userKey).toLowerCase();
      }
      var navUser = sessionStorage.getItem("sofia_nav_active_user");
      if (navUser) return String(navUser).toLowerCase();
    } catch (e) {}
    return "";
  }

  function lerCookiePrefs() {
    try {
      var partes = String(document.cookie || "").split(";");
      for (var i = 0; i < partes.length; i++) {
        var c = partes[i].trim();
        if (c.indexOf(COOKIE_KEY + "=") === 0) {
          var raw = decodeURIComponent(c.slice(COOKIE_KEY.length + 1));
          return JSON.parse(raw);
        }
      }
    } catch (e) {}
    return null;
  }

  function gravarCookiePrefs(limpo) {
    try {
      // Cookie enxuto com campos visuais globais para caber folgado no limite de 4KB
      var resumo = {
        tema: limpo.tema,
        escalaFonte: limpo.escalaFonte,
        modoReuniao: !!limpo.modoReuniao,
        reguaLeitura: !!limpo.reguaLeitura,
        reduzirMovimento: !!limpo.reduzirMovimento,
        _updatedAt: limpo._updatedAt || 0,
      };
      document.cookie =
        COOKIE_KEY +
        "=" +
        encodeURIComponent(JSON.stringify(resumo)) +
        "; path=/; max-age=31536000; SameSite=Lax";
    } catch (e) {}
  }

  function lerWindowNamePrefs() {
    try {
      var wn = String(window.name || "");
      if (!wn || wn.charAt(0) !== "{") return null;
      var parsed = JSON.parse(wn);
      if (parsed && parsed.__sofiaPrefs) {
        return parsed.__sofiaPrefs;
      }
    } catch (e) {}
    return null;
  }

  function gravarWindowNamePrefs(limpo) {
    try {
      var wn = String(window.name || "");
      var container = {};
      if (wn && wn.charAt(0) === "{") {
        try {
          var existente = JSON.parse(wn);
          if (existente && typeof existente === "object") {
            container = existente;
          }
        } catch (eIn) {}
      } else if (wn) {
        // Nao sobrescreve window.name se o APEX / popup definiu nome proprio
        return;
      }
      container.__sofiaPrefs = limpo;
      window.name = JSON.stringify(container);
    } catch (e) {}
  }

  function lerCacheCliente(identificadorOpcional) {
    var candidatos = [];
    var idKey = String(
      identificadorOpcional || obterUsuarioAtivoStorage() || ""
    )
      .trim()
      .toLowerCase();

    try {
      if (idKey) {
        var rUser = localStorage.getItem(KEY_PREFIX + idKey);
        if (rUser) candidatos.push(JSON.parse(rUser));
      }
    } catch (e1) {}

    try {
      var rAct = localStorage.getItem(KEY_ACTIVE);
      if (rAct) candidatos.push(JSON.parse(rAct));
    } catch (e2) {}

    try {
      var rSess = sessionStorage.getItem(KEY_ACTIVE);
      if (rSess) candidatos.push(JSON.parse(rSess));
    } catch (e3) {}

    var rWn = lerWindowNamePrefs();
    if (rWn) candidatos.push(rWn);

    var rCk = lerCookiePrefs();
    if (rCk) candidatos.push(rCk);

    if (!candidatos.length) return null;

    var melhor = candidatos[0];
    var melhorTs = Number((melhor && melhor._updatedAt) || 0);
    for (var i = 1; i < candidatos.length; i++) {
      var ts = Number((candidatos[i] && candidatos[i]._updatedAt) || 0);
      if (ts > melhorTs) {
        melhor = candidatos[i];
        melhorTs = ts;
      }
    }
    return melhor;
  }

  function lerPreferencias(identificadorOpcional) {
    var localCand = lerCacheCliente(identificadorOpcional);
    var prepaint =
      window.__SOFIA_PREFS_PREPAINTED && window.__SOFIA_PREFS_PREPAINTED.prefs
        ? window.__SOFIA_PREFS_PREPAINTED
        : null;

    if (window.__SOFIA_PREFS_CURRENT) {
      return mesclarComPadrao(window.__SOFIA_PREFS_CURRENT);
    }

    if (prepaint && prepaint.dbSaved) {
      var dbPrefs = mesclarComPadrao(prepaint.prefs);
      if (localCand) {
        var locPrefs = mesclarComPadrao(localCand);
        // Se o cache do navegador tem alteracao mais recente que o banco, preserva o navegador
        if ((locPrefs._updatedAt || 0) > (dbPrefs._updatedAt || 0)) {
          return locPrefs;
        }
      }
      return dbPrefs;
    }

    if (localCand) {
      return mesclarComPadrao(localCand);
    }

    if (prepaint && prepaint.prefs) {
      return mesclarComPadrao(prepaint.prefs);
    }

    return mesclarComPadrao(null);
  }

  function salvarCacheLocal(prefs, identificadorUsuario, manterTimestamp) {
    var entrada = prefs || {};
    if (!manterTimestamp) {
      entrada._updatedAt = Date.now();
    } else if (!entrada._updatedAt) {
      entrada._updatedAt = Date.now();
    }
    var limpo = mesclarComPadrao(entrada);
    window.__SOFIA_PREFS_CURRENT = limpo;

    var json = JSON.stringify(limpo);
    var idKey = String(
      identificadorUsuario || obterUsuarioAtivoStorage() || ""
    )
      .trim()
      .toLowerCase();

    try {
      localStorage.setItem(KEY_ACTIVE, json);
      if (idKey) {
        localStorage.setItem(KEY_PREFIX + idKey, json);
      }
    } catch (eLs) {}

    try {
      sessionStorage.setItem(KEY_ACTIVE, json);
      if (idKey) {
        sessionStorage.setItem("sofia_nav_active_user", idKey);
      }
    } catch (eSs) {}

    gravarCookiePrefs(limpo);
    gravarWindowNamePrefs(limpo);
    return limpo;
  }

  var timerPersistenciaBanco = null;

  function dividirTextoEmChunks(str, tam) {
    var s = String(str || "");
    var tamanho = tam || 2000;
    var res = [];
    for (var i = 0; i < s.length; i += tamanho) {
      res.push(s.slice(i, i + tamanho));
    }
    return res;
  }

  function montarPayloadSalvarPrefs(prefsEntrada) {
    var p = mesclarComPadrao(prefsEntrada || lerPreferencias());
    var jsonExtras = JSON.stringify({
      periodoPadrao: p.periodoPadrao,
      moedaFormato: p.moedaFormato,
      csvFormato: p.csvFormato,
      criteriosLocal: p.criteriosLocal,
      alertaLembretes: !!p.alertaLembretes,
      atalhosFavoritos: p.atalhosFavoritos,
      _updatedAt: p._updatedAt || Date.now(),
    });

    return {
      x01: "SALVAR_PREFS",
      x02: p.tema,
      x03: p.escalaFonte,
      x04: "padrao",
      x05: p.paginaInicial,
      x06: p.modoReuniao ? "S" : "N",
      x07: p.reguaLeitura ? "S" : "N",
      x08: p.reduzirMovimento ? "S" : "N",
      f01: dividirTextoEmChunks(jsonExtras, 2000),
    };
  }

  function salvarPreferenciasBanco(prefsEntrada, opcoes) {
    var opts = opcoes || {};
    var callbackName = opts.callbackName || "AJAX_CONFIGURACOES";
    if (
      !window.apex ||
      !window.apex.server ||
      typeof window.apex.server.process !== "function"
    ) {
      if (typeof opts.onError === "function") {
        opts.onError({ offline: true });
      }
      return;
    }

    try {
      window.apex.server.process(
        callbackName,
        montarPayloadSalvarPrefs(prefsEntrada),
        {
          dataType: "json",
          success: function (res) {
            if (typeof opts.onSuccess === "function") opts.onSuccess(res);
          },
          error: function (jqXHR, textStatus, errorThrown) {
            if (typeof opts.onError === "function") {
              opts.onError(errorThrown || textStatus);
            }
          },
        }
      );
    } catch (e) {
      if (typeof opts.onError === "function") opts.onError(e);
    }
  }

  function notificarAlteracaoTema(prefsAtuais) {
    try {
      var ev;
      if (typeof window.CustomEvent === "function") {
        ev = new CustomEvent("sofia:tema-alterado", {
          detail: { tema: prefsAtuais.tema, prefs: prefsAtuais },
        });
      } else {
        ev = document.createEvent("Event");
        ev.initEvent("sofia:tema-alterado", true, true);
      }
      window.dispatchEvent(ev);
    } catch (e) {}
  }

  function persistirPreferencias(prefsEntrada, opcoes) {
    var opts = opcoes || {};
    var limpo = salvarCacheLocal(
      prefsEntrada || lerPreferencias(),
      opts.identificadorUsuario,
      false
    );
    aplicar(limpo);
    notificarAlteracaoTema(limpo);

    if (opts.salvarBanco !== false) {
      var espera =
        typeof opts.debounceMs === "number" ? opts.debounceMs : 280;
      if (timerPersistenciaBanco) clearTimeout(timerPersistenciaBanco);
      if (espera <= 0) {
        salvarPreferenciasBanco(limpo, opts);
      } else {
        timerPersistenciaBanco = setTimeout(function () {
          salvarPreferenciasBanco(limpo, opts);
        }, espera);
      }
    }
    return limpo;
  }

  function alternarTema(opcoes) {
    window.__SOFIA_PREFS_CURRENT = null;
    var atual = lerPreferencias();
    atual.tema = atual.tema === "escuro" ? "claro" : "escuro";
    var salvo = persistirPreferencias(atual, opcoes || { debounceMs: 250 });
    return salvo.tema;
  }

  function atualizarGraficosPlotlyNoTema(temaEfetivo) {
    if (!window.Plotly || typeof window.Plotly.relayout !== "function") return;
    var plots = document.querySelectorAll(".co-plot.js-plotly-plot");
    if (!plots || !plots.length) return;

    var ehPainel =
      document.documentElement.getAttribute("data-sofia-painel") === "1" ||
      ehPaginaSempreClara();
    var isDark = !ehPainel && temaEfetivo === "escuro";
    var corTexto = isDark ? "#E8F1FA" : "#07223B";
    var corGrade = isDark
      ? "rgba(125, 185, 235, 0.14)"
      : "rgba(1, 86, 133, 0.11)";

    for (var i = 0; i < plots.length; i++) {
      try {
        window.Plotly.relayout(plots[i], {
          "font.color": corTexto,
          "xaxis.gridcolor": corGrade,
          "yaxis.gridcolor": corGrade,
        });
      } catch (e) {}
    }
  }

  function sincronizarSeloModoReuniao(ativo) {
    if (!document.body) return;
    var pill = document.getElementById("sofia-reuniao-pill");
    if (!ativo) {
      if (pill && pill.parentNode) pill.parentNode.removeChild(pill);
      return;
    }
    if (!pill) {
      pill = document.createElement("div");
      pill.id = "sofia-reuniao-pill";
      pill.className = "sofia-reuniao-pill";
      pill.innerHTML =
        "<span>👁️ Modo Reunião ativo (guias protegidas)</span>" +
        '<button type="button" id="btn-sair-modo-reuniao">Desativar</button>';
      document.body.appendChild(pill);

      var btn = document.getElementById("btn-sair-modo-reuniao");
      if (btn) {
        btn.addEventListener("click", function () {
          window.__SOFIA_PREFS_CURRENT = null;
          var atual = lerPreferencias();
          atual.modoReuniao = false;
          salvarCacheLocal(atual);
          aplicar(atual);
          var chkReuniao = document.getElementById("cfg-reuniao-chk");
          if (chkReuniao) {
            chkReuniao.checked = false;
            chkReuniao.dispatchEvent(new Event("change"));
          }
        });
      }
    }
  }

  function renderizarBannerGlobal(bannerObj) {
    if (!document.body) return;
    var existente = document.getElementById("sofia-global-banner");
    if (
      !bannerObj ||
      !bannerObj.ativo ||
      !String(bannerObj.texto || "").trim()
    ) {
      if (existente && existente.parentNode) {
        existente.parentNode.removeChild(existente);
      }
      return;
    }

    var texto = String(bannerObj.texto).trim();
    var hashDisp = "sofia_banner_dismiss_" + texto.slice(0, 40);
    try {
      if (sessionStorage.getItem(hashDisp) === "1") return;
    } catch (e) {}

    var tipo = bannerObj.tipo || "info";
    if (!existente) {
      existente = document.createElement("div");
      existente.id = "sofia-global-banner";
      var alvo =
        document.querySelector(".t-Body-main") ||
        document.querySelector(".sofia-main") ||
        document.querySelector(".sim-wrap") ||
        document.body;
      if (alvo && alvo.firstChild) {
        alvo.insertBefore(existente, alvo.firstChild);
      } else if (alvo) {
        alvo.appendChild(existente);
      }
    }

    existente.className = "sofia-global-banner " + tipo;
    existente.innerHTML =
      "<span>📢 " +
      texto
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;") +
      "</span>" +
      '<button type="button" class="sofia-global-banner-close" title="Ocultar nesta sessão">✕</button>';

    var btnClose = existente.querySelector(".sofia-global-banner-close");
    if (btnClose) {
      btnClose.onclick = function () {
        try {
          sessionStorage.setItem(hashDisp, "1");
        } catch (e) {}
        if (existente.parentNode) existente.parentNode.removeChild(existente);
      };
    }
  }

  function salvarBannerGlobalCache(bannerObj) {
    try {
      if (bannerObj) {
        localStorage.setItem(KEY_GLOBAL_BANNER, JSON.stringify(bannerObj));
      }
    } catch (e) {}
    renderizarBannerGlobal(bannerObj);
  }

  function detectarSalaSituacao() {
    try {
      if (
        document.querySelector(
          'link[href*="sala_situacao"], link[href*="sofia_sds"], #coasis-opme-root, [class*="page-sofia-sds"], [class*="sofia-sds"], [id*="sofia-sds"], [class*="sala-situacao"]'
        )
      ) {
        return true;
      }
      if (
        document.body &&
        /page-sofia-sds|sofia-sds|sala-situacao/i.test(
          document.body.className || ""
        )
      ) {
        return true;
      }
      if (/sala\s+de\s+situa/i.test(String(document.title || ""))) {
        return true;
      }
      var styles = document.querySelectorAll("style");
      for (var i = 0; i < styles.length; i++) {
        if (styles[i].id === "sofia-nav-avatar-inline-css") continue;
        var cssTxt = String(styles[i].textContent || "");
        if (
          /sofia-sds|sala[_-]situacao|fundo_sofia/i.test(cssTxt) ||
          /(body|\.t-PageBody|#t_PageBody|#wwvFlowForm)[^{]*\{[^}]*url\s*\(/i.test(
            cssTxt
          )
        ) {
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  function parseRgb(cor) {
    if (!cor) return null;
    var m = String(cor).match(
      /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?/i
    );
    if (!m) return null;
    return [
      Number(m[1]),
      Number(m[2]),
      Number(m[3]),
      m[4] !== undefined ? Number(m[4]) : 1,
    ];
  }

  function temTextoDireto(el) {
    for (var i = 0; i < el.childNodes.length; i++) {
      if (
        el.childNodes[i].nodeType === 3 &&
        String(el.childNodes[i].nodeValue || "").trim().length > 0
      ) {
        return true;
      }
    }
    return false;
  }

  function emFundoClaroAncestral(el, limite) {
    var cur = el;
    while (cur && cur !== limite && cur !== document.body) {
      if (cur.getAttribute && cur.getAttribute("data-sofia-hero-logo") === "1") {
        return true;
      }
      if (
        cur.getAttribute &&
        (cur.getAttribute("data-sofia-surface") === "card" ||
          cur.getAttribute("data-sofia-surface") === "hero")
      ) {
        return false;
      }
      var cs = window.getComputedStyle(cur);
      var bg = parseRgb(cs.backgroundColor);
      if (bg && bg[3] > 0.55) {
        var lum = (bg[0] * 299 + bg[1] * 587 + bg[2] * 114) / 1000;
        return lum > 175;
      }
      cur = cur.parentElement;
    }
    return false;
  }

  function normalizarRodapeGlobal() {
    try {
      var vers = document.querySelectorAll(".t-Footer-version");
      for (var i = 0; i < vers.length; i++) {
        var txt = String(vers[i].textContent || "").trim();
        if (!txt || /^release\s*1\.0$/i.test(txt) || txt === "1.0") {
          vers[i].textContent = "Release 1.0";
        }
      }
    } catch (e) {}
  }

  function marcarSuperficiesDinamicas(temaEfetivo) {
    if (!document.body || typeof window.getComputedStyle !== "function") return;
    normalizarRodapeGlobal();

    if (
      document.documentElement.getAttribute("data-sofia-sds") === "1" ||
      document.documentElement.getAttribute("data-sofia-painel") === "1"
    ) {
      return;
    }

    var area =
      document.querySelector(".t-Body-contentInner") ||
      document.querySelector(".t-Body-content");
    if (!area) return;

    function ignorar(el) {
      return !!(
        !el ||
        (el.closest &&
          el.closest(
            "#sofia-config-root, #sofia-meu-perfil-root, #coasis-opme-root, .page-segunda-instancia, #segunda-instancia-sidebar, .segunda-instancia-sidebar, .si-dashboard-intro, .si-page-header, .si-home-dashboard, .si-home-dashboard-region, .si-guides-header-region, .si-kanban-region, .si-kanban-board, .si-projects, [data-sofia-modulo], .sofia-reminders-list, .sofia-reminders-header, .sofia-reminders-empty, header#t_Header, .t-Footer, .a-IRR-container, .t-DialogRegion"
          ))
      );
    }

    // 1. Detecta Hero e Cards brancos customizados (ex.: Página Inicial SOFIA)
    var blocos = area.querySelectorAll("section, article, a, div");
    for (var i = 0; i < blocos.length; i++) {
      var el = blocos[i];
      if (ignorar(el) || el.hasAttribute("data-sofia-surface")) continue;
      var cls = String(el.className || "");
      if (
        /\b(t-Region|t-Region-body|t-Region-bodyWrap|t-Body-contentInner|t-Form-fieldContainer|t-Form-inputContainer|a-FileDrop|container|row)\b/.test(
          cls
        )
      ) {
        continue;
      }

      var rect = el.getBoundingClientRect();
      if (!rect || rect.width < 160 || rect.height < 64) continue;

      if (el.closest && el.closest('[data-sofia-surface="hero"]')) {
        if (
          el.querySelector("img") &&
          !el.querySelector("h1, h2, p") &&
          rect.width <= 360
        ) {
          el.setAttribute("data-sofia-hero-logo", "1");
        }
        continue;
      }

      var cs = window.getComputedStyle(el);
      var rad = parseFloat(cs.borderRadius) || 0;
      if (rad < 8) continue;

      var bg = parseRgb(cs.backgroundColor);
      var temBgClaro =
        bg && bg[3] > 0.45 && bg[0] > 220 && bg[1] > 228 && bg[2] > 234;
      var bgImg = String(cs.backgroundImage || "none");
      var temGradClaro =
        bgImg.indexOf("gradient") !== -1 &&
        /rgba?\(\s*2[2-5]\d\s*,\s*2[3-5]\d\s*,\s*2[3-5]\d|#fff|#f[8-9a-f]/i.test(
          bgImg
        );

      if (!temBgClaro && !temGradClaro) continue;

      var ehHero =
        rect.width >= 500 &&
        !!(
          el.querySelector("h1") ||
          (el.querySelector("img") &&
            /SOFIA-COASIS/i.test(String(el.textContent || "")))
        );

      if (ehHero) {
        el.setAttribute("data-sofia-surface", "hero");
        var h1 = el.querySelector("h1, h2");
        if (h1 && h1.parentElement) {
          var filhos = h1.parentElement.children;
          for (var f = 0; f < filhos.length; f++) {
            if (filhos[f] === h1) break;
            var tEyebrow = String(filhos[f].textContent || "").trim();
            if (tEyebrow.length > 0 && tEyebrow.length <= 45) {
              filhos[f].setAttribute("data-sofia-hero-eyebrow", "1");
            }
          }
        }
        var imgs = el.querySelectorAll("img");
        for (var im = 0; im < imgs.length; im++) {
          var boxLogo = imgs[im].parentElement;
          if (
            boxLogo &&
            boxLogo !== el &&
            !boxLogo.querySelector("h1, h2, p")
          ) {
            boxLogo.setAttribute("data-sofia-hero-logo", "1");
          }
        }
      } else if (
        (rect.width <= 680 || rect.height <= 200) &&
        rect.height <= 420 &&
        !el.closest('[data-sofia-surface="card"]')
      ) {
        el.setAttribute("data-sofia-surface", "card");
        if (
          temGradClaro &&
          String(cs.backgroundRepeat || "").indexOf("no-repeat") === -1
        ) {
          el.setAttribute("data-sofia-bg-grad", "1");
        }
        var subEls = el.querySelectorAll("h2, h3, h4, strong, span, small, p, div");
        for (var s = 0; s < subEls.length; s++) {
          var sub = subEls[s];
          var sTxt = String(sub.textContent || "").trim();
          if (!sTxt) continue;
          var sCls = String(sub.className || "");
          var sCs = window.getComputedStyle(sub);

          // 1º: Badges / Tags curtas (ex.: MVP)
          if (temTextoDireto(sub) && sTxt.length >= 2 && sTxt.length <= 16) {
            var sRect = sub.getBoundingClientRect();
            if (
              sRect.height > 0 &&
              sRect.height <= 32 &&
              sRect.width <= 120 &&
              (parseFloat(sCs.borderRadius) || 0) >= 4
            ) {
              var sTc = parseRgb(sCs.color);
              var sBc = parseRgb(sCs.backgroundColor);
              if (
                (sTc && sTc[0] > sTc[2] + 25) ||
                (sBc && sBc[3] > 0.05 && sBc[0] > sBc[2] + 15)
              ) {
                sub.setAttribute("data-sofia-badge", "coral");
                continue;
              } else if (sBc && sBc[3] > 0.05) {
                sub.setAttribute("data-sofia-badge", "blue");
                continue;
              }
            }
          }

          // 2º: Título e descrição do card
          if (
            (/^(H2|H3|H4|STRONG)$/.test(sub.tagName) ||
              /title|titulo|heading/i.test(sCls) ||
              (temTextoDireto(sub) &&
                (parseFloat(sCs.fontWeight) || 400) >= 600 &&
                sTxt.length > 3)) &&
            sTxt.length <= 65
          ) {
            sub.setAttribute("data-sofia-card-title", "1");
          } else if (
            sub.tagName === "P" ||
            /desc|resumo|sub/i.test(sCls) ||
            (temTextoDireto(sub) && sTxt.length > 45)
          ) {
            sub.setAttribute("data-sofia-card-desc", "1");
          }
        }
      }
    }

    // 2. Corrige palavras pretas / azul-escuro sobre fundo escuro (ex.: Solicitação de Tecnologia e títulos)
    if (temaEfetivo !== "escuro") return;

    var textos = area.querySelectorAll(
      "h1, h2, h3, h4, a, button, label, span, p, div, li"
    );
    for (var t = 0; t < textos.length; t++) {
      var node = textos[t];
      if (ignorar(node) || node.hasAttribute("data-sofia-dark-fix")) continue;
      if (!temTextoDireto(node)) continue;
      if (emFundoClaroAncestral(node, area)) continue;

      var nCs = window.getComputedStyle(node);
      var tc = parseRgb(nCs.color);
      if (!tc) continue;
      var lum = (tc[0] * 299 + tc[1] * 587 + tc[2] * 114) / 1000;
      if (lum < 88) {
        var ehTituloAzul =
          tc[2] > tc[0] + 35 &&
          (/^H[1-4]$/.test(node.tagName) ||
            ((parseFloat(nCs.fontWeight) || 400) >= 600 &&
              (parseFloat(nCs.fontSize) || 14) >= 15.5));
        node.setAttribute(
          "data-sofia-dark-fix",
          ehTituloAzul ? "heading" : "muted"
        );
      }
    }
  }

  function aplicar(prefsEntrada) {
    var p = mesclarComPadrao(prefsEntrada || lerPreferencias());
    window.__SOFIA_PREFS_CURRENT = p;

    var rootHtml = document.documentElement;
    var temaEfetivo = resolverTemaEfetivo(p.tema);
    var ehPainel = ehPaginaSempreClara();

    if (detectarSalaSituacao()) {
      rootHtml.setAttribute("data-sofia-sds", "1");
    } else {
      rootHtml.removeAttribute("data-sofia-sds");
    }

    if (ehPainel) {
      rootHtml.setAttribute("data-sofia-painel", "1");
    } else {
      rootHtml.removeAttribute("data-sofia-painel");
    }

    var temaConteudo = ehPainel ? "claro" : temaEfetivo;

    rootHtml.setAttribute("data-sofia-theme-choice", temaEfetivo);
    rootHtml.setAttribute("data-sofia-theme", temaEfetivo);
    rootHtml.setAttribute("data-sofia-font", p.escalaFonte || "padrao");
    rootHtml.setAttribute("data-sofia-regua", p.reguaLeitura ? "1" : "0");
    rootHtml.setAttribute(
      "data-sofia-motion",
      p.reduzirMovimento ? "reduzido" : "normal"
    );
    rootHtml.setAttribute("data-sofia-reuniao", p.modoReuniao ? "1" : "0");

    if (document.body) {
      sincronizarSeloModoReuniao(!!p.modoReuniao);
      atualizarGraficosPlotlyNoTema(temaConteudo);
      marcarSuperficiesDinamicas(temaConteudo);
    }

    return temaEfetivo;
  }

  // Sincroniza abas abertas e navegação Voltar/Avançar (bfcache)
  window.addEventListener("storage", function (ev) {
    if (!ev || !ev.key || ev.key.indexOf("sofia_prefs_v1") === 0) {
      window.__SOFIA_PREFS_CURRENT = null;
      var pNovo = lerPreferencias();
      aplicar(pNovo);
      notificarAlteracaoTema(pNovo);
    }
  });

  window.addEventListener("pageshow", function () {
    window.__SOFIA_PREFS_CURRENT = null;
    aplicar(lerPreferencias());
  });

  window.SOFIA_TEMA = {
    DEFAULTS: DEFAULTS,
    PAGINAS_SEMPRE_CLARAS: PAGINAS_SEMPRE_CLARAS,
    ehPaginaSempreClara: ehPaginaSempreClara,
    lerPreferencias: lerPreferencias,
    lerCacheCliente: lerCacheCliente,
    salvarCacheLocal: salvarCacheLocal,
    montarPayloadSalvarPrefs: montarPayloadSalvarPrefs,
    salvarPreferenciasBanco: salvarPreferenciasBanco,
    persistirPreferencias: persistirPreferencias,
    alternarTema: alternarTema,
    resolverTemaEfetivo: resolverTemaEfetivo,
    aplicar: aplicar,
    salvarBannerGlobalCache: salvarBannerGlobalCache,
    renderizarBannerGlobal: renderizarBannerGlobal,
  };

  // Aplicação imediata antes da pintura (Zero Flash)
  aplicar(lerPreferencias());

  function aoCarregarDom() {
    window.__SOFIA_PREFS_CURRENT = null;
    var pFinal = lerPreferencias();
    var temaAtivo = aplicar(pFinal);
    // Reavalia após renderização de componentes assíncronos do APEX (ex.: a-filedrop, abas RDS)
    if (window.jQuery) {
      window.jQuery(document).on("apexreadyend", function () {
        marcarSuperficiesDinamicas(
          document.documentElement.getAttribute("data-sofia-theme") || temaAtivo
        );
      });
    }
    document.addEventListener("click", function (ev) {
      var t = ev && ev.target;
      if (
        t &&
        t.closest &&
        t.closest('.apex-rds, .t-Tabs, .t-NavTabs, [role="tablist"], .t-Region-body a, .t-Region-body button')
      ) {
        setTimeout(function () {
          var th = document.documentElement.getAttribute("data-sofia-theme") || "claro";
          if (th === "escuro") {
            var fixados = document.querySelectorAll('[data-sofia-dark-fix="muted"]');
            for (var k = 0; k < fixados.length; k++) {
              fixados[k].removeAttribute("data-sofia-dark-fix");
            }
          }
          marcarSuperficiesDinamicas(th);
        }, 60);
      }
    });
    // Se veio do servidor e ainda não estava no cache local, sincroniza sem alterar _updatedAt
    if (
      window.__SOFIA_PREFS_PREPAINTED &&
      window.__SOFIA_PREFS_PREPAINTED.dbSaved
    ) {
      salvarCacheLocal(
        pFinal,
        window.__SOFIA_PREFS_PREPAINTED.userKey,
        true
      );
    }
    try {
      var bRaw =
        window.__SOFIA_BANNER_PREPAINTED ||
        JSON.parse(localStorage.getItem(KEY_GLOBAL_BANNER) || "null");
      if (bRaw) renderizarBannerGlobal(bRaw);
    } catch (eB) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", aoCarregarDom);
  } else {
    aoCarregarDom();
  }
})();
