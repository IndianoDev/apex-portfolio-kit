/* ==========================================================================
   SOFIA-COASIS (App 219 · Oracle APEX 23.2.0) — Botão Rápido de Tema na Navbar
   Arquivo estático: #APP_FILES#sofia_navbar_tema.js
   Injeta o botão de alternância Claro / Escuro (🌙 / ☀️) na navbar superior,
   antes do botão do usuário, sincronizado com window.SOFIA_TEMA e Configurações.
   ========================================================================== */
(function () {
  "use strict";

  if (window.__SOFIA_NAVBAR_TEMA_LOADED && window.SOFIA_NAVBAR_TEMA) {
    window.SOFIA_NAVBAR_TEMA.sincronizar();
    return;
  }
  window.__SOFIA_NAVBAR_TEMA_LOADED = true;

  var BTN_ID = "sofia-nav-tema-btn";
  var ITEM_CLASS = "sofia-nav-tema-item";
  var injetando = false;
  var navObserverLocal = false;
  var htmlObserverAtivo = false;

  var SVG_LUA =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  var SVG_SOL =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
    '<circle cx="12" cy="12" r="4.5"/>' +
    '<line x1="12" y1="2" x2="12" y2="4.5"/>' +
    '<line x1="12" y1="19.5" x2="12" y2="22"/>' +
    '<line x1="4.93" y1="4.93" x2="6.7" y2="6.7"/>' +
    '<line x1="17.3" y1="17.3" x2="19.07" y2="19.07"/>' +
    '<line x1="2" y1="12" x2="4.5" y2="12"/>' +
    '<line x1="19.5" y1="12" x2="22" y2="12"/>' +
    '<line x1="4.93" y1="19.07" x2="6.7" y2="17.3"/>' +
    '<line x1="17.3" y1="6.7" x2="19.07" y2="4.93"/></svg>';

  function injetarCssFallback() {
    if (document.getElementById("sofia-nav-tema-inline-css")) return;
    if (!document.head) return;
    var st = document.createElement("style");
    st.id = "sofia-nav-tema-inline-css";
    st.textContent =
      ".sofia-nav-tema-item{display:inline-flex!important;align-items:center!important;justify-content:center!important;list-style:none!important;margin:0 2px!important;padding:0!important;}" +
      "#sofia-nav-tema-btn{display:inline-flex!important;align-items:center!important;justify-content:center!important;width:34px!important;min-width:34px!important;height:34px;padding:0!important;margin:0!important;border:1px solid transparent!important;border-radius:8px!important;background:transparent!important;color:#FFFFFF!important;cursor:pointer!important;line-height:1!important;vertical-align:middle!important;transition:background-color .15s ease,transform .15s ease;}" +
      "#sofia-nav-tema-btn:hover{background-color:rgba(255,255,255,.14)!important;color:#FFFFFF!important;}" +
      "#sofia-nav-tema-btn:active{transform:scale(.95);}" +
      "#sofia-nav-tema-btn:focus-visible{outline:2px solid rgba(255,255,255,.92)!important;outline-offset:1px!important;background-color:rgba(255,255,255,.14)!important;}" +
      "#sofia-nav-tema-btn svg{width:17px!important;height:17px!important;display:block!important;flex-shrink:0!important;pointer-events:none!important;}";
    document.head.appendChild(st);
  }

  function obterContainerNavbar() {
    var helpers = window.SOFIA_NAVBAR_HELPERS;
    if (helpers && typeof helpers.obterContainerNavbarTopo === "function") {
      var c = helpers.obterContainerNavbarTopo();
      if (c) return c;
    }
    return (
      document.querySelector(".t-Header-navBar") ||
      document.querySelector("header#t_Header .t-NavigationBar") ||
      document.querySelector(".sofia-topbar-right") ||
      document.querySelector(".sofia-topbar")
    );
  }

  function localizarBotaoUsuario(nav) {
    var helpers = window.SOFIA_NAVBAR_HELPERS;
    if (helpers && typeof helpers.encontrarBotaoNavbar === "function") {
      var b = helpers.encontrarBotaoNavbar(window.__SOFIA_NAV_PREPAINTED || null);
      if (b && b.id !== BTN_ID) return b;
    }
    if (!nav) return null;
    var marcado = nav.querySelector('[data-sofia-user-btn="1"]');
    if (marcado && marcado.id !== BTN_ID) return marcado;

    var dir = nav.querySelector(
      ".t-NavigationBar-item.has-username > .t-Button, " +
        ".t-NavigationBar-item.has-username > a, " +
        ".t-NavigationBar-item.has-username > button, " +
        ".a-MenuBar-item.has-username > .a-MenuBar-label, " +
        ".a-MenuBar-item.has-username > button, " +
        ".a-MenuBar-item.has-username > a, " +
        ".has-username .t-Button, .has-username .a-MenuBar-label"
    );
    if (dir && dir.id !== BTN_ID) return dir;

    var candidatos = nav.querySelectorAll("button, a");
    for (var i = 0; i < candidatos.length; i++) {
      var el = candidatos[i];
      if (
        el.id === BTN_ID ||
        el.getAttribute("data-sofia-tema-btn") === "1" ||
        (el.classList && el.classList.contains("sofia-header-reminders__link"))
      ) {
        continue;
      }
      if (
        el.closest &&
        el.closest(".t-NavigationBar-menu, .a-Menu, .sofia-header-reminders")
      ) {
        continue;
      }
      var txt = String(el.textContent || "").trim();
      if (
        el.querySelector(
          ".sofia-nav-avatar, .fa-user, .fa-user-o, .fa-user-circle, .fa-user-circle-o, .icon-user"
        ) ||
        txt.indexOf("@") !== -1
      ) {
        return el;
      }
    }
    return null;
  }

  function igualarAlturaNavbar(btn) {
    if (!btn) return;
    var helpers = window.SOFIA_NAVBAR_HELPERS;
    if (helpers && typeof helpers.igualarAlturaAoIrmaoNavbar === "function") {
      helpers.igualarAlturaAoIrmaoNavbar(btn);
    }
    if (btn.closest) {
      var nav = btn.closest(".t-Header-navBar, .sofia-topbar");
      if (nav) {
        var ref = nav.querySelector(
          '[data-sofia-user-btn="1"], .sofia-header-reminders__link, .t-NavigationBar-item:not(.sofia-nav-tema-item) > .t-Button, .a-MenuBar-item > .a-MenuBar-label'
        );
        if (ref && ref !== btn) {
          var rect = ref.getBoundingClientRect();
          if (rect && rect.height >= 26 && rect.height <= 44) {
            var h = Math.round(rect.height) + "px";
            btn.style.setProperty("height", h, "important");
            btn.style.setProperty("min-height", h, "important");
            btn.style.setProperty("max-height", h, "important");
          }
        }
      }
    }
  }

  function lerTemaEscolhidoAtual() {
    var html = document.documentElement;
    var attrChoice = html.getAttribute("data-sofia-theme-choice");
    if (attrChoice === "escuro" || attrChoice === "claro") {
      return attrChoice;
    }
    if (
      window.SOFIA_TEMA &&
      typeof window.SOFIA_TEMA.lerPreferencias === "function"
    ) {
      var p = window.SOFIA_TEMA.lerPreferencias();
      if (p && p.tema === "escuro") return "escuro";
      return "claro";
    }
    return html.getAttribute("data-sofia-theme") === "escuro"
      ? "escuro"
      : "claro";
  }

  function ehPainelSempreClaroAtual() {
    if (document.documentElement.getAttribute("data-sofia-painel") === "1") {
      return true;
    }
    if (
      window.SOFIA_TEMA &&
      typeof window.SOFIA_TEMA.ehPaginaSempreClara === "function"
    ) {
      return !!window.SOFIA_TEMA.ehPaginaSempreClara();
    }
    return false;
  }

  function atualizarEstadoBotao(btnAlvo) {
    var btn = btnAlvo || document.getElementById(BTN_ID);
    if (!btn) return;

    var temaAtual = lerTemaEscolhidoAtual();
    var isEscuro = temaAtual === "escuro";
    var ehPainel = ehPainelSempreClaroAtual();

    var acaoLabel = isEscuro ? "Ativar modo claro" : "Ativar modo escuro";
    var titulo = ehPainel
      ? acaoLabel + " (este painel permanece em modo claro)"
      : acaoLabel;

    var estadoDesejado = isEscuro ? "sol" : "lua";
    if (btn.getAttribute("data-sofia-icon-state") !== estadoDesejado) {
      btn.innerHTML = isEscuro ? SVG_SOL : SVG_LUA;
      btn.setAttribute("data-sofia-icon-state", estadoDesejado);
    }
    btn.setAttribute("aria-label", acaoLabel);
    btn.setAttribute("title", titulo);
    btn.setAttribute("aria-pressed", isEscuro ? "true" : "false");
  }

  function aoClicarBotaoTema(ev) {
    if (ev) {
      ev.preventDefault();
      ev.stopPropagation();
    }
    if (window.SOFIA_TEMA) {
      if (typeof window.SOFIA_TEMA.alternarTema === "function") {
        window.SOFIA_TEMA.alternarTema({ debounceMs: 250 });
      } else {
        var prefs = window.SOFIA_TEMA.lerPreferencias();
        prefs.tema = prefs.tema === "escuro" ? "claro" : "escuro";
        window.SOFIA_TEMA.salvarCacheLocal(prefs);
        window.SOFIA_TEMA.aplicar(prefs);
      }
    } else {
      var root = document.documentElement;
      var prox =
        lerTemaEscolhidoAtual() === "escuro" ? "claro" : "escuro";
      root.setAttribute("data-sofia-theme-choice", prox);
      root.setAttribute("data-sofia-theme", prox);
    }
    atualizarEstadoBotao();
  }

  function construirClassesBotao(nav, btnUsuario) {
    var base = "t-Button t-Button--noLabel t-Button--icon t-Button--navBar";
    var irmao =
      (nav &&
        nav.querySelector(
          ".t-NavigationBar-item:not(.has-username):not(.sofia-nav-tema-item) > .t-Button"
        )) ||
      btnUsuario;
    if (irmao && irmao.classList) {
      if (irmao.classList.contains("t-Button--header")) {
        base += " t-Button--header";
      }
    }
    return base + " sofia-nav-tema-btn";
  }

  function limparWrappersOrfaos(nav) {
    if (!nav) return;
    var itens = nav.querySelectorAll("." + ITEM_CLASS);
    for (var i = 0; i < itens.length; i++) {
      if (!itens[i].querySelector("#" + BTN_ID) && itens[i].parentNode) {
        itens[i].parentNode.removeChild(itens[i]);
      }
    }
  }

  function menuApexAindaInicializando(el) {
    if (!el || !el.closest) return false;
    var menuBar = el.closest(".js-menuBar");
    if (!menuBar) return false;
    // Aguarda o APEX transformar ul.js-menuBar em .a-MenuBar para não interferir no widget nativo
    return (
      menuBar.tagName === "UL" && !menuBar.classList.contains("a-MenuBar")
    );
  }

  function sincronizarBotaoNaNavbar() {
    if (injetando) return;
    var nav = obterContainerNavbar();
    if (!nav) return;

    injetando = true;
    try {
      injetarCssFallback();

      var existente = document.getElementById(BTN_ID);
      if (existente && document.body && document.body.contains(existente)) {
        atualizarEstadoBotao(existente);
        igualarAlturaNavbar(existente);
        iniciarObservers(nav);
        return;
      }

      limparWrappersOrfaos(nav);

      var btnUsuario = localizarBotaoUsuario(nav);
      if (btnUsuario && menuApexAindaInicializando(btnUsuario)) {
        iniciarObservers(nav);
        return;
      }

      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = BTN_ID;
      btn.setAttribute("data-sofia-tema-btn", "1");
      btn.className = construirClassesBotao(nav, btnUsuario);
      btn.addEventListener("click", aoClicarBotaoTema);
      btn.addEventListener("mousedown", function (e) {
        e.stopPropagation();
      });
      btn.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.stopPropagation();
        }
      });

      atualizarEstadoBotao(btn);

      if (btnUsuario) {
        var liPai = btnUsuario.closest ? btnUsuario.closest("li") : null;
        if (liPai && liPai.parentNode) {
          var liTema = document.createElement("li");
          liTema.className = "t-NavigationBar-item " + ITEM_CLASS;
          liTema.setAttribute("role", "none");
          liTema.appendChild(btn);
          liPai.parentNode.insertBefore(liTema, liPai);
        } else if (btnUsuario.parentNode) {
          btnUsuario.parentNode.insertBefore(btn, btnUsuario);
        }
      } else {
        // Fallback para simuladores locais sem menu de usuário (ex.: preview OPME / Configurações)
        var lista = nav.querySelector(".t-NavigationBar, .a-MenuBar-list");
        if (lista && lista.tagName === "UL") {
          var liFallback = document.createElement("li");
          liFallback.className = "t-NavigationBar-item " + ITEM_CLASS;
          liFallback.setAttribute("role", "none");
          liFallback.appendChild(btn);
          lista.appendChild(liFallback);
        } else {
          var cantoDireito =
            nav.querySelector(".sofia-topbar-right") ||
            (nav.classList && nav.classList.contains("apex-sim-bar")
              ? nav.lastElementChild
              : null) ||
            nav;
          if (cantoDireito && cantoDireito.firstChild) {
            cantoDireito.insertBefore(btn, cantoDireito.firstChild);
          } else if (cantoDireito) {
            cantoDireito.appendChild(btn);
          }
        }
      }

      igualarAlturaNavbar(btn);
      iniciarObservers(nav);
    } finally {
      injetando = false;
    }
  }

  function iniciarObservers(nav) {
    var helpers = window.SOFIA_NAVBAR_HELPERS;
    if (helpers) {
      if (typeof helpers.aoReconstruirNavbar === "function") {
        helpers.aoReconstruirNavbar(function () {
          if (!document.getElementById(BTN_ID)) {
            sincronizarBotaoNaNavbar();
          }
        });
      }
      if (typeof helpers.observarReconstrucaoNavbar === "function") {
        helpers.observarReconstrucaoNavbar();
      }
    }

    if (!navObserverLocal && nav && typeof MutationObserver !== "undefined") {
      navObserverLocal = true;
      var obsNav = new MutationObserver(function () {
        if (!injetando && !document.getElementById(BTN_ID)) {
          sincronizarBotaoNaNavbar();
        }
      });
      obsNav.observe(nav, { childList: true, subtree: true });
    }

    if (!htmlObserverAtivo && typeof MutationObserver !== "undefined") {
      htmlObserverAtivo = true;
      var obsHtml = new MutationObserver(function () {
        atualizarEstadoBotao();
      });
      obsHtml.observe(document.documentElement, {
        attributes: true,
        attributeFilter: [
          "data-sofia-theme",
          "data-sofia-theme-choice",
          "data-sofia-painel",
        ],
      });
    }
  }

  window.addEventListener("sofia:tema-alterado", function () {
    atualizarEstadoBotao();
  });

  window.addEventListener("storage", function (ev) {
    if (!ev || !ev.key || ev.key.indexOf("sofia_prefs_v1") === 0) {
      setTimeout(function () {
        atualizarEstadoBotao();
      }, 20);
    }
  });

  window.SOFIA_NAVBAR_TEMA = {
    sincronizar: sincronizarBotaoNaNavbar,
    atualizarEstado: atualizarEstadoBotao,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", sincronizarBotaoNaNavbar);
  } else {
    sincronizarBotaoNaNavbar();
  }

  if (window.jQuery) {
    window.jQuery(document).on("apexreadyend", function () {
      sincronizarBotaoNaNavbar();
    });
  }

  window.addEventListener("load", function () {
    sincronizarBotaoNaNavbar();
  });
})();
