/* ==========================================================================
   COASIS / SIS — Painel de Controle de OPME (Oracle APEX 23.2.0)
   Motor interativo de tela única estilo Qlik / Power BI (Cross-Filter)
   ========================================================================== */
(function () {
    "use strict";

    var SITUACOES_CORES = {
        "Autorizado integral": "#015685",
        "Autorizado com redução": "#E07B00",
        "Sem valor solicitado": "#12A594",
        "Sem valor autorizado": "#8C99A6",
        "Autorizado acima do solicitado": "#A91E0D"
    };
    var SITUACOES_ORDEM = Object.keys(SITUACOES_CORES);
    var SEM_PREST = "__sem_prestador__";
    var ROTULO_SEM_PREST = "Sem prestador informado";
    var MESES_PT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

    var TEXTO = "#07223B", TEXTO_SUAVE = "#3F5F7F", GRADE = "rgba(1, 86, 133, 0.11)";
    var AZUL = "#015685", AZUL_APAGADO = "rgba(2, 148, 219, 0.22)", LARANJA = "#F87B68", CINZA = "#8AA9C7";
    var SOFIA_ICON_URI = "data:image/png;base64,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";

    // Formatadores PT-BR
    var fmtInt = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
    var fmtDec = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    function nBr(v) {
        return (v === null || v === undefined || Number.isNaN(v)) ? "—" : fmtInt.format(Math.round(v));
    }

    function brl(v) {
        return (v === null || v === undefined || Number.isNaN(v)) ? "—" : "R$ " + fmtDec.format(v);
    }

    function brlCurto(v) {
        if (v === null || v === undefined || Number.isNaN(v)) return "—";
        var a = Math.abs(v);
        if (a >= 1e6) return "R$ " + (v / 1e6).toFixed(1).replace(".", ",") + " mi";
        if (a >= 1e3) return "R$ " + (v / 1e3).toFixed(1).replace(".", ",") + " mil";
        return brl(v);
    }

    function pct(v, casas) {
        if (v === null || v === undefined || Number.isNaN(v)) return "—";
        var c = casas === undefined ? 1 : casas;
        return v.toFixed(c).replace(".", ",") + "%";
    }

    function fmtDataBr(iso) {
        if (!iso) return "—";
        var p = iso.split("-");
        return p.length === 3 ? (p[2] + "/" + p[1] + "/" + p[0]) : iso;
    }

    function rotuloMes(ym) {
        if (!ym) return "";
        var p = ym.split("-");
        var m = parseInt(p[1], 10) - 1;
        return MESES_PT[m] + "/" + p[0].slice(2);
    }

    function esc(s) {
        return String(s === null || s === undefined ? "" : s)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function ticksBrl(vmax) {
        if (!vmax || vmax <= 0) return {};
        var bruto = vmax / 5;
        var p = Math.pow(10, Math.floor(Math.log10(bruto)));
        var mults = [1, 2, 2.5, 5, 10];
        var passo = p * 10;
        for (var i = 0; i < mults.length; i++) {
            if (mults[i] * p >= bruto) {
                passo = mults[i] * p;
                break;
            }
        }
        var vals = [], txts = [];
        for (var v = 0; v <= vmax + passo * 0.6; v += passo) {
            vals.push(v);
            txts.push(v === 0 ? "0" : brlCurto(v).replace(",0 ", " "));
        }
        return { tickvals: vals, ticktext: txts };
    }

    function hexToRgba(hex, alpha) {
        var r = parseInt(hex.slice(1, 3), 16);
        var g = parseInt(hex.slice(3, 5), 16);
        var b = parseInt(hex.slice(5, 7), 16);
        return "rgba(" + r + "," + g + "," + b + "," + alpha + ")";
    }

    // Normaliza código de equipamento: remove pontos/espaços e zeros à esquerda
    // Ex.: "0000254741", "254741" e "0000.2547.41" -> "254741"
    function normCodigo(s) {
        if (s === null || s === undefined) return "";
        var limpo = String(s).trim().toLowerCase().replace(/\./g, "");
        if (!limpo) return "";
        return limpo.replace(/^0+/, "") || "0";
    }

    function ehBuscaSoCodigo(s) {
        return /^[0-9.\s]+$/.test(String(s || "").trim());
    }

    function fmtNivel(nv) {
        var s = String(nv === null || nv === undefined ? "" : nv).trim();
        if (!s) return "";
        return /^\d+$/.test(s) ? ("Nível " + s) : s;
    }

    function semAcento(s) {
        var txt = String(s === null || s === undefined ? "" : s).toLowerCase();
        return txt.normalize ? txt.normalize("NFD").replace(/[\u0300-\u036f]/g, "") : txt;
    }

    function rotuloPrestKey(k) {
        return (!k || k === SEM_PREST) ? ROTULO_SEM_PREST : k;
    }

    function rotuloCurtoPrest(k) {
        if (!k || k === SEM_PREST) return ROTULO_SEM_PREST;
        var s = String(k).trim();
        if (!s || s === "—") return s || "—";
        s = s.replace(/^SOCIEDADE\s+BENEFICENTE\s+DE\s+SENHORAS\s+HOSP\.?\s*/i, "HOSP. ");
        s = s.replace(/^ASSOCIA[CÇ][AÃ]O\s+DOS\s+M[EÉ]DICOS\s+DE\s+HOSPITAIS\s+PRIVADOS\s*/i, "ASSOC. MÉD. HOSP. PRIVADOS ");
        s = s.replace(/^COOPERATIVA\s+DOS\s+M[EÉ]DICOS\s+/i, "COOP. MÉDICOS ");
        s = s.replace(/^INSTITUTO\s+DE\s+/i, "INST. ");
        s = s.replace(/^INSTITUTO\s+DO\s+/i, "INST. DO ");
        s = s.replace(/^INSTITUTO\s+/i, "INST. ");
        s = s.replace(/\s+LTDA\.?\s*-\s*/gi, " - ");
        s = s.replace(/\s+(S\/S\s+LTDA\.?|LTDA\.?\s*-?\s*ME|LTDA\.?\s+EPP|-\s*LTDA\.?|LTDA\.?|S\/A|S\.A\.?|SA)\s*$/i, "");
        return s.trim() || String(k).trim();
    }

    function gerarSequenciaMeses(ymIni, ymFim) {
        if (!ymIni || !ymFim || ymIni > ymFim) return ymIni ? [ymIni] : [];
        var pI = ymIni.split("-"), pF = ymFim.split("-");
        var a = parseInt(pI[0], 10), m = parseInt(pI[1], 10);
        var aF = parseInt(pF[0], 10), mF = parseInt(pF[1], 10);
        var out = [], guard = 0;
        while ((a < aF || (a === aF && m <= mF)) && guard < 240) {
            out.push(a + "-" + (m < 10 ? "0" + m : String(m)));
            m++;
            if (m > 12) { m = 1; a++; }
            guard++;
        }
        return out;
    }

    function dataHojeIso() {
        var h = new Date();
        var m = String(h.getMonth() + 1);
        var d = String(h.getDate());
        return h.getFullYear() + "-" + (m.length < 2 ? "0" + m : m) + "-" + (d.length < 2 ? "0" + d : d);
    }

    function fmtCodExcel(cod) {
        var s = String(cod === null || cod === undefined ? "" : cod).trim();
        if (!s) return "";
        if (/^0\d+$/.test(s)) return '="' + s + '"';
        return '"' + s.replace(/"/g, '""') + '"';
    }

    function resumirChaves(mapaObj, maxExib) {
        var ks = Object.keys(mapaObj || {});
        if (ks.length === 0) return "";
        var lim = maxExib || 2;
        if (ks.length <= lim) return ks.join(" / ");
        return ks.slice(0, lim).join(" / ") + " (+" + (ks.length - lim) + ")";
    }

    // Decodifica linhas compactas vindas do pacote PL/SQL ou preview local
    function prepararRegistros(rawRows) {
        var out = new Array(rawRows.length);
        for (var i = 0; i < rawRows.length; i++) {
            var r = rawRows[i];
            var qtd = r[8] || 1;
            var solic = r[9];
            var autor = r[10];
            var desc = r[7] || "";
            var estr = r[6] || "";
            var estrNorm = normCodigo(estr);
            var prest = r[15] !== null && r[15] !== undefined ? String(r[15]).trim() : "";
            var nivel = r[16] !== null && r[16] !== undefined ? String(r[16]).trim() : "";
            var revPor = r[17] !== null && r[17] !== undefined ? String(r[17]).trim() : "";
            var sitOrig = r[5] || "Sem valor autorizado";
            var sitUnif = sitOrig;
            var sitDet = "";
            if (sitOrig === "Autorizado zerado") {
                sitUnif = "Sem valor autorizado";
                sitDet = "zerado";
            } else if (sitOrig === "Sem valor autorizado") {
                sitDet = "em branco";
            }
            out[i] = {
                guia: r[0],
                data: r[1],
                mes: r[2],
                cat: r[3] || "Sem código",
                tipo: r[4] || "Outros",
                sit: sitUnif,
                sitDet: sitDet,
                estr: estr,
                estrNorm: estrNorm,
                desc: desc,
                descLow: desc.toLowerCase(),
                busca: (desc + " " + estr).toLowerCase(),
                qtd: qtd,
                solic: solic,
                autor: autor,
                totalAutor: (autor || 0) * qtd,
                kmax: r[11],
                excesso: r[12] || 0,
                score: r[13] || 0,
                motivos: r[14] || "",
                prestador: prest,
                prestKey: prest || SEM_PREST,
                nivel: nivel,
                revertidoPor: revPor
            };
        }
        return out;
    }

    function montarLayoutHtml(root) {
        root.innerHTML = [
            '<div class="co-topbar">',
            '  <div class="co-brand">',
            '    <div class="co-brand-icon"><img src="' + SOFIA_ICON_URI + '" alt="SOFIA"></div>',
            '    <div class="co-brand-txt"><div class="sup">SIS · COASIS</div><div class="tit">Controle de OPME</div></div>',
            '  </div>',
            '  <div class="co-field"><label>Período de autorização</label>',
            '    <div class="co-date-group"><input type="date" id="co-dt-ini"><span class="co-date-sep">até</span><input type="date" id="co-dt-fim"></div>',
            '  </div>',
            '  <div class="co-field"><label>Nº da guia</label>',
            '    <input type="text" id="co-guia-in" list="co-guia-list" placeholder="Ex.: 5191230">',
            '    <datalist id="co-guia-list"></datalist>',
            '  </div>',
            '  <div class="co-field" id="co-equip-wrap"><label>Equipamento (código ou nome)</label>',
            '    <div class="co-search-box">',
            '      <svg class="co-search-ico" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.75" stroke="currentColor" stroke-width="1.8"/><path d="M13 13l4.2 4.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
            '      <input type="text" id="co-busca-in" autocomplete="off" placeholder="Código (ex.: 254741) ou nome (ex.: stent)...">',
            '    </div>',
            '    <div class="co-multipop co-equip-pop" id="co-equip-pop"></div>',
            '  </div>',
            '  <div class="co-field" id="co-prest-wrap"><label>Prestador</label>',
            '    <div class="co-search-box">',
            '      <svg class="co-search-ico" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.75" stroke="currentColor" stroke-width="1.8"/><path d="M13 13l4.2 4.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
            '      <input type="text" id="co-prest-in" autocomplete="off" placeholder="Todos · clique ou digite para filtrar">',
            '    </div>',
            '    <div class="co-multipop co-prest-pop" id="co-prest-pop"></div>',
            '  </div>',
            '  <div class="co-field co-field-act"><label>&nbsp;</label><button type="button" class="co-btn" id="co-btn-limpar">✕ Limpar</button></div>',
            '</div>',
            '<div class="co-chips" id="co-chips"></div>',
            '<div class="co-kpis" id="co-kpis"></div>',
            '<div class="co-charts">',
            '  <div class="co-card co-card-main">',
            '    <div class="co-card-head">',
            '      <div class="co-card-title" id="co-main-title">Evolução mensal<span class="co-card-sub" id="co-main-sub">valor autorizado e guias · clique ou arraste para filtrar</span></div>',
            '      <div class="co-chart-tools">',
            '        <div class="co-seg" id="co-seg-prest" role="group" aria-label="Visão do prestador" style="display:none">',
            '          <button type="button" class="active" data-sub="mes" title="Evolução mensal contínua de gastos, alertas e guias">Evolução mensal</button>',
            '          <button type="button" data-sub="equip" title="Principais equipamentos OPME do prestador comparados ao preço unitário da rede">Equipamentos vs. rede</button>',
            '          <button type="button" data-sub="guias" title="Maiores guias autorizadas neste prestador">Maiores guias</button>',
            '        </div>',
            '        <button type="button" class="co-tool-btn" id="co-btn-zoom-reset" title="Restaurar visualização original" style="display:none">↺</button>',
            '        <button type="button" class="co-tool-btn" id="co-btn-zoom" title="Ativar navegação com lupa (scroll do mouse dá zoom · clique e arraste com a luvinha para mover)">',
            '          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" stroke-width="1.8"/><path d="M12.7 12.7L17 17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M8.5 6.2v4.6M6.2 8.5h4.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
            '        </button>',
            '      </div>',
            '    </div>',
            '    <div class="co-plot" id="co-plot-mes"></div>',
            '  </div>',
            '  <div class="co-card">',
            '    <div class="co-card-head"><div class="co-card-title">Situação dos itens<span class="co-card-sub">% dos itens · clique na fatia para filtrar</span></div></div>',
            '    <div class="co-plot" id="co-plot-sit"></div>',
            '  </div>',
            '  <div class="co-card">',
            '    <div class="co-card-head">',
            '      <div class="co-card-title" id="co-barras-title">Valor por prestador<span class="co-card-sub">clique na barra para filtrar</span></div>',
            '      <div class="co-seg" id="co-seg-barras" role="group" aria-label="Alternar visão">',
            '        <button type="button" class="active" data-modo="prest">Prestador</button>',
            '        <button type="button" data-modo="tipo">Material</button>',
            '      </div>',
            '    </div>',
            '    <div class="co-plot" id="co-plot-tipo"></div>',
            '  </div>',
            '</div>',
            '<div class="co-tables">',
            '  <div class="co-card">',
            '    <div class="co-card-head">',
            '      <div class="co-card-title">Itens para revisão<button type="button" class="co-help-btn" data-help="rev" title="Entenda os critérios de revisão e a faixa K">?</button><span class="co-card-sub" id="co-rev-sub"></span></div>',
            '      <div class="co-head-acts">',
            '        <button type="button" class="co-btn co-btn-sm" id="co-btn-csv" title="Baixa os itens com 2 ou mais critérios neste recorte">⬇ CSV · Revisão</button>',
            '        <button type="button" class="co-btn co-btn-sm" id="co-btn-csv-all" title="Baixa todos os itens do recorte atual (respeita os filtros ativos)">⬇ CSV · Recorte completo</button>',
            '      </div>',
            '    </div>',
            '    <div class="co-table-wrap"><table class="co-tbl clickable" id="co-tbl-rev"><thead></thead><tbody></tbody></table></div>',
            '  </div>',
            '  <div class="co-card">',
            '    <div class="co-card-head">',
            '      <div class="co-card-title">Guias do recorte<span class="co-card-sub" id="co-guias-sub">clique na linha para filtrar a tela</span></div>',
            '    </div>',
            '    <div class="co-table-wrap"><table class="co-tbl clickable" id="co-tbl-guias"><thead></thead><tbody></tbody></table></div>',
            '  </div>',
            '</div>',
            '<div class="co-footer">',
            '  Apoio à triagem: itens sinalizados merecem revisão técnica e não constituem parecer ou decisão pericial. ',
            '  *Premissas a confirmar: valores unitários × quantidade; autorizado vazio = 0; ',
            '  tipo de material = classificação automática pela descrição; redução exclui solicitados acima de 100× o autorizado ',
            '  (prováveis erros de digitação); meses recentes podem conter autorizações pendentes.',
            '</div>',
            '<div class="co-hover-card" id="co-hover-card" aria-hidden="true"></div>',
            '<div class="co-help-pop" id="co-help-pop" role="dialog" aria-hidden="true"></div>'
        ].join("\n");
    }

    function iniciarPainel(root, rawPayload) {
        if (rawPayload && rawPayload.erro) {
            root.innerHTML = '<div class="co-status">Erro retornado pelo banco (<b>PKG_COASIS_OPME</b>):<br><code>' + esc(rawPayload.erro) + "</code></div>";
            return;
        }
        var dados = prepararRegistros((rawPayload && rawPayload.rows) || []);
        montarLayoutHtml(root);

        // Descobre limites de data, guias, prestadores e catálogo de equipamentos
        var dtMin = "9999-99-99", dtMax = "0000-00-00", mesMax = "0000-00";
        var guiaSet = {}, guiaMetaMap = {}, equipMap = {}, prestMap = {};
        for (var i = 0; i < dados.length; i++) {
            var d = dados[i];
            if (d.data) {
                if (d.data < dtMin) dtMin = d.data;
                if (d.data > dtMax) dtMax = d.data;
            }
            if (d.mes && d.mes > mesMax) mesMax = d.mes;
            guiaSet[d.guia] = true;
            var gMeta = guiaMetaMap[d.guia];
            if (!gMeta) {
                gMeta = { prestMap: {}, revMap: {}, nivelMap: {} };
                guiaMetaMap[d.guia] = gMeta;
            }
            if (d.prestador) gMeta.prestMap[d.prestador] = true;
            if (d.revertidoPor) gMeta.revMap[d.revertidoPor] = true;
            if (d.nivel) gMeta.nivelMap[fmtNivel(d.nivel)] = true;

            var pEntry = prestMap[d.prestKey];
            if (!pEntry) {
                var rotP = rotuloPrestKey(d.prestKey);
                pEntry = {
                    key: d.prestKey,
                    nome: rotP,
                    nomeNorm: semAcento(rotP),
                    itens: 0,
                    guiasSet: {},
                    nGuias: 0,
                    valor: 0
                };
                prestMap[d.prestKey] = pEntry;
            }
            pEntry.itens += 1;
            pEntry.valor += d.totalAutor;
            if (!pEntry.guiasSet[d.guia]) {
                pEntry.guiasSet[d.guia] = true;
                pEntry.nGuias += 1;
            }

            if (d.estrNorm) {
                var eq = equipMap[d.estrNorm];
                if (!eq) {
                    eq = {
                        norm: d.estrNorm,
                        cod: d.estr,
                        codLow: d.estr.toLowerCase(),
                        desc: d.desc,
                        descLow: d.descLow,
                        itens: 0,
                        somaUnit: 0,
                        somaQtd: 0,
                        mediaUnit: 0,
                        prestSet: {}
                    };
                    equipMap[d.estrNorm] = eq;
                }
                eq.itens += 1;
                if (d.prestador) eq.prestSet[d.prestador] = true;
                if (d.autor !== null && d.autor !== undefined && d.autor > 0) {
                    var qEq = d.qtd || 1;
                    eq.somaUnit += d.autor * qEq;
                    eq.somaQtd += qEq;
                    eq.mediaUnit = eq.somaQtd > 0 ? (eq.somaUnit / eq.somaQtd) : 0;
                }
                if (d.estr.length > eq.cod.length) {
                    eq.cod = d.estr;
                    eq.codLow = d.estr.toLowerCase();
                }
                if (!eq.desc && d.desc) {
                    eq.desc = d.desc;
                }
                if (d.descLow && eq.descLow.indexOf(d.descLow) === -1) {
                    eq.descLow += " " + d.descLow;
                }
            }
        }
        var todasGuias = Object.keys(guiaSet).sort(function (a, b) { return Number(a) - Number(b); });
        var catalogoEquip = Object.keys(equipMap).map(function (k) { return equipMap[k]; });
        catalogoEquip.sort(function (a, b) { return b.itens - a.itens; });
        var catalogoPrest = Object.keys(prestMap).map(function (k) { return prestMap[k]; });
        catalogoPrest.sort(function (a, b) {
            if (a.key === SEM_PREST) return 1;
            if (b.key === SEM_PREST) return -1;
            return b.valor - a.valor;
        });

        var state = {
            dtIni: dtMin <= dtMax ? dtMin : "",
            dtFim: dtMin <= dtMax ? dtMax : "",
            dtMinPadrao: dtMin <= dtMax ? dtMin : "",
            dtFimPadrao: dtMin <= dtMax ? dtMax : "",
            guiaTop: "",
            busca: "",
            selEquip: null,
            selPrestadores: {},
            selSituacoes: {},
            selMeses: {},
            selTipos: {},
            selGuiaClick: null,
            modoBarras: "prest",
            modoBarrasManual: null,
            subModoPrestManual: null,
            subModoPrestAtivo: "mes",
            sortRev: { col: "score", asc: false },
            sortGuias: { col: "valor", asc: false },
            ultimosRev: [],
            ultimosAll: []
        };

        // Controles de filtro superior
        var elDtIni = root.querySelector("#co-dt-ini");
        var elDtFim = root.querySelector("#co-dt-fim");
        var elGuiaIn = root.querySelector("#co-guia-in");
        var elGuiaList = root.querySelector("#co-guia-list");
        var elBuscaIn = root.querySelector("#co-busca-in");
        var elEquipWrap = root.querySelector("#co-equip-wrap");
        var elEquipPop = root.querySelector("#co-equip-pop");
        var elPrestWrap = root.querySelector("#co-prest-wrap");
        var elPrestIn = root.querySelector("#co-prest-in");
        var elPrestPop = root.querySelector("#co-prest-pop");
        var elHelpPop = root.querySelector("#co-help-pop");

        elDtIni.value = state.dtIni;
        elDtFim.value = state.dtFim;
        elDtIni.min = state.dtMinPadrao; elDtIni.max = state.dtFimPadrao;
        elDtFim.min = state.dtMinPadrao; elDtFim.max = state.dtFimPadrao;

        // Popula datalist de guias (amostra até 3000 para leveza do DOM)
        var limGuias = Math.min(todasGuias.length, 3000);
        var optsGuia = new Array(limGuias);
        for (var gIdx = 0; gIdx < limGuias; gIdx++) {
            optsGuia[gIdx] = '<option value="' + todasGuias[gIdx] + '">';
        }
        elGuiaList.innerHTML = optsGuia.join("");

        function sincronizarAposMudancaPrest(origemBuscaTopo) {
            state.subModoPrestManual = null;
            var temP = Object.keys(state.selPrestadores).length > 0;
            if (!temP && state.modoBarrasManual === null) {
                state.modoBarras = "prest";
            } else if (temP && origemBuscaTopo && state.modoBarrasManual === null) {
                state.modoBarras = "tipo";
            }
        }

        function atualizarResumoInputPrest() {
            if (document.activeElement === elPrestIn) return;
            var ks = Object.keys(state.selPrestadores);
            if (ks.length === 0) {
                elPrestIn.value = "";
                elPrestIn.classList.remove("has-sel");
            } else if (ks.length === 1) {
                elPrestIn.value = rotuloPrestKey(ks[0]);
                elPrestIn.classList.add("has-sel");
            } else {
                elPrestIn.value = ks.length + " prestadores selecionados";
                elPrestIn.classList.add("has-sel");
            }
        }

        function renderPopPrest(filtroTxt) {
            var q = semAcento(String(filtroTxt || "").trim());
            var filtrados = [];
            for (var pIdx = 0; pIdx < catalogoPrest.length; pIdx++) {
                var itemP = catalogoPrest[pIdx];
                if (!q || itemP.nomeNorm.indexOf(q) !== -1) {
                    filtrados.push(itemP);
                }
            }
            var nSelP = Object.keys(state.selPrestadores).length;
            var headHtml = '<div class="co-prest-head"><span>Ordenado por valor · múltipla escolha</span>' +
                (nSelP > 0 ? '<button type="button" class="co-prest-clear" id="co-prest-clr">Limpar (' + nSelP + ')</button>' : '') +
                '</div>';
            if (filtrados.length === 0) {
                elPrestPop.innerHTML = headHtml + '<div style="padding:10px;font-size:12px;color:#5E7A99;text-align:center">Nenhum prestador encontrado.</div>';
            } else {
                elPrestPop.innerHTML = headHtml + filtrados.map(function (pr) {
                    var ativo = !!state.selPrestadores[pr.key];
                    var metaTxt = nBr(pr.nGuias) + (pr.nGuias === 1 ? " guia" : " guias") + " · " + brlCurto(pr.valor);
                    return '<div class="co-prest-item' + (ativo ? " selected" : "") + '" data-pkey="' + esc(pr.key) + '" title="' + esc(pr.nome + " — " + metaTxt) + '">' +
                        '<span class="co-prest-chk">' + (ativo ? "✓" : "") + '</span>' +
                        '<span class="co-prest-nome">' + esc(pr.nome) + '</span>' +
                        '<span class="co-prest-meta">' + esc(metaTxt) + '</span>' +
                        '</div>';
                }).join("");
            }
            elPrestPop.classList.add("open");

            var btnClr = elPrestPop.querySelector("#co-prest-clr");
            if (btnClr) {
                btnClr.addEventListener("mousedown", function (ev) {
                    ev.preventDefault();
                    state.selPrestadores = {};
                    sincronizarAposMudancaPrest(true);
                    renderPopPrest(elPrestIn.value);
                    atualizarTudo();
                });
            }
            var elsP = elPrestPop.querySelectorAll(".co-prest-item");
            for (var ip = 0; ip < elsP.length; ip++) {
                elsP[ip].addEventListener("mousedown", function (ev) {
                    ev.preventDefault();
                    var pk = this.getAttribute("data-pkey");
                    toggleKey(state.selPrestadores, pk);
                    sincronizarAposMudancaPrest(true);
                    renderPopPrest(elPrestIn.value);
                    atualizarTudo();
                });
            }
        }

        elPrestIn.addEventListener("focus", function () {
            if (elPrestIn.classList.contains("has-sel")) {
                elPrestIn.value = "";
                elPrestIn.classList.remove("has-sel");
            }
            renderPopPrest(elPrestIn.value);
        });
        elPrestIn.addEventListener("input", function () {
            renderPopPrest(elPrestIn.value);
        });
        elPrestIn.addEventListener("blur", function () {
            setTimeout(function () {
                if (!elPrestWrap.contains(document.activeElement)) {
                    elPrestPop.classList.remove("open");
                    atualizarResumoInputPrest();
                }
            }, 140);
        });
        elPrestIn.addEventListener("keydown", function (ev) {
            if (ev.key === "Escape") {
                elPrestPop.classList.remove("open");
                elPrestIn.blur();
                atualizarResumoInputPrest();
            }
        });

        function fecharAjuda() {
            if (!elHelpPop) return;
            elHelpPop.classList.remove("open");
            var ativosH = root.querySelectorAll(".co-help-btn.active");
            for (var h = 0; h < ativosH.length; h++) ativosH[h].classList.remove("active");
        }

        function abrirAjuda(btnAlvo) {
            if (!elHelpPop) return;
            var jaAberto = elHelpPop.classList.contains("open") && btnAlvo.classList.contains("active");
            fecharAjuda();
            if (jaAberto) return;
            btnAlvo.classList.add("active");
            elHelpPop.innerHTML = [
                '<div class="co-help-head"><strong>Como ler os critérios e a faixa K</strong><button type="button" class="co-help-close" title="Fechar">×</button></div>',
                '<div>O painel destaca para <b>revisão técnica</b> os itens que somam <b>2 ou 3 sinais estatísticos</b> (apoio neutro à triagem, sem caráter de parecer pericial):</div>',
                '<ul class="co-help-list">',
                '  <li><b>Fora do padrão do código:</b> preço unitário muito distante do histórico daquele mesmo equipamento (avaliado em códigos com ≥ 8 registros).</li>',
                '  <li><b>Valor extremo:</b> valor unitário atípico na distribuição geral da base de OPME.</li>',
                '  <li><b>Autorizado acima da faixa K:</b> valor unitário autorizado mais de 10% acima do <b>K máx.</b> registrado no item.</li>',
                '</ul>',
                '<div class="co-help-sec">',
                '  <div class="co-help-sec-tit">O "K máx." é da guia ou do item?</div>',
                '  <div>É <b>do item</b> (<code>AAP.K_VALORMAX</code>), por isso itens diferentes dentro da mesma guia possuem valores de K próprios.</div>',
                '</div>',
                '<div class="co-help-note"><b>Significado da faixa K [a confirmar]:</b> a hipótese técnica atual é que as colunas K reflitam o mínimo, a média e o máximo das cotações vinculadas àquele item no Benner — não tratar como "preço de referência de mercado" até confirmação formal.</div>'
            ].join("");
            elHelpPop.classList.add("open");

            // Card centralizado na tela: move para o <body> para escapar de containers com transform/overflow
            if (elHelpPop.parentNode !== document.body) {
                var csRoot = window.getComputedStyle(root);
                ["--text-main", "--text-dim", "--sofia-navy", "--sofia-blue", "--sofia-cyan"].forEach(function (v) {
                    var val = csRoot.getPropertyValue(v);
                    if (val) elHelpPop.style.setProperty(v, val.trim());
                });
                elHelpPop.style.fontFamily = csRoot.fontFamily;
                document.body.appendChild(elHelpPop);
            }

            var btnClose = elHelpPop.querySelector(".co-help-close");
            if (btnClose) btnClose.addEventListener("click", fecharAjuda);
        }

        root.addEventListener("click", function (ev) {
            var btnH = ev.target && ev.target.closest ? ev.target.closest(".co-help-btn") : null;
            if (btnH) {
                ev.stopPropagation();
                abrirAjuda(btnH);
            }
        });

        document.addEventListener("click", function (ev) {
            if (!elEquipWrap.contains(ev.target)) {
                elEquipPop.classList.remove("open");
            }
            if (!elPrestWrap.contains(ev.target)) {
                if (elPrestPop.classList.contains("open")) {
                    elPrestPop.classList.remove("open");
                    atualizarResumoInputPrest();
                }
            }
            if (elHelpPop && elHelpPop.classList.contains("open") && !elHelpPop.contains(ev.target)) {
                fecharAjuda();
            }
        });

        elDtIni.addEventListener("change", function () { state.dtIni = elDtIni.value; atualizarTudo(); });
        elDtFim.addEventListener("change", function () { state.dtFim = elDtFim.value; atualizarTudo(); });
        elGuiaIn.addEventListener("input", function () {
            state.guiaTop = elGuiaIn.value.trim();
            if (state.guiaTop !== "") state.selGuiaClick = null;
            atualizarTudo();
        });

        function buscarSugestoesEquip(texto) {
            var qRaw = String(texto || "").trim().toLowerCase();
            if (!qRaw) return [];
            var qNorm = normCodigo(qRaw);
            var soCod = ehBuscaSoCodigo(qRaw);
            var exatos = [], prefixos = [], outros = [];

            for (var idx = 0; idx < catalogoEquip.length; idx++) {
                var eq = catalogoEquip[idx];
                if (qNorm && eq.norm === qNorm) {
                    exatos.push(eq);
                } else if (qNorm && eq.norm.indexOf(qNorm) === 0) {
                    prefixos.push(eq);
                } else if (soCod) {
                    if (qNorm && eq.norm.indexOf(qNorm) !== -1) {
                        outros.push(eq);
                    }
                } else if (eq.descLow.indexOf(qRaw) !== -1 || eq.codLow.indexOf(qRaw) !== -1 || (qNorm && eq.norm.indexOf(qNorm) !== -1)) {
                    outros.push(eq);
                }
            }
            return exatos.concat(prefixos, outros).slice(0, 25);
        }

        function selecionarEquipamento(eq) {
            if (!eq) return;
            state.selEquip = eq;
            state.busca = "";
            elBuscaIn.value = eq.cod + (eq.desc ? " — " + eq.desc : "");
            elBuscaIn.classList.add("has-sel");
            elEquipPop.classList.remove("open");
            atualizarTudo();
        }

        function renderSugestoesEquip(texto) {
            var sugs = buscarSugestoesEquip(texto);
            if (sugs.length === 0) {
                elEquipPop.classList.remove("open");
                elEquipPop.innerHTML = "";
                return;
            }
            elEquipPop.innerHTML = sugs.map(function (eq) {
                var rotDesc = eq.desc || "Sem descrição";
                var rotQtd = nBr(eq.itens) + (eq.itens === 1 ? " item" : " itens");
                return '<div class="co-equip-item" data-norm="' + esc(eq.norm) + '" title="' + esc(eq.cod + " — " + rotDesc + " (" + rotQtd + ")") + '">' +
                    '<span class="co-equip-cod">' + esc(eq.cod) + '</span>' +
                    '<span class="co-equip-sep">—</span>' +
                    '<span class="co-equip-desc">' + esc(rotDesc) + '</span>' +
                    '<span class="co-equip-cnt">' + esc(rotQtd) + '</span>' +
                    '</div>';
            }).join("");
            elEquipPop.classList.add("open");

            var itensEl = elEquipPop.querySelectorAll(".co-equip-item");
            for (var s = 0; s < itensEl.length; s++) {
                itensEl[s].addEventListener("mousedown", function (ev) {
                    ev.preventDefault();
                    var normAlvo = this.getAttribute("data-norm");
                    if (equipMap[normAlvo]) {
                        selecionarEquipamento(equipMap[normAlvo]);
                    }
                });
            }
        }

        var timerBusca = null;
        elBuscaIn.addEventListener("input", function () {
            var val = elBuscaIn.value.trim();
            state.selEquip = null;
            elBuscaIn.classList.remove("has-sel");
            renderSugestoesEquip(val);
            clearTimeout(timerBusca);
            timerBusca = setTimeout(function () {
                state.busca = val.toLowerCase();
                atualizarTudo();
            }, 120);
        });

        elBuscaIn.addEventListener("focus", function () {
            if (!state.selEquip && elBuscaIn.value.trim() !== "") {
                renderSugestoesEquip(elBuscaIn.value.trim());
            }
        });

        elBuscaIn.addEventListener("blur", function () {
            setTimeout(function () {
                if (!elEquipWrap.contains(document.activeElement)) {
                    elEquipPop.classList.remove("open");
                }
            }, 140);
        });

        elBuscaIn.addEventListener("keydown", function (ev) {
            if (ev.key === "Escape") {
                elEquipPop.classList.remove("open");
            } else if (ev.key === "Enter") {
                var sugs = buscarSugestoesEquip(elBuscaIn.value);
                if (sugs.length === 1 || (sugs.length > 0 && sugs[0].norm === normCodigo(elBuscaIn.value))) {
                    ev.preventDefault();
                    selecionarEquipamento(sugs[0]);
                } else {
                    elEquipPop.classList.remove("open");
                }
            }
        });

        root.querySelector("#co-btn-limpar").addEventListener("click", function () {
            state.dtIni = state.dtMinPadrao;
            state.dtFim = state.dtFimPadrao;
            state.guiaTop = "";
            state.busca = "";
            state.selEquip = null;
            state.selPrestadores = {};
            state.selSituacoes = {};
            state.selMeses = {};
            state.selTipos = {};
            state.selGuiaClick = null;
            state.modoBarras = "prest";
            state.modoBarrasManual = null;
            state.subModoPrestManual = null;
            elDtIni.value = state.dtIni;
            elDtFim.value = state.dtFim;
            elGuiaIn.value = "";
            elBuscaIn.value = "";
            elBuscaIn.classList.remove("has-sel");
            elPrestIn.value = "";
            elPrestIn.classList.remove("has-sel");
            elEquipPop.classList.remove("open");
            elEquipPop.innerHTML = "";
            elPrestPop.classList.remove("open");
            elPrestPop.innerHTML = "";
            fecharAjuda();
            atualizarTudo();
        });

        function descreverFiltrosAtivos() {
            var partes = [];
            if (state.dtIni || state.dtFim) {
                partes.push("Período: " + fmtDataBr(state.dtIni) + " a " + fmtDataBr(state.dtFim));
            }
            if (state.guiaTop) partes.push("Nº guia: " + state.guiaTop);
            if (state.selGuiaClick !== null) partes.push("Guia clicada: " + state.selGuiaClick);
            if (state.selEquip !== null) {
                partes.push("Equipamento: " + state.selEquip.cod);
            } else if (state.busca) {
                partes.push("Busca: " + state.busca);
            }
            var ksP = Object.keys(state.selPrestadores);
            if (ksP.length > 0) {
                partes.push("Prestador: " + ksP.map(rotuloPrestKey).join(" | "));
            }
            var ksS = Object.keys(state.selSituacoes);
            if (ksS.length > 0) partes.push("Situação: " + ksS.join(" | "));
            var ksM = Object.keys(state.selMeses).sort();
            if (ksM.length > 0) partes.push("Meses: " + ksM.map(rotuloMes).join(", "));
            var ksT = Object.keys(state.selTipos);
            if (ksT.length > 0) partes.push("Material: " + ksT.join(" | "));
            return partes.join(" ; ") || "Sem filtros adicionais";
        }

        root.querySelector("#co-btn-csv").addEventListener("click", function () {
            exportarCsv(state.ultimosRev, "opme_itens_para_revisao", descreverFiltrosAtivos());
        });
        root.querySelector("#co-btn-csv-all").addEventListener("click", function () {
            exportarCsv(state.ultimosAll, "opme_recorte_completo", descreverFiltrosAtivos());
        });

        var segBtns = root.querySelectorAll("#co-seg-barras button[data-modo]");
        for (var sb = 0; sb < segBtns.length; sb++) {
            segBtns[sb].addEventListener("click", function () {
                var nvModo = this.getAttribute("data-modo");
                if (nvModo) {
                    state.modoBarras = nvModo;
                    state.modoBarrasManual = nvModo;
                    atualizarTudo();
                }
            });
        }

        var elSegPrest = root.querySelector("#co-seg-prest");
        var segPrestBtns = root.querySelectorAll("#co-seg-prest button[data-sub]");
        for (var sp = 0; sp < segPrestBtns.length; sp++) {
            segPrestBtns[sp].addEventListener("click", function () {
                var nvSub = this.getAttribute("data-sub");
                if (nvSub && nvSub !== state.subModoPrestAtivo) {
                    state.subModoPrestManual = nvSub;
                    atualizarTudo();
                }
            });
        }

        var plotsIniciados = { sit: false, mes: false, tipo: false };
        var modoGraficoPrincipal = "geral";
        var zoomAtivo = false;
        var numTracesPrincipal = 0;
        var cfgPlot = { displayModeBar: false, responsive: true, scrollZoom: false };

        function obterCfgPrincipal() {
            return { displayModeBar: false, responsive: true, scrollZoom: zoomAtivo };
        }

        var elBtnZoom = root.querySelector("#co-btn-zoom");
        var elBtnZoomReset = root.querySelector("#co-btn-zoom-reset");
        var elPlotPrincipal = root.querySelector("#co-plot-mes");
        var elHoverCard = root.querySelector("#co-hover-card");
        var ultimoMouse = { x: 0, y: 0 };

        function posicionarHoverCard(cx, cy) {
            if (!elHoverCard) return;
            var w = elHoverCard.offsetWidth || 300;
            var h = elHoverCard.offsetHeight || 195;
            var vw = window.innerWidth || document.documentElement.clientWidth || 1280;
            var vh = window.innerHeight || document.documentElement.clientHeight || 720;
            var left = cx + 16;
            if (left + w > vw - 12) {
                left = cx - w - 16;
            }
            if (left < 10) left = 10;
            var top = cy - Math.round(h * 0.25);
            if (top + h > vh - 12) top = vh - h - 12;
            if (top < 10) top = 10;
            elHoverCard.style.left = Math.round(left) + "px";
            elHoverCard.style.top = Math.round(top) + "px";
        }

        function mostrarHoverCard(html, cx, cy, compact) {
            if (!elHoverCard) return;
            elHoverCard.classList.toggle("compact", !!compact);
            elHoverCard.innerHTML = html;
            elHoverCard.classList.add("visible");
            posicionarHoverCard(cx, cy);
        }

        function ocultarHoverCard() {
            if (!elHoverCard) return;
            elHoverCard.classList.remove("visible");
        }

        function linhaMetaHtml(rotulo, valor, textoVazio) {
            if (valor) {
                return '<div class="co-hc-mk">' + esc(rotulo) + '</div><div class="co-hc-mv">' + esc(valor) + "</div>";
            }
            return '<div class="co-hc-mk">' + esc(rotulo) + '</div><div class="co-hc-mv muted">' + esc(textoVazio) + "</div>";
        }

        function montarHtmlCardHover(modo, curveNum, cd) {
            if (!cd) return null;
            if (modo === "equip") {
                if (curveNum === 3) {
                    var rotMedEq = cd[12] || "Média do equipamento no período";
                    return {
                        compact: true,
                        html: '<div class="co-hc-row"><span class="co-hc-lbl">' + esc(rotMedEq) + '</span>' +
                              '<span class="co-hc-val strong">' + esc(cd[11]) + "</span></div>"
                    };
                }
                if (curveNum === 4) {
                    return {
                        compact: true,
                        html: '<div class="co-hc-row"><span class="co-hc-lbl">Média geral (todos os prestadores)</span>' +
                              '<span class="co-hc-val strong">' + esc(cd[13]) + "</span></div>"
                    };
                }
                var clsBadgeEq = cd[7] ? "alert" : "norm";
                return {
                    compact: false,
                    html: [
                        '<div class="co-hc-head">',
                        '  <div class="co-hc-id"><span class="co-hc-title">Guia ' + esc(cd[0]) + '</span><span class="co-hc-date">· ' + esc(cd[1]) + "</span></div>",
                        '  <span class="co-hc-badge ' + clsBadgeEq + '">' + esc(cd[6]) + "</span>",
                        "</div>",
                        '<div class="co-hc-sep"></div>',
                        '<div class="co-hc-vals">',
                        '  <div class="co-hc-row"><span class="co-hc-lbl">Autorizado (un.)</span><span class="co-hc-val strong">' + esc(cd[2]) + "</span></div>",
                        '  <div class="co-hc-row"><span class="co-hc-lbl">Solicitado (un.)</span><span class="co-hc-val">' + esc(cd[4]) + "</span></div>",
                        '  <div class="co-hc-row"><span class="co-hc-lbl">Quantidade</span><span class="co-hc-val">' + esc(cd[3]) + "</span></div>",
                        '  <div class="co-hc-row"><span class="co-hc-lbl">K máx.</span><span class="co-hc-val">' + esc(cd[5]) + "</span></div>",
                        "</div>",
                        '<div class="co-hc-sep"></div>',
                        '<div class="co-hc-meta">',
                        linhaMetaHtml("Prestador", cd[8], "Não informado"),
                        linhaMetaHtml("Liberado por", cd[9], "Sem reversão manual"),
                        linhaMetaHtml("Nível (TGE)", cd[10], "Não informado"),
                        "</div>"
                    ].join("")
                };
            }
            if (modo === "prest") {
                var subP = state.subModoPrestAtivo || "mes";
                if (subP === "equip") {
                    var nRevEqP = Number(cd[8]) || 0;
                    var difEqP = cd[7];
                    var temDifEqP = difEqP !== null && difEqP !== undefined && !Number.isNaN(difEqP);
                    var clsDifEqP = !temDifEqP ? "" : (difEqP > 5 ? " up" : (difEqP < -5 ? " down" : ""));
                    var txtDifEqP = cd[12]
                        ? "Exclusivo neste prestador"
                        : (!temDifEqP ? "—" : (Math.abs(difEqP) < 0.5 ? "Em linha c/ a rede" : ((difEqP > 0 ? "+" : "−") + pct(Math.abs(difEqP)))));
                    var rotUnitP = cd[13] ? "Preço un. médio (selecionados)" : "Preço un. médio (prestador)";
                    var linhasRevEqP = nRevEqP > 0 ? [
                        '  <div class="co-hc-row"><span class="co-hc-lbl">Valor em itens p/ revisão</span><span class="co-hc-val">' + esc(cd[9]) + "</span></div>",
                        '  <div class="co-hc-row"><span class="co-hc-lbl">Excesso est. (acima do K)</span><span class="co-hc-val">' + esc(cd[10]) + "</span></div>"
                    ].join("") : "";
                    return {
                        compact: false,
                        html: [
                            '<div class="co-hc-head">',
                            '  <div class="co-hc-id"><span class="co-hc-title">' + esc(cd[0]) + "</span></div>",
                            '  <span class="co-hc-badge ' + (nRevEqP > 0 ? "alert" : "norm") + '">' +
                            (nRevEqP > 0 ? (nBr(nRevEqP) + (nRevEqP === 1 ? " item" : " itens") + " p/ revisão") : "Sem alertas") + "</span>",
                            "</div>",
                            cd[1] ? '<div class="co-hc-sub">' + esc(cd[1]) + "</div>" : "",
                            '<div class="co-hc-sep"></div>',
                            '<div class="co-hc-vals">',
                            '  <div class="co-hc-row"><span class="co-hc-lbl">Valor autorizado total</span><span class="co-hc-val strong">' + esc(cd[2]) + "</span></div>",
                            '  <div class="co-hc-row"><span class="co-hc-lbl">Quantidade · Guias</span><span class="co-hc-val">' + esc(cd[3]) + " un. · " + esc(cd[4]) + " guias</span></div>",
                            linhasRevEqP,
                            "</div>",
                            '<div class="co-hc-sep"></div>',
                            '<div class="co-hc-vals">',
                            '  <div class="co-hc-row"><span class="co-hc-lbl">' + esc(rotUnitP) + '</span><span class="co-hc-val strong">' + esc(cd[5]) + "</span></div>",
                            '  <div class="co-hc-row"><span class="co-hc-lbl">Preço un. médio (toda a rede)</span><span class="co-hc-val">' + esc(cd[6]) + "</span></div>",
                            '  <div class="co-hc-row"><span class="co-hc-lbl">Comparativo vs. rede</span><span class="co-hc-val strong' + clsDifEqP + '">' + esc(txtDifEqP) + "</span></div>",
                            "</div>",
                            cd[11] ? '<div class="co-hc-foot">Clique para abrir a curva histórica deste equipamento</div>' : ""
                        ].join("")
                    };
                }
                if (subP === "guias") {
                    var nRevGP = Number(cd[4]) || 0;
                    var linhasRevGP = nRevGP > 0 ? [
                        '  <div class="co-hc-row"><span class="co-hc-lbl">Valor em itens p/ revisão</span><span class="co-hc-val">' + esc(cd[5]) + "</span></div>",
                        '  <div class="co-hc-row"><span class="co-hc-lbl">Excesso est. (acima do K)</span><span class="co-hc-val">' + esc(cd[6]) + "</span></div>"
                    ].join("") : "";
                    return {
                        compact: false,
                        html: [
                            '<div class="co-hc-head">',
                            '  <div class="co-hc-id"><span class="co-hc-title">Guia ' + esc(cd[0]) + '</span><span class="co-hc-date">· ' + esc(cd[1]) + "</span></div>",
                            '  <span class="co-hc-badge ' + (nRevGP > 0 ? "alert" : "norm") + '">' +
                            (nRevGP > 0 ? (nBr(nRevGP) + (nRevGP === 1 ? " item" : " itens") + " p/ revisão") : "Sem alertas") + "</span>",
                            "</div>",
                            '<div class="co-hc-sep"></div>',
                            '<div class="co-hc-vals">',
                            '  <div class="co-hc-row"><span class="co-hc-lbl">Valor autorizado na guia</span><span class="co-hc-val strong">' + esc(cd[2]) + "</span></div>",
                            '  <div class="co-hc-row"><span class="co-hc-lbl">Itens de OPME</span><span class="co-hc-val">' + esc(cd[3]) + "</span></div>",
                            linhasRevGP,
                            "</div>",
                            '<div class="co-hc-sep"></div>',
                            '<div class="co-hc-meta">',
                            linhaMetaHtml("Prestador", cd[7], "Não informado"),
                            linhaMetaHtml("Liberado por", cd[8], "Sem reversão manual"),
                            linhaMetaHtml("Nível (TGE)", cd[9], "Não informado"),
                            "</div>",
                            '<div class="co-hc-foot">Clique para inspecionar os itens desta guia</div>'
                        ].join("")
                    };
                }
                // Card do mês (Raio-X mensal do prestador)
                if ((Number(cd[14]) || 0) === 0) {
                    return {
                        compact: true,
                        html: '<div class="co-hc-row"><span class="co-hc-title">' + esc(cd[0]) + '</span><span class="co-hc-date">Sem autorizações de OPME</span></div>'
                    };
                }
                var nRevM = Number(cd[4]) || 0;
                var difM = cd[8];
                var temDifM = difM !== null && difM !== undefined && !Number.isNaN(difM);
                var clsDifM = !temDifM ? "" : (difM > 5 ? " up" : (difM < -5 ? " down" : ""));
                var txtDifM = !temDifM ? "—" : (Math.abs(difM) < 0.5 ? "Em linha c/ a rede" : ((difM > 0 ? "+" : "−") + pct(Math.abs(difM))));
                var rotTkM = cd[13] ? "Ticket médio/guia (selecionados)" : "Ticket médio/guia (prestador)";
                var linhasRevM = nRevM > 0 ? [
                    '  <div class="co-hc-row"><span class="co-hc-lbl">Valor em itens p/ revisão</span><span class="co-hc-val">' + esc(cd[5]) + "</span></div>",
                    '  <div class="co-hc-row"><span class="co-hc-lbl">Guias com alerta</span><span class="co-hc-val">' + esc(nBr(cd[9])) + "</span></div>",
                    '  <div class="co-hc-row"><span class="co-hc-lbl">Excesso est. (acima do K)</span><span class="co-hc-val">' + esc(cd[11]) + "</span></div>"
                ].join("") : "";
                return {
                    compact: false,
                    html: [
                        '<div class="co-hc-head">',
                        '  <div class="co-hc-id"><span class="co-hc-title">' + esc(cd[0]) + "</span>" +
                        (cd[10] ? '<span class="co-hc-date">· mês em andamento</span>' : "") + "</div>",
                        '  <span class="co-hc-badge ' + (nRevM > 0 ? "alert" : "norm") + '">' +
                        (nRevM > 0 ? (nBr(nRevM) + (nRevM === 1 ? " item" : " itens") + " p/ revisão") : "Sem alertas") + "</span>",
                        "</div>",
                        '<div class="co-hc-sep"></div>',
                        '<div class="co-hc-vals">',
                        '  <div class="co-hc-row"><span class="co-hc-lbl">Valor autorizado</span><span class="co-hc-val strong">' + esc(cd[1]) + "</span></div>",
                        '  <div class="co-hc-row"><span class="co-hc-lbl">Guias</span><span class="co-hc-val">' + esc(cd[2]) + "</span></div>",
                        '  <div class="co-hc-row"><span class="co-hc-lbl">Itens de OPME</span><span class="co-hc-val">' + esc(cd[3]) + "</span></div>",
                        linhasRevM,
                        "</div>",
                        '<div class="co-hc-sep"></div>',
                        '<div class="co-hc-vals">',
                        '  <div class="co-hc-row"><span class="co-hc-lbl">' + esc(rotTkM) + '</span><span class="co-hc-val strong">' + esc(cd[6]) + "</span></div>",
                        '  <div class="co-hc-row"><span class="co-hc-lbl">Ticket médio/guia (toda a rede)</span><span class="co-hc-val">' + esc(cd[7]) + "</span></div>",
                        '  <div class="co-hc-row"><span class="co-hc-lbl">Diferença vs. rede</span><span class="co-hc-val strong' + clsDifM + '">' + esc(txtDifM) + "</span></div>",
                        "</div>",
                        '<div class="co-hc-foot">Clique ou arraste para filtrar este mês</div>'
                    ].join("")
                };
            }
            if (modo === "guia") {
                if (curveNum === 3) {
                    return {
                        compact: true,
                        html: '<div class="co-hc-title">' + esc(cd[1]) + "</div>" +
                              (cd[12] ? '<div class="co-hc-sub">' + esc(cd[12]) + "</div>" : "") +
                              '<div class="co-hc-sep"></div>' +
                              '<div class="co-hc-row"><span class="co-hc-lbl">Média histórica na base</span><span class="co-hc-val strong">' + esc(cd[5]) + "</span></div>"
                    };
                }
                var clsBadgeG = cd[8] ? "alert" : "norm";
                return {
                    compact: false,
                    html: [
                        '<div class="co-hc-head">',
                        '  <div class="co-hc-id"><span class="co-hc-title">' + esc(cd[1]) + '</span><span class="co-hc-date">· Guia ' + esc(cd[0]) + "</span></div>",
                        '  <span class="co-hc-badge ' + clsBadgeG + '">' + esc(cd[7]) + "</span>",
                        "</div>",
                        cd[12] ? '<div class="co-hc-sub">' + esc(cd[12]) + "</div>" : "",
                        '<div class="co-hc-sep"></div>',
                        '<div class="co-hc-vals">',
                        '  <div class="co-hc-row"><span class="co-hc-lbl">Autorizado na guia (un.)</span><span class="co-hc-val strong">' + esc(cd[2]) + "</span></div>",
                        '  <div class="co-hc-row"><span class="co-hc-lbl">Média histórica</span><span class="co-hc-val strong">' + esc(cd[5]) + "</span></div>",
                        '  <div class="co-hc-row"><span class="co-hc-lbl">Solicitado (un.)</span><span class="co-hc-val">' + esc(cd[4]) + "</span></div>",
                        '  <div class="co-hc-row"><span class="co-hc-lbl">Quantidade</span><span class="co-hc-val">' + esc(cd[3]) + "</span></div>",
                        "</div>",
                        '<div class="co-hc-sep"></div>',
                        '<div class="co-hc-meta">',
                        linhaMetaHtml("Prestador", cd[9], "Não informado"),
                        linhaMetaHtml("Liberado por", cd[10], "Sem reversão manual"),
                        linhaMetaHtml("Nível (TGE)", cd[11], "Não informado"),
                        "</div>"
                    ].join("")
                };
            }
            return null;
        }

        elBtnZoom.addEventListener("click", function () {
            zoomAtivo = !zoomAtivo;
            elBtnZoom.classList.toggle("active", zoomAtivo);
            elPlotPrincipal.classList.toggle("zoom-pan-ativo", zoomAtivo);
            elBtnZoomReset.style.display = zoomAtivo ? "inline-flex" : "none";
            atualizarTudo();
        });

        elBtnZoomReset.addEventListener("click", function () {
            if (elPlotPrincipal && elPlotPrincipal.data) {
                var upd = { "xaxis.autorange": true, "yaxis.autorange": true };
                if (modoGraficoPrincipal === "geral" || (modoGraficoPrincipal === "prest" && state.subModoPrestAtivo === "mes")) {
                    upd["yaxis2.autorange"] = true;
                }
                Plotly.relayout(elPlotPrincipal, upd);
            }
        });

        elPlotPrincipal.addEventListener("mousedown", function () {
            if (zoomAtivo) elPlotPrincipal.classList.add("is-grabbing");
        });
        document.addEventListener("mouseup", function () {
            elPlotPrincipal.classList.remove("is-grabbing");
        });

        function toggleKey(obj, key) {
            if (obj[key]) delete obj[key];
            else obj[key] = true;
        }

        function filtrarBaseTop() {
            var temGuia = state.guiaTop !== "";
            var temEquip = state.selEquip !== null;
            var temBusca = !temEquip && state.busca !== "";
            var qRaw = state.busca;
            var qNorm = temBusca ? normCodigo(qRaw) : "";
            var soCod = temBusca ? ehBuscaSoCodigo(qRaw) : false;
            var ini = state.dtIni, fim = state.dtFim;
            var usarData = (ini && ini !== state.dtMinPadrao) || (fim && fim !== state.dtFimPadrao);

            var res = [];
            for (var i = 0; i < dados.length; i++) {
                var r = dados[i];
                if (usarData) {
                    if (!r.data) continue;
                    if (ini && r.data < ini) continue;
                    if (fim && r.data > fim) continue;
                } else if (ini && fim && r.data) {
                    if (r.data < ini || r.data > fim) continue;
                }
                if (temGuia && String(r.guia) !== state.guiaTop) continue;
                if (temEquip && r.estrNorm !== state.selEquip.norm) continue;
                if (temBusca) {
                    if (soCod) {
                        if (!qNorm || r.estrNorm.indexOf(qNorm) === -1) continue;
                    } else {
                        var casouTexto = r.busca.indexOf(qRaw) !== -1;
                        var casouCod = qNorm !== "" && r.estrNorm !== "" && r.estrNorm.indexOf(qNorm) !== -1;
                        if (!casouTexto && !casouCod) continue;
                    }
                }
                res.push(r);
            }
            return res;
        }

        function aplicarCross(arr, ignSit, ignMes, ignTipo, ignGuia, ignPrest) {
            var usarSit = !ignSit && Object.keys(state.selSituacoes).length > 0;
            var usarMes = !ignMes && Object.keys(state.selMeses).length > 0;
            var usarTipo = !ignTipo && Object.keys(state.selTipos).length > 0;
            var usarGuia = !ignGuia && state.selGuiaClick !== null;
            var usarPrest = !ignPrest && Object.keys(state.selPrestadores).length > 0;
            if (!usarSit && !usarMes && !usarTipo && !usarGuia && !usarPrest) return arr;

            var res = [];
            for (var i = 0; i < arr.length; i++) {
                var r = arr[i];
                if (usarSit && !state.selSituacoes[r.sit]) continue;
                if (usarMes && (!r.mes || !state.selMeses[r.mes])) continue;
                if (usarTipo && !state.selTipos[r.tipo]) continue;
                if (usarGuia && r.guia !== state.selGuiaClick) continue;
                if (usarPrest && !state.selPrestadores[r.prestKey]) continue;
                res.push(r);
            }
            return res;
        }

        function renderChips() {
            var elChips = root.querySelector("#co-chips");
            var lista = [];
            var temPeriodoCustom = (state.dtIni && state.dtIni !== state.dtMinPadrao) || (state.dtFim && state.dtFim !== state.dtFimPadrao);
            if (temPeriodoCustom) {
                lista.push({
                    tipo: "periodo",
                    val: "",
                    txt: "Período: " + fmtDataBr(state.dtIni || state.dtMinPadrao) + " a " + fmtDataBr(state.dtFim || state.dtFimPadrao)
                });
            }
            if (state.guiaTop !== "") {
                lista.push({ tipo: "guia_top", val: state.guiaTop, txt: "Nº guia: " + state.guiaTop });
            }
            if (state.selEquip !== null) {
                var descChip = state.selEquip.desc || "";
                if (descChip.length > 44) descChip = descChip.slice(0, 42) + "…";
                var txtEquip = state.selEquip.cod + (descChip ? " — " + descChip : "");
                lista.push({ tipo: "equip", val: state.selEquip.norm, txt: "Equipamento: " + txtEquip });
            } else if (state.busca !== "") {
                lista.push({ tipo: "busca", val: state.busca, txt: 'Busca: "' + state.busca + '"' });
            }
            Object.keys(state.selPrestadores).forEach(function (pk) {
                var nmP = rotuloCurtoPrest(pk);
                if (nmP.length > 42) nmP = nmP.slice(0, 40) + "…";
                lista.push({ tipo: "prest", val: pk, txt: "Prestador: " + nmP });
            });
            Object.keys(state.selSituacoes).forEach(function (s) {
                lista.push({ tipo: "sit", val: s, txt: "Situação: " + s });
            });
            var meses = Object.keys(state.selMeses).sort();
            if (meses.length === 1) {
                lista.push({ tipo: "mes_all", val: "", txt: "Mês: " + rotuloMes(meses[0]) });
            } else if (meses.length > 1) {
                lista.push({ tipo: "mes_all", val: "", txt: meses.length + " meses selecionados" });
            }
            Object.keys(state.selTipos).forEach(function (t) {
                lista.push({ tipo: "tipo", val: t, txt: "Material: " + t });
            });
            if (state.selGuiaClick !== null) {
                lista.push({ tipo: "guia", val: state.selGuiaClick, txt: "Guia: " + state.selGuiaClick });
            }

            if (lista.length === 0) {
                elChips.classList.remove("active");
                elChips.innerHTML = "";
                return;
            }
            elChips.classList.add("active");
            elChips.innerHTML = '<span>Filtros ativos:</span>' + lista.map(function (c, idx) {
                return '<span class="co-chip">' + esc(c.txt) + '<button type="button" data-idx="' + idx + '" title="Remover">×</button></span>';
            }).join("");

            var btns = elChips.querySelectorAll("button[data-idx]");
            for (var b = 0; b < btns.length; b++) {
                btns[b].addEventListener("click", function () {
                    var item = lista[Number(this.getAttribute("data-idx"))];
                    if (item.tipo === "periodo") {
                        state.dtIni = state.dtMinPadrao;
                        state.dtFim = state.dtFimPadrao;
                        elDtIni.value = state.dtIni;
                        elDtFim.value = state.dtFim;
                    } else if (item.tipo === "guia_top") {
                        state.guiaTop = "";
                        elGuiaIn.value = "";
                    } else if (item.tipo === "equip" || item.tipo === "busca") {
                        state.selEquip = null;
                        state.busca = "";
                        elBuscaIn.value = "";
                        elBuscaIn.classList.remove("has-sel");
                    } else if (item.tipo === "prest") {
                        delete state.selPrestadores[item.val];
                        sincronizarAposMudancaPrest(false);
                        atualizarResumoInputPrest();
                    } else if (item.tipo === "sit") delete state.selSituacoes[item.val];
                    else if (item.tipo === "mes_all") state.selMeses = {};
                    else if (item.tipo === "tipo") delete state.selTipos[item.val];
                    else if (item.tipo === "guia") state.selGuiaClick = null;
                    atualizarTudo();
                });
            }
        }

        function renderKpis(arr) {
            var valor = 0, guiasSet = {}, nGuias = 0, revisao = 0, excessoRev = 0, excessoTodos = 0;
            var solRed = 0, redTotal = 0;
            for (var i = 0; i < arr.length; i++) {
                var r = arr[i];
                valor += r.totalAutor;
                if (!guiasSet[r.guia]) {
                    guiasSet[r.guia] = true;
                    nGuias++;
                }
                if (r.score >= 2) {
                    revisao++;
                    excessoRev += r.excesso;
                }
                excessoTodos += r.excesso;
                if (r.solic !== null && r.solic > 0 && r.autor !== null && r.autor > 0) {
                    if (r.solic <= r.autor * 100) {
                        solRed += r.solic * r.qtd;
                        if (r.solic > r.autor) redTotal += (r.solic - r.autor) * r.qtd;
                    }
                }
            }
            var ticket = nGuias > 0 ? valor / nGuias : null;
            var pctRed = solRed > 0 ? (100 * redTotal / solRed) : null;

            var tipRev = "Itens com ≥ 2 critérios: " + nBr(revisao) +
                " · Excesso estimado nesses itens: " + brl(excessoRev) +
                (excessoTodos > excessoRev ? (" (excesso total incluindo itens de 1 critério: " + brl(excessoTodos) + ")") : "");

            var cartoes = [
                ["#015685", esc("Valor autorizado*"), brlCurto(valor), "valor unitário × quantidade", "Valor autorizado exato no recorte: " + brl(valor)],
                ["#0294DB", esc("Guias"), nBr(nGuias), nBr(arr.length) + (arr.length === 1 ? " item" : " itens") + " de OPME", nBr(nGuias) + " guias distintas · " + nBr(arr.length) + " itens no recorte"],
                ["#4AB8E8", esc("Ticket médio por guia"), brlCurto(ticket), "valor autorizado ÷ guias", ticket !== null ? ("Ticket médio exato por guia: " + brl(ticket)) : "Sem guias no recorte"],
                ["#F87B68", esc("Redução na análise"), brlCurto(redTotal), pct(pctRed) + " do valor solicitado", "Redução acumulada em itens autorizados: " + brl(redTotal) + " sobre " + brl(solRed) + " solicitados"],
                ["#A91E0D", esc("Itens para revisão") + '<button type="button" class="co-help-btn" data-help="kpi" title="Entenda os critérios de revisão e a faixa K">?</button>', nBr(revisao), "≥ 2 critérios · excesso est. " + brlCurto(excessoRev), tipRev]
            ];

            root.querySelector("#co-kpis").innerHTML = cartoes.map(function (c) {
                return '<div class="co-kpi" style="--c:' + c[0] + '" title="' + esc(c[4]) + '"><div class="t">' + c[1] +
                    '</div><div class="v">' + esc(c[2]) + '</div><div class="s">' + esc(c[3]) + '</div></div>';
            }).join("");
        }

        function layoutBase(extra) {
            var base = {
                margin: { l: 6, r: 6, t: 8, b: 6 },
                paper_bgcolor: "rgba(0,0,0,0)",
                plot_bgcolor: "rgba(0,0,0,0)",
                font: { family: "Segoe UI, Inter, sans-serif", size: 12, color: TEXTO_SUAVE },
                separators: ",.",
                showlegend: false,
                hoverlabel: { bgcolor: "#0B2545", bordercolor: "#0077CC", font: { color: "#FFFFFF", size: 12 } }
            };
            if (extra) {
                for (var k in extra) base[k] = extra[k];
            }
            return base;
        }

        function renderSit(arr) {
            var el = root.querySelector("#co-plot-sit");
            if (arr.length === 0) {
                Plotly.react(el, [], layoutBase({
                    annotations: [{ text: "Sem dados", showarrow: false, font: { color: TEXTO_SUAVE, size: 13 } }],
                    xaxis: { visible: false }, yaxis: { visible: false }
                }), cfgPlot);
                return;
            }
            var cont = {}, val = {}, nBranco = 0, nZerado = 0;
            for (var i = 0; i < arr.length; i++) {
                var s = arr[i].sit;
                cont[s] = (cont[s] || 0) + 1;
                val[s] = (val[s] || 0) + arr[i].totalAutor;
                if (s === "Sem valor autorizado") {
                    if (arr[i].sitDet === "zerado") nZerado++;
                    else nBranco++;
                }
            }
            var labels = [], values = [], cores = [], custom = [];
            var temSel = Object.keys(state.selSituacoes).length > 0;
            SITUACOES_ORDEM.forEach(function (s) {
                if (cont[s]) {
                    labels.push(s);
                    values.push(cont[s]);
                    var cor = SITUACOES_CORES[s] || AZUL;
                    cores.push((!temSel || state.selSituacoes[s]) ? cor : hexToRgba(cor, 0.25));
                    var detExtra = s === "Sem valor autorizado"
                        ? ("<br><span style='color:#B9D8F4'>" + nBr(nBranco) + " em branco · " + nBr(nZerado) + " zerados</span>")
                        : "";
                    custom.push([nBr(cont[s]), brlCurto(val[s]), detExtra]);
                }
            });

            var trace = {
                type: "pie",
                labels: labels,
                values: values,
                hole: 0.65,
                sort: false,
                direction: "clockwise",
                marker: { colors: cores, line: { color: "rgba(255, 255, 255, 0.94)", width: 2.5 } },
                textinfo: "percent",
                textposition: "inside",
                insidetextorientation: "horizontal",
                textfont: { color: "#FFFFFF", size: 11.5 },
                customdata: custom,
                hovertemplate: "<b>%{label}</b><br>%{customdata[0]} itens (%{percent:.1%})%{customdata[2]}<br>Valor autorizado: %{customdata[1]}<extra></extra>"
            };

            var lay = layoutBase({
                showlegend: true,
                legend: {
                    orientation: "h", x: 0.5, xanchor: "center", y: -0.02, yanchor: "top",
                    font: { color: TEXTO, size: 10.5 }, itemclick: false, itemdoubleclick: false
                },
                margin: { l: 4, r: 4, t: 4, b: 68 },
                annotations: [{
                    text: "<b style='font-size:21px;color:" + TEXTO + "'>" + nBr(arr.length) + "</b><br>itens",
                    showarrow: false, font: { color: TEXTO_SUAVE, size: 11.5 }
                }]
            });

            Plotly.react(el, [trace], lay, cfgPlot);
            if (!plotsIniciados.sit) {
                plotsIniciados.sit = true;
                el.on("plotly_click", function (ev) {
                    if (ev && ev.points && ev.points[0]) {
                        toggleKey(state.selSituacoes, ev.points[0].label);
                        atualizarTudo();
                    }
                });
            }
        }

        function detectarEquipamentoAtivo(arr) {
            if (state.selEquip !== null) return state.selEquip;
            if (!state.busca && !state.guiaTop && state.selGuiaClick === null) return null;
            var unicoNorm = null;
            for (var i = 0; i < arr.length; i++) {
                var n = arr[i].estrNorm;
                if (!n) return null;
                if (unicoNorm === null) unicoNorm = n;
                else if (unicoNorm !== n) return null;
            }
            return (unicoNorm && equipMap[unicoNorm]) ? equipMap[unicoNorm] : null;
        }

        function detectarGuiaUnica(arr) {
            if (state.selGuiaClick !== null) return state.selGuiaClick;
            if (state.guiaTop !== "" && arr.length > 0) {
                var g0 = arr[0].guia;
                for (var i = 1; i < arr.length; i++) {
                    if (arr[i].guia !== g0) return null;
                }
                return g0;
            }
            return null;
        }

        function obterMapaSvgTraces(el) {
            var mapa = {};
            if (!el || !el.data) return mapa;
            var barNodes = el.querySelectorAll(".barlayer .trace");
            var scatNodes = el.querySelectorAll(".scatterlayer .trace");
            var bIdx = 0, sIdx = 0;
            for (var i = 0; i < el.data.length; i++) {
                var tr = el.data[i];
                var temDados = tr && tr.x && tr.x.length > 0 && tr.mode !== "none";
                if (!temDados) continue;
                if (tr.type === "bar") {
                    if (bIdx < barNodes.length) mapa[i] = barNodes[bIdx++];
                } else if (tr.type === "scatter") {
                    if (sIdx < scatNodes.length) mapa[i] = scatNodes[sIdx++];
                }
            }
            return mapa;
        }

        function aplicarImersaoHover(el, curveFoco) {
            var mapa = obterMapaSvgTraces(el);
            var chaves = Object.keys(mapa);
            if (chaves.length <= 1) return;
            for (var k = 0; k < chaves.length; k++) {
                var idx = Number(chaves[k]);
                var node = mapa[idx];
                if (!node) continue;
                node.style.transition = "opacity 0.14s ease";
                if (idx === curveFoco) {
                    node.style.opacity = "1";
                } else if (idx === 0 && (modoGraficoPrincipal === "equip" || modoGraficoPrincipal === "guia")) {
                    node.style.opacity = "0.22";
                } else {
                    node.style.opacity = "0.18";
                }
            }
            var shapes = el.querySelectorAll(".shapelayer path");
            for (var s = 0; s < shapes.length; s++) {
                shapes[s].style.transition = "opacity 0.14s ease";
                var focoShape = false;
                if (modoGraficoPrincipal === "equip" || modoGraficoPrincipal === "guia") {
                    focoShape = (s === 0 && curveFoco === 3) || (s === 1 && curveFoco === 4);
                }
                shapes[s].style.opacity = focoShape ? "1" : "0.22";
            }
        }

        function restaurarImersaoHover(el) {
            var mapa = obterMapaSvgTraces(el);
            Object.keys(mapa).forEach(function (k) {
                if (mapa[k]) {
                    mapa[k].style.transition = "opacity 0.14s ease";
                    mapa[k].style.opacity = "1";
                }
            });
            var shapes = el.querySelectorAll(".shapelayer path");
            for (var s = 0; s < shapes.length; s++) {
                shapes[s].style.transition = "opacity 0.14s ease";
                shapes[s].style.opacity = "1";
            }
        }

        function distPontoSegmento(px, py, x1, y1, x2, y2) {
            var dx = x2 - x1, dy = y2 - y1;
            var len2 = dx * dx + dy * dy;
            if (len2 === 0) return Math.hypot(px - x1, py - y1);
            var t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
            return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
        }

        function detectarFocoEvolucaoMensal(el, clientX, clientY) {
            // Verifica se o cursor está sobre os pontos ou sobre a linha laranja de "Guias" (trace 1)
            var pts = el.querySelectorAll(".scatterlayer .trace .point");
            var coords = [];
            for (var i = 0; i < pts.length; i++) {
                var r = pts[i].getBoundingClientRect();
                var cx = r.left + r.width / 2;
                var cy = r.top + r.height / 2;
                coords.push([cx, cy]);
                if (Math.hypot(clientX - cx, clientY - cy) <= 15) {
                    return 1; // Foco em Guias
                }
            }
            for (var j = 0; j < coords.length - 1; j++) {
                var dSeg = distPontoSegmento(clientX, clientY, coords[j][0], coords[j][1], coords[j + 1][0], coords[j + 1][1]);
                if (dSeg <= 11) {
                    return 1; // Foco na linha de Guias
                }
            }
            // Verifica se o cursor está sobre alguma barra azul de "Valor autorizado" (trace 0)
            var barras = el.querySelectorAll(".barlayer .trace .point path");
            for (var b = 0; b < barras.length; b++) {
                var rb = barras[b].getBoundingClientRect();
                if (clientX >= rb.left - 3 && clientX <= rb.right + 3 && clientY >= rb.top - 3 && clientY <= rb.bottom + 3) {
                    return 0; // Foco em Valor autorizado
                }
            }
            return -1;
        }

        function vincularHoverLegenda(el) {
            var legItems = el.querySelectorAll(".legend .traces");
            var indicesVisiveis = [];
            if (el && el.data) {
                for (var dIdx = 0; dIdx < el.data.length; dIdx++) {
                    if (el.data[dIdx].showlegend !== false) indicesVisiveis.push(dIdx);
                }
            }
            for (var i = 0; i < legItems.length; i++) {
                (function (idx) {
                    legItems[idx].onmouseenter = function () {
                        var traceAlvo = idx < indicesVisiveis.length ? indicesVisiveis[idx] : idx;
                        aplicarImersaoHover(el, traceAlvo);
                    };
                    legItems[idx].onmouseleave = function () {
                        restaurarImersaoHover(el);
                    };
                })(i);
            }
        }

        function vincularEventosGraficoPrincipal(el) {
            vincularHoverLegenda(el);
            if (plotsIniciados.mes) return;
            plotsIniciados.mes = true;

            el.addEventListener("mousemove", function (ev) {
                ultimoMouse.x = ev.clientX;
                ultimoMouse.y = ev.clientY;
                if (modoGraficoPrincipal !== "geral") {
                    if (ev.target && ev.target.closest && ev.target.closest(".legend")) {
                        ocultarHoverCard();
                        return;
                    }
                    if (elHoverCard && elHoverCard.classList.contains("visible")) {
                        posicionarHoverCard(ev.clientX, ev.clientY);
                    }
                    return;
                }
                // No modo Evolução Mensal, detecta com precisão geométrica se o mouse está na barra azul ou na linha de Guias
                if (ev.target && ev.target.closest && ev.target.closest(".legend")) return;
                var foco = detectarFocoEvolucaoMensal(el, ev.clientX, ev.clientY);
                if (foco === 0 || foco === 1) {
                    aplicarImersaoHover(el, foco);
                } else {
                    restaurarImersaoHover(el);
                }
            });
            el.addEventListener("mouseleave", function () {
                ocultarHoverCard();
                restaurarImersaoHover(el);
            });
            el.addEventListener("mousedown", function () {
                ocultarHoverCard();
            });
            window.addEventListener("scroll", ocultarHoverCard, true);

            el.on("plotly_hover", function (ev) {
                if (modoGraficoPrincipal === "geral") return;
                if (!ev || !ev.points || !ev.points[0]) return;
                var pt = ev.points[0];
                var cNum = pt.curveNumber;
                if (cNum === 0 && modoGraficoPrincipal !== "prest") return;
                // No Raio-X do prestador o card é do mês inteiro: não apaga as camadas empilhadas
                if (modoGraficoPrincipal !== "prest") aplicarImersaoHover(el, cNum);
                var cx = (ev.event && typeof ev.event.clientX === "number") ? ev.event.clientX : ultimoMouse.x;
                var cy = (ev.event && typeof ev.event.clientY === "number") ? ev.event.clientY : ultimoMouse.y;
                var cardInfo = montarHtmlCardHover(modoGraficoPrincipal, cNum, pt.customdata);
                if (cardInfo) {
                    mostrarHoverCard(cardInfo.html, cx, cy, cardInfo.compact);
                }
            });
            el.on("plotly_unhover", function () {
                if (modoGraficoPrincipal === "geral") return;
                ocultarHoverCard();
                restaurarImersaoHover(el);
            });
            el.on("plotly_relayout", function (ev) {
                if (!ev) return;
                if (ev["xaxis.range[0]"] !== undefined || ev["yaxis.range[0]"] !== undefined) {
                    elBtnZoomReset.style.display = "inline-flex";
                }
            });
            el.on("plotly_click", function (ev) {
                if (zoomAtivo) return;
                if (!ev || !ev.points || !ev.points[0]) return;
                var pt = ev.points[0];
                if (modoGraficoPrincipal === "equip") {
                    // Só as barras/pontos de guia filtram (linhas e barras de média não representam uma guia)
                    if (pt.curveNumber !== 1 && pt.curveNumber !== 2) return;
                    var gClick = pt.customdata ? Number(pt.customdata[0]) : null;
                    if (gClick !== null && !Number.isNaN(gClick)) {
                        state.guiaTop = "";
                        elGuiaIn.value = "";
                        state.selGuiaClick = (state.selGuiaClick === gClick) ? null : gClick;
                        atualizarTudo();
                    }
                } else if (modoGraficoPrincipal === "guia") {
                    var normClick = pt.customdata ? pt.customdata[6] : null;
                    if (normClick && equipMap[normClick]) {
                        selecionarEquipamento(equipMap[normClick]);
                    }
                } else if (modoGraficoPrincipal === "prest") {
                    var subClick = state.subModoPrestAtivo || "mes";
                    if (subClick === "equip") {
                        var normEqP = pt.customdata ? pt.customdata[11] : null;
                        if (normEqP && equipMap[normEqP]) {
                            selecionarEquipamento(equipMap[normEqP]);
                        }
                    } else if (subClick === "guias") {
                        var gClickP = pt.customdata ? Number(pt.customdata[0]) : null;
                        if (gClickP !== null && !Number.isNaN(gClickP)) {
                            state.guiaTop = "";
                            elGuiaIn.value = "";
                            state.selGuiaClick = (state.selGuiaClick === gClickP) ? null : gClickP;
                            atualizarTudo();
                        }
                    } else {
                        var nGuiasMesClick = pt.customdata ? (Number(pt.customdata[14]) || 0) : 1;
                        var ymClickP = (pt.customdata && pt.customdata[12]) ? pt.customdata[12] : pt.x;
                        if (ymClickP && (nGuiasMesClick > 0 || state.selMeses[ymClickP])) {
                            toggleKey(state.selMeses, ymClickP);
                            atualizarTudo();
                        }
                    }
                } else {
                    var ymClick = pt.x;
                    if (ymClick) {
                        toggleKey(state.selMeses, ymClick);
                        atualizarTudo();
                    }
                }
            });
            el.on("plotly_selected", function (ev) {
                var permiteSelMes = modoGraficoPrincipal === "geral" || (modoGraficoPrincipal === "prest" && state.subModoPrestAtivo === "mes");
                if (zoomAtivo || !permiteSelMes) return;
                if (!ev || !ev.points || ev.points.length === 0) return;
                var novo = {};
                for (var p = 0; p < ev.points.length; p++) {
                    var ptS = ev.points[p];
                    var cvSel = ptS.curveNumber;
                    if (cvSel === 0 || (modoGraficoPrincipal === "prest" && cvSel === 1)) {
                        var nG = ptS.customdata && modoGraficoPrincipal === "prest" ? (Number(ptS.customdata[14]) || 0) : 1;
                        if (nG > 0) novo[ptS.x] = true;
                    }
                }
                if (Object.keys(novo).length > 0) {
                    state.selMeses = novo;
                    atualizarTudo();
                }
            });
            el.on("plotly_deselect", function () {
                var permiteSelMes = modoGraficoPrincipal === "geral" || (modoGraficoPrincipal === "prest" && state.subModoPrestAtivo === "mes");
                if (zoomAtivo || !permiteSelMes) return;
                if (Object.keys(state.selMeses).length > 0) {
                    state.selMeses = {};
                    atualizarTudo();
                }
            });
        }

        function calcularMediaPorGuiaEquip(arrItens, normAlvo) {
            var mapa = {};
            for (var i = 0; i < arrItens.length; i++) {
                var r = arrItens[i];
                if (normAlvo && r.estrNorm !== normAlvo) continue;
                if (r.autor === null || r.autor === undefined || !(r.autor > 0)) continue;
                var gk = String(r.guia);
                var b = mapa[gk];
                if (!b) {
                    b = { soma: 0, n: 0 };
                    mapa[gk] = b;
                }
                var q = r.qtd || 1;
                b.soma += r.autor * q;
                b.n += q;
            }
            var ks = Object.keys(mapa);
            if (ks.length === 0) return null;
            var tot = 0;
            for (var j = 0; j < ks.length; j++) {
                var it = mapa[ks[j]];
                tot += it.n > 0 ? (it.soma / it.n) : 0;
            }
            return tot / ks.length;
        }

        function renderMonitoramento(arrMes, arrEquip, arrEquipTodosPrest, arrAll, equipAtivo, guiaUnica, arrMesTodosPrest) {
            var el = root.querySelector("#co-plot-mes");
            var elTitle = root.querySelector("#co-main-title");
            var hintZoom = zoomAtivo ? " · <b>Lupa ativa:</b> use o scroll para dar zoom e arraste com a luvinha para mover" : "";
            var cfgPrincipal = obterCfgPrincipal();
            if (elSegPrest) elSegPrest.style.display = "none";

            // Modo 1: Equipamento selecionado (ou guia com 1 único equipamento) -> Monitoramento individual por guia
            if (equipAtivo) {
                modoGraficoPrincipal = "equip";
                el.classList.add("custom-hover-ativo");
                var codExib = equipAtivo.cod || equipAtivo.norm;
                var descExib = equipAtivo.desc || "";
                var temFiltroPrest = Object.keys(state.selPrestadores).length > 0;

                // Se chegou aqui porque o usuário pesquisou uma guia de 1 único equipamento, busca todas as guias desse equipamento na base para comparar!
                var fonteEquip = arrEquip;
                if (state.selEquip === null && guiaUnica !== null) {
                    fonteEquip = [];
                    for (var fIdx = 0; fIdx < dados.length; fIdx++) {
                        if (dados[fIdx].estrNorm === equipAtivo.norm && (!temFiltroPrest || state.selPrestadores[dados[fIdx].prestKey])) {
                            fonteEquip.push(dados[fIdx]);
                        }
                    }
                }

                var subNotaMedia = temFiltroPrest
                    ? " · tracejado vermelho = média no(s) prestador(es) filtrado(s)"
                    : " · passe o mouse para focar Normal/Alerta · clique para filtrar a guia";

                elTitle.innerHTML =
                    'Monitoramento de equipamentos autorizados' +
                    '<span class="co-card-sub"><b>Equipamento: ' + esc(codExib) + '</b>' +
                    (descExib ? " — " + esc(descExib) : "") +
                    subNotaMedia + hintZoom + "</span>";

                // Agrupa por guia em ordem cronológica
                var porGuia = {};
                for (var i = 0; i < fonteEquip.length; i++) {
                    var r = fonteEquip[i];
                    var gKey = String(r.guia);
                    var b = porGuia[gKey];
                    if (!b) {
                        b = {
                            guia: r.guia,
                            data: r.data || "",
                            qtd: 0,
                            somaAutor: 0,
                            nAutor: 0,
                            solic: r.solic,
                            kmax: r.kmax,
                            maxScore: r.score || 0,
                            prestMap: {},
                            revMap: {},
                            nivelMap: {}
                        };
                        porGuia[gKey] = b;
                    } else {
                        if (r.data && (!b.data || r.data < b.data)) b.data = r.data;
                        if (b.solic === null && r.solic !== null) b.solic = r.solic;
                        if (b.kmax === null && r.kmax !== null) b.kmax = r.kmax;
                        if ((r.score || 0) > b.maxScore) b.maxScore = r.score || 0;
                    }
                    if (r.prestador) b.prestMap[r.prestador] = true;
                    if (r.revertidoPor) b.revMap[r.revertidoPor] = true;
                    if (r.nivel) b.nivelMap[fmtNivel(r.nivel)] = true;
                    b.qtd += (r.qtd || 1);
                    if (r.autor !== null && r.autor !== undefined && r.autor > 0) {
                        b.somaAutor += r.autor * (r.qtd || 1);
                        b.nAutor += (r.qtd || 1);
                    }
                }

                var pontos = Object.keys(porGuia).map(function (k) {
                    var item = porGuia[k];
                    item.autorUnit = item.nAutor > 0 ? (item.somaAutor / item.nAutor) : 0;
                    return item;
                });

                pontos.sort(function (a, b) {
                    if (a.data !== b.data) return a.data < b.data ? -1 : 1;
                    return Number(a.guia) - Number(b.guia);
                });

                if (pontos.length === 0) {
                    numTracesPrincipal = 0;
                    Plotly.react(el, [], layoutBase({
                        annotations: [{ text: "Sem guias para este equipamento no período selecionado", showarrow: false, font: { color: TEXTO_SUAVE, size: 13 } }],
                        xaxis: { visible: false }, yaxis: { visible: false }
                    }), cfgPlot);
                    vincularEventosGraficoPrincipal(el);
                    return;
                }

                var somaUnit = 0, nUnitPos = 0, maxY = 0;
                for (var sIdx = 0; sIdx < pontos.length; sIdx++) {
                    if (pontos[sIdx].autorUnit > 0) {
                        somaUnit += pontos[sIdx].autorUnit;
                        nUnitPos++;
                    }
                    if (pontos[sIdx].autorUnit > maxY) maxY = pontos[sIdx].autorUnit;
                }
                var mediaEq = nUnitPos > 0 ? (somaUnit / nUnitPos) : 0;
                var mediaEqBr = brl(mediaEq);
                var nPrestBase = equipAtivo.prestSet ? Object.keys(equipAtivo.prestSet).length : 0;
                var mediaGeralEq = null;
                if (temFiltroPrest && nPrestBase > 1) {
                    var fonteTodosP = (state.selEquip === null && guiaUnica !== null) ? dados : arrEquipTodosPrest;
                    mediaGeralEq = calcularMediaPorGuiaEquip(fonteTodosP, equipAtivo.norm);
                    if (mediaGeralEq !== null && mediaGeralEq > maxY) maxY = mediaGeralEq;
                }
                var mediaGeralBr = mediaGeralEq !== null ? brl(mediaGeralEq) : "";
                var rotHoverMediaEq = temFiltroPrest
                    ? "Média no(s) prestador(es) filtrado(s)"
                    : "Média do equipamento no período";

                var xVals = [], xTexts = [], yVals = [], customAll = [];
                var xNorm = [], yNorm = [], customNorm = [], szNorm = [], lineWightNorm = [];
                var xAlert = [], yAlert = [], customAlert = [], szAlert = [];
                var guiaDestaque = state.selGuiaClick !== null ? state.selGuiaClick : guiaUnica;

                for (var p = 0; p < pontos.length; p++) {
                    var pt = pontos[p];
                    var xCat = "#" + pt.guia;
                    var dtCurta = pt.data ? fmtDataBr(pt.data).slice(0, 5) + "/" + pt.data.slice(2, 4) : "";
                    xVals.push(xCat);
                    xTexts.push(pontos.length <= 18 && dtCurta ? (pt.guia + "<br>" + dtCurta) : String(pt.guia));
                    yVals.push(pt.autorUnit);

                    var isGuiaSel = guiaDestaque !== null && Number(pt.guia) === Number(guiaDestaque);
                    var emAlerta = pt.maxScore >= 2;
                    var gMetaEq = guiaMetaMap[pt.guia];
                    var prestTxt = resumirChaves(pt.prestMap, 2) || (gMetaEq ? resumirChaves(gMetaEq.prestMap, 2) : "");
                    var revTxt = resumirChaves(pt.revMap, 2);
                    if (!revTxt && gMetaEq) {
                        var revGuia = resumirChaves(gMetaEq.revMap, 2);
                        if (revGuia) revTxt = revGuia + " (na guia)";
                    }
                    var nivelTxt = resumirChaves(pt.nivelMap, 2);

                    var cRow = [
                        pt.guia,
                        fmtDataBr(pt.data),
                        brl(pt.autorUnit),
                        nBr(pt.qtd),
                        pt.solic !== null && pt.solic !== undefined ? brl(pt.solic) : "—",
                        pt.kmax !== null && pt.kmax !== undefined ? brl(pt.kmax) : "—",
                        emAlerta ? ("Em alerta · " + pt.maxScore + " crit.") : "Normal",
                        emAlerta,
                        prestTxt,
                        revTxt,
                        nivelTxt,
                        mediaEqBr,
                        rotHoverMediaEq,
                        mediaGeralBr
                    ];
                    customAll.push(cRow);

                    if (emAlerta) {
                        xAlert.push(xCat);
                        yAlert.push(pt.autorUnit);
                        customAlert.push(cRow);
                        szAlert.push(isGuiaSel ? 13 : (pontos.length <= 2 ? 11 : 8.5));
                    } else {
                        xNorm.push(xCat);
                        yNorm.push(pt.autorUnit);
                        customNorm.push(cRow);
                        szNorm.push(isGuiaSel ? 13 : (pontos.length <= 2 ? 10 : 7.5));
                        lineWightNorm.push(isGuiaSel ? 3 : 1.8);
                    }
                }

                // Histórico curto (até 3 guias): uma linha do tempo com 1 ponto solto não diz nada.
                // Troca por uma comparação direta em barras horizontais: guia(s) x médias de referência.
                if (pontos.length <= 3) {
                    var refComp = null, rotRefComp = "";
                    if (mediaGeralEq !== null) {
                        refComp = mediaGeralEq;
                        rotRefComp = "média de todos os prestadores";
                    } else if (pontos.length > 1) {
                        refComp = mediaEq;
                        rotRefComp = temFiltroPrest ? "média no prestador filtrado" : "média do equipamento no período";
                    }
                    var textoComp = function (v) {
                        if (refComp === null || !(refComp > 0)) return brl(v);
                        var d = 100 * (v - refComp) / refComp;
                        if (Math.abs(d) < 0.05) return brl(v) + "  ·  igual à média";
                        return brl(v) + "  ·  " + (d > 0 ? "+" : "−") + pct(Math.abs(d)) + " vs. média";
                    };

                    var catC = [];
                    var cN = { x: [], y: [], t: [], c: [] }, cA = { x: [], y: [], t: [], c: [] };
                    var maxC = 0;
                    for (var pc = 0; pc < pontos.length; pc++) {
                        var ptc = pontos[pc];
                        var rotC = "Guia " + ptc.guia + (ptc.data ? "<br><span style='font-size:10px'>" + fmtDataBr(ptc.data) + "</span>" : "");
                        catC.push(rotC);
                        var alvoC = ptc.maxScore >= 2 ? cA : cN;
                        alvoC.x.push(ptc.autorUnit);
                        alvoC.y.push(rotC);
                        alvoC.t.push(textoComp(ptc.autorUnit));
                        alvoC.c.push(customAll[pc]);
                        if (ptc.autorUnit > maxC) maxC = ptc.autorUnit;
                    }
                    var rotMedC = temFiltroPrest ? "Média no prestador filtrado" : "Média do equipamento no período";
                    var trMedC = { x: [], y: [], t: [], c: [] };
                    if (pontos.length > 1) {
                        catC.push(rotMedC);
                        trMedC = { x: [mediaEq], y: [rotMedC], t: [brl(mediaEq)], c: [customAll[0]] };
                        if (mediaEq > maxC) maxC = mediaEq;
                    }
                    var trGerC = { x: [], y: [], t: [], c: [] };
                    if (mediaGeralEq !== null) {
                        var rotGerC = "Média de todos os prestadores";
                        catC.push(rotGerC);
                        trGerC = { x: [mediaGeralEq], y: [rotGerC], t: [brl(mediaGeralEq)], c: [customAll[0]] };
                        if (mediaGeralEq > maxC) maxC = mediaGeralEq;
                    }

                    var barraC = function (dadosC, nome, cor) {
                        return {
                            type: "bar", orientation: "h",
                            x: dadosC.x, y: dadosC.y, text: dadosC.t, customdata: dadosC.c,
                            name: nome, width: 0.52,
                            textposition: "outside", cliponaxis: false,
                            textfont: { color: TEXTO, size: 12 },
                            marker: { color: cor, line: { color: "#FFFFFF", width: 1 } },
                            hoverinfo: "none"
                        };
                    };
                    var tracesC = [
                        { type: "bar", orientation: "h", x: [], y: [], name: "base", showlegend: false, hoverinfo: "skip" },
                        barraC(cN, "Guia normal", "#015685"),
                        barraC(cA, "Guia em alerta", "#E63946"),
                        barraC(trMedC, rotMedC, "#4AB8E8"),
                        barraC(trGerC, "Média de todos os prestadores", "#94A3B8")
                    ];

                    var avisosC = [];
                    avisosC.push("histórico curto (" + pontos.length + (pontos.length === 1 ? " guia" : " guias") + ")");
                    if (temFiltroPrest && nPrestBase <= 1) avisosC.push("equipamento registrado em um único prestador");
                    var deltaHtmlC = "";
                    if (pontos.length === 1 && refComp !== null && refComp > 0) {
                        var dC = 100 * (pontos[0].autorUnit - refComp) / refComp;
                        var clsC = dC > 5 ? "up" : (dC < -5 ? "down" : "eq");
                        deltaHtmlC = ' <span class="co-delta ' + clsC + '">' +
                            (Math.abs(dC) < 0.5 ? "Em linha com a " + esc(rotRefComp)
                                : (pct(Math.abs(dC)) + (dC > 0 ? " acima" : " abaixo") + " da " + esc(rotRefComp))) + "</span>";
                    }
                    elTitle.innerHTML =
                        'Monitoramento de equipamentos autorizados' +
                        '<span class="co-card-sub"><b>Equipamento: ' + esc(codExib) + '</b>' +
                        (descExib ? " — " + esc(descExib) : "") +
                        " · valor unitário da guia vs. médias de referência" + deltaHtmlC +
                        " · " + esc(avisosC.join(" · ")) + " · clique na guia para filtrar" + "</span>";

                    var tksC = ticksBrl(maxC * 1.05);
                    var layC = layoutBase({
                        showlegend: false,
                        dragmode: false,
                        hovermode: "closest",
                        barmode: "overlay",
                        margin: { l: 10, r: 24, t: 16, b: 44 },
                        xaxis: {
                            title: { text: "Valor unitário autorizado (R$)", font: { color: TEXTO_SUAVE, size: 11 }, standoff: 6 },
                            tickvals: tksC.tickvals,
                            ticktext: tksC.ticktext,
                            range: [0, maxC * 1.42],
                            gridcolor: GRADE,
                            zeroline: false,
                            tickfont: { color: TEXTO_SUAVE, size: 11 }
                        },
                        yaxis: {
                            type: "category",
                            categoryorder: "array",
                            categoryarray: catC,
                            autorange: "reversed",
                            automargin: true,
                            showgrid: false,
                            ticksuffix: "  ",
                            tickfont: { color: TEXTO, size: 11.5 }
                        }
                    });
                    numTracesPrincipal = tracesC.length;
                    Plotly.react(el, tracesC, layC, cfgPrincipal);
                    vincularEventosGraficoPrincipal(el);
                    return;
                }
                var histCurto = pontos.length <= 2;
                var COR_LINHA_EQ = "#111827";
                var COR_NORMAL = "#015685";
                var COR_ALERTA = "#E63946";
                var COR_MEDIA_EQ = "#D62828";
                var COR_MEDIA_GERAL = "#334155";

                var trBaseLinha = {
                    type: "scatter",
                    mode: histCurto ? "none" : "lines",
                    x: xVals,
                    y: yVals,
                    name: "Trajetória",
                    showlegend: false,
                    hoverinfo: "skip",
                    line: { color: COR_LINHA_EQ, width: 2.2 }
                };

                var trNormal = {
                    type: "scatter",
                    mode: "markers",
                    x: xNorm,
                    y: yNorm,
                    name: "Guias normais (" + xNorm.length + ")",
                    marker: {
                        size: szNorm,
                        color: COR_NORMAL,
                        line: { color: "#FFFFFF", width: lineWightNorm }
                    },
                    customdata: customNorm,
                    hoverinfo: "none"
                };

                var trAlerta = {
                    type: "scatter",
                    mode: "markers",
                    x: xAlert,
                    y: yAlert,
                    name: "Guias em alerta (" + xAlert.length + ")",
                    marker: {
                        size: szAlert,
                        color: COR_ALERTA,
                        symbol: "circle",
                        line: { color: "#FFFFFF", width: 2 }
                    },
                    customdata: customAlert,
                    hoverinfo: "none"
                };

                var nomeLegendaMedia = temFiltroPrest
                    ? ("Média no prestador filtrado (" + mediaEqBr + ")")
                    : ("Média desses valores (" + mediaEqBr + ")");

                var trMedia = {
                    type: "scatter",
                    mode: "lines",
                    x: xVals,
                    y: xVals.map(function () { return mediaEq; }),
                    name: nomeLegendaMedia,
                    line: { color: COR_MEDIA_EQ, width: 2.2, dash: "dash" },
                    customdata: customAll,
                    hoverinfo: "none"
                };

                var tksEq = ticksBrl(Math.max(maxY, mediaEq) * 1.14);
                var shapesEq = [{
                    type: "line",
                    xref: "paper", x0: 0, x1: 1,
                    yref: "y", y0: mediaEq, y1: mediaEq,
                    line: { color: COR_MEDIA_EQ, width: 1.6, dash: "dash" }
                }];
                var tracesEq = [trBaseLinha, trNormal, trAlerta, trMedia];

                if (temFiltroPrest && mediaGeralEq !== null && nPrestBase > 1) {
                    shapesEq.push({
                        type: "line",
                        xref: "paper", x0: 0, x1: 1,
                        yref: "y", y0: mediaGeralEq, y1: mediaGeralEq,
                        line: { color: COR_MEDIA_GERAL, width: 1.5, dash: "dot" }
                    });
                    tracesEq.push({
                        type: "scatter",
                        mode: "lines",
                        x: xVals,
                        y: xVals.map(function () { return mediaGeralEq; }),
                        name: "Média todos os prestadores (" + mediaGeralBr + ")",
                        line: { color: COR_MEDIA_GERAL, width: 2, dash: "dot" },
                        customdata: customAll,
                        hoverinfo: "none"
                    });
                }

                var notasAvisos = [];
                if (histCurto) {
                    notasAvisos.push("Histórico curto (" + pontos.length + (pontos.length === 1 ? " guia" : " guias") + ")");
                }
                if (temFiltroPrest && nPrestBase <= 1) {
                    notasAvisos.push("Equipamento registrado em um único prestador");
                }
                var annotsEq = [];
                if (notasAvisos.length > 0) {
                    annotsEq.push({
                        xref: "paper", x: 0.99, yref: "paper", y: 0.96,
                        text: notasAvisos.join(" · "),
                        showarrow: false,
                        xanchor: "right", yanchor: "top",
                        bgcolor: "rgba(243, 249, 255, 0.92)",
                        bordercolor: "rgba(1, 86, 133, 0.22)",
                        borderpad: 5,
                        font: { color: TEXTO_SUAVE, size: 11 }
                    });
                }

                var layEq = layoutBase({
                    showlegend: true,
                    legend: { orientation: "h", x: 0, y: 1.13, font: { color: TEXTO, size: 11.5 }, bgcolor: "rgba(0,0,0,0)" },
                    dragmode: zoomAtivo ? "pan" : false,
                    hovermode: "closest",
                    margin: { l: 58, r: 24, t: 30, b: pontos.length > 18 ? 52 : 42 },
                    xaxis: {
                        type: "category",
                        categoryorder: "array",
                        categoryarray: xVals,
                        tickvals: xVals,
                        ticktext: xTexts,
                        tickangle: pontos.length > 18 ? -45 : 0,
                        showgrid: true,
                        gridcolor: "rgba(1, 86, 133, 0.06)",
                        linecolor: GRADE,
                        tickfont: { color: TEXTO_SUAVE, size: 10.5 }
                    },
                    yaxis: {
                        title: { text: "Valor unitário (R$)", font: { color: TEXTO_SUAVE, size: 11 }, standoff: 8 },
                        automargin: true,
                        tickvals: tksEq.tickvals,
                        ticktext: tksEq.ticktext,
                        rangemode: "tozero",
                        gridcolor: GRADE,
                        zeroline: false,
                        tickfont: { color: TEXTO_SUAVE, size: 11 }
                    },
                    shapes: shapesEq,
                    annotations: annotsEq
                });

                numTracesPrincipal = tracesEq.length;
                Plotly.react(el, tracesEq, layEq, cfgPrincipal);
                vincularEventosGraficoPrincipal(el);
                return;
            }

            // Modo 2: Guia única selecionada com múltiplos equipamentos -> Compara cada equipamento da guia com sua média histórica
            if (guiaUnica !== null && arrAll.length > 0) {
                modoGraficoPrincipal = "guia";
                el.classList.add("custom-hover-ativo");
                var dtGuia = arrAll[0].data ? fmtDataBr(arrAll[0].data) : "";
                elTitle.innerHTML =
                    'Monitoramento de equipamentos da Guia ' + esc(guiaUnica) +
                    '<span class="co-card-sub">' + (dtGuia ? "Autorizada em " + esc(dtGuia) + " · " : "") +
                    nBr(arrAll.length) + (arrAll.length === 1 ? " item" : " itens") +
                    " · valor na guia vs. média histórica de cada equipamento · clique num item para abrir seu histórico" + hintZoom + "</span>";

                var xG = [], xTextG = [], yAutorG = [], yMediaG = [], customG = [];
                var xGNorm = [], yGNorm = [], customGNorm = [];
                var xGAlert = [], yGAlert = [], customGAlert = [];
                var maxYG = 0;
                var gMetaUnica = guiaMetaMap[guiaUnica];

                for (var gIdx = 0; gIdx < arrAll.length; gIdx++) {
                    var rg = arrAll[gIdx];
                    var codG = rg.estr || ("Item " + (gIdx + 1));
                    var eqRef = rg.estrNorm && equipMap[rg.estrNorm] ? equipMap[rg.estrNorm] : null;
                    var medHist = eqRef ? eqRef.mediaUnit : (rg.autor || 0);
                    var autorU = rg.autor !== null && rg.autor !== undefined ? rg.autor : 0;
                    var descCurtaG = (rg.desc || "").slice(0, 22) + ((rg.desc || "").length > 22 ? "…" : "");
                    var xId = (gIdx + 1) + ". " + codG;

                    xG.push(xId);
                    xTextG.push(codG + (descCurtaG ? "<br>" + descCurtaG : ""));
                    yAutorG.push(autorU);
                    yMediaG.push(medHist);
                    if (autorU > maxYG) maxYG = autorU;
                    if (medHist > maxYG) maxYG = medHist;

                    var isAlertG = (rg.score || 0) >= 2;
                    var prestItemG = rg.prestador || (gMetaUnica ? resumirChaves(gMetaUnica.prestMap, 2) : "");
                    var revItemG = rg.revertidoPor || "";
                    if (!revItemG && gMetaUnica) {
                        var revG = resumirChaves(gMetaUnica.revMap, 2);
                        if (revG) revItemG = revG + " (na guia)";
                    }
                    var nivelItemG = fmtNivel(rg.nivel);

                    var cItemG = [
                        rg.guia,
                        codG,
                        brl(autorU),
                        nBr(rg.qtd || 1),
                        rg.solic !== null && rg.solic !== undefined ? brl(rg.solic) : "—",
                        brl(medHist),
                        rg.estrNorm || "",
                        isAlertG ? ("Em alerta · " + rg.score + " crit.") : "Normal",
                        isAlertG,
                        prestItemG,
                        revItemG,
                        nivelItemG,
                        rg.desc || ""
                    ];
                    customG.push(cItemG);

                    if (isAlertG) {
                        xGAlert.push(xId);
                        yGAlert.push(autorU);
                        customGAlert.push(cItemG);
                    } else {
                        xGNorm.push(xId);
                        yGNorm.push(autorU);
                        customGNorm.push(cItemG);
                    }
                }

                var trGuiaLinha = {
                    type: "scatter",
                    mode: "none", // itens diferentes da mesma guia não formam uma série: sem linha ligando-os
                    x: xG,
                    y: yAutorG,
                    showlegend: false,
                    hoverinfo: "skip",
                    line: { color: "#111827", width: 2.2 }
                };
                var trGuiaNorm = {
                    type: "scatter",
                    mode: "markers",
                    x: xGNorm,
                    y: yGNorm,
                    name: "Normal na guia (" + xGNorm.length + ")",
                    marker: { size: 10, color: "#015685", line: { color: "#FFFFFF", width: 2 } },
                    customdata: customGNorm,
                    hoverinfo: "none"
                };
                var trGuiaAlert = {
                    type: "scatter",
                    mode: "markers",
                    x: xGAlert,
                    y: yGAlert,
                    name: "Em alerta na guia (" + xGAlert.length + ")",
                    marker: { size: 11, color: "#E63946", line: { color: "#FFFFFF", width: 2 } },
                    customdata: customGAlert,
                    hoverinfo: "none"
                };
                var trGuiaMedia = {
                    type: "scatter",
                    mode: "markers",
                    x: xG,
                    y: yMediaG,
                    name: "Média histórica do equipamento",
                    marker: { size: 11, symbol: "line-ew-open", color: "#D62828", line: { color: "#D62828", width: 3 } },
                    customdata: customG,
                    hoverinfo: "none"
                };

                var tksG = ticksBrl(maxYG * 1.15);
                var layG = layoutBase({
                    showlegend: true,
                    legend: { orientation: "h", x: 0, y: 1.13, font: { color: TEXTO, size: 11.5 }, bgcolor: "rgba(0,0,0,0)" },
                    dragmode: zoomAtivo ? "pan" : false,
                    hovermode: "closest",
                    margin: { l: 58, r: 24, t: 30, b: 48 },
                    xaxis: {
                        type: "category",
                        categoryorder: "array",
                        categoryarray: xG,
                        tickvals: xG,
                        ticktext: xTextG,
                        showgrid: true,
                        gridcolor: "rgba(1, 86, 133, 0.06)",
                        linecolor: GRADE,
                        tickfont: { color: TEXTO_SUAVE, size: 10.5 }
                    },
                    yaxis: {
                        title: { text: "Valor unitário (R$)", font: { color: TEXTO_SUAVE, size: 11 }, standoff: 8 },
                        automargin: true,
                        tickvals: tksG.tickvals,
                        ticktext: tksG.ticktext,
                        rangemode: "tozero",
                        gridcolor: GRADE,
                        zeroline: false,
                        tickfont: { color: TEXTO_SUAVE, size: 11 }
                    }
                });

                var tracesG = [trGuiaLinha, trGuiaNorm, trGuiaAlert, trGuiaMedia];
                numTracesPrincipal = tracesG.length;
                Plotly.react(el, tracesG, layG, cfgPrincipal);
                vincularEventosGraficoPrincipal(el);
                return;
            }

            // Modo P: Prestador filtrado (sem equipamento/guia única) -> Painel adaptativo do prestador (3 visões)
            // 1) "mes": Evolução mensal em linha do tempo contínua (barras arredondadas regular/revisão + linha de guias + média mensal)
            // 2) "equip": Top 10 equipamentos OPME do prestador vs. preço unitário médio da rede (drill-down em 1 clique)
            // 3) "guias": Top 10 maiores guias do prestador (drill-down em 1 clique)
            var ksPrestMon = Object.keys(state.selPrestadores);
            if (ksPrestMon.length > 0) {
                modoGraficoPrincipal = "prest";
                el.classList.add("custom-hover-ativo");
                var nomesPrest = ksPrestMon.map(rotuloCurtoPrest);
                var multiPrest = nomesPrest.length > 1;
                var nomesPrestTxt = nomesPrest.length === 1
                    ? nomesPrest[0]
                    : (nomesPrest.length === 2 ? nomesPrest.join(" | ") : (nomesPrest.length + " prestadores selecionados"));
                var temSelMesP = Object.keys(state.selMeses).length > 0;

                var aggP = {};
                var totV = 0, totGuiasSet = {}, totG = 0, temCodEquipP = false;
                for (var ip = 0; ip < arrMes.length; ip++) {
                    var rp = arrMes[ip];
                    if (rp.estrNorm) temCodEquipP = true;
                    if (!rp.mes) continue;
                    var bp = aggP[rp.mes];
                    if (!bp) {
                        bp = { valor: 0, valorRev: 0, itens: 0, itensRev: 0, excesso: 0, guias: {}, nGuias: 0, guiasRev: {}, nGuiasRev: 0 };
                        aggP[rp.mes] = bp;
                    }
                    bp.valor += rp.totalAutor;
                    bp.itens += 1;
                    if (!bp.guias[rp.guia]) { bp.guias[rp.guia] = true; bp.nGuias += 1; }
                    if ((rp.score || 0) >= 2) {
                        bp.valorRev += rp.totalAutor;
                        bp.itensRev += 1;
                        bp.excesso += rp.excesso || 0;
                        if (!bp.guiasRev[rp.guia]) { bp.guiasRev[rp.guia] = true; bp.nGuiasRev += 1; }
                    }
                    if (!temSelMesP || state.selMeses[rp.mes]) {
                        totV += rp.totalAutor;
                        if (!totGuiasSet[rp.guia]) { totGuiasSet[rp.guia] = true; totG += 1; }
                    }
                }

                var aggRede = {};
                var fonteRede = arrMesTodosPrest || [];
                var totRedeV = 0, totRedeGuiasSet = {}, totRedeG = 0;
                for (var ir = 0; ir < fonteRede.length; ir++) {
                    var rr = fonteRede[ir];
                    if (!rr.mes) continue;
                    var br = aggRede[rr.mes];
                    if (!br) { br = { valor: 0, guias: {}, nGuias: 0 }; aggRede[rr.mes] = br; }
                    br.valor += rr.totalAutor;
                    if (!br.guias[rr.guia]) { br.guias[rr.guia] = true; br.nGuias += 1; }
                    if (!temSelMesP || state.selMeses[rr.mes]) {
                        totRedeV += rr.totalAutor;
                        if (!totRedeGuiasSet[rr.guia]) { totRedeGuiasSet[rr.guia] = true; totRedeG += 1; }
                    }
                }

                var mesesAtivosP = Object.keys(aggP).sort();
                if (mesesAtivosP.length === 0 && arrAll.length === 0) {
                    elTitle.innerHTML = 'Raio-X do prestador<span class="co-card-sub"><b>' + esc(nomesPrestTxt) + "</b></span>";
                    numTracesPrincipal = 0;
                    Plotly.react(el, [], layoutBase({
                        annotations: [{ text: "Sem guias para este prestador no período selecionado", showarrow: false, font: { color: TEXTO_SUAVE, size: 13 } }],
                        xaxis: { visible: false }, yaxis: { visible: false }
                    }), cfgPlot);
                    vincularEventosGraficoPrincipal(el);
                    return;
                }

                if (elSegPrest) elSegPrest.style.display = "inline-flex";
                var subModoAuto = mesesAtivosP.length >= 4 ? "mes" : (temCodEquipP ? "equip" : "guias");
                var subModo = state.subModoPrestManual || subModoAuto;
                state.subModoPrestAtivo = subModo;
                for (var sbP = 0; sbP < segPrestBtns.length; sbP++) {
                    segPrestBtns[sbP].classList.toggle("active", segPrestBtns[sbP].getAttribute("data-sub") === subModo);
                }

                // Pílula comparativa do ticket médio por guia frente à rede
                var tkPerP = totG > 0 ? totV / totG : null;
                var tkPerR = totRedeG > 0 ? totRedeV / totRedeG : null;
                var pillP = "";
                if (tkPerP !== null && tkPerR) {
                    var difPer = 100 * (tkPerP - tkPerR) / tkPerR;
                    var clsPer = difPer > 5 ? "up" : (difPer < -5 ? "down" : "eq");
                    var txtPer = Math.abs(difPer) < 0.5
                        ? "em linha com a média da rede"
                        : (pct(Math.abs(difPer)) + (difPer > 0 ? " acima" : " abaixo") + " da rede (" + brlCurto(tkPerR) + ")");
                    pillP = ' <span class="co-delta ' + clsPer + '">Ticket ' + esc(brlCurto(tkPerP)) + "/guia · " + esc(txtPer) + "</span>";
                }

                var COR_OK_P = AZUL, COR_REV_P = "#E63946", COR_GUIAS_P = "#E07B00";

                // Sub-visão 2: Top 10 equipamentos OPME do prestador comparados ao preço unitário médio da rede
                if (subModo === "equip") {
                    var redeEqMap = {};
                    var fonteRedeEq = arrEquipTodosPrest || [];
                    for (var ire = 0; ire < fonteRedeEq.length; ire++) {
                        var rre = fonteRedeEq[ire];
                        if (!rre.estrNorm) continue;
                        var bre = redeEqMap[rre.estrNorm];
                        if (!bre) {
                            bre = { somaPos: 0, qtdPos: 0, prestSet: {} };
                            redeEqMap[rre.estrNorm] = bre;
                        }
                        if (rre.prestKey && rre.prestKey !== SEM_PREST) bre.prestSet[rre.prestKey] = true;
                        if (rre.autor !== null && rre.autor !== undefined && rre.autor > 0) {
                            var qRe = rre.qtd || 1;
                            bre.somaPos += rre.autor * qRe;
                            bre.qtdPos += qRe;
                        }
                    }

                    var eqPrestMap = {};
                    for (var iep = 0; iep < arrAll.length; iep++) {
                        var rep = arrAll[iep];
                        var ek = rep.estrNorm || "__sem_cod__";
                        var bep = eqPrestMap[ek];
                        if (!bep) {
                            var catRef = rep.estrNorm && equipMap[rep.estrNorm] ? equipMap[rep.estrNorm] : null;
                            bep = {
                                key: ek,
                                norm: rep.estrNorm || "",
                                cod: catRef ? catRef.cod : (rep.estr || "Sem código"),
                                desc: (catRef && catRef.desc) ? catRef.desc : (rep.desc || "Itens sem código estruturado"),
                                valor: 0,
                                valorRev: 0,
                                excesso: 0,
                                qtd: 0,
                                somaPos: 0,
                                qtdPos: 0,
                                itens: 0,
                                itensRev: 0,
                                guias: {},
                                nGuias: 0
                            };
                            eqPrestMap[ek] = bep;
                        }
                        var qEp = rep.qtd || 1;
                        bep.valor += rep.totalAutor;
                        bep.qtd += qEp;
                        bep.itens += 1;
                        if (!bep.guias[rep.guia]) { bep.guias[rep.guia] = true; bep.nGuias += 1; }
                        if (rep.autor !== null && rep.autor !== undefined && rep.autor > 0) {
                            bep.somaPos += rep.autor * qEp;
                            bep.qtdPos += qEp;
                        }
                        if ((rep.score || 0) >= 2) {
                            bep.valorRev += rep.totalAutor;
                            bep.itensRev += 1;
                            bep.excesso += rep.excesso || 0;
                        }
                    }

                    var listaEqP = Object.keys(eqPrestMap).map(function (k) { return eqPrestMap[k]; });
                    listaEqP.sort(function (a, b) { return b.valor - a.valor || b.itens - a.itens; });
                    var topEqP = listaEqP.slice(0, 10);

                    var notaAutoEq = (!state.subModoPrestManual && mesesAtivosP.length < 4)
                        ? (" · histórico concentrado em " + mesesAtivosP.length + (mesesAtivosP.length === 1 ? " mês" : " meses"))
                        : "";
                    elTitle.innerHTML =
                        'Raio-X do prestador · Principais equipamentos' +
                        '<span class="co-card-sub"><b>' + esc(nomesPrestTxt) + '</b>' + pillP + notaAutoEq +
                        ' · clique num equipamento para abrir sua curva histórica' + hintZoom + '</span>';

                    if (topEqP.length === 0) {
                        numTracesPrincipal = 0;
                        Plotly.react(el, [], layoutBase({
                            annotations: [{ text: "Sem equipamentos neste recorte", showarrow: false, font: { color: TEXTO_SUAVE, size: 13 } }],
                            xaxis: { visible: false }, yaxis: { visible: false }
                        }), cfgPlot);
                        vincularEventosGraficoPrincipal(el);
                        return;
                    }

                    var yCatsEq = [], xOkEq = [], xRevEq = [], xTotEq = [], txtForaEq = [], customEqP = [];
                    var maxValEqP = 0, totItensRevTopEq = 0;
                    for (var te = 0; te < topEqP.length; te++) {
                        var itEq = topEqP[te];
                        var descCurtaEq = (itEq.desc || "").trim();
                        if (descCurtaEq.length > 34) descCurtaEq = descCurtaEq.slice(0, 32) + "…";
                        var yLblEq = itEq.norm
                            ? (itEq.cod + (descCurtaEq ? " — " + descCurtaEq : ""))
                            : "Sem código — " + (descCurtaEq || "Diversos");
                        // Garante unicidade de categoria Y
                        if (yCatsEq.indexOf(yLblEq) !== -1) yLblEq = (te + 1) + ". " + yLblEq;

                        var unitP = itEq.qtdPos > 0 ? (itEq.somaPos / itEq.qtdPos) : null;
                        var refRede = itEq.norm ? redeEqMap[itEq.norm] : null;
                        var nPrestRede = refRede ? Object.keys(refRede.prestSet).length : 0;
                        var unitR = (refRede && refRede.qtdPos > 0) ? (refRede.somaPos / refRede.qtdPos) : null;
                        var soNeste = !!(itEq.norm && nPrestRede <= 1);
                        var difU = (!soNeste && unitP !== null && unitR && unitR > 0) ? (100 * (unitP - unitR) / unitR) : null;

                        var compTxt = "";
                        if (itEq.norm && unitP !== null) {
                            if (soNeste) {
                                compTxt = " · un. " + brlCurto(unitP) + " (exclusivo)";
                            } else if (difU !== null) {
                                compTxt = " · un. " + brlCurto(unitP) + (Math.abs(difU) < 0.5
                                    ? " (em linha c/ rede)"
                                    : (" (" + (difU > 0 ? "+" : "−") + pct(Math.abs(difU)) + " vs. rede)"));
                            } else {
                                compTxt = " · un. " + brlCurto(unitP);
                            }
                        } else {
                            compTxt = " · " + nBr(itEq.itens) + (itEq.itens === 1 ? " item" : " itens");
                        }

                        yCatsEq.push(yLblEq);
                        xOkEq.push(Math.max(0, itEq.valor - itEq.valorRev));
                        xRevEq.push(itEq.valorRev);
                        xTotEq.push(itEq.valor);
                        txtForaEq.push("  " + brlCurto(itEq.valor) + compTxt);
                        if (itEq.valor > maxValEqP) maxValEqP = itEq.valor;
                        totItensRevTopEq += itEq.itensRev;

                        customEqP.push([
                            itEq.cod,
                            itEq.desc,
                            brl(itEq.valor),
                            nBr(itEq.qtd),
                            nBr(itEq.nGuias),
                            unitP !== null ? brl(unitP) : "—",
                            unitR !== null ? brl(unitR) : "—",
                            difU,
                            itEq.itensRev,
                            brl(itEq.valorRev),
                            brl(itEq.excesso),
                            itEq.norm,
                            soNeste,
                            multiPrest
                        ]);
                    }

                    var xTopMaxEq = maxValEqP > 0 ? maxValEqP : 1;
                    var tksEqP = ticksBrl(xTopMaxEq * 1.1);
                    var largHBarEq = topEqP.length <= 2 ? 0.36 : (topEqP.length <= 5 ? 0.50 : 0.64);
                    var tracesEqP = [
                        {
                            type: "bar", orientation: "h",
                            x: xOkEq, y: yCatsEq, width: largHBarEq,
                            name: "Valor sem alerta",
                            marker: { color: COR_OK_P, cornerradius: 4 },
                            customdata: customEqP, hoverinfo: "none"
                        },
                        {
                            type: "bar", orientation: "h",
                            x: xRevEq, y: yCatsEq, width: largHBarEq,
                            name: "Valor em itens p/ revisão" + (totItensRevTopEq > 0 ? (" (" + nBr(totItensRevTopEq) + ")") : ""),
                            marker: { color: COR_REV_P, cornerradius: 4 },
                            customdata: customEqP, hoverinfo: "none"
                        },
                        {
                            type: "scatter", mode: "text",
                            x: xTotEq, y: yCatsEq, text: txtForaEq,
                            textposition: "middle right", cliponaxis: false,
                            textfont: { color: TEXTO, size: 11.2 },
                            showlegend: false, hoverinfo: "skip"
                        }
                    ];

                    var layEqP = layoutBase({
                        showlegend: true,
                        legend: { orientation: "h", x: 0, y: 1.13, font: { color: TEXTO, size: 11.5 }, bgcolor: "rgba(0,0,0,0)" },
                        barmode: "stack",
                        dragmode: zoomAtivo ? "pan" : false,
                        hovermode: "y",
                        margin: { l: 12, r: 24, t: 28, b: 36 },
                        xaxis: {
                            title: { text: "Valor autorizado total no recorte (R$)", font: { color: TEXTO_SUAVE, size: 11 }, standoff: 6 },
                            tickvals: tksEqP.tickvals,
                            ticktext: tksEqP.ticktext,
                            range: [0, xTopMaxEq * 1.46],
                            gridcolor: GRADE,
                            zeroline: false,
                            tickfont: { color: TEXTO_SUAVE, size: 11 }
                        },
                        yaxis: {
                            type: "category",
                            categoryorder: "array",
                            categoryarray: yCatsEq,
                            autorange: "reversed",
                            automargin: true,
                            showgrid: false,
                            ticksuffix: "  ",
                            tickfont: { color: TEXTO, size: 11.2 }
                        }
                    });
                    numTracesPrincipal = tracesEqP.length;
                    Plotly.react(el, tracesEqP, layEqP, cfgPrincipal);
                    vincularEventosGraficoPrincipal(el);
                    return;
                }

                // Sub-visão 3: Top 10 maiores guias do prestador
                if (subModo === "guias") {
                    var guiaPrestMap = {};
                    for (var igp = 0; igp < arrAll.length; igp++) {
                        var rgp = arrAll[igp];
                        var gkP = String(rgp.guia);
                        var bgp = guiaPrestMap[gkP];
                        if (!bgp) {
                            bgp = { guia: rgp.guia, data: rgp.data || "", valor: 0, valorRev: 0, excesso: 0, itens: 0, itensRev: 0, prestMap: {}, revMap: {}, nivelMap: {} };
                            guiaPrestMap[gkP] = bgp;
                        } else if (rgp.data && (!bgp.data || rgp.data < bgp.data)) {
                            bgp.data = rgp.data;
                        }
                        bgp.valor += rgp.totalAutor;
                        bgp.itens += 1;
                        if (rgp.prestador) bgp.prestMap[rgp.prestador] = true;
                        if (rgp.revertidoPor) bgp.revMap[rgp.revertidoPor] = true;
                        if (rgp.nivel) bgp.nivelMap[fmtNivel(rgp.nivel)] = true;
                        if ((rgp.score || 0) >= 2) {
                            bgp.valorRev += rgp.totalAutor;
                            bgp.itensRev += 1;
                            bgp.excesso += rgp.excesso || 0;
                        }
                    }

                    var listaGP = Object.keys(guiaPrestMap).map(function (k) { return guiaPrestMap[k]; });
                    listaGP.sort(function (a, b) { return b.valor - a.valor || b.itens - a.itens; });
                    var topGP = listaGP.slice(0, 10);

                    elTitle.innerHTML =
                        'Raio-X do prestador · Maiores guias' +
                        '<span class="co-card-sub"><b>' + esc(nomesPrestTxt) + '</b>' + pillP +
                        ' · clique numa guia para inspecionar seus equipamentos' + hintZoom + '</span>';

                    var yCatsG = [], xOkG = [], xRevG = [], xTotG = [], txtForaG = [], customGP = [];
                    var maxValGP = 0, totRevTopG = 0;
                    for (var tg = 0; tg < topGP.length; tg++) {
                        var itG = topGP[tg];
                        var dtCurtaG = itG.data ? (fmtDataBr(itG.data).slice(0, 6) + itG.data.slice(2, 4)) : "";
                        var yLblG = "Guia " + itG.guia + (dtCurtaG ? " · " + dtCurtaG : "");
                        var gmRef = guiaMetaMap[itG.guia];
                        var prTxtG = resumirChaves(itG.prestMap, 2) || (gmRef ? resumirChaves(gmRef.prestMap, 2) : "");
                        var rvTxtG = resumirChaves(itG.revMap, 2) || (gmRef ? resumirChaves(gmRef.revMap, 2) : "");
                        var nvTxtG = resumirChaves(itG.nivelMap, 2) || (gmRef ? resumirChaves(gmRef.nivelMap, 2) : "");
                        var detRevG = itG.itensRev > 0 ? (" · " + nBr(itG.itensRev) + " p/ rev.") : "";

                        yCatsG.push(yLblG);
                        xOkG.push(Math.max(0, itG.valor - itG.valorRev));
                        xRevG.push(itG.valorRev);
                        xTotG.push(itG.valor);
                        txtForaG.push("  " + brlCurto(itG.valor) + " · " + nBr(itG.itens) + (itG.itens === 1 ? " item" : " itens") + detRevG);
                        if (itG.valor > maxValGP) maxValGP = itG.valor;
                        totRevTopG += itG.itensRev;

                        customGP.push([
                            itG.guia,
                            fmtDataBr(itG.data),
                            brl(itG.valor),
                            nBr(itG.itens),
                            itG.itensRev,
                            brl(itG.valorRev),
                            brl(itG.excesso),
                            prTxtG,
                            rvTxtG,
                            nvTxtG
                        ]);
                    }

                    var xTopMaxG = maxValGP > 0 ? maxValGP : 1;
                    var tksGP = ticksBrl(xTopMaxG * 1.1);
                    var largHBarG = topGP.length <= 2 ? 0.36 : (topGP.length <= 5 ? 0.50 : 0.64);
                    var tracesGP = [
                        {
                            type: "bar", orientation: "h",
                            x: xOkG, y: yCatsG, width: largHBarG,
                            name: "Valor sem alerta",
                            marker: { color: COR_OK_P, cornerradius: 4 },
                            customdata: customGP, hoverinfo: "none"
                        },
                        {
                            type: "bar", orientation: "h",
                            x: xRevG, y: yCatsG, width: largHBarG,
                            name: "Valor em itens p/ revisão" + (totRevTopG > 0 ? (" (" + nBr(totRevTopG) + ")") : ""),
                            marker: { color: COR_REV_P, cornerradius: 4 },
                            customdata: customGP, hoverinfo: "none"
                        },
                        {
                            type: "scatter", mode: "text",
                            x: xTotG, y: yCatsG, text: txtForaG,
                            textposition: "middle right", cliponaxis: false,
                            textfont: { color: TEXTO, size: 11.2 },
                            showlegend: false, hoverinfo: "skip"
                        }
                    ];

                    var layGP = layoutBase({
                        showlegend: true,
                        legend: { orientation: "h", x: 0, y: 1.13, font: { color: TEXTO, size: 11.5 }, bgcolor: "rgba(0,0,0,0)" },
                        barmode: "stack",
                        dragmode: zoomAtivo ? "pan" : false,
                        hovermode: "y",
                        margin: { l: 12, r: 24, t: 28, b: 36 },
                        xaxis: {
                            title: { text: "Valor autorizado na guia (R$)", font: { color: TEXTO_SUAVE, size: 11 }, standoff: 6 },
                            tickvals: tksGP.tickvals,
                            ticktext: tksGP.ticktext,
                            range: [0, xTopMaxG * 1.40],
                            gridcolor: GRADE,
                            zeroline: false,
                            tickfont: { color: TEXTO_SUAVE, size: 11 }
                        },
                        yaxis: {
                            type: "category",
                            categoryorder: "array",
                            categoryarray: yCatsG,
                            autorange: "reversed",
                            automargin: true,
                            showgrid: false,
                            ticksuffix: "  ",
                            tickfont: { color: TEXTO, size: 11.2 }
                        }
                    });
                    numTracesPrincipal = tracesGP.length;
                    Plotly.react(el, tracesGP, layGP, cfgPrincipal);
                    vincularEventosGraficoPrincipal(el);
                    return;
                }

                // Sub-visão 1 ("mes"): Evolução mensal contínua (valor regular + revisão + nº de guias + linha de média)
                elTitle.innerHTML =
                    'Raio-X do prestador · Evolução mensal' +
                    '<span class="co-card-sub"><b>' + esc(nomesPrestTxt) + '</b>' + pillP +
                    " · clique ou arraste nos meses para filtrar" + hintZoom + "</span>";

                var ymIniSeq = mesesAtivosP[0];
                var ymFimSeq = mesesAtivosP[mesesAtivosP.length - 1];
                var mesesSeq = gerarSequenciaMeses(ymIniSeq, ymFimSeq);
                if (mesesSeq.length < 6 && state.dtIni && state.dtFim) {
                    var limIniYm = state.dtIni.slice(0, 7);
                    var limFimYm = state.dtFim.slice(0, 7);
                    var seqFull = gerarSequenciaMeses(limIniYm, limFimYm);
                    if (seqFull.length > mesesSeq.length) {
                        var idxStart = Math.max(0, seqFull.indexOf(ymIniSeq) - 2);
                        var idxEnd = Math.min(seqFull.length - 1, idxStart + 5);
                        if (idxEnd - idxStart < 5) idxStart = Math.max(0, idxEnd - 5);
                        var idxLastAct = seqFull.indexOf(ymFimSeq);
                        if (idxLastAct > idxEnd) idxEnd = idxLastAct;
                        mesesSeq = seqFull.slice(idxStart, idxEnd + 1);
                    }
                }

                var xM = [], rotM = [], yOk = [], yRev = [], yGuiasP = [], corOk = [], corRev = [], bordaOk = [], largBordaOk = [], customP = [];
                var maxBarraP = 0, maxGuiasP = 0, nItensRevP = 0, somaAtivosP = 0, qtdMesesAtivos = 0;
                for (var mp = 0; mp < mesesSeq.length; mp++) {
                    var ymP = mesesSeq[mp];
                    var bM = aggP[ymP] || { valor: 0, valorRev: 0, itens: 0, itensRev: 0, excesso: 0, nGuias: 0, nGuiasRev: 0 };
                    var rdM = aggRede[ymP];
                    var tkMesP = bM.nGuias > 0 ? bM.valor / bM.nGuias : null;
                    var tkMesR = (rdM && rdM.nGuias > 0) ? rdM.valor / rdM.nGuias : null;
                    var selMesP = !temSelMesP || !!state.selMeses[ymP];
                    var ehRecP = (ymP === mesMax);
                    var difMes = (tkMesP !== null && tkMesR) ? (100 * (tkMesP - tkMesR) / tkMesR) : null;

                    xM.push(ymP);
                    rotM.push(rotuloMes(ymP) + (ehRecP ? "*" : ""));
                    yOk.push(Math.max(0, bM.valor - bM.valorRev));
                    yRev.push(bM.valorRev);
                    yGuiasP.push(bM.nGuias);
                    if (!selMesP) {
                        corOk.push(AZUL_APAGADO);
                        bordaOk.push("rgba(1,86,133,0)");
                        largBordaOk.push(0);
                    } else if (ehRecP && bM.valorRev === 0) {
                        corOk.push("rgba(2, 148, 219, 0.50)");
                        bordaOk.push(AZUL);
                        largBordaOk.push(1.5);
                    } else {
                        corOk.push(COR_OK_P);
                        bordaOk.push("rgba(1,86,133,0)");
                        largBordaOk.push(0);
                    }
                    corRev.push(selMesP ? COR_REV_P : "rgba(230, 57, 70, 0.22)");
                    if (bM.valor > maxBarraP) maxBarraP = bM.valor;
                    if (bM.nGuias > maxGuiasP) maxGuiasP = bM.nGuias;
                    if (bM.nGuias > 0) {
                        somaAtivosP += bM.valor;
                        qtdMesesAtivos++;
                    }
                    if (selMesP) nItensRevP += bM.itensRev;

                    customP.push([
                        rotuloMes(ymP),                        // 0
                        brl(bM.valor),                         // 1
                        nBr(bM.nGuias),                        // 2
                        nBr(bM.itens),                         // 3
                        bM.itensRev,                           // 4
                        brl(bM.valorRev),                      // 5
                        tkMesP !== null ? brl(tkMesP) : "—",   // 6
                        tkMesR !== null ? brl(tkMesR) : "—",   // 7
                        difMes,                                // 8
                        bM.nGuiasRev,                          // 9
                        ehRecP,                                // 10
                        brl(bM.excesso),                       // 11
                        ymP,                                   // 12
                        multiPrest,                            // 13
                        bM.nGuias                              // 14
                    ]);
                }

                var mediaMensalP = qtdMesesAtivos > 0 ? (somaAtivosP / qtdMesesAtivos) : 0;
                var largBarraP = mesesSeq.length <= 3 ? 0.28 : (mesesSeq.length <= 7 ? 0.44 : undefined);
                var tracesP = [
                    {
                        type: "bar", x: xM, y: yOk, width: largBarraP,
                        name: "Valor sem alerta",
                        marker: { color: corOk, cornerradius: 4, line: { color: bordaOk, width: largBordaOk } },
                        customdata: customP, hoverinfo: "none"
                    },
                    {
                        type: "bar", x: xM, y: yRev, width: largBarraP,
                        name: "Valor em itens p/ revisão (" + nBr(nItensRevP) + (nItensRevP === 1 ? " item)" : " itens)"),
                        marker: { color: corRev, cornerradius: 4 },
                        customdata: customP, hoverinfo: "none"
                    },
                    {
                        type: "scatter", mode: "lines+markers", x: xM, y: yGuiasP, yaxis: "y2",
                        name: "Guias no mês",
                        line: { color: COR_GUIAS_P, width: 2.4, shape: "spline", smoothing: 0.5 },
                        marker: { size: 6, color: "#FFFFFF", line: { color: COR_GUIAS_P, width: 2 } },
                        customdata: customP, hoverinfo: "none"
                    }
                ];

                var tksBarP = ticksBrl(Math.max(maxBarraP, mediaMensalP) * 1.10);
                var y2Cfg = {
                    title: { text: "Guias", font: { color: COR_GUIAS_P, size: 11 }, standoff: 6 },
                    overlaying: "y",
                    side: "right",
                    showgrid: false,
                    rangemode: "tozero",
                    zeroline: false,
                    automargin: true,
                    tickfont: { color: COR_GUIAS_P, size: 11 }
                };
                if (maxGuiasP <= 6) {
                    y2Cfg.dtick = 1;
                    y2Cfg.range = [0, Math.max(3, maxGuiasP + 1)];
                }

                var shapesP = [], annotsP = [];
                if (mediaMensalP > 0 && qtdMesesAtivos > 1) {
                    shapesP.push({
                        type: "line", xref: "paper", x0: 0, x1: 1, yref: "y", y0: mediaMensalP, y1: mediaMensalP,
                        line: { color: TEXTO_SUAVE, width: 1, dash: "dot" }
                    });
                    annotsP.push({
                        xref: "paper", x: 1, yref: "y", y: mediaMensalP,
                        text: "média ativa " + brlCurto(mediaMensalP),
                        showarrow: false, xanchor: "right", yanchor: "bottom",
                        font: { color: TEXTO_SUAVE, size: 10.5 }
                    });
                }

                var layP = layoutBase({
                    showlegend: true,
                    legend: { orientation: "h", x: 0, y: 1.13, font: { color: TEXTO, size: 11.5 }, bgcolor: "rgba(0,0,0,0)" },
                    barmode: "stack",
                    bargap: 0.26,
                    dragmode: zoomAtivo ? "pan" : "select",
                    selectdirection: "h",
                    hovermode: "x",
                    margin: { l: 58, r: 48, t: 30, b: mesesSeq.length > 14 ? 52 : 36 },
                    xaxis: {
                        type: "category",
                        tickvals: xM,
                        ticktext: rotM,
                        tickangle: mesesSeq.length > 14 ? -45 : 0,
                        showgrid: false,
                        linecolor: GRADE,
                        tickfont: { color: TEXTO_SUAVE, size: 10.5 }
                    },
                    yaxis: {
                        title: { text: "Valor autorizado no mês", font: { color: TEXTO_SUAVE, size: 11 }, standoff: 6 },
                        tickvals: tksBarP.tickvals,
                        ticktext: tksBarP.ticktext,
                        rangemode: "tozero",
                        gridcolor: GRADE,
                        zeroline: false,
                        automargin: true,
                        tickfont: { color: TEXTO_SUAVE, size: 11 }
                    },
                    yaxis2: y2Cfg,
                    shapes: shapesP,
                    annotations: annotsP
                });
                numTracesPrincipal = tracesP.length;
                Plotly.react(el, tracesP, layP, cfgPrincipal);
                vincularEventosGraficoPrincipal(el);
                return;
            }

            // Modo 3: Geral (sem equipamento fixado e sem guia única) -> Evolução mensal
            modoGraficoPrincipal = "geral";
            el.classList.remove("custom-hover-ativo");
            elTitle.innerHTML = 'Evolução mensal<span class="co-card-sub">valor autorizado e guias · clique ou arraste para filtrar' + hintZoom + '</span>';

            var porMes = {};
            for (var j = 0; j < arrMes.length; j++) {
                var rm = arrMes[j];
                if (!rm.mes) continue;
                var bucket = porMes[rm.mes];
                if (!bucket) {
                    bucket = { valor: 0, itens: 0, guias: {}, nGuias: 0 };
                    porMes[rm.mes] = bucket;
                }
                bucket.valor += rm.totalAutor;
                bucket.itens += 1;
                if (!bucket.guias[rm.guia]) {
                    bucket.guias[rm.guia] = true;
                    bucket.nGuias += 1;
                }
            }
            var meses = Object.keys(porMes).sort();
            if (meses.length === 0) {
                numTracesPrincipal = 0;
                Plotly.react(el, [], layoutBase({
                    annotations: [{ text: "Sem dados", showarrow: false, font: { color: TEXTO_SUAVE, size: 13 } }],
                    xaxis: { visible: false }, yaxis: { visible: false }
                }), cfgPlot);
                vincularEventosGraficoPrincipal(el);
                return;
            }

            var temSel = Object.keys(state.selMeses).length > 0;
            var rots = [], vals = [], guias = [], cores = [], bordas = [], largBordas = [], customMes = [];
            var somaVal = 0, maxVal = 0;
            for (var m = 0; m < meses.length; m++) {
                var ym = meses[m];
                var bm = porMes[ym];
                var ehRecente = (ym === mesMax);
                rots.push(rotuloMes(ym) + (ehRecente ? "*" : ""));
                vals.push(bm.valor);
                guias.push(bm.nGuias);
                var selM = (!temSel || state.selMeses[ym]);
                if (!selM) {
                    cores.push(AZUL_APAGADO);
                    bordas.push("rgba(1,86,133,0)");
                    largBordas.push(0);
                } else if (ehRecente) {
                    cores.push("rgba(2, 148, 219, 0.50)");
                    bordas.push(AZUL);
                    largBordas.push(1.5);
                } else {
                    cores.push(AZUL);
                    bordas.push("rgba(1,86,133,0)");
                    largBordas.push(0);
                }
                var notaParcial = ehRecente
                    ? "<br><span style='color:#FFD59E'>*Mês em andamento: pode conter autorizações pendentes</span>"
                    : "";
                customMes.push([rotuloMes(ym), brlCurto(bm.valor), nBr(bm.itens), ym, notaParcial]);
                somaVal += bm.valor;
                if (bm.valor > maxVal) maxVal = bm.valor;
            }
            var media = somaVal / meses.length;

            var trBarra = {
                type: "bar",
                x: meses,
                y: vals,
                width: meses.length === 1 ? 0.16 : (meses.length <= 3 ? 0.28 : undefined),
                name: "Valor autorizado",
                marker: { color: cores, cornerradius: 4, line: { color: bordas, width: largBordas } },
                customdata: customMes,
                hovertemplate: "<b>%{customdata[0]}</b><br>Valor autorizado: %{customdata[1]}<br>Itens: %{customdata[2]}%{customdata[4]}<extra></extra>"
            };
            var trLinha = {
                type: "scatter",
                mode: "lines+markers",
                x: meses,
                y: guias,
                yaxis: "y2",
                name: "Guias",
                line: { color: LARANJA, width: 2.5, shape: "spline", smoothing: 0.6 },
                marker: { size: 6, color: "#FFFFFF", line: { color: LARANJA, width: 2 } },
                hovertemplate: "Guias: %{y}<extra></extra>"
            };

            var tks = ticksBrl(maxVal);
            var lay = layoutBase({
                showlegend: true,
                legend: { orientation: "h", x: 0, y: 1.11, font: { color: TEXTO, size: 11.5 }, bgcolor: "rgba(0,0,0,0)" },
                bargap: 0.25,
                dragmode: zoomAtivo ? "pan" : "select",
                selectdirection: "h",
                hovermode: "closest",
                margin: { l: 48, r: 36, t: 28, b: 36 },
                xaxis: {
                    type: "category",
                    tickvals: meses,
                    ticktext: rots,
                    tickangle: meses.length > 14 ? -45 : 0,
                    showgrid: false,
                    linecolor: GRADE,
                    tickfont: { color: TEXTO_SUAVE, size: 10.5 }
                },
                yaxis: {
                    tickvals: tks.tickvals,
                    ticktext: tks.ticktext,
                    gridcolor: GRADE,
                    zeroline: false,
                    tickfont: { color: TEXTO_SUAVE, size: 11 }
                },
                yaxis2: {
                    overlaying: "y",
                    side: "right",
                    showgrid: false,
                    rangemode: "tozero",
                    tickfont: { color: LARANJA, size: 11 }
                },
                shapes: [{
                    type: "line", xref: "paper", x0: 0, x1: 1, yref: "y", y0: media, y1: media,
                    line: { color: TEXTO_SUAVE, width: 1, dash: "dot" }
                }],
                annotations: [{
                    xref: "paper", x: 1, yref: "y", y: media,
                    text: "média " + brlCurto(media),
                    showarrow: false, xanchor: "right", yanchor: "bottom",
                    font: { color: TEXTO_SUAVE, size: 10.5 }
                }]
            });

            numTracesPrincipal = 2;
            Plotly.react(el, [trBarra, trLinha], lay, cfgPrincipal);
            vincularEventosGraficoPrincipal(el);
        }

        function renderBarras(arrPrest, arrTipo) {
            var el = root.querySelector("#co-plot-tipo");
            var elTit = root.querySelector("#co-barras-title");
            var ehPrest = state.modoBarras === "prest";
            for (var sbIdx = 0; sbIdx < segBtns.length; sbIdx++) {
                segBtns[sbIdx].classList.toggle("active", segBtns[sbIdx].getAttribute("data-modo") === state.modoBarras);
            }
            if (elTit) {
                elTit.innerHTML = ehPrest
                    ? 'Valor por prestador<span class="co-card-sub">clique na barra para filtrar</span>'
                    : 'Valor por tipo de material*<span class="co-card-sub">clique na barra para filtrar</span>';
            }

            var arr = ehPrest ? arrPrest : arrTipo;
            var somaTotal = 0, agg = {};
            for (var i = 0; i < arr.length; i++) {
                var r = arr[i];
                somaTotal += r.totalAutor;
                var chave = ehPrest ? r.prestKey : r.tipo;
                var b = agg[chave];
                if (!b) {
                    b = {
                        chave: chave,
                        rotulo: ehPrest ? rotuloCurtoPrest(chave) : chave,
                        rotuloFull: ehPrest ? rotuloPrestKey(chave) : chave,
                        valor: 0,
                        itens: 0,
                        guias: {},
                        nGuias: 0,
                        interativo: true
                    };
                    agg[chave] = b;
                }
                b.valor += r.totalAutor;
                b.itens += 1;
                if (!b.guias[r.guia]) {
                    b.guias[r.guia] = true;
                    b.nGuias += 1;
                }
            }
            if (somaTotal <= 0) {
                el.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:' + TEXTO_SUAVE + ';font-size:13px">Sem dados</div>';
                return;
            }

            var top = [];
            if (ehPrest) {
                var todosP = Object.keys(agg).map(function (k) { return agg[k]; });
                todosP.sort(function (a, b2) { return b2.valor - a.valor; });
                if (todosP.length <= 12) {
                    top = todosP;
                } else {
                    top = todosP.slice(0, 11);
                    var demVal = 0, demItens = 0, demQtd = todosP.length - 11;
                    for (var dp = 11; dp < todosP.length; dp++) {
                        demVal += todosP[dp].valor;
                        demItens += todosP[dp].itens;
                    }
                    top.push({
                        chave: "__demais__",
                        rotulo: "Demais (" + demQtd + " prestadores)",
                        rotuloFull: "Demais (" + demQtd + " prestadores)",
                        valor: demVal,
                        itens: demItens,
                        nGuias: 0,
                        interativo: false
                    });
                }
            } else {
                var principais = [], objOutros = null;
                Object.keys(agg).forEach(function (k) {
                    if (k === "Outros") {
                        objOutros = agg[k];
                    } else {
                        principais.push(agg[k]);
                    }
                });
                principais.sort(function (a, b2) { return b2.valor - a.valor; });
                var capTipos = objOutros ? 10 : 11;
                if (principais.length <= capTipos + 1) {
                    top = principais.slice();
                } else {
                    top = principais.slice(0, capTipos);
                    var demValT = 0, demItensT = 0, demQtdT = principais.length - capTipos;
                    for (var rest = capTipos; rest < principais.length; rest++) {
                        demValT += principais[rest].valor;
                        demItensT += principais[rest].itens;
                    }
                    top.push({
                        chave: "__demais_tipos__",
                        rotulo: "Demais (" + demQtdT + " categorias)",
                        rotuloFull: "Demais (" + demQtdT + " categorias de material)",
                        valor: demValT,
                        itens: demItensT,
                        nGuias: 0,
                        interativo: false
                    });
                }
                if (objOutros) {
                    top.push(objOutros);
                }
            }

            var mapaSel = ehPrest ? state.selPrestadores : state.selTipos;
            var temSel = Object.keys(mapaSel).length > 0;
            var maxX = 0;
            for (var j = 0; j < top.length; j++) {
                if (top[j].valor > maxX) maxX = top[j].valor;
            }

            var html = ['<div class="co-hbar-list">'];
            for (var idx = 0; idx < top.length; idx++) {
                var it = top[idx];
                var p = 100 * it.valor / somaTotal;
                var wPct = maxX > 0 ? Math.max(1.5, (100 * it.valor / maxX)) : 0;
                var isSelected = it.interativo && !!mapaSel[it.chave];
                var rowCls = "co-hbar-row" + (!it.interativo ? " static" : "") + (temSel ? (isSelected ? " selected" : " dimmed") : "");
                var ehCinza = (!it.interativo || it.chave === "Outros" || it.chave === SEM_PREST);
                var fillCls = "co-hbar-fill" + (ehCinza ? " outros" : "");
                var txtVal = brlCurto(it.valor) + " · " + Math.round(p) + "%";
                var extraG = (ehPrest && it.nGuias > 0) ? (" · " + nBr(it.nGuias) + (it.nGuias === 1 ? " guia" : " guias")) : "";
                var tip = (it.rotuloFull || it.rotulo) + " — " + brl(it.valor) + " (" + p.toFixed(1).replace(".", ",") + "%)" + extraG + " · " + nBr(it.itens) + " itens";
                html.push(
                    '<div class="' + rowCls + '"' + (it.interativo ? ' data-chave="' + esc(it.chave) + '"' : '') + ' title="' + esc(tip) + '">' +
                    '  <div class="co-hbar-label">' + esc(it.rotulo) + '</div>' +
                    '  <div class="co-hbar-track"><div class="' + fillCls + '" style="width:' + wPct.toFixed(1) + '%"></div></div>' +
                    '  <div class="co-hbar-val">' + esc(txtVal) + '</div>' +
                    '</div>'
                );
            }
            html.push("</div>");
            el.innerHTML = html.join("");

            var rowsEl = el.querySelectorAll(".co-hbar-row[data-chave]");
            for (var rIdx = 0; rIdx < rowsEl.length; rIdx++) {
                rowsEl[rIdx].addEventListener("click", function () {
                    var kClick = this.getAttribute("data-chave");
                    if (ehPrest) {
                        state.modoBarrasManual = "prest";
                        toggleKey(state.selPrestadores, kClick);
                        sincronizarAposMudancaPrest(false);
                        atualizarResumoInputPrest();
                    } else {
                        toggleKey(state.selTipos, kClick);
                    }
                    atualizarTudo();
                });
            }
        }

        function renderTabelaRevisao(arr) {
            var rev = [];
            for (var i = 0; i < arr.length; i++) {
                if (arr[i].score >= 2) rev.push(arr[i]);
            }
            var col = state.sortRev.col, dir = state.sortRev.asc ? 1 : -1;
            rev.sort(function (a, b) {
                if (col === "score") {
                    if (a.score !== b.score) return (a.score - b.score) * dir;
                    if (a.excesso !== b.excesso) return (a.excesso - b.excesso) * dir;
                    return (a.totalAutor - b.totalAutor) * dir;
                }
                var va = a[col], vb = b[col];
                if (va === null || va === undefined) va = -Infinity;
                if (vb === null || vb === undefined) vb = -Infinity;
                if (typeof va === "string") return va.localeCompare(vb, "pt-BR") * dir;
                return (va - vb) * dir;
            });

            state.ultimosRev = rev;
            root.querySelector("#co-rev-sub").textContent =
                nBr(rev.length) + (rev.length === 1 ? " item" : " itens") + " com ≥ 2 critérios" +
                (rev.length > 200 ? " · exibindo 200 (CSV traz todos)" : "") +
                " · clique no item para abrir histórico do equipamento";

            var cols = [
                { id: "guia", nome: "Guia", cls: "" },
                { id: "data", nome: "Data", cls: "" },
                { id: "prestador", nome: "Prestador", cls: "" },
                { id: "desc", nome: "Descrição", cls: "" },
                { id: "qtd", nome: "Qtd", cls: "num" },
                { id: "autor", nome: "Autorizado (un.)", cls: "num" },
                { id: "kmax", nome: "K máx.", cls: "num" },
                { id: "excesso", nome: "Excesso est. (R$)", cls: "num" },
                { id: "score", nome: "Critérios", cls: "" },
                { id: "motivos", nome: "Motivos observados", cls: "" }
            ];

            var thead = root.querySelector("#co-tbl-rev thead");
            thead.innerHTML = "<tr>" + cols.map(function (c) {
                var seta = state.sortRev.col === c.id ? (state.sortRev.asc ? " ▲" : " ▼") : "";
                return '<th data-col="' + c.id + '" class="' + c.cls + '">' + c.nome + seta + "</th>";
            }).join("") + "</tr>";

            var ths = thead.querySelectorAll("th");
            for (var t = 0; t < ths.length; t++) {
                ths[t].addEventListener("click", function () {
                    var cId = this.getAttribute("data-col");
                    if (state.sortRev.col === cId) state.sortRev.asc = !state.sortRev.asc;
                    else { state.sortRev.col = cId; state.sortRev.asc = false; }
                    renderTabelaRevisao(arr);
                });
            }

            var lim = Math.min(rev.length, 200);
            var linhasHtml = new Array(lim);
            for (var k = 0; k < lim; k++) {
                var r = rev[k];
                var wPct = Math.min(100, Math.round((r.score / 3) * 100));
                var nmPrestRev = r.prestador || "—";
                var nmPrestCurto = r.prestador ? rotuloCurtoPrest(r.prestador) : "—";
                var isEqAtivo = state.selEquip !== null && r.estrNorm === state.selEquip.norm;
                var isGuiaAtiva = state.selGuiaClick === r.guia;
                var clsTrRev = (isEqAtivo || isGuiaAtiva) ? ' class="selected"' : "";
                var tipDescRev = (r.estr ? (r.estr + " — ") : "") + (r.desc || "");
                linhasHtml[k] = [
                    '<tr data-guia="' + r.guia + '" data-norm="' + esc(r.estrNorm || "") + '"' + clsTrRev + ">",
                    '<td><span class="co-guia-link" data-only-guia="' + r.guia + '" title="Filtrar apenas a Guia ' + r.guia + '">' + r.guia + "</span></td>",
                    "<td>" + fmtDataBr(r.data) + "</td>",
                    '<td class="co-trunc-prest" title="' + esc(nmPrestRev) + '">' + esc(nmPrestCurto) + "</td>",
                    '<td class="co-trunc" title="' + esc(tipDescRev + " · Clique para abrir o histórico deste equipamento") + '">' + esc(r.desc) + "</td>",
                    '<td class="num">' + nBr(r.qtd) + "</td>",
                    '<td class="num">' + brl(r.autor) + "</td>",
                    '<td class="num">' + brl(r.kmax) + "</td>",
                    '<td class="num">' + brl(r.excesso) + "</td>",
                    '<td><span class="co-score"><span class="co-score-bar"><span class="co-score-fill" style="width:' + wPct + '%"></span></span>' + r.score + "</span></td>",
                    '<td class="co-trunc" title="' + esc(r.motivos) + '">' + esc(r.motivos) + "</td>",
                    "</tr>"
                ].join("");
            }
            var tbodyRev = root.querySelector("#co-tbl-rev tbody");
            tbodyRev.innerHTML =
                lim > 0 ? linhasHtml.join("") : '<tr><td colspan="10" style="text-align:center;color:#466382;padding:18px">Nenhum item com 2 ou mais critérios neste recorte.</td></tr>';

            var trsRev = tbodyRev.querySelectorAll("tr[data-guia]");
            for (var rvIdx = 0; rvIdx < trsRev.length; rvIdx++) {
                trsRev[rvIdx].addEventListener("click", function (ev) {
                    var btnGuia = ev.target && ev.target.closest ? ev.target.closest("[data-only-guia]") : null;
                    if (btnGuia) {
                        ev.stopPropagation();
                        var gOnly = Number(btnGuia.getAttribute("data-only-guia"));
                        state.guiaTop = "";
                        elGuiaIn.value = "";
                        state.selGuiaClick = (state.selGuiaClick === gOnly) ? null : gOnly;
                        atualizarTudo();
                        return;
                    }
                    var normR = this.getAttribute("data-norm");
                    if (normR && equipMap[normR]) {
                        if (state.selEquip && state.selEquip.norm === normR) {
                            state.selEquip = null;
                            state.busca = "";
                            elBuscaIn.value = "";
                            elBuscaIn.classList.remove("has-sel");
                            atualizarTudo();
                        } else {
                            selecionarEquipamento(equipMap[normR]);
                        }
                    } else {
                        var gFallback = Number(this.getAttribute("data-guia"));
                        state.guiaTop = "";
                        elGuiaIn.value = "";
                        state.selGuiaClick = (state.selGuiaClick === gFallback) ? null : gFallback;
                        atualizarTudo();
                    }
                });
            }
        }

        function renderTabelaGuias(arr) {
            var porGuia = {};
            for (var i = 0; i < arr.length; i++) {
                var r = arr[i];
                var g = porGuia[r.guia];
                if (!g) {
                    g = { guia: r.guia, data: r.data || "", prestMap: {}, prestador: "", itens: 0, valor: 0, rev: 0 };
                    porGuia[r.guia] = g;
                } else if (r.data && (!g.data || r.data < g.data)) {
                    g.data = r.data;
                }
                if (r.prestador) g.prestMap[r.prestador] = true;
                g.itens += 1;
                g.valor += r.totalAutor;
                if (r.score >= 2) g.rev += 1;
            }
            var lista = Object.keys(porGuia).map(function (k) {
                var itemG = porGuia[k];
                var gm = guiaMetaMap[itemG.guia];
                itemG.prestador = resumirChaves(itemG.prestMap, 1) || (gm ? resumirChaves(gm.prestMap, 1) : "");
                return itemG;
            });
            var col = state.sortGuias.col, dir = state.sortGuias.asc ? 1 : -1;
            lista.sort(function (a, b) {
                var va = a[col], vb = b[col];
                if (typeof va === "string") return va.localeCompare(vb, "pt-BR") * dir;
                return (va - vb) * dir;
            });

            var cols = [
                { id: "guia", nome: "Guia", cls: "" },
                { id: "data", nome: "Data", cls: "" },
                { id: "prestador", nome: "Prestador", cls: "" },
                { id: "itens", nome: "Itens", cls: "num" },
                { id: "valor", nome: "Valor autorizado", cls: "num" },
                { id: "rev", nome: "Itens p/ rev.", cls: "num" }
            ];
            var thead = root.querySelector("#co-tbl-guias thead");
            thead.innerHTML = "<tr>" + cols.map(function (c) {
                var seta = state.sortGuias.col === c.id ? (state.sortGuias.asc ? " ▲" : " ▼") : "";
                return '<th data-col="' + c.id + '" class="' + c.cls + '">' + c.nome + seta + "</th>";
            }).join("") + "</tr>";

            var ths = thead.querySelectorAll("th");
            for (var t = 0; t < ths.length; t++) {
                ths[t].addEventListener("click", function () {
                    var cId = this.getAttribute("data-col");
                    if (state.sortGuias.col === cId) state.sortGuias.asc = !state.sortGuias.asc;
                    else { state.sortGuias.col = cId; state.sortGuias.asc = false; }
                    renderTabelaGuias(arr);
                });
            }

            var lim = Math.min(lista.length, 100);
            var elSubGuias = root.querySelector("#co-guias-sub");
            if (elSubGuias) {
                elSubGuias.textContent = (lista.length > 100
                    ? ("exibindo 100 de " + nBr(lista.length) + " guias")
                    : (nBr(lista.length) + (lista.length === 1 ? " guia" : " guias"))) + " · clique na linha para filtrar a tela";
            }
            var html = new Array(lim);
            for (var k = 0; k < lim; k++) {
                var gItem = lista[k];
                var selCls = state.selGuiaClick === gItem.guia ? ' class="selected"' : "";
                var gmRow = guiaMetaMap[gItem.guia];
                var tipPartes = [];
                if (gmRow) {
                    var prRow = resumirChaves(gmRow.prestMap, 2);
                    var rvRow = resumirChaves(gmRow.revMap, 2);
                    var nvRow = resumirChaves(gmRow.nivelMap, 2);
                    if (prRow) tipPartes.push("Prestador: " + prRow);
                    if (rvRow) tipPartes.push("Liberado por: " + rvRow);
                    if (nvRow) tipPartes.push("Nível (TGE): " + nvRow);
                }
                var attrTitle = tipPartes.length > 0 ? ' title="' + esc(tipPartes.join(" · ")) + '"' : "";
                var nmPrestGuia = gItem.prestador || "—";
                var nmPrestGuiaCurto = gItem.prestador ? rotuloCurtoPrest(gItem.prestador) : "—";
                html[k] = [
                    '<tr data-guia="' + gItem.guia + '"' + selCls + attrTitle + ">",
                    "<td>" + gItem.guia + "</td>",
                    "<td>" + fmtDataBr(gItem.data) + "</td>",
                    '<td class="co-trunc-prest" title="' + esc(nmPrestGuia) + '">' + esc(nmPrestGuiaCurto) + "</td>",
                    '<td class="num">' + nBr(gItem.itens) + "</td>",
                    '<td class="num">' + brl(gItem.valor) + "</td>",
                    '<td class="num">' + nBr(gItem.rev) + "</td>",
                    "</tr>"
                ].join("");
            }
            var tbody = root.querySelector("#co-tbl-guias tbody");
            tbody.innerHTML = lim > 0 ? html.join("") : '<tr><td colspan="6" style="text-align:center;color:#466382;padding:18px">Sem guias neste recorte.</td></tr>';

            var trs = tbody.querySelectorAll("tr[data-guia]");
            for (var rIdx = 0; rIdx < trs.length; rIdx++) {
                trs[rIdx].addEventListener("click", function () {
                    var gNum = Number(this.getAttribute("data-guia"));
                    state.guiaTop = "";
                    elGuiaIn.value = "";
                    state.selGuiaClick = (state.selGuiaClick === gNum) ? null : gNum;
                    atualizarTudo();
                });
            }
        }

        function atualizarTudo() {
            ocultarHoverCard();
            var baseTop = filtrarBaseTop();
            var fAll = aplicarCross(baseTop, false, false, false, false, false);
            var fSit = aplicarCross(baseTop, true, false, false, false, false);
            var fMes = aplicarCross(baseTop, false, true, false, false, false);
            var fTipo = aplicarCross(baseTop, false, false, true, false, false);
            var fPrest = aplicarCross(baseTop, false, false, false, false, true);
            var fGuias = aplicarCross(baseTop, false, false, false, true, false);
            var fGuiasTodosPrest = aplicarCross(baseTop, false, false, false, true, true);
            var fMesTodosPrest = Object.keys(state.selPrestadores).length > 0
                ? aplicarCross(baseTop, false, true, false, false, true)
                : null;
            state.ultimosAll = fAll;
            var equipAtivo = detectarEquipamentoAtivo(fAll) || (state.selEquip !== null ? state.selEquip : null);
            var guiaUnica = detectarGuiaUnica(fAll);

            renderChips();
            renderKpis(fAll);
            renderSit(fSit);
            renderMonitoramento(fMes, fGuias, fGuiasTodosPrest, fAll, equipAtivo, guiaUnica, fMesTodosPrest);
            renderBarras(fPrest, fTipo);
            renderTabelaRevisao(fAll);
            renderTabelaGuias(fGuias);
        }

        atualizarTudo();
    }

    function exportarCsv(lista, prefixoArq, resumoFiltros) {
        var cab = [
            "Guia",
            "Data da autorização",
            "Mês",
            "Prestador",
            "Liberado por",
            "Nível TGE",
            "Código do equipamento",
            "Descrição",
            "Quantidade",
            "Solicitado (un.)",
            "Autorizado (un.)",
            "K máx. do item",
            "Valor autorizado total (R$)",
            "Situação do item",
            "Detalhe sem valor",
            "Tipo de material (classificação automática)",
            "Excesso estimado (R$)",
            "Nº de critérios",
            "Motivos observados",
            "Filtros ativos na exportação"
        ];
        var txtFiltros = '"' + String(resumoFiltros || "").replace(/"/g, '""') + '"';
        var linhas = [cab.join(";")];
        for (var i = 0; i < lista.length; i++) {
            var r = lista[i];
            var campos = [
                r.guia,
                fmtDataBr(r.data),
                r.mes || "",
                '"' + String(r.prestador || ROTULO_SEM_PREST).replace(/"/g, '""') + '"',
                '"' + String(r.revertidoPor || "").replace(/"/g, '""') + '"',
                '"' + String(fmtNivel(r.nivel)).replace(/"/g, '""') + '"',
                fmtCodExcel(r.estr),
                '"' + String(r.desc || "").replace(/"/g, '""') + '"',
                r.qtd,
                r.solic === null || r.solic === undefined ? "" : String(r.solic).replace(".", ","),
                r.autor === null || r.autor === undefined ? "" : String(r.autor).replace(".", ","),
                r.kmax === null || r.kmax === undefined ? "" : String(r.kmax).replace(".", ","),
                String((r.totalAutor || 0).toFixed(2)).replace(".", ","),
                '"' + String(r.sit || "").replace(/"/g, '""') + '"',
                '"' + String(r.sitDet || "").replace(/"/g, '""') + '"',
                '"' + String(r.tipo || "").replace(/"/g, '""') + '"',
                String((r.excesso || 0).toFixed(2)).replace(".", ","),
                r.score,
                '"' + String(r.motivos || "").replace(/"/g, '""') + '"',
                txtFiltros
            ];
            linhas.push(campos.join(";"));
        }
        var blob = new Blob(["\uFEFF" + linhas.join("\r\n")], { type: "text/csv;charset=utf-8;" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = (prefixoArq || "opme_exportacao") + "_" + dataHojeIso() + ".csv";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    function mostrarCarregando(root) {
        root.innerHTML = [
            '<div class="co-loading-wrap">',
            '  <div class="co-loading-card">',
            '    <div class="co-loading-emblem">',
            '      <div class="co-spinner"></div>',
            '      <img src="' + SOFIA_ICON_URI + '" alt="SOFIA">',
            '    </div>',
            '    <div class="co-loading-title">Carregando dados...</div>',
            '    <div class="co-loading-bar"></div>',
            '  </div>',
            '</div>'
        ].join("\n");
    }

    function boot() {
        var root = document.getElementById("coasis-opme-root");
        if (!root) return;

        if (typeof window.Plotly === "undefined") {
            root.innerHTML = '<div class="co-status">Biblioteca gráfica (plotly.min.js) não encontrada. Verifique o arquivo #APP_FILES#plotly.min.js nas propriedades da página do APEX.</div>';
            return;
        }

        // Modo 1: Dentro do Oracle APEX 23.2.0 via Ajax Callback
        if (window.apex && window.apex.server && typeof window.apex.server.process === "function") {
            var procName = root.getAttribute("data-ajax-process") || "GET_OPME_DATA";
            mostrarCarregando(root);
            window.apex.server.process(
                procName,
                {},
                {
                    dataType: "json",
                    success: function (payload) {
                        iniciarPainel(root, payload);
                    },
                    error: function (jqXHR, textStatus, errorThrown) {
                        root.innerHTML = '<div class="co-status">Erro ao consultar Ajax Callback <b>' +
                            esc(procName) + "</b> no APEX: " + esc(errorThrown || textStatus) +
                            "<br>Confirme se o script <code>01_instalacao_banco_v2_compat.sql</code> (ou <code>01_instalacao_banco.sql</code>) foi executado e se o processo Ajax Callback existe na página.</div>";
                    }
                }
            );
            return;
        }

        // Modo 2: Preview local HTML offline (exibe a tela de carregamento por 1,2s para visualização)
        if (window.COASIS_INLINE_DATA) {
            mostrarCarregando(root);
            setTimeout(function () {
                iniciarPainel(root, window.COASIS_INLINE_DATA);
            }, 1200);
            return;
        }

        root.innerHTML = '<div class="co-status">Nenhuma fonte de dados conectada (Ajax Callback APEX ou COASIS_INLINE_DATA).</div>';
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();

