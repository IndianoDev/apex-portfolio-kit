/* ==========================================================================
   SOFIA-COASIS (App 219) — Sincronização Global da Foto e Crachá na Navbar
   Arquivo estático: #APP_FILES#sofia_navbar_perfil.js
   Edita APENAS o botão de usuário existente na Barra de Navegação do topo
   (.t-Header-navBar), sem criar nem duplicar nenhuma estrutura de navbar.
   ========================================================================== */
(function () {
  "use strict";

  var isSyncing = false;
  var observerAtivo = false;
  var callbacksReconstrucao = [];

  function aoReconstruirNavbar(fn) {
    if (typeof fn === "function" && callbacksReconstrucao.indexOf(fn) === -1) {
      callbacksReconstrucao.push(fn);
    }
  }

  function injetarCssAvatar() {
    if (document.getElementById("sofia-nav-avatar-inline-css")) return;
    var st = document.createElement("style");
    st.id = "sofia-nav-avatar-inline-css";
    st.textContent =
      ".t-Header-navBar .t-NavigationBar{display:flex!important;align-items:center!important;}" +
      ".t-Header-navBar .t-NavigationBar-item{display:inline-flex!important;align-items:center!important;}" +
      '.t-Header-navBar [data-sofia-user-btn="1"]{display:inline-flex!important;align-items:center!important;justify-content:center!important;vertical-align:middle!important;line-height:1!important;}' +
      '.t-Header-navBar [data-sofia-user-btn="1"] .t-Button-label,.t-Header-navBar [data-sofia-user-btn="1"] .a-MenuBar-label,.t-Header-navBar [data-sofia-user-btn="1"] .sofia-nav-cracha-txt{display:inline-flex!important;align-items:center!important;line-height:1!important;vertical-align:middle!important;}' +
      '.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-cracha="1"],.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-cracha="1"] .t-Button-label,.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-cracha="1"] .a-MenuBar-label,.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-cracha="1"] .sofia-nav-cracha-txt{text-transform:none!important;}' +
      '.t-Header-navBar [data-sofia-user-btn="1"] .a-Icon{display:inline-flex!important;align-items:center!important;line-height:1!important;vertical-align:middle!important;}' +
      '.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-foto="1"] .t-Icon:not(.sofia-nav-avatar),.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-foto="1"] .fa-user,.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-foto="1"] .fa-user-o,.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-foto="1"] .fa-user-circle,.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-foto="1"] .fa-user-circle-o,.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-foto="1"] .icon-user{display:none!important;}' +
      ".sofia-nav-avatar{width:22px!important;height:22px!important;min-width:22px!important;min-height:22px!important;border-radius:50%!important;overflow:hidden!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;border:1.5px solid rgba(255,255,255,0.9)!important;box-shadow:0 1px 3px rgba(0,20,45,0.24)!important;margin:0 7px 0 0!important;padding:0!important;vertical-align:middle!important;flex-shrink:0!important;background:#015685!important;box-sizing:border-box!important;}" +
      ".sofia-nav-avatar img{width:100%!important;height:100%!important;object-fit:cover!important;display:block!important;margin:0!important;padding:0!important;}";
    document.head.appendChild(st);
  }

  function obterContainerNavbarTopo() {
    return (
      document.querySelector(".t-Header-navBar") ||
      document.querySelector("header#t_Header .t-NavigationBar")
    );
  }

  function igualarAlturaAoIrmaoNavbar(btn) {
    if (!btn || !btn.closest) return;
    var navList = btn.closest(".t-NavigationBar, .a-MenuBar-list");
    if (!navList) return;
    var irmao = navList.querySelector(
      ".t-NavigationBar-item:not(.has-username) > .t-Button, " +
        ".t-NavigationBar-item:not(.has-username) > a, " +
        ".a-MenuBar-item:not(.has-username) > .a-MenuBar-label"
    );
    if (irmao && irmao !== btn) {
      var r = irmao.getBoundingClientRect();
      if (r && r.height >= 24) {
        var hPx = Math.round(r.height) + "px";
        btn.style.setProperty("height", hPx, "important");
        btn.style.setProperty("min-height", hPx, "important");
        btn.style.setProperty("max-height", hPx, "important");
        btn.style.setProperty("padding-top", "0px", "important");
        btn.style.setProperty("padding-bottom", "0px", "important");
      }
    }
  }

  function encontrarBotaoNavbar(dados) {
    var nav = obterContainerNavbarTopo();
    if (!nav) return null;

    var marcado = nav.querySelector('[data-sofia-user-btn="1"]');
    if (marcado && document.body.contains(marcado)) return marcado;

    var dir = nav.querySelector(
      ".t-NavigationBar-item.has-username > .t-Button, " +
        ".t-NavigationBar-item.has-username > a, " +
        ".t-NavigationBar-item.has-username > button, " +
        ".a-MenuBar-item.has-username > .a-MenuBar-label, " +
        ".a-MenuBar-item.has-username > button, " +
        ".a-MenuBar-item.has-username > a, " +
        ".has-username .t-Button, .has-username .a-MenuBar-label"
    );
    if (dir && (!dir.closest || !dir.closest(".t-NavigationBar-menu, .a-Menu"))) {
      return dir;
    }

    var appU = String((dados && dados.appUser) || "").trim().toLowerCase();
    var emailU = String((dados && dados.email) || "").trim().toLowerCase();
    var loginU = String((dados && dados.login) || "").trim().toLowerCase();

    var itens = nav.querySelectorAll("button, a");
    for (var i = 0; i < itens.length; i++) {
      var el = itens[i];
      if (
        el.closest &&
        el.closest(".t-NavigationBar-menu, .a-Menu, .sofia-header-reminders")
      ) {
        continue;
      }
      if (el.classList && el.classList.contains("sofia-header-reminders__link")) {
        continue;
      }
      if (
        el.id === "sofia-nav-tema-btn" ||
        (el.getAttribute && el.getAttribute("data-sofia-tema-btn") === "1")
      ) {
        continue;
      }
      if (
        el.querySelector(
          ".fa-bell, .fa-bell-o, .fa-commenting-o, .fa-comments, .fa-comments-o, .fa-key, .fa-lock, .icon-bell"
        )
      ) {
        continue;
      }
      var temIcone = !!el.querySelector(
        ".fa-user, .fa-user-o, .fa-user-circle, .fa-user-circle-o, .icon-user"
      );
      var txt = String(el.textContent || "").trim().toLowerCase();
      var bateIdentidade =
        (appU && txt === appU) ||
        (emailU && (txt === emailU || txt.indexOf(emailU) !== -1)) ||
        (loginU && (txt === loginU || txt.indexOf(loginU) !== -1)) ||
        txt.indexOf("@") !== -1;

      if (temIcone || bateIdentidade) {
        return el;
      }
    }
    return null;
  }

  function obterLabelBotao(btn) {
    if (!btn) return null;
    var lbl = btn.querySelector(".t-Button-label, .sofia-nav-cracha-txt");
    if (lbl) return lbl;

    if (!btn.classList || !btn.classList.contains("a-MenuBar-label")) {
      var mLbl = btn.querySelector(".a-MenuBar-label");
      if (mLbl) return mLbl;
    }

    var spans = btn.querySelectorAll("span");
    for (var i = 0; i < spans.length; i++) {
      var cl = spans[i].className || "";
      if (
        cl.indexOf("Icon") === -1 &&
        cl.indexOf("icon-") === -1 &&
        cl.indexOf("fa-") === -1 &&
        cl.indexOf("badge") === -1 &&
        cl.indexOf("sofia-nav-avatar") === -1 &&
        spans[i].textContent.trim().length > 0
      ) {
        return spans[i];
      }
    }

    for (var n = 0; n < btn.childNodes.length; n++) {
      var nd = btn.childNodes[n];
      if (nd.nodeType === 3 && String(nd.nodeValue || "").trim().length > 0) {
        var wrap = document.createElement("span");
        wrap.className = "sofia-nav-cracha-txt";
        wrap.textContent = String(nd.nodeValue || "").trim();
        btn.replaceChild(wrap, nd);
        return wrap;
      }
    }
    return null;
  }

  function observarReconstrucaoNavbar() {
    if (observerAtivo || typeof MutationObserver === "undefined") return;
    var nav = obterContainerNavbarTopo();
    if (!nav) return;
    observerAtivo = true;
    var obs = new MutationObserver(function () {
      if (isSyncing) return;
      if (window.__SOFIA_NAV_PREPAINTED) {
        var marcado = nav.querySelector('[data-sofia-user-btn="1"]');
        if (!marcado) {
          aplicarDadosNaNavbar(window.__SOFIA_NAV_PREPAINTED, true);
        }
      }
      for (var i = 0; i < callbacksReconstrucao.length; i++) {
        try {
          callbacksReconstrucao[i](nav);
        } catch (eCb) {}
      }
    });
    obs.observe(nav, { childList: true, subtree: true });
  }

  function aplicarDadosNaNavbar(dados, interno) {
    if (!dados || isSyncing) return;
    window.__SOFIA_NAV_PREPAINTED = dados;

    if (!interno && typeof window.SOFIA_NAVBAR_SYNC === "function") {
      window.SOFIA_NAVBAR_SYNC(dados);
      return;
    }

    isSyncing = true;
    try {
      injetarCssAvatar();
      var btn = encontrarBotaoNavbar(dados);
      if (!btn) return;

      var lbl = obterLabelBotao(btn);
      var cracha = String(dados.cracha || "").trim();
      var email = String(dados.email || "").trim();
      var foto = dados.foto || "";

      btn.setAttribute("data-sofia-user-btn", "1");
      btn.setAttribute("data-sofia-has-cracha", cracha ? "1" : "0");
      btn.setAttribute("data-sofia-has-foto", foto ? "1" : "0");
      igualarAlturaAoIrmaoNavbar(btn);

      if (lbl) {
        var orig = lbl.getAttribute("data-sofia-orig-email");
        if (!orig) {
          orig = lbl.textContent.trim() || email || String(dados.appUser || "");
          lbl.setAttribute("data-sofia-orig-email", orig);
        }
        var novoTexto = cracha ? cracha : email || orig;
        if (novoTexto && lbl.textContent !== novoTexto) {
          lbl.textContent = novoTexto;
        }
      }

      var iconeOrig = btn.querySelector(
        ".t-Icon:not(.sofia-nav-avatar), .fa-user, .fa-user-o, .fa-user-circle, .fa-user-circle-o, .icon-user"
      );
      var avatarAtual = btn.querySelector(".sofia-nav-avatar");

      if (foto) {
        if (iconeOrig) iconeOrig.style.display = "none";
        if (!avatarAtual) {
          avatarAtual = document.createElement("span");
          avatarAtual.className = "sofia-nav-avatar";
          if (lbl && lbl.parentNode === btn) {
            btn.insertBefore(avatarAtual, lbl);
          } else if (iconeOrig && iconeOrig.parentNode) {
            iconeOrig.parentNode.insertBefore(avatarAtual, iconeOrig);
          } else {
            btn.insertBefore(avatarAtual, btn.firstChild);
          }
        }
        var imgEl = avatarAtual.querySelector("img");
        if (!imgEl) {
          imgEl = document.createElement("img");
          imgEl.alt = "Foto de Perfil";
          avatarAtual.appendChild(imgEl);
        }
        if (imgEl.getAttribute("src") !== foto) {
          imgEl.setAttribute("src", foto);
        }
      } else {
        if (avatarAtual && avatarAtual.parentNode) {
          avatarAtual.parentNode.removeChild(avatarAtual);
        }
        if (iconeOrig) iconeOrig.style.display = "";
      }
      igualarAlturaAoIrmaoNavbar(btn);
      observarReconstrucaoNavbar();
    } finally {
      isSyncing = false;
    }
  }

  window.SOFIA_NAVBAR_HELPERS = {
    obterContainerNavbarTopo: obterContainerNavbarTopo,
    igualarAlturaAoIrmaoNavbar: igualarAlturaAoIrmaoNavbar,
    encontrarBotaoNavbar: encontrarBotaoNavbar,
    observarReconstrucaoNavbar: observarReconstrucaoNavbar,
    aoReconstruirNavbar: aoReconstruirNavbar,
  };

  window.__SOFIA_NAV_APPLY = function (dados) {
    aplicarDadosNaNavbar(dados || window.__SOFIA_NAV_PREPAINTED, true);
  };

  function tentarAplicarCacheLocal() {
    if (window.__SOFIA_NAV_PREPAINTED) {
      aplicarDadosNaNavbar(window.__SOFIA_NAV_PREPAINTED, true);
      return;
    }
    var btn = encontrarBotaoNavbar(null);
    var lbl = obterLabelBotao(btn);
    var identTela = lbl
      ? (lbl.getAttribute("data-sofia-orig-email") || lbl.textContent || "")
          .trim()
          .toLowerCase()
      : "";

    try {
      var bruto = null;
      if (identTela) {
        bruto = localStorage.getItem("sofia_nav_perfil_v1_" + identTela);
        if (!bruto && identTela.indexOf("@") !== -1) {
          bruto = localStorage.getItem(
            "sofia_nav_perfil_v1_" + identTela.split("@")[0]
          );
        }
      }
      if (!bruto) {
        var chaveSessao = sessionStorage.getItem("sofia_nav_active_user");
        if (chaveSessao) {
          var candidato = localStorage.getItem("sofia_nav_perfil_v1_" + chaveSessao);
          if (candidato) {
            var parsedCand = JSON.parse(candidato);
            var emailCand = String(parsedCand.email || "").toLowerCase();
            var loginCand = String(parsedCand.login || "").toLowerCase();
            if (
              !identTela ||
              identTela === emailCand ||
              identTela === loginCand ||
              (emailCand && emailCand.indexOf(identTela) === 0)
            ) {
              bruto = candidato;
            }
          }
        }
      }
      if (bruto) {
        aplicarDadosNaNavbar(JSON.parse(bruto), true);
      }
    } catch (e) {}
  }

  function buscarResumoDoBancoSeNecessario() {
    if (document.getElementById("sofia-meu-perfil-root")) return;
    if (!window.apex || !window.apex.server || !window.apex.server.process) return;

    var elInst = document.getElementById("pInstance");
    var sessaoId = elInst ? elInst.value : "sess";
    var flagSync = "sofia_nav_synced_" + sessaoId;

    try {
      if (sessionStorage.getItem(flagSync) === "1") return;
      sessionStorage.setItem(flagSync, "1");
    } catch (e) {}

    try {
      window.apex.server.process(
        "AJAX_NAVBAR_PERFIL",
        { x01: "NAVBAR" },
        {
          dataType: "json",
          success: function (res) {
            if (!res || !res.ok) return;
            var foto =
              Array.isArray(res.fotoChunks) && res.fotoChunks.length
                ? res.fotoChunks.join("")
                : res.fotoBase64 || "";
            var dados = {
              cracha: res.cracha || "",
              email: res.email || "",
              login: res.login || "",
              nome: res.nome || "",
              foto: foto,
            };
            try {
              var k = String(dados.login || dados.email || "default").toLowerCase();
              var jsonStr = JSON.stringify(dados);
              localStorage.setItem("sofia_nav_perfil_v1_" + k, jsonStr);
              if (dados.email) {
                localStorage.setItem(
                  "sofia_nav_perfil_v1_" + dados.email.toLowerCase(),
                  jsonStr
                );
              }
              sessionStorage.setItem("sofia_nav_active_user", k);
            } catch (err) {}
            aplicarDadosNaNavbar(dados, true);
          },
          error: function () {},
        }
      );
    } catch (e) {}
  }

  function inicializar() {
    if (window.__SOFIA_NAV_PREPAINTED) {
      aplicarDadosNaNavbar(window.__SOFIA_NAV_PREPAINTED, true);
      return;
    }
    tentarAplicarCacheLocal();
    setTimeout(tentarAplicarCacheLocal, 200);
    buscarResumoDoBancoSeNecessario();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", inicializar);
  } else {
    inicializar();
  }
  if (window.jQuery) {
    window.jQuery(document).on("apexreadyend", function () {
      if (window.__SOFIA_NAV_PREPAINTED) {
        aplicarDadosNaNavbar(window.__SOFIA_NAV_PREPAINTED, true);
      } else {
        tentarAplicarCacheLocal();
      }
    });
  }
  window.addEventListener("load", function () {
    if (window.__SOFIA_NAV_PREPAINTED) {
      aplicarDadosNaNavbar(window.__SOFIA_NAV_PREPAINTED, true);
    } else {
      tentarAplicarCacheLocal();
    }
  });
})();
