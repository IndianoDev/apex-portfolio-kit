/* ==========================================================================
   SOFIA-COASIS (App 219) — Componente JS da Página "Meu Perfil"
   Arquivo estático: #APP_FILES#sofia_meu_perfil.js
   Inicialização no APEX (Execute when Page Loads):
     window.SOFIA_MEU_PERFIL.init('AJAX_MEU_PERFIL');
   ========================================================================== */
(function () {
  "use strict";

  var LIMITE_MODULOS = 4;
  var LIMITE_RECURSOS = 4;

  var BANNER_THEMES = [
    {
      id: "oceano",
      nome: "Azul SOFIA (Padrão)",
      css: "linear-gradient(135deg, #015685 0%, #0294DB 60%, #4AB8E8 100%)",
    },
    {
      id: "marinho",
      nome: "Marinho Institucional",
      css: "linear-gradient(135deg, #061A33 0%, #0D3B6E 55%, #1E6EB0 100%)",
    },
    {
      id: "esmeralda",
      nome: "Verde Saúde",
      css: "linear-gradient(135deg, #064E3B 0%, #0D9488 58%, #34D399 100%)",
    },
    {
      id: "indigo",
      nome: "Aurora Índigo",
      css: "linear-gradient(135deg, #1E1B4B 0%, #4338CA 55%, #38BDF8 100%)",
    },
    {
      id: "ambar",
      nome: "Âmbar Executivo",
      css: "linear-gradient(135deg, #7C2D12 0%, #C2410C 52%, #F59E0B 100%)",
    },
    {
      id: "grafite",
      nome: "Grafite Moderno",
      css: "linear-gradient(135deg, #0F172A 0%, #334155 56%, #64748B 100%)",
    },
  ];

  var WPP_PATH =
    "M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.82 14.06c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.83-.11-.42-.13-.97-.31-1.66-.61-2.92-1.26-4.83-4.21-4.98-4.4-.15-.2-1.19-1.58-1.19-3.01 0-1.43.75-2.13 1.02-2.42.27-.29.59-.36.79-.36.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.58.83 2.02.9 2.17.07.15.12.32.02.52-.1.2-.15.32-.3.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.35 1.46.29.15.46.12.63-.07.17-.2.73-.85.93-1.14.2-.29.39-.24.66-.15.27.1 1.71.81 2 .95.29.15.49.22.56.34.07.12.07.7-.17 1.38z";

  var ICO_SAVE =
    '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>';
  var ICO_SPIN =
    '<svg class="ico-sm pf-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.22-8.56"/></svg>';
  var ICO_CHECK =
    '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function extrairIniciais(nome) {
    var partes = String(nome || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!partes.length) return "US";
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  }

  function formatarWpp(valor) {
    var d = String(valor || "")
      .replace(/\D/g, "")
      .slice(0, 11);
    if (!d) return "";
    if (d.length <= 2) return "(" + d;
    if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7, 11);
  }

  function formatarDataBr(iso) {
    if (!iso) return "Não informado";
    var p = String(iso).split("-");
    return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : iso;
  }

  function desenharEmCanvasReduzido(fonte, origW, origH) {
    var maxSide = 220;
    var w = origW || 220;
    var h = origH || 220;
    if (w > maxSide || h > maxSide) {
      if (w > h) {
        h = Math.max(1, Math.round((h * maxSide) / w));
        w = maxSide;
      } else {
        w = Math.max(1, Math.round((w * maxSide) / h));
        h = maxSide;
      }
    }
    var canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(fonte, 0, 0, w, h);
    return canvas.toDataURL("image/jpeg", 0.84);
  }

  function redimensionarFotoBase64(file, callback, onError) {
    function tentarViaFileReader() {
      try {
        var reader = new FileReader();
        reader.onerror = function () {
          if (onError) onError("Não foi possível ler o arquivo selecionado.");
        };
        reader.onload = function (ev) {
          var img = new Image();
          img.onerror = function () {
            if (onError) {
              onError("Formato de imagem não suportado. Use JPG, PNG ou WEBP.");
            }
          };
          img.onload = function () {
            try {
              var dataUrl = desenharEmCanvasReduzido(
                img,
                img.naturalWidth || img.width,
                img.naturalHeight || img.height
              );
              callback(dataUrl);
            } catch (errCanvas) {
              if (onError) onError("Falha ao processar a imagem no navegador.");
            }
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      } catch (err) {
        if (onError) onError("Falha ao abrir a imagem selecionada.");
      }
    }

    if (typeof window.createImageBitmap === "function") {
      try {
        window
          .createImageBitmap(file)
          .then(function (bitmap) {
            try {
              var dataUrl = desenharEmCanvasReduzido(bitmap, bitmap.width, bitmap.height);
              if (typeof bitmap.close === "function") bitmap.close();
              callback(dataUrl);
            } catch (errDraw) {
              if (typeof bitmap.close === "function") bitmap.close();
              tentarViaFileReader();
            }
          })
          .catch(function () {
            tentarViaFileReader();
          });
        return;
      } catch (eBmp) {}
    }

    tentarViaFileReader();
  }

  function dividirEmChunks(str, tamanho) {
    var chunks = [];
    var s = String(str || "");
    for (var i = 0; i < s.length; i += tamanho) {
      chunks.push(s.slice(i, i + tamanho));
    }
    return chunks;
  }

  /* ==========================================================================
     SINCRONIZAÇÃO COM A NAVBAR SUPERIOR DO ORACLE APEX
     Mostra a foto de perfil alinhada aos demais ícones e usa o Nome de Crachá
     ========================================================================== */
  function garantirCssNavbar() {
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

  function localizarBotaoUsuarioNavbar(emailRef, loginRef) {
    var nav =
      document.querySelector(".t-Header-navBar") ||
      document.querySelector("header#t_Header .t-NavigationBar");
    if (!nav) return null;

    var jaMarcado = nav.querySelector('[data-sofia-user-btn="1"]');
    if (jaMarcado && document.body.contains(jaMarcado)) return jaMarcado;

    var direto = nav.querySelector(
      ".t-NavigationBar-item.has-username > .t-Button, " +
        ".t-NavigationBar-item.has-username > a, " +
        ".t-NavigationBar-item.has-username > button, " +
        ".a-MenuBar-item.has-username > .a-MenuBar-label, " +
        ".a-MenuBar-item.has-username > button, " +
        ".a-MenuBar-item.has-username > a, " +
        ".has-username .t-Button, .has-username .a-MenuBar-label"
    );
    if (direto && (!direto.closest || !direto.closest(".t-NavigationBar-menu, .a-Menu"))) {
      return direto;
    }

    var emailLow = String(emailRef || "").trim().toLowerCase();
    var loginLow = String(loginRef || "").trim().toLowerCase();

    var candidatos = nav.querySelectorAll("button, a");
    for (var i = 0; i < candidatos.length; i++) {
      var el = candidatos[i];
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
        el.querySelector(
          ".fa-bell, .fa-bell-o, .fa-commenting-o, .fa-comments, .fa-comments-o, .fa-key, .fa-lock, .icon-bell"
        )
      ) {
        continue;
      }
      var temIconeUser = !!el.querySelector(
        ".fa-user, .fa-user-o, .fa-user-circle, .fa-user-circle-o, .icon-user"
      );
      var txt = String(el.textContent || "").trim().toLowerCase();
      var bateIdentidade =
        (emailLow && txt.indexOf(emailLow) !== -1) ||
        (loginLow && txt.indexOf(loginLow) !== -1) ||
        txt.indexOf("@") !== -1;

      if (temIconeUser || bateIdentidade) {
        return el;
      }
    }
    return null;
  }

  function atualizarNavbarSofia(dados) {
    if (!dados) return;
    garantirCssNavbar();

    var cracha = String(dados.cracha || "").trim();
    var email = String(dados.email || "").trim();
    var login = String(dados.login || "").trim();
    var nome = String(dados.nome || "").trim();
    var foto = dados.foto || "";

    // Mantém o estado global da Página 0 em sincronia imediata ao salvar no Meu Perfil
    var estadoPrepaint = window.__SOFIA_NAV_PREPAINTED || {};
    window.__SOFIA_NAV_PREPAINTED = {
      appUser: estadoPrepaint.appUser || login || email,
      cracha: cracha,
      email: email,
      login: login,
      nome: nome,
      foto: foto,
    };

    // Salva em cache por usuário para manter sincronizado entre páginas do APEX
    try {
      var chaveId = (login || email || "default").toLowerCase();
      var registroCache = JSON.stringify({
        cracha: cracha,
        email: email,
        login: login,
        nome: nome,
        foto: foto,
        ts: Date.now(),
      });
      localStorage.setItem("sofia_nav_perfil_v1_" + chaveId, registroCache);
      if (email && email.toLowerCase() !== chaveId) {
        localStorage.setItem("sofia_nav_perfil_v1_" + email.toLowerCase(), registroCache);
      }
      sessionStorage.setItem("sofia_nav_active_user", chaveId);
    } catch (e) {}

    function aplicarNoDom() {
      // 1. Suporte ao simulador HTML local (preview_meu_perfil_apex.html)
      var simAvatar = document.getElementById("top-mini-avatar");
      var simNome = document.getElementById("top-user-name");
      if (simAvatar) {
        if (foto) {
          simAvatar.innerHTML = '<img src="' + foto + '" alt="Avatar">';
        } else {
          simAvatar.textContent = extrairIniciais(nome || email || "US");
        }
      }
      if (simNome) {
        var origSim = simNome.getAttribute("data-orig-email") || email || simNome.textContent.trim();
        simNome.setAttribute("data-orig-email", origSim);
        simNome.textContent = cracha ? cracha : origSim;
      }

      if (typeof window.__SOFIA_NAV_APPLY === "function") {
        window.__SOFIA_NAV_APPLY(window.__SOFIA_NAV_PREPAINTED);
        return;
      }

      // 2. Navbar real do Universal Theme do Oracle APEX 23.2 (apenas topo)
      var btn = localizarBotaoUsuarioNavbar(email, login);
      if (!btn) return;

      btn.setAttribute("data-sofia-user-btn", "1");
      btn.setAttribute("data-sofia-has-cracha", cracha ? "1" : "0");
      btn.setAttribute("data-sofia-has-foto", foto ? "1" : "0");
      igualarAlturaAoIrmaoNavbar(btn);

      var lbl = btn.querySelector(".t-Button-label, .sofia-nav-cracha-txt");
      if (!lbl && (!btn.classList || !btn.classList.contains("a-MenuBar-label"))) {
        lbl = btn.querySelector(".a-MenuBar-label");
      }

      if (!lbl) {
        var spans = btn.querySelectorAll("span");
        for (var s = 0; s < spans.length; s++) {
          var cl = spans[s].className || "";
          if (
            cl.indexOf("Icon") === -1 &&
            cl.indexOf("icon-") === -1 &&
            cl.indexOf("fa-") === -1 &&
            cl.indexOf("badge") === -1 &&
            cl.indexOf("sofia-nav-avatar") === -1 &&
            spans[s].textContent.trim().length > 0
          ) {
            lbl = spans[s];
            break;
          }
        }
      }

      if (!lbl) {
        for (var n = 0; n < btn.childNodes.length; n++) {
          var nd = btn.childNodes[n];
          if (nd.nodeType === 3 && String(nd.nodeValue || "").trim().length > 0) {
            var wrap = document.createElement("span");
            wrap.className = "sofia-nav-cracha-txt";
            wrap.textContent = String(nd.nodeValue || "").trim();
            btn.replaceChild(wrap, nd);
            lbl = wrap;
            break;
          }
        }
      }

      if (lbl) {
        var origEmail = lbl.getAttribute("data-sofia-orig-email");
        if (!origEmail) {
          origEmail = lbl.textContent.trim() || email || login;
          lbl.setAttribute("data-sofia-orig-email", origEmail);
        }
        var novoTxt = cracha ? cracha : email || origEmail;
        if (novoTxt && lbl.textContent !== novoTxt) {
          lbl.textContent = novoTxt;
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
    }

    aplicarNoDom();
    setTimeout(aplicarNoDom, 180);
    setTimeout(aplicarNoDom, 550);
  }

  window.SOFIA_NAVBAR_SYNC = atualizarNavbarSofia;

  function montarSwatchesHTML() {
    return BANNER_THEMES.map(function (t) {
      return (
        '<button type="button" class="pf-swatch" data-tema="' +
        t.id +
        '" title="' +
        escapeHtml(t.nome) +
        '" style="background:' +
        t.css +
        '"></button>'
      );
    }).join("");
  }

  function montarTemplateHTML() {
    return (
      '<div class="pf-top-status-row" id="pf-top-status-row">' +
      '  <div class="rbac-mode-banner operacional" id="rbac-banner-status">' +
      '    <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>' +
      '    <span id="rbac-banner-text">Perfil Ativo: Carregando...</span>' +
      "  </div>" +
      "</div>" +
      '<div class="pf-grid">' +
      "  <!-- COLUNA ESQUERDA: CRACHÁ INSTITUCIONAL -->" +
      '  <div class="pf-card" id="pf-card-cracha">' +
      '    <div class="pf-badge-banner" id="pf-badge-banner">' +
      '      <button type="button" class="pf-banner-btn" id="btn-banner-tema" title="Alterar cor de capa do crachá">' +
      '        <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.43-.18-.83-.44-1.12-.29-.29-.44-.65-.44-1.13a1.64 1.64 0 0 1 1.67-1.67h1.99c3.05 0 5.55-2.5 5.55-5.55C21.97 6.01 17.46 2 12 2z"/></svg>' +
      "        <span>Personalizar capa</span>" +
      "      </button>" +
      "    </div>" +
      '    <div class="pf-banner-popover" id="pf-banner-popover">' +
      '      <div class="pf-banner-pop-head">' +
      "        <span>Escolha a cor da capa</span>" +
      "      </div>" +
      '      <div class="pf-banner-swatches" id="pf-banner-swatches">' +
      montarSwatchesHTML() +
      "      </div>" +
      "    </div>" +
      '    <div class="pf-avatar-wrap">' +
      '      <div class="pf-avatar-ring">' +
      '        <div class="pf-avatar-circle" id="pf-avatar-preview">' +
      '          <span id="pf-avatar-initials">US</span>' +
      "        </div>" +
      '        <button type="button" class="pf-avatar-edit-btn" id="btn-camera-foto" title="Enviar ou alterar foto de perfil">' +
      '          <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>' +
      "        </button>" +
      "      </div>" +
      '      <h2 class="pf-user-name" id="card-nome">Carregando...</h2>' +
      '      <div class="pf-user-role" id="card-papel">SOFIA-COASIS</div>' +
      '      <div class="pf-status-chip">' +
      '        <span class="pf-status-dot"></span>' +
      "        <span>CADASTRO ATIVO</span>" +
      "      </div>" +
      '      <div class="pf-photo-actions">' +
      '        <button type="button" class="pf-btn-outline" id="btn-anexar-foto">' +
      '          <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>' +
      "          <span>Anexar / Alterar foto</span>" +
      "        </button>" +
      '        <button type="button" class="pf-btn-ghost" id="btn-remover-foto" style="display:none">' +
      '          <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>' +
      "          <span>Remover</span>" +
      "        </button>" +
      "      </div>" +
      '      <div class="pf-photo-hint">Formatos JPG, PNG ou WEBP (redimensionado automaticamente)</div>' +
      "    </div>" +
      '    <div class="pf-divider"></div>' +
      '    <div class="pf-meta-list">' +
      '      <div class="pf-meta-item">' +
      '        <span class="pf-meta-label">' +
      '          <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>' +
      "          Perfil" +
      "        </span>" +
      '        <span class="pf-meta-val" id="card-role-badge" style="color:var(--sofia-navy);">—</span>' +
      "      </div>" +
      '      <div class="pf-meta-item">' +
      '        <span class="pf-meta-label">' +
      '          <svg class="ico-sm" viewBox="0 0 24 24" fill="currentColor"><path d="' +
      WPP_PATH +
      '"/></svg>' +
      "          WhatsApp" +
      "        </span>" +
      '        <span class="pf-meta-val" id="card-wpp">Não informado</span>' +
      "      </div>" +
      '      <div class="pf-meta-item">' +
      '        <span class="pf-meta-label">' +
      '          <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' +
      "          Nascimento" +
      "        </span>" +
      '        <span class="pf-meta-val" id="card-nasc">Não informado</span>' +
      "      </div>" +
      '      <div class="pf-meta-item">' +
      '        <span class="pf-meta-label">' +
      '          <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>' +
      "          Ramal" +
      "        </span>" +
      '        <span class="pf-meta-val" id="card-ramal">Não informado</span>' +
      "      </div>" +
      "    </div>" +
      '    <div class="pf-completion-box">' +
      '      <div class="pf-completion-head">' +
      "        <span>Completude do perfil</span>" +
      '        <span id="pf-completion-pct">0%</span>' +
      "      </div>" +
      '      <div class="pf-completion-track">' +
      '        <div class="pf-completion-fill" id="pf-completion-bar" style="width: 0%"></div>' +
      "      </div>" +
      "    </div>" +
      "  </div>" +
      "  <!-- COLUNA DIREITA: FORMULÁRIO -->" +
      '  <div class="pf-form-col" id="pf-form">' +
      '    <section class="pf-section">' +
      '      <div class="pf-section-head">' +
      '        <div class="pf-section-title-group">' +
      '          <div class="pf-section-icon">' +
      '            <svg class="ico-lg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3.6c1.93 0 3.5 1.57 3.5 3.5S13.93 12.6 12 12.6s-3.5-1.57-3.5-3.5S10.07 5.6 12 5.6zm0 14.2c-2.67 0-5.03-1.35-6.42-3.41.03-2.13 4.28-3.29 6.42-3.29 2.13 0 6.39 1.16 6.42 3.29-1.39 2.06-3.75 3.41-6.42 3.41z"/></svg>' +
      "          </div>" +
      "          <div>" +
      '            <h3 class="pf-section-title">Dados Pessoais e Contato</h3>' +
      '            <p class="pf-section-sub">Informações principais de identificação e contato rápido na COASIS</p>' +
      "          </div>" +
      "        </div>" +
      "      </div>" +
      '      <div class="pf-fields-grid">' +
      '        <div class="pf-field">' +
      '          <label for="in-nome">' +
      '            <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' +
      '            Nome completo <span class="pf-req">*</span>' +
      "          </label>" +
      '          <input type="text" id="in-nome" class="pf-input" placeholder="Digite seu nome completo" required>' +
      "        </div>" +
      '        <div class="pf-field">' +
      '          <label for="in-cracha">' +
      '            <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M15 8h2"/><path d="M15 12h2"/><path d="M7 16h10"/></svg>' +
      "            Nome de exibição (Crachá)" +
      "          </label>" +
      '          <input type="text" id="in-cracha" class="pf-input" placeholder="Exibido no topo no lugar do e-mail">' +
      "        </div>" +
      '        <div class="pf-field">' +
      '          <label for="in-wpp">' +
      '            <svg class="ico-sm" viewBox="0 0 24 24" fill="currentColor"><path d="' +
      WPP_PATH +
      '"/></svg>' +
      '            Número de WhatsApp <span class="pf-req">*</span>' +
      "          </label>" +
      '          <input type="tel" id="in-wpp" class="pf-input" placeholder="(00) 90000-0000" maxlength="15">' +
      "        </div>" +
      '        <div class="pf-field">' +
      '          <label for="in-nasc">' +
      '            <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' +
      '            Data de nascimento <span class="pf-req">*</span>' +
      "          </label>" +
      '          <input type="date" id="in-nasc" class="pf-input">' +
      "        </div>" +
      '        <div class="pf-field">' +
      '          <label for="in-ramal">' +
      '            <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>' +
      "            Ramal interno" +
      "          </label>" +
      '          <input type="text" id="in-ramal" class="pf-input" placeholder="(00) 0000-0000">' +
      "        </div>" +
      '        <div class="pf-field">' +
      '          <label for="in-email">' +
      '            <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>' +
      "            E-mail institucional" +
      "          </label>" +
      '          <input type="email" id="in-email" class="pf-input" readonly>' +
      "        </div>" +
      '        <div class="pf-field full">' +
      '          <label for="in-bio">' +
      '            <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>' +
      "            Resumo de atribuições / Observações" +
      "          </label>" +
      '          <textarea id="in-bio" class="pf-textarea" placeholder="Descreva suas atribuições na COASIS..."></textarea>' +
      "        </div>" +
      "      </div>" +
      "    </section>" +
      '    <section class="pf-section">' +
      '      <div class="pf-section-head">' +
      '        <div class="pf-section-title-group">' +
      '          <div class="pf-section-icon">' +
      '            <svg class="ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>' +
      "          </div>" +
      "          <div>" +
      '            <h3 class="pf-section-title">Perfil e Permissões Vigentes na SOFIA</h3>' +
      '            <p class="pf-section-sub">Consulta dos módulos e páginas autorizados para o seu usuário</p>' +
      "          </div>" +
      "        </div>" +
      '        <span class="lock-tag">' +
      '          <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>' +
      "          Gerido na aba Gestão de Permissões" +
      "        </span>" +
      "      </div>" +
      '      <div class="pf-fields-grid">' +
      '        <div class="pf-field">' +
      "          <label>" +
      '            <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>' +
      "            Perfil atual" +
      "          </label>" +
      '          <input type="text" id="in-papel-atual" class="pf-input" readonly>' +
      "        </div>" +
      '        <div class="pf-field">' +
      "          <label>" +
      '            <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>' +
      "            Escopo de acesso" +
      "          </label>" +
      '          <input type="text" id="in-escopo-regra" class="pf-input" readonly>' +
      "        </div>" +
      '        <div class="pf-field full">' +
      "          <label>" +
      '            <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>' +
      '            Módulos autorizados <span class="pf-perm-count" id="cnt-modulos">0</span>' +
      "          </label>" +
      '          <div class="pf-perm-box" id="box-modulos"></div>' +
      "        </div>" +
      '        <div class="pf-field full">' +
      "          <label>" +
      '            <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>' +
      '            Cards e páginas autorizados <span class="pf-perm-count" id="cnt-recursos">0</span>' +
      "          </label>" +
      '          <div class="pf-perm-box" id="box-recursos"></div>' +
      "        </div>" +
      "      </div>" +
      '      <div class="pf-p93-callout" id="callout-p93" style="display:none;">' +
      '        <div class="pf-p93-callout-text">' +
      '          <strong id="callout-p93-title">Você possui perfil com permissão para gerir acessos</strong>' +
      '          <span id="callout-p93-desc">Analise solicitações pendentes na Central de Acessos ou gerencie módulos e páginas na Gestão de Permissões.</span>' +
      "        </div>" +
      '        <div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '          <a href="#" class="pf-btn-outline" id="btn-abrir-p91">' +
      '            <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>' +
      '            <span id="lbl-btn-p91">Central de Acessos</span>' +
      "          </a>" +
      '          <a href="#" class="pf-btn-outline" id="btn-abrir-p93">' +
      '            <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>' +
      "            <span>Gestão de Permissões</span>" +
      "          </a>" +
      "        </div>" +
      "      </div>" +
      "    </section>" +
      '    <section class="pf-section">' +
      '      <div class="pf-section-head">' +
      '        <div class="pf-section-title-group">' +
      '          <div class="pf-section-icon">' +
      '            <svg class="ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>' +
      "          </div>" +
      "          <div>" +
      '            <h3 class="pf-section-title">Preferências de Comunicação</h3>' +
      '            <p class="pf-section-sub">Defina como deseja receber avisos operacionais da plataforma SOFIA</p>' +
      "          </div>" +
      "        </div>" +
      "      </div>" +
      '      <div class="pf-toggle-list">' +
      '        <div class="pf-toggle-row">' +
      '          <div class="pf-toggle-left">' +
      '            <div class="pf-toggle-ico">' +
      '              <svg class="ico-sm" viewBox="0 0 24 24" fill="currentColor"><path d="' +
      WPP_PATH +
      '"/></svg>' +
      "            </div>" +
      '            <div class="pf-toggle-info">' +
      "              <strong>Notificações via WhatsApp</strong>" +
      "              <span>Receber avisos rápidos de atualização de cargas e solicitações atribuídas a você</span>" +
      "            </div>" +
      "          </div>" +
      '          <label class="pf-switch">' +
      '            <input type="checkbox" id="chk-wpp" checked>' +
      '            <span class="pf-slider"></span>' +
      "          </label>" +
      "        </div>" +
      '        <div class="pf-toggle-row">' +
      '          <div class="pf-toggle-left">' +
      '            <div class="pf-toggle-ico">' +
      '              <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>' +
      "            </div>" +
      '            <div class="pf-toggle-info">' +
      "              <strong>Resumo semanal no e-mail institucional</strong>" +
      "              <span>Receber síntese automática dos indicadores da Sala de Situação COASIS toda segunda-feira</span>" +
      "            </div>" +
      "          </div>" +
      '          <label class="pf-switch">' +
      '            <input type="checkbox" id="chk-email" checked>' +
      '            <span class="pf-slider"></span>' +
      "          </label>" +
      "        </div>" +
      "      </div>" +
      "    </section>" +
      '    <div class="pf-actions-bar">' +
      '      <div class="pf-toast" id="pf-toast">' +
      '        <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>' +
      '        <span id="pf-toast-msg">Dados pessoais salvos com sucesso!</span>' +
      "      </div>" +
      '      <div class="pf-btn-group">' +
      '        <button type="button" class="pf-btn-outline" id="btn-recarregar">' +
      '          <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>' +
      "          <span>Recarregar dados</span>" +
      "        </button>" +
      '        <button type="button" class="pf-btn-primary" id="btn-salvar">' +
      '          <span id="btn-salvar-ico" style="display:inline-flex;align-items:center;">' +
      ICO_SAVE +
      "</span>" +
      '          <span id="btn-salvar-txt">Salvar Alterações</span>' +
      "        </button>" +
      "      </div>" +
      "    </div>" +
      "  </div>" +
      "</div>" +
      '<!-- MODAL DE ALERTA DE CONFIRMAÇÃO -->' +
      '<div class="pf-alert-backdrop" id="pf-alert-backdrop" role="alertdialog" aria-modal="true">' +
      '  <div class="pf-alert-modal">' +
      '    <div class="pf-alert-icon" id="pf-alert-icon">' +
      '      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' +
      "    </div>" +
      '    <h3 class="pf-alert-title" id="pf-alert-title">Alterações salvas!</h3>' +
      '    <p class="pf-alert-desc" id="pf-alert-desc">Seus dados cadastrais e preferências de perfil foram atualizados com sucesso.</p>' +
      '    <button type="button" class="pf-btn-primary pf-alert-ok-btn" id="btn-fechar-alerta">OK</button>' +
      "  </div>" +
      "</div>"
    );
  }

  function obterGradienteTema(temaId) {
    for (var i = 0; i < BANNER_THEMES.length; i++) {
      if (BANNER_THEMES[i].id === temaId) return BANNER_THEMES[i].css;
    }
    return BANNER_THEMES[0].css;
  }

  function renderPermissoesComLimite(
    boxEl,
    countEl,
    itens,
    isResource,
    textoVazio,
    limite
  ) {
    var lista = Array.isArray(itens) ? itens : [];
    if (countEl) countEl.textContent = String(lista.length);

    if (!lista.length) {
      boxEl.innerHTML = '<span class="pf-field-hint">' + escapeHtml(textoVazio) + "</span>";
      return;
    }

    var expandido = false;

    function desenhar() {
      var visiveis = expandido ? lista : lista.slice(0, limite);
      var restantes = lista.length - limite;

      var html = visiveis
        .map(function (item) {
          var cls = isResource ? "pf-perm-chip resource" : "pf-perm-chip";
          var pref = isResource ? "• " : "✓ ";
          return '<span class="' + cls + '">' + pref + escapeHtml(item) + "</span>";
        })
        .join("");

      if (lista.length > limite) {
        if (!expandido) {
          html +=
            '<button type="button" class="pf-perm-more-btn" data-toggle-more="1">' +
            "<span>Carregar mais (+" +
            restantes +
            ")</span>" +
            '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>' +
            "</button>";
        } else {
          html +=
            '<button type="button" class="pf-perm-more-btn is-expanded" data-toggle-more="1">' +
            "<span>Mostrar menos</span>" +
            '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>' +
            "</button>";
        }
      }

      boxEl.innerHTML = html;
      var btnToggle = boxEl.querySelector('[data-toggle-more="1"]');
      if (btnToggle) {
        btnToggle.addEventListener("click", function () {
          expandido = !expandido;
          desenhar();
        });
      }
    }

    desenhar();
  }

  function elementoTituloVisivel(barra) {
    var candidatos = barra.querySelectorAll(
      "#sofia-pf-injected-h1, .t-Breadcrumb-label, .t-HeroRegion-title, h1, h2"
    );
    for (var i = 0; i < candidatos.length; i++) {
      var el = candidatos[i];
      if (el.id === "sofia-pf-injected-h1") return el;
      if (el.hasAttribute("data-apex-heading")) continue;
      var txt = String(el.textContent || "").trim();
      if (!txt || txt.toLowerCase() === "breadcrumb") continue;
      var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (
        cs &&
        (cs.display === "none" ||
          cs.visibility === "hidden" ||
          cs.opacity === "0" ||
          (cs.position === "absolute" && parseFloat(cs.width) <= 4))
      ) {
        continue;
      }
      var r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (r && (r.width <= 4 || r.height <= 4)) continue;
      return el;
    }
    return null;
  }

  function acoplarPilulaNoTituloPadraoApex() {
    var pill = document.getElementById("rbac-banner-status");
    var fallbackRow = document.getElementById("pf-top-status-row");
    if (!pill) return;

    var barraTituloPadrao = document.querySelector(".t-Body-title, #t_Body_title");
    if (barraTituloPadrao) {
      var regiaoExistente = barraTituloPadrao.querySelector(
        ".t-BreadcrumbRegion, .t-HeroRegion, .sofia-breadcrumb"
      );

      // Caso 1: #t_Body_title existe mas não há região renderizada nele (ex.: Breadcrumb com condição NEVER)
      if (!regiaoExistente) {
        barraTituloPadrao.innerHTML =
          '<div class="t-BreadcrumbRegion t-BreadcrumbRegion--useBreadcrumbTitle sofia-pf-injected-bc sofia-pf-has-pill">' +
          '  <div class="t-BreadcrumbRegion-top">' +
          '    <div class="t-BreadcrumbRegion-body">' +
          '      <h1 id="sofia-pf-injected-h1" class="sofia-pf-visible-title">Meu Perfil</h1>' +
          "    </div>" +
          '    <div class="t-BreadcrumbRegion-buttons t-BreadcrumbRegion-buttons--end sofia-pf-title-slot"></div>' +
          "  </div>" +
          "</div>";
        regiaoExistente = barraTituloPadrao.querySelector(".t-BreadcrumbRegion");
      }

      regiaoExistente.classList.add("sofia-pf-has-pill");

      // Caso 2: Região Breadcrumb existe no APEX, mas sem entrada visível para a Página 5 (apenas h1 oculto de acessibilidade)
      if (!elementoTituloVisivel(barraTituloPadrao)) {
        var alvoTextoEsquerda =
          regiaoExistente.querySelector(".t-BreadcrumbRegion-breadcrumb") ||
          regiaoExistente.querySelector(".t-BreadcrumbRegion-body") ||
          regiaoExistente.querySelector(".t-BreadcrumbRegion-top") ||
          regiaoExistente;
        var h1Novo = document.createElement("h1");
        h1Novo.id = "sofia-pf-injected-h1";
        h1Novo.className = "sofia-pf-visible-title";
        h1Novo.textContent = "Meu Perfil";
        if (alvoTextoEsquerda.firstChild) {
          alvoTextoEsquerda.insertBefore(h1Novo, alvoTextoEsquerda.firstChild);
        } else {
          alvoTextoEsquerda.appendChild(h1Novo);
        }
      }

      var slotStart = barraTituloPadrao.querySelector(".t-BreadcrumbRegion-buttons--start");
      if (slotStart) {
        slotStart.classList.remove("sofia-pf-title-slot");
      }

      var slotDireita =
        barraTituloPadrao.querySelector(".t-BreadcrumbRegion-buttons--end") ||
        barraTituloPadrao.querySelector(
          ".t-BreadcrumbRegion-buttons:not(.t-BreadcrumbRegion-buttons--start)"
        ) ||
        barraTituloPadrao.querySelector(".t-HeroRegion-col--right");

      if (slotDireita) {
        slotDireita.classList.add("sofia-pf-title-slot");
        if (pill.parentNode !== slotDireita) {
          slotDireita.appendChild(pill);
        }
        if (fallbackRow) fallbackRow.style.display = "none";
        return;
      }

      var containerTitulo = barraTituloPadrao.querySelector(
        ".t-BreadcrumbRegion-top, .t-BreadcrumbRegion, .t-HeroRegion-wrap, .sofia-breadcrumb"
      );
      if (containerTitulo) {
        containerTitulo.classList.add("sofia-pf-title-bar");
        if (pill.parentNode !== containerTitulo) {
          containerTitulo.appendChild(pill);
        }
        if (fallbackRow) fallbackRow.style.display = "none";
        return;
      }
    }

    if (fallbackRow) {
      fallbackRow.style.display = "flex";
    }
  }

  function init(ajaxCallbackName, forceReinit) {
    var callbackName = ajaxCallbackName || "AJAX_MEU_PERFIL";
    var root = document.getElementById("sofia-meu-perfil-root");
    if (!root) return;
    if (root.getAttribute("data-sofia-init") === "1" && !forceReinit) return;
    root.setAttribute("data-sofia-init", "1");

    var oldPill = document.getElementById("rbac-banner-status");
    if (oldPill && oldPill.parentNode) {
      oldPill.parentNode.removeChild(oldPill);
    }

    root.innerHTML = montarTemplateHTML();
    acoplarPilulaNoTituloPadraoApex();

    var oldHiddenInput = document.getElementById("sofia-hidden-photo-input");
    if (oldHiddenInput && oldHiddenInput.parentNode) {
      oldHiddenInput.parentNode.removeChild(oldHiddenInput);
    }
    var elFile = document.createElement("input");
    elFile.type = "file";
    elFile.id = "sofia-hidden-photo-input";
    elFile.accept = "image/*";
    elFile.setAttribute("tabindex", "-1");
    elFile.setAttribute("aria-hidden", "true");
    elFile.style.cssText =
      "position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;";
    document.body.appendChild(elFile);

    var currentPhotoDataUrl = null;
    var acaoFoto = "MANTER";

    var currentBannerTema = "oceano";
    var loginUsuario = "";

    var elNome = document.getElementById("in-nome");
    var elCracha = document.getElementById("in-cracha");
    var elWpp = document.getElementById("in-wpp");
    var elNasc = document.getElementById("in-nasc");
    var elRamal = document.getElementById("in-ramal");
    var elEmail = document.getElementById("in-email");
    var elBio = document.getElementById("in-bio");
    var elChkWpp = document.getElementById("chk-wpp");
    var elChkEmail = document.getElementById("chk-email");
    var btnCameraFoto = document.getElementById("btn-camera-foto");
    var btnAnexarFoto = document.getElementById("btn-anexar-foto");
    var btnRemoverFoto = document.getElementById("btn-remover-foto");
    var btnSalvar = document.getElementById("btn-salvar");
    var btnSalvarIco = document.getElementById("btn-salvar-ico");
    var btnSalvarTxt = document.getElementById("btn-salvar-txt");

    var elBannerBox = document.getElementById("pf-badge-banner");
    var btnBannerTema = document.getElementById("btn-banner-tema");
    var elBannerPop = document.getElementById("pf-banner-popover");
    var elBannerSwatches = document.getElementById("pf-banner-swatches");

    var elAlertBackdrop = document.getElementById("pf-alert-backdrop");
    var elAlertIcon = document.getElementById("pf-alert-icon");
    var elAlertTitle = document.getElementById("pf-alert-title");
    var elAlertDesc = document.getElementById("pf-alert-desc");
    var btnFecharAlerta = document.getElementById("btn-fechar-alerta");

    function chaveStorageTema() {
      var idRef = (loginUsuario || elEmail.value || "default").trim().toLowerCase();
      return "sofia_banner_tema_v1_" + idRef;
    }

    function definirEstadoBotaoSalvar(estado) {
      if (estado === "salvando") {
        btnSalvar.disabled = true;
        btnSalvar.classList.remove("is-saved");
        btnSalvarIco.innerHTML = ICO_SPIN;
        btnSalvarTxt.textContent = "Salvando...";
      } else if (estado === "salvo") {
        btnSalvar.disabled = false;
        btnSalvar.classList.add("is-saved");
        btnSalvarIco.innerHTML = ICO_CHECK;
        btnSalvarTxt.textContent = "Salvo";
      } else {
        btnSalvar.disabled = false;
        btnSalvar.classList.remove("is-saved");
        btnSalvarIco.innerHTML = ICO_SAVE;
        btnSalvarTxt.textContent = "Salvar Alterações";
      }
    }

    function marcarEdicaoPendente() {
      if (btnSalvar.classList.contains("is-saved")) {
        definirEstadoBotaoSalvar("normal");
      }
    }

    function abrirAlerta(titulo, mensagem, isErro) {
      elAlertTitle.textContent = titulo || "Alterações salvas!";
      elAlertDesc.textContent =
        mensagem || "Seus dados pessoais foram atualizados com sucesso.";
      if (isErro) {
        elAlertIcon.classList.add("erro");
        elAlertIcon.innerHTML =
          '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
      } else {
        elAlertIcon.classList.remove("erro");
        elAlertIcon.innerHTML =
          '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
      }
      elAlertBackdrop.classList.add("open");
      setTimeout(function () {
        btnFecharAlerta.focus();
      }, 40);
    }

    function fecharAlerta() {
      elAlertBackdrop.classList.remove("open");
    }

    btnFecharAlerta.addEventListener("click", fecharAlerta);
    elAlertBackdrop.addEventListener("click", function (ev) {
      if (ev.target === elAlertBackdrop) fecharAlerta();
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") {
        fecharAlerta();
        elBannerPop.classList.remove("open");
      }
    });

    function mostrarToast(msg) {
      var t = document.getElementById("pf-toast");
      var m = document.getElementById("pf-toast-msg");
      if (m && msg) m.textContent = msg;
      if (t) {
        t.classList.add("show");
        setTimeout(function () {
          t.classList.remove("show");
        }, 3400);
      }
    }

    function renderBanner() {
      elBannerBox.style.background = obterGradienteTema(currentBannerTema);
      var botoesCor = elBannerSwatches.querySelectorAll(".pf-swatch");
      for (var i = 0; i < botoesCor.length; i++) {
        var ativo = botoesCor[i].getAttribute("data-tema") === currentBannerTema;
        botoesCor[i].classList.toggle("active", ativo);
      }
    }

    btnBannerTema.addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      elBannerPop.classList.toggle("open");
    });

    elBannerSwatches.addEventListener("click", function (ev) {
      var sw = ev.target.closest(".pf-swatch");
      if (!sw) return;
      currentBannerTema = sw.getAttribute("data-tema") || "oceano";
      renderBanner();
      marcarEdicaoPendente();
      elBannerPop.classList.remove("open");
    });

    document.addEventListener("click", function (ev) {
      if (
        elBannerPop.classList.contains("open") &&
        !elBannerPop.contains(ev.target) &&
        ev.target !== btnBannerTema &&
        !btnBannerTema.contains(ev.target)
      ) {
        elBannerPop.classList.remove("open");
      }
    });

    function renderAvatar() {
      var box = document.getElementById("pf-avatar-preview");
      var iniciais = extrairIniciais(elNome.value);
      if (currentPhotoDataUrl) {
        box.innerHTML = '<img src="' + currentPhotoDataUrl + '" alt="Foto de Perfil">';
        btnRemoverFoto.style.display = "inline-flex";
      } else {
        box.innerHTML =
          '<span id="pf-avatar-initials">' + escapeHtml(iniciais) + "</span>";
        btnRemoverFoto.style.display = "none";
      }
    }

    function atualizarCrachaECompletude() {
      document.getElementById("card-nome").textContent =
        elNome.value.trim() || "Usuário Sem Nome";
      document.getElementById("card-wpp").textContent =
        elWpp.value.trim() || "Não informado";
      document.getElementById("card-nasc").textContent = formatarDataBr(elNasc.value);
      document.getElementById("card-ramal").textContent =
        elRamal.value.trim() || "Não informado";

      var campos = [
        elNome.value,
        elCracha.value,
        elWpp.value,
        elNasc.value,
        elRamal.value,
        elBio.value,
      ];
      var preenchidos = campos.filter(function (c) {
        return String(c || "").trim().length > 0;
      }).length;
      var total = campos.length + 1;
      var pontos = preenchidos + (currentPhotoDataUrl ? 1 : 0);
      var pct = Math.round((pontos / total) * 100);

      document.getElementById("pf-completion-pct").textContent = pct + "%";
      document.getElementById("pf-completion-bar").style.width = pct + "%";
      renderAvatar();
    }

    function preencherDados(d) {
      if (!d || !d.ok) {
        var msg = (d && d.mensagem) || "Não foi possível carregar o perfil.";
        document.getElementById("card-nome").textContent = "Perfil não localizado";
        document.getElementById("rbac-banner-text").textContent = msg;
        return;
      }

      loginUsuario = d.login || "";
      elNome.value = d.nome || "";
      elCracha.value = d.cracha || "";
      elWpp.value = formatarWpp(d.whatsapp || "");
      elNasc.value = d.nascimento || "";
      elRamal.value = d.ramal || "";
      elEmail.value = d.email || "";
      elBio.value = d.bio || "";
      elChkWpp.checked = d.notifWpp !== false;
      elChkEmail.checked = d.notifEmail !== false;

      if (Array.isArray(d.fotoChunks) && d.fotoChunks.length) {
        currentPhotoDataUrl = d.fotoChunks.join("");
      } else {
        currentPhotoDataUrl = d.fotoBase64 || null;
      }
      acaoFoto = "MANTER";

      var temaCache = null;
      try {
        temaCache = localStorage.getItem(chaveStorageTema());
      } catch (eTema) {}

      if (d.bannerTema) {
        currentBannerTema = d.bannerTema;
      } else if (temaCache) {
        currentBannerTema = temaCache;
      } else {
        currentBannerTema = "oceano";
      }
      renderBanner();

      var papelNome = d.papelNome || "Colaborador";
      var isAdmin = !!d.isAdmin;

      document.getElementById("card-papel").textContent = papelNome + " · SOFIA-COASIS";
      document.getElementById("card-role-badge").textContent = papelNome;
      document.getElementById("in-papel-atual").value = papelNome;
      document.getElementById("in-escopo-regra").value =
        d.escopoRegra || "Permissões granulares definidas na Gestão de Permissões";

      acoplarPilulaNoTituloPadraoApex();
      var banner = document.getElementById("rbac-banner-status");
      var bannerTxt = document.getElementById("rbac-banner-text");
      if (banner) {
        banner.className = "rbac-mode-banner " + (isAdmin ? "admin" : "operacional");
      }
      if (bannerTxt) {
        bannerTxt.textContent =
          "Perfil Ativo: " +
          papelNome +
          (isAdmin ? " · Governança Total" : " · Espaço Operacional");
      }

      var callout = document.getElementById("callout-p93");
      var btnP91 = document.getElementById("btn-abrir-p91");
      var lblP91 = document.getElementById("lbl-btn-p91");
      var btnP93 = document.getElementById("btn-abrir-p93");
      var gerenciaAcessos = !!d.gerenciaAcessos || isAdmin;

      callout.style.display = gerenciaAcessos ? "flex" : "none";
      if (btnP91) {
        btnP91.style.display = gerenciaAcessos ? "inline-flex" : "none";
        if (d.urlCentralAcessos) btnP91.href = d.urlCentralAcessos;
        if (lblP91) {
          lblP91.textContent =
            d.qtdSolicitacoesPendentes > 0
              ? "Central de Acessos (" +
                d.qtdSolicitacoesPendentes +
                " pendente" +
                (d.qtdSolicitacoesPendentes > 1 ? "s" : "") +
                ")"
              : "Central de Acessos";
        }
      }
      if (btnP93) {
        btnP93.style.display = isAdmin ? "inline-flex" : "none";
        if (d.urlPermissoes) btnP93.href = d.urlPermissoes;
      }

      renderPermissoesComLimite(
        document.getElementById("box-modulos"),
        document.getElementById("cnt-modulos"),
        d.modulos,
        false,
        "Nenhum módulo ativo vinculado.",
        LIMITE_MODULOS
      );

      renderPermissoesComLimite(
        document.getElementById("box-recursos"),
        document.getElementById("cnt-recursos"),
        d.recursos,
        true,
        "Nenhum card ou página específico vinculado.",
        LIMITE_RECURSOS
      );

      atualizarCrachaECompletude();
      definirEstadoBotaoSalvar("normal");

      atualizarNavbarSofia({
        cracha: elCracha.value.trim(),
        email: elEmail.value.trim(),
        login: loginUsuario,
        nome: elNome.value.trim(),
        foto: currentPhotoDataUrl,
      });
    }

    function carregarDoBanco() {
      if (window.SOFIA_MOCK_PERFIL_DATA) {
        preencherDados(window.SOFIA_MOCK_PERFIL_DATA);
        return;
      }
      if (window.apex && window.apex.server && window.apex.server.process) {
        var req = window.apex.server.process(
          callbackName,
          { x01: "CARREGAR" },
          { dataType: "json" }
        );
        if (req && typeof req.done === "function") {
          req.done(function (res) {
            preencherDados(res);
          });
        }
      }
    }

    elWpp.addEventListener("input", function () {
      var pos = elWpp.selectionStart;
      var antes = elWpp.value.length;
      elWpp.value = formatarWpp(elWpp.value);
      var depois = elWpp.value.length;
      try {
        elWpp.setSelectionRange(pos + (depois - antes), pos + (depois - antes));
      } catch (e) {}
      atualizarCrachaECompletude();
      marcarEdicaoPendente();
    });

    [elNome, elCracha, elNasc, elRamal, elBio].forEach(function (el) {
      el.addEventListener("input", function () {
        atualizarCrachaECompletude();
        marcarEdicaoPendente();
      });
      el.addEventListener("change", function () {
        atualizarCrachaECompletude();
        marcarEdicaoPendente();
      });
    });

    [elChkWpp, elChkEmail].forEach(function (chk) {
      chk.addEventListener("change", marcarEdicaoPendente);
    });

    function abrirSeletorFoto(ev) {
      if (ev) {
        ev.preventDefault();
        ev.stopPropagation();
      }
      try {
        elFile.value = "";
      } catch (errClear) {}
      elFile.click();
    }

    if (btnCameraFoto) btnCameraFoto.addEventListener("click", abrirSeletorFoto);
    if (btnAnexarFoto) btnAnexarFoto.addEventListener("click", abrirSeletorFoto);

    elFile.addEventListener("change", function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > 15 * 1024 * 1024) {
        abrirAlerta(
          "Foto acima do limite",
          "A imagem selecionada ultrapassa 15 MB. Escolha um arquivo menor.",
          true
        );
        elFile.value = "";
        return;
      }
      redimensionarFotoBase64(
        file,
        function (dataUrl) {
          currentPhotoDataUrl = dataUrl;
          acaoFoto = "ATUALIZAR";
          atualizarCrachaECompletude();
          marcarEdicaoPendente();
        },
        function (msgErro) {
          elFile.value = "";
          abrirAlerta(
            "Não foi possível carregar a foto",
            msgErro || "Escolha um arquivo de imagem válido (JPG, PNG ou WEBP).",
            true
          );
        }
      );
    });

    btnRemoverFoto.addEventListener("click", function (ev) {
      ev.preventDefault();
      currentPhotoDataUrl = null;
      acaoFoto = "LIMPAR";
      try {
        elFile.value = "";
      } catch (eRem) {}
      atualizarCrachaECompletude();
      marcarEdicaoPendente();
    });

    document.getElementById("btn-recarregar").addEventListener("click", function () {
      carregarDoBanco();
      mostrarToast("Dados recarregados do banco.");
    });

    btnSalvar.addEventListener("click", function (e) {
      e.preventDefault();

      if (!elNome.value.trim()) {
        abrirAlerta(
          "Campo obrigatório",
          "Informe o seu nome completo antes de salvar as alterações.",
          true
        );
        elNome.focus();
        return;
      }

      try {
        localStorage.setItem(chaveStorageTema(), currentBannerTema || "oceano");
      } catch (eSaveTema) {}

      // Modo simulador local (sem servidor APEX)
      if (!window.apex || !window.apex.server || !window.apex.server.process) {
        definirEstadoBotaoSalvar("salvo");
        atualizarNavbarSofia({
          cracha: elCracha.value.trim(),
          email: elEmail.value.trim(),
          login: loginUsuario,
          nome: elNome.value.trim(),
          foto: currentPhotoDataUrl,
        });
        mostrarToast("Dados pessoais salvos com sucesso!");
        abrirAlerta(
          "Alterações salvas!",
          "Seus dados cadastrais e preferências de perfil foram atualizados com sucesso.",
          false
        );
        return;
      }

      definirEstadoBotaoSalvar("salvando");

      var payload = {
        x01: "SALVAR",
        x02: elNome.value.trim(),
        x03: elCracha.value.trim(),
        x04: elWpp.value.trim(),
        x05: elNasc.value,
        x06: elRamal.value.trim(),
        x07: elBio.value.trim(),
        x08: elChkWpp.checked ? "S" : "N",
        x09: elChkEmail.checked ? "S" : "N",
        x10: acaoFoto,
        f02: ["TEMA", currentBannerTema || "oceano"],
      };

      if (acaoFoto === "ATUALIZAR" && currentPhotoDataUrl) {
        payload.f01 = dividirEmChunks(currentPhotoDataUrl, 2000);
      }

      var processado = false;
      function concluirComSucesso(res) {
        if (processado) return;
        processado = true;
        if (res && res.ok) {
          acaoFoto = "MANTER";
          definirEstadoBotaoSalvar("salvo");
          atualizarNavbarSofia({
            cracha: elCracha.value.trim(),
            email: elEmail.value.trim(),
            login: loginUsuario,
            nome: elNome.value.trim(),
            foto: currentPhotoDataUrl,
          });
          var msgOk = res.mensagem || "Dados pessoais salvos com sucesso!";
          mostrarToast(msgOk);
          abrirAlerta(
            "Alterações salvas!",
            "Seus dados cadastrais e preferências foram salvos com sucesso.",
            false
          );
        } else {
          definirEstadoBotaoSalvar("normal");
          abrirAlerta(
            "Não foi possível salvar",
            (res && res.mensagem) || "Verifique os dados informados e tente novamente.",
            true
          );
        }
      }

      function concluirComErro() {
        if (processado) return;
        processado = true;
        definirEstadoBotaoSalvar("normal");
        abrirAlerta(
          "Erro ao salvar",
          "Ocorreu uma falha de comunicação ao gravar o perfil no APEX. Tente novamente.",
          true
        );
      }

      try {
        var prom = window.apex.server.process(callbackName, payload, {
          dataType: "json",
          success: concluirComSucesso,
          error: concluirComErro,
        });

        if (prom && typeof prom.done === "function") {
          prom.done(concluirComSucesso).fail(concluirComErro).always(function () {
            if (!processado) definirEstadoBotaoSalvar("normal");
          });
        }
      } catch (err) {
        concluirComErro();
      }
    });

    renderBanner();
    carregarDoBanco();
  }

  window.SOFIA_MEU_PERFIL = {
    init: init,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      if (document.getElementById("sofia-meu-perfil-root")) {
        init("AJAX_MEU_PERFIL");
      }
    });
  } else if (document.getElementById("sofia-meu-perfil-root")) {
    setTimeout(function () {
      init("AJAX_MEU_PERFIL");
    }, 0);
  }
})();
