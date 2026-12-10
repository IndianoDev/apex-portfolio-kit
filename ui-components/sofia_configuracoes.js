/* ==========================================================================
   SOFIA-COASIS (App 219) — Componente JS da Página "Configurações"
   Arquivo estático: #APP_FILES#sofia_configuracoes.js
   Inicialização no APEX:
     window.SOFIA_CONFIGURACOES.init('AJAX_CONFIGURACOES');
   Diferencia acessos e recursos de Colaborador, Chefe de Serviço, Coordenador
   e Desenvolvedor, integrando-se ao motor global window.SOFIA_TEMA.
   ========================================================================== */
(function () {
  "use strict";

  var LIMITE_FAVORITOS = 4;
  var LIMITE_ATALHOS_VISIVEIS = 4;

  var CATALOGO_ATALHOS_PADRAO = [
    { nome: "Painel de Controle de OPME", paginaKey: "painelOpme" },
    { nome: "Central de Lembretes", paginaKey: "lembretes" },
    { nome: "Meu Perfil Institucional", paginaKey: "meuPerfil" },
    { nome: "Início SOFIA-COASIS", paginaKey: "inicio" },
    { nome: "Solicitar Acesso a Módulos", paginaKey: "solicitarAcesso" },
  ];

  var ICO_SAVE =
    '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>';
  var ICO_SPIN =
    '<svg class="ico-sm cfg-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.22-8.56"/></svg>';
  var ICO_CHECK =
    '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function nBr(v) {
    var n = Number(v || 0);
    return isFinite(n) ? n.toLocaleString("pt-BR") : "0";
  }

  function dividirEmChunks(str, tam) {
    var out = [];
    var s = String(str || "");
    for (var i = 0; i < s.length; i += tam) {
      out.push(s.slice(i, i + tam));
    }
    return out;
  }

  function montarTemplateHTML() {
    return (
      '<div class="cfg-top-status-row" id="cfg-top-status-row">' +
      '  <div class="cfg-rbac-pill colab" id="cfg-rbac-pill">' +
      '    <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>' +
      '    <span id="cfg-rbac-pill-txt">Perfil Ativo: Carregando...</span>' +
      "  </div>" +
      "</div>" +
      '<div class="cfg-grid">' +
      "  <!-- COLUNA LATERAL -->" +
      '  <aside class="cfg-side-col">' +
      '    <div class="cfg-card">' +
      '      <div class="cfg-nav-head">Categorias de Configuração</div>' +
      '      <nav class="cfg-nav-list">' +
      '        <a href="#sec-aparencia" class="cfg-nav-link active">' +
      '          <span class="cfg-nav-link-left">' +
      '            <span class="cfg-nav-ico"><svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg></span>' +
      "            <span>Aparência & Leitura</span>" +
      "          </span>" +
      "        </a>" +
      '        <a href="#sec-rotina" class="cfg-nav-link">' +
      '          <span class="cfg-nav-link-left">' +
      '            <span class="cfg-nav-ico"><svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span>' +
      '            <span id="nav-lbl-rotina">Minha Rotina & Atalhos</span>' +
      "          </span>" +
      '          <span class="cfg-mini-pill colab" id="nav-pill-rotina">Pessoal</span>' +
      "        </a>" +
      '        <a href="#sec-alertas" class="cfg-nav-link">' +
      '          <span class="cfg-nav-link-left">' +
      '            <span class="cfg-nav-ico"><svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg></span>' +
      "            <span>Alertas & Modo Reunião</span>" +
      "          </span>" +
      "        </a>" +
      '        <a href="#sec-governanca-admin" class="cfg-nav-link" id="nav-link-gov-admin" style="display:none">' +
      '          <span class="cfg-nav-link-left">' +
      '            <span class="cfg-nav-ico"><svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg></span>' +
      "            <span>Governança COASIS</span>" +
      "          </span>" +
      '          <span class="cfg-mini-pill">Admin</span>' +
      "        </a>" +
      '        <a href="#sec-engenharia-dev" class="cfg-nav-link" id="nav-link-eng-dev" style="display:none">' +
      '          <span class="cfg-nav-link-left">' +
      '            <span class="cfg-nav-ico"><svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg></span>' +
      "            <span>Engenharia & Banco</span>" +
      "          </span>" +
      '          <span class="cfg-mini-pill">Dev</span>' +
      "        </a>" +
      "      </nav>" +
      "    </div>" +
      "    <!-- CARD LATERAL EXCLUSIVO DO COLABORADOR / OPERACIONAL -->" +
      '    <div class="cfg-card cfg-side-box colab-box" id="card-espaco-colaborador">' +
      '      <div class="cfg-side-title">' +
      '        <span class="cfg-side-title-left">' +
      '          <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' +
      "          <span>Meu Espaço Operacional</span>" +
      "        </span>" +
      '        <span class="cfg-mini-pill colab" id="side-colab-role">Colaborador</span>' +
      "      </div>" +
      '      <div class="cfg-kv-list">' +
      '        <div class="cfg-kv-row"><span class="cfg-kv-label">Módulos liberados</span><span class="cfg-kv-val" id="colab-qtd-modulos">—</span></div>' +
      '        <div class="cfg-kv-row"><span class="cfg-kv-label">Lembretes novos</span><span class="cfg-kv-val" id="colab-qtd-lembretes">0</span></div>' +
      '        <div class="cfg-kv-row"><span class="cfg-kv-label">Tema em uso</span><span class="cfg-badge-ok" id="colab-tema-ativo"><span class="cfg-badge-dot"></span> Claro</span></div>' +
      "      </div>" +
      '      <div class="cfg-quick-favs">' +
      '        <div class="cfg-quick-favs-tit">Meus Atalhos Rápidos</div>' +
      '        <div class="cfg-quick-favs-list" id="side-favs-links"></div>' +
      "      </div>" +
      '      <div class="cfg-side-actions">' +
      '        <button type="button" class="cfg-btn-outline cfg-btn-full" id="btn-abrir-modal-modulo">' +
      '          <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>' +
      "          <span>Solicitar Novo Módulo</span>" +
      "        </button>" +
      '        <a href="#" class="cfg-btn-outline cfg-btn-full" id="btn-chefe-p91" style="display:none">' +
      '          <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>' +
      '          <span id="lbl-chefe-p91">Analisar Solicitações (Pág. 91)</span>' +
      "        </a>" +
      '        <button type="button" class="cfg-btn-outline cfg-btn-full" id="btn-limpar-filtros-locais">' +
      '          <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>' +
      "          <span>Limpar Meus Filtros Salvos</span>" +
      "        </button>" +
      "      </div>" +
      "    </div>" +
      "    <!-- CARD LATERAL EXCLUSIVO DO ADMINISTRADOR (COORDENADOR / DEV) -->" +
      '    <div class="cfg-card cfg-side-box admin-box" id="card-diagnostico-admin" style="display:none">' +
      '      <div class="cfg-side-title">' +
      '        <span class="cfg-side-title-left">' +
      '          <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>' +
      "          <span>Diagnóstico & Governança</span>" +
      "        </span>" +
      '        <span class="cfg-mini-pill">Admin</span>' +
      "      </div>" +
      '      <div class="cfg-kv-list">' +
      '        <div class="cfg-kv-row"><span class="cfg-kv-label">Plataforma</span><span class="cfg-kv-val">Oracle APEX 23.2.0</span></div>' +
      '        <div class="cfg-kv-row"><span class="cfg-kv-label">Pacote OPME</span><span class="cfg-badge-ok"><span class="cfg-badge-dot"></span> <span id="adm-pkg-status">ONLINE</span></span></div>' +
      '        <div class="cfg-kv-row"><span class="cfg-kv-label">Tabela Ativa</span><span class="cfg-kv-val" id="adm-tab-ativa">COASIS_OPME_PRESTADOR</span></div>' +
      '        <div class="cfg-kv-row"><span class="cfg-kv-label">Base Carregada</span><span class="cfg-kv-val" id="adm-base-volume">—</span></div>' +
      '        <div class="cfg-kv-row"><span class="cfg-kv-label">Usuários Ativos</span><span class="cfg-kv-val" id="adm-usr-ativos">—</span></div>' +
      '        <div class="cfg-kv-row" id="row-telemetria-ms" style="display:none"><span class="cfg-kv-label">Último AJAX PL/SQL</span><span class="cfg-kv-val" id="adm-ajax-ms">— ms</span></div>' +
      "      </div>" +
      '      <div class="cfg-side-actions">' +
      '        <a href="#" class="cfg-btn-outline cfg-btn-full" id="btn-adm-p91">' +
      '          <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>' +
      '          <span id="lbl-adm-p91">Central de Acessos</span>' +
      "        </a>" +
      '        <a href="#" class="cfg-btn-outline cfg-btn-full" id="btn-adm-p93">' +
      '          <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>' +
      "          <span>Gestão de Permissões (Pág. 93)</span>" +
      "        </a>" +
      '        <button type="button" class="cfg-btn-outline cfg-btn-full" id="btn-invalidar-cache-global">' +
      '          <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>' +
      '          <span id="lbl-cache-global">Invalidar Cache Global (v1)</span>' +
      "        </button>" +
      "      </div>" +
      "    </div>" +
      "  </aside>" +
      "  <!-- COLUNA PRINCIPAL -->" +
      '  <div class="cfg-main-col">' +
      "    <!-- SEÇÃO 1: APARÊNCIA, MODO ESCURO & LEITURA (TODOS) -->" +
      '    <section class="cfg-section" id="sec-aparencia">' +
      '      <div class="cfg-section-head">' +
      '        <div class="cfg-section-title-group">' +
      '          <div class="cfg-section-icon"><svg class="ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg></div>' +
      "          <div>" +
      '            <h3 class="cfg-section-title">Aparência, Modo Escuro & Leitura</h3>' +
      '            <p class="cfg-section-sub">Clique em um tema para ativar na hora. A escolha acompanha você automaticamente em todas as páginas da SOFIA</p>' +
      "          </div>" +
      "        </div>" +
      "      </div>" +
      '      <div class="cfg-theme-grid" id="cfg-theme-grid">' +
      '        <div class="cfg-theme-card selected" data-theme="claro">' +
      '          <div class="cfg-theme-preview" style="background:#F0F6FC">' +
      '            <div class="cfg-tp-side" style="background:#054F73"></div>' +
      '            <div class="cfg-tp-body"><div class="cfg-tp-bar" style="background:#005CA9"></div><div class="cfg-tp-cards"><div class="cfg-tp-c" style="background:#FFF;border:1px solid #D5E4F2"></div><div class="cfg-tp-c" style="background:#FFF;border:1px solid #D5E4F2"></div></div></div>' +
      "          </div>" +
      '          <div class="cfg-theme-label"><span>Institucional Claro</span><span class="cfg-radio-dot"></span></div>' +
      '          <div class="cfg-theme-desc">Paleta oficial azul e branca institucional</div>' +
      "        </div>" +
      '        <div class="cfg-theme-card" data-theme="escuro">' +
      '          <div class="cfg-theme-preview" style="background:#0B1522">' +
      '            <div class="cfg-tp-side" style="background:#07111C"></div>' +
      '            <div class="cfg-tp-body"><div class="cfg-tp-bar" style="background:#0294DB"></div><div class="cfg-tp-cards"><div class="cfg-tp-c" style="background:#15283E;border:1px solid #264362"></div><div class="cfg-tp-c" style="background:#15283E;border:1px solid #264362"></div></div></div>' +
      "          </div>" +
      '          <div class="cfg-theme-label"><span>Modo Escuro</span><span class="cfg-radio-dot"></span></div>' +
      '          <div class="cfg-theme-desc">Conforto visual noturno em telas, tabelas e gráficos</div>' +
      "        </div>" +
      "      </div>" +
      '      <div class="cfg-fields-grid" style="margin-bottom:16px;">' +
      '        <div class="cfg-field full">' +
      "          <label>Tamanho da fonte / Escala de leitura</label>" +
      '          <div class="cfg-seg-group" id="seg-escala">' +
      '            <button type="button" class="cfg-seg-btn" data-val="compacta">Compacta (94%)</button>' +
      '            <button type="button" class="cfg-seg-btn active" data-val="padrao">Padrão (100%)</button>' +
      '            <button type="button" class="cfg-seg-btn" data-val="ampliada">Ampliada (107%)</button>' +
      "          </div>" +
      "        </div>" +
      "      </div>" +
      '      <div class="cfg-toggle-list">' +
      '        <div class="cfg-toggle-row">' +
      '          <div class="cfg-toggle-left">' +
      '            <div class="cfg-toggle-ico"><svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg></div>' +
      '            <div class="cfg-toggle-info"><strong>Régua de leitura nas tabelas</strong><span>Destaca a linha inteira com guia azul lateral ao passar o mouse em tabelas extensas</span></div>' +
      "          </div>" +
      '          <label class="cfg-switch"><input type="checkbox" id="cfg-regua-chk" checked><span class="cfg-slider"></span></label>' +
      "        </div>" +
      '        <div class="cfg-toggle-row">' +
      '          <div class="cfg-toggle-left">' +
      '            <div class="cfg-toggle-ico"><svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></div>' +
      '            <div class="cfg-toggle-info"><strong>Modo desempenho (reduzir animações no navegador)</strong><span>Desativa transições suaves para resposta instantânea em acesso remoto ou VDI</span></div>' +
      "          </div>" +
      '          <label class="cfg-switch"><input type="checkbox" id="cfg-motion-chk"><span class="cfg-slider"></span></label>' +
      "        </div>" +
      "      </div>" +
      "    </section>" +
      "    <!-- SEÇÃO 2: MINHA ROTINA DE TRABALHO & ATALHOS (FOCO COLABORADOR / PESSOAL) -->" +
      '    <section class="cfg-section colab-highlight" id="sec-rotina">' +
      '      <div class="cfg-section-head">' +
      '        <div class="cfg-section-title-group">' +
      '          <div class="cfg-section-icon"><svg class="ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></div>' +
      "          <div>" +
      '            <h3 class="cfg-section-title">Minha Rotina Operacional & Preferências de Análise</h3>' +
      '            <p class="cfg-section-sub">Configure seus atalhos diários e como os indicadores e exportações abrem para o seu usuário</p>' +
      "          </div>" +
      "        </div>" +
      '        <span class="cfg-tag colab">Espaço Individual</span>' +
      "      </div>" +
      '      <div class="cfg-field full" style="margin-bottom:16px;">' +
      "        <label>" +
      '          <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m19 21-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>' +
      '          <span>Meus atalhos rápidos favoritos (selecione até 4 entre as páginas liberadas para você)</span>' +
      "        </label>" +
      '        <div class="cfg-favs-picker" id="cfg-favs-picker"></div>' +
      '        <span class="cfg-field-hint">Os itens marcados aparecem como botões rápidos no seu card operacional lateral.</span>' +
      "      </div>" +
      '      <div class="cfg-fields-grid">' +
      '        <div class="cfg-field">' +
      '          <label for="cfg-home">Página inicial preferida ao entrar na SOFIA</label>' +
      '          <select id="cfg-home" class="cfg-select">' +
      '            <option value="inicio">Início (Portal Principal SOFIA)</option>' +
      '            <option value="sala_situacao">Sala de Situação COASIS</option>' +
      '            <option value="opme">Painel de Controle de OPME (Página 20)</option>' +
      '            <option value="segunda_instancia">Segunda Instância / Processos CORA</option>' +
      '            <option value="lembretes">Central de Lembretes (Página 24)</option>' +
      "          </select>" +
      "        </div>" +
      '        <div class="cfg-field">' +
      '          <label for="cfg-periodo">Recorte temporal padrão nos painéis</label>' +
      '          <select id="cfg-periodo" class="cfg-select">' +
      '            <option value="tudo">Todo o histórico disponível na base</option>' +
      '            <option value="ano">Ano corrente (acumulado do exercício)</option>' +
      '            <option value="12m">Últimos 12 meses</option>' +
      '            <option value="90d">Últimos 90 dias</option>' +
      "          </select>" +
      "        </div>" +
      '        <div class="cfg-field">' +
      '          <label for="cfg-moeda">Exibição de valores nos cartões de KPI</label>' +
      '          <select id="cfg-moeda" class="cfg-select">' +
      '            <option value="curto">Executivo abreviado (Ex.: R$ 107,3 mi)</option>' +
      '            <option value="completo">Valor extenso com centavos (Ex.: R$ 107.312.450,00)</option>' +
      "          </select>" +
      "        </div>" +
      '        <div class="cfg-field">' +
      '          <label for="cfg-csv">Formato padrão ao baixar planilhas CSV</label>' +
      '          <select id="cfg-csv" class="cfg-select">' +
      '            <option value="ptbr">Excel Brasil (Separador ";" + acentuação UTF-8)</option>' +
      '            <option value="intl">Padrão Internacional (Separador "," + ponto decimal)</option>' +
      "          </select>" +
      "        </div>" +
      '        <div class="cfg-field full" id="field-criterios-local" style="display:none">' +
      '          <label for="cfg-criterios-local">Sensibilidade da fila "Itens para Revisão"</label>' +
      '          <select id="cfg-criterios-local" class="cfg-select">' +
      '            <option value="2">Padrão COASIS: ≥ 2 critérios simultâneos</option>' +
      '            <option value="1">Ampliado: ≥ 1 critério observado</option>' +
      '            <option value="3">Estrito: Todos os 3 critérios ativos</option>' +
      "          </select>" +
      '          <span class="cfg-field-hint" id="hint-criterios-local">Seguindo padrão institucional definido pela Coordenação COASIS.</span>' +
      "        </div>" +
      "      </div>" +
      "    </section>" +
      "    <!-- SEÇÃO 3: ALERTAS, LEMBRETES & MODO REUNIÃO (TODOS) -->" +
      '    <section class="cfg-section" id="sec-alertas">' +
      '      <div class="cfg-section-head">' +
      '        <div class="cfg-section-title-group">' +
      '          <div class="cfg-section-icon"><svg class="ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg></div>' +
      "          <div>" +
      '            <h3 class="cfg-section-title">Alertas Operacionais & Modo Reunião</h3>' +
      '            <p class="cfg-section-sub">Controle avisos da plataforma e proteção visual ao projetar sua tela em reuniões</p>' +
      "          </div>" +
      "        </div>" +
      "      </div>" +
      '      <div class="cfg-toggle-list">' +
      '        <div class="cfg-toggle-row">' +
      '          <div class="cfg-toggle-left">' +
      '            <div class="cfg-toggle-ico"><svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></div>' +
      '            <div class="cfg-toggle-info"><strong>Modo Apresentação / Reunião (ocultar guias ao compartilhar tela)</strong><span>Desfoca automaticamente números de guias e contatos sensíveis até que você passe o mouse sobre eles</span></div>' +
      "          </div>" +
      '          <label class="cfg-switch"><input type="checkbox" id="cfg-reuniao-chk"><span class="cfg-slider"></span></label>' +
      "        </div>" +
      '        <div class="cfg-toggle-row">' +
      '          <div class="cfg-toggle-left">' +
      '            <div class="cfg-toggle-ico"><svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></div>' +
      '            <div class="cfg-toggle-info"><strong>Destaque de novos Lembretes no cabeçalho (Página 24)</strong><span>Sinalizar imediatamente quando houver novos lembretes ou despachos atribuídos ao seu usuário</span></div>' +
      "          </div>" +
      '          <label class="cfg-switch"><input type="checkbox" id="cfg-alerta-lemb-chk" checked><span class="cfg-slider"></span></label>' +
      "        </div>" +
      "      </div>" +
      "    </section>" +
      "    <!-- BARRA DE SALVAMENTO PESSOAL (HABILITADA PARA TODOS OS PERFIS) -->" +
      '    <div class="cfg-actions-bar">' +
      '      <div class="cfg-toast" id="cfg-toast-pessoal">' +
      '        <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg>' +
      '        <span id="cfg-toast-pessoal-msg">Preferências salvas com sucesso!</span>' +
      "      </div>" +
      '      <div class="cfg-btn-group">' +
      '        <button type="button" class="cfg-btn-outline" id="btn-restaurar-pessoal">Restaurar Padrão</button>' +
      '        <button type="button" class="cfg-btn-primary" id="btn-salvar-pessoal">' +
      '          <span id="ico-salvar-pessoal" style="display:inline-flex">' +
      ICO_SAVE +
      "</span>" +
      '          <span id="txt-salvar-pessoal">Salvar Minhas Preferências</span>' +
      "        </button>" +
      "      </div>" +
      "    </div>" +
      "    <!-- SEÇÃO 5 (EXCLUSIVA ADMIN: COORDENADOR E DESENVOLVEDOR): GOVERNANÇA GLOBAL COASIS -->" +
      '    <section class="cfg-section admin-section" id="sec-governanca-admin" style="display:none">' +
      '      <div class="cfg-section-head">' +
      '        <div class="cfg-section-title-group">' +
      '          <div class="cfg-section-icon"><svg class="ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg></div>' +
      "          <div>" +
      '            <h3 class="cfg-section-title">Governança Institucional & Parâmetros Globais da COASIS</h3>' +
      '            <p class="cfg-section-sub">Alterações aplicadas aqui afetam todos os usuários da unidade e ficam registradas na auditoria</p>' +
      "          </div>" +
      "        </div>" +
      '        <span class="cfg-tag">Exclusivo Coordenador / Admin</span>' +
      "      </div>" +
      '      <div class="cfg-fields-grid" style="margin-bottom:14px;">' +
      '        <div class="cfg-field">' +
      '          <label for="adm-criterios-global">Critério oficial da fila "Itens para Revisão" (Unidade)</label>' +
      '          <select id="adm-criterios-global" class="cfg-select">' +
      '            <option value="2">Padrão COASIS: Convergência de ≥ 2 critérios simultâneos</option>' +
      '            <option value="1">Sensibilidade Ampliada: ≥ 1 critério observado</option>' +
      '            <option value="3">Estrito: Apenas itens com todos os 3 critérios ativos</option>' +
      "          </select>" +
      "        </div>" +
      '        <div class="cfg-field">' +
      '          <label for="adm-banner-tipo">Estilo do comunicado institucional no topo</label>' +
      '          <select id="adm-banner-tipo" class="cfg-select">' +
      '            <option value="info">Informativo Institucional (Azul SOFIA)</option>' +
      '            <option value="aviso">Aviso Operacional / Manutenção (Âmbar)</option>' +
      '            <option value="sucesso">Atualização Concluída (Verde SIS)</option>' +
      "          </select>" +
      "        </div>" +
      '        <div class="cfg-field full">' +
      '          <label for="adm-banner-texto">Texto do comunicado global para toda a equipe COASIS</label>' +
      '          <input type="text" id="adm-banner-texto" class="cfg-input" placeholder="Ex.: Base oficial de OPME atualizada com dados até 29/11/2026 na Sala de Situação.">' +
      "        </div>" +
      "      </div>" +
      '      <div class="cfg-toggle-list" style="margin-bottom:16px;">' +
      '        <div class="cfg-toggle-row">' +
      '          <div class="cfg-toggle-left">' +
      '            <div class="cfg-toggle-ico"><svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></div>' +
      '            <div class="cfg-toggle-info"><strong>Fixar sensibilidade oficial para todos os Colaboradores</strong><span>Quando ativo, bloqueia a alteração individual de critérios para manter uniformidade na triagem da equipe</span></div>' +
      "          </div>" +
      '          <label class="cfg-switch"><input type="checkbox" id="adm-travar-colab-chk" checked><span class="cfg-slider"></span></label>' +
      "        </div>" +
      '        <div class="cfg-toggle-row">' +
      '          <div class="cfg-toggle-left">' +
      '            <div class="cfg-toggle-ico"><svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg></div>' +
      '            <div class="cfg-toggle-info"><strong>Exibir comunicado global no topo das páginas da SOFIA</strong><span>Mostra imediatamente uma faixa informativa acima do conteúdo para os usuários logados</span></div>' +
      "          </div>" +
      '          <label class="cfg-switch"><input type="checkbox" id="adm-banner-ativo-chk"><span class="cfg-slider"></span></label>' +
      "        </div>" +
      "      </div>" +
      '      <div class="cfg-field full">' +
      "        <label>Trilha recente de auditoria da unidade (SOFIA_AUDITORIA_ACESSO)</label>" +
      '        <div class="cfg-audit-wrap">' +
      '          <table class="cfg-audit-tbl">' +
      "            <thead><tr><th>Executado por</th><th>Ação</th><th>Detalhes</th><th>Quando</th></tr></thead>" +
      '            <tbody id="tbody-auditoria-global"><tr><td colspan="4">Nenhum evento carregado.</td></tr></tbody>' +
      "          </table>" +
      "        </div>" +
      "      </div>" +
      "    </section>" +
      "    <!-- SEÇÃO 6 (EXCLUSIVA DESENVOLVEDOR): ENGENHARIA APEX & BANCO ORACLE -->" +
      '    <section class="cfg-section admin-section" id="sec-engenharia-dev" style="display:none">' +
      '      <div class="cfg-section-head">' +
      '        <div class="cfg-section-title-group">' +
      '          <div class="cfg-section-icon"><svg class="ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg></div>' +
      "          <div>" +
      '            <h3 class="cfg-section-title">Engenharia APEX, Banco Oracle & Telemetria</h3>' +
      '            <p class="cfg-section-sub">Parâmetros técnicos de fonte de dados, tolerância da regra SQL e inspeção de ambiente</p>' +
      "          </div>" +
      "        </div>" +
      '        <span class="cfg-tag">Exclusivo Desenvolvedor</span>' +
      "      </div>" +
      '      <div class="cfg-fields-grid" style="margin-bottom:14px;">' +
      '        <div class="cfg-field">' +
      '          <label for="dev-fonte-opme">Tabela fonte prioritária (PKG_COASIS_OPME)</label>' +
      '          <select id="dev-fonte-opme" class="cfg-select">' +
      '            <option value="AUTO">Automático (Prioriza COASIS_OPME_PRESTADOR c/ fallback)</option>' +
      '            <option value="COASIS_OPME_PRESTADOR">COASIS_OPME_PRESTADOR (Base V2 — 14 colunas)</option>' +
      '            <option value="AUTORIZACAO_ITEM_OPME">AUTORIZACAO_ITEM_OPME (Base Legada V1)</option>' +
      "          </select>" +
      "        </div>" +
      '        <div class="cfg-field">' +
      '          <label for="dev-tolerancia-k">Tolerância acima do K_VALORMAX (Regra SQL)</label>' +
      '          <select id="dev-tolerancia-k" class="cfg-select">' +
      '            <option value="1.10">+10% acima do K_VALORMAX (k * 1.10 — Padrão)</option>' +
      '            <option value="1.05">+5% acima do K_VALORMAX (k * 1.05)</option>' +
      '            <option value="1.00">Estrito: Qualquer valor acima do K_VALORMAX</option>' +
      "          </select>" +
      "        </div>" +
      "      </div>" +
      '      <div class="cfg-toggle-list" style="margin-bottom:14px;">' +
      '        <div class="cfg-toggle-row">' +
      '          <div class="cfg-toggle-left">' +
      '            <div class="cfg-toggle-ico"><svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div>' +
      '            <div class="cfg-toggle-info"><strong>Telemetria de tempo de resposta AJAX / PL/SQL</strong><span>Mede em milissegundos as chamadas ao banco e habilita inspeção do payload de estado</span></div>' +
      "          </div>" +
      '          <label class="cfg-switch"><input type="checkbox" id="dev-telemetria-chk"><span class="cfg-slider"></span></label>' +
      "        </div>" +
      "      </div>" +
      '      <button type="button" class="cfg-btn-outline" id="btn-inspecionar-json">' +
      '        <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>' +
      "        <span>Inspecionar JSON de Diagnóstico e Sessão</span>" +
      "      </button>" +
      "    </section>" +
      "    <!-- BARRA DE SALVAMENTO INSTITUCIONAL (EXCLUSIVA ADMIN) -->" +
      '    <div class="cfg-actions-bar" id="bar-salvar-admin" style="display:none">' +
      '      <div class="cfg-toast" id="cfg-toast-admin">' +
      '        <svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg>' +
      '        <span id="cfg-toast-admin-msg">Parâmetros globais salvos!</span>' +
      "      </div>" +
      '      <div class="cfg-btn-group">' +
      '        <button type="button" class="cfg-btn-primary" id="btn-salvar-admin">' +
      '          <span id="ico-salvar-admin" style="display:inline-flex">' +
      ICO_SAVE +
      "</span>" +
      '          <span id="txt-salvar-admin">Aplicar Parâmetros Globais da COASIS</span>' +
      "        </button>" +
      "      </div>" +
      "    </div>" +
      "  </div>" +
      "</div>" +
      "<!-- MODAL MULTIUSO (SOLICITAÇÃO DE MÓDULO COLABORADOR / INSPETOR DEV) -->" +
      '<div class="cfg-modal-backdrop" id="cfg-modal-backdrop" role="dialog" aria-modal="true">' +
      '  <div class="cfg-modal">' +
      '    <div class="cfg-modal-head">' +
      '      <h3 id="cfg-modal-title">Módulos da SOFIA-COASIS</h3>' +
      '      <button type="button" class="cfg-btn-outline" id="btn-fechar-modal" style="padding:4px 10px;">✕</button>' +
      "    </div>" +
      '    <div class="cfg-modal-body" id="cfg-modal-body"></div>' +
      '    <div class="cfg-modal-foot" id="cfg-modal-foot"></div>' +
      "  </div>" +
      "</div>"
    );
  }

  function acoplarPilulaNoTituloPadraoApex() {
    var pill = document.getElementById("cfg-rbac-pill");
    var fallbackRow = document.getElementById("cfg-top-status-row");
    if (!pill) return;

    var barraTituloPadrao = document.querySelector(".t-Body-title, #t_Body_title");
    var temTituloVisivel =
      barraTituloPadrao &&
      barraTituloPadrao.querySelector(
        "h1, .t-Breadcrumb-label, .t-BreadcrumbRegion-titleText, .t-HeroRegion-title"
      );

    if (temTituloVisivel) {
      // Limpa eventual classe antiga no slot da esquerda (--start)
      var slotStart = barraTituloPadrao.querySelector(".t-BreadcrumbRegion-buttons--start");
      if (slotStart) {
        slotStart.classList.remove("sofia-cfg-title-slot");
      }

      var regiaoBreadcrumb =
        barraTituloPadrao.querySelector(".t-BreadcrumbRegion, .t-HeroRegion, .sofia-breadcrumb") ||
        barraTituloPadrao;
      regiaoBreadcrumb.classList.add("sofia-cfg-has-pill");

      // Prioridade estrita para o slot da DIREITA (--end), nunca o --start
      var slotDireita =
        barraTituloPadrao.querySelector(".t-BreadcrumbRegion-buttons--end") ||
        barraTituloPadrao.querySelector(
          ".t-BreadcrumbRegion-buttons:not(.t-BreadcrumbRegion-buttons--start)"
        ) ||
        barraTituloPadrao.querySelector(".t-HeroRegion-col--right");

      if (slotDireita) {
        slotDireita.classList.add("sofia-cfg-title-slot");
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
        containerTitulo.classList.add("sofia-cfg-title-bar");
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
    var callbackName = ajaxCallbackName || "AJAX_CONFIGURACOES";
    var root = document.getElementById("sofia-config-root");
    if (!root) return;
    if (root.getAttribute("data-sofia-cfg-init") === "1" && !forceReinit) return;
    root.setAttribute("data-sofia-cfg-init", "1");

    var oldPill = document.getElementById("cfg-rbac-pill");
    if (oldPill && oldPill.parentNode) {
      oldPill.parentNode.removeChild(oldPill);
    }

    root.innerHTML = montarTemplateHTML();
    acoplarPilulaNoTituloPadraoApex();

    var motorTema = window.SOFIA_TEMA;
    var estadoServidor = null;
    var loginAtual = "";
    var atalhosExpandidos = false;
    var timerAutoSave = null;
    var urlsAtuais = {
      inicio: "#",
      meuPerfil: "preview_meu_perfil_apex.html",
      painelOpme: "preview_painel_apex.html",
      lembretes: "#",
      solicitarAcesso: "#",
      centralAcessos: "#",
      gestaoPermissoes: "#",
    };

    if (motorTema) {
      window.__SOFIA_PREFS_CURRENT = null;
    }

    var prefs = motorTema
      ? motorTema.lerPreferencias()
      : {
          tema: "claro",
          escalaFonte: "padrao",
          paginaInicial: "inicio",
          modoReuniao: false,
          reguaLeitura: true,
          reduzirMovimento: false,
          periodoPadrao: "tudo",
          moedaFormato: "curto",
          csvFormato: "ptbr",
          criteriosLocal: "2",
          alertaLembretes: true,
          atalhosFavoritos: ["Painel de Controle de OPME", "Central de Lembretes"],
          _updatedAt: 0,
        };

    var opcoesAtalhos = CATALOGO_ATALHOS_PADRAO.slice();

    function mostrarToast(idToast, idMsg, msg) {
      var elT = document.getElementById(idToast);
      var elM = document.getElementById(idMsg);
      if (elM && msg) elM.textContent = msg;
      if (elT) {
        elT.classList.add("show");
        setTimeout(function () {
          elT.classList.remove("show");
        }, 3500);
      }
    }

    function nomeAmigavelTema(t) {
      if (t === "escuro") return "Modo Escuro";
      return "Institucional Claro";
    }

    function normalizarTemaEscolhido(t) {
      if (t === "escuro" || t === "claro") return t;
      return "claro";
    }

    function sincronizarVisualTema() {
      prefs.tema = normalizarTemaEscolhido(prefs.tema);
      var cards = root.querySelectorAll(".cfg-theme-card");
      for (var i = 0; i < cards.length; i++) {
        cards[i].classList.toggle(
          "selected",
          cards[i].getAttribute("data-theme") === prefs.tema
        );
      }
      var btnsEsc = root.querySelectorAll("#seg-escala .cfg-seg-btn");
      for (var e = 0; e < btnsEsc.length; e++) {
        btnsEsc[e].classList.toggle(
          "active",
          btnsEsc[e].getAttribute("data-val") === prefs.escalaFonte
        );
      }

      var badgeTema = document.getElementById("colab-tema-ativo");
      if (badgeTema) {
        badgeTema.innerHTML =
          '<span class="cfg-badge-dot"></span> ' + esc(nomeAmigavelTema(prefs.tema));
      }

      if (motorTema) {
        motorTema.aplicar(prefs);
      }
    }

    function montarPayloadSalvarPrefs() {
      if (motorTema && typeof motorTema.montarPayloadSalvarPrefs === "function") {
        return motorTema.montarPayloadSalvarPrefs(prefs);
      }
      var jsonExtras = JSON.stringify({
        periodoPadrao: prefs.periodoPadrao,
        moedaFormato: prefs.moedaFormato,
        csvFormato: prefs.csvFormato,
        criteriosLocal: prefs.criteriosLocal,
        alertaLembretes: !!prefs.alertaLembretes,
        atalhosFavoritos: prefs.atalhosFavoritos,
        _updatedAt: prefs._updatedAt || Date.now(),
      });

      return {
        x01: "SALVAR_PREFS",
        x02: prefs.tema,
        x03: prefs.escalaFonte,
        x04: "padrao",
        x05: prefs.paginaInicial,
        x06: prefs.modoReuniao ? "S" : "N",
        x07: prefs.reguaLeitura ? "S" : "N",
        x08: prefs.reduzirMovimento ? "S" : "N",
        f01: dividirEmChunks(jsonExtras, 2000),
      };
    }

    function persistirAparenciaImediata() {
      if (motorTema && typeof motorTema.persistirPreferencias === "function") {
        if (timerAutoSave) clearTimeout(timerAutoSave);
        prefs = motorTema.persistirPreferencias(prefs, {
          identificadorUsuario: loginAtual,
          callbackName: callbackName,
          salvarBanco: !isMockMode,
          debounceMs: 300,
        });
        sincronizarVisualTema();
        return;
      }
      if (motorTema) {
        prefs = motorTema.salvarCacheLocal(prefs, loginAtual, false);
        motorTema.aplicar(prefs);
      }
      sincronizarVisualTema();

      // Grava silenciosamente no banco para persistir mesmo se sair sem clicar em Salvar
      if (timerAutoSave) clearTimeout(timerAutoSave);
      timerAutoSave = setTimeout(function () {
        requisitarAjax(montarPayloadSalvarPrefs());
      }, 300);
    }

    function urlParaAtalho(nomeAtalho) {
      var low = String(nomeAtalho || "").toLowerCase();
      if (low.indexOf("opme") !== -1 || low.indexOf("dashboard") !== -1) {
        return urlsAtuais.painelOpme || "#";
      }
      if (low.indexOf("lembrete") !== -1) return urlsAtuais.lembretes || "#";
      if (low.indexOf("perfil") !== -1) return urlsAtuais.meuPerfil || "#";
      if (low.indexOf("solicitar") !== -1) return urlsAtuais.solicitarAcesso || "#";
      return urlsAtuais.inicio || "#";
    }

    function renderizarAtalhosFavoritos() {
      var picker = document.getElementById("cfg-favs-picker");
      var sideBox = document.getElementById("side-favs-links");
      if (!picker || !sideBox) return;

      var favs = Array.isArray(prefs.atalhosFavoritos) ? prefs.atalhosFavoritos : [];

      // Mantem os selecionados visiveis no topo quando recolhido para nao poluir a pagina
      var ordenados = opcoesAtalhos.slice().sort(function (a, b) {
        var sa = favs.indexOf(a.nome) !== -1 ? 0 : 1;
        var sb = favs.indexOf(b.nome) !== -1 ? 0 : 1;
        return sa - sb;
      });

      var total = ordenados.length;
      var temMais = total > LIMITE_ATALHOS_VISIVEIS;
      var visiveis =
        temMais && !atalhosExpandidos
          ? ordenados.slice(0, LIMITE_ATALHOS_VISIVEIS)
          : ordenados;
      var restantes = total - LIMITE_ATALHOS_VISIVEIS;

      var htmlChips = visiveis
        .map(function (op) {
          var sel = favs.indexOf(op.nome) !== -1;
          return (
            '<button type="button" class="cfg-fav-chip' +
            (sel ? " selected" : "") +
            '" data-fav="' +
            esc(op.nome) +
            '">' +
            "<span>" +
            (sel ? "★ " : "☆ ") +
            esc(op.nome) +
            "</span>" +
            "</button>"
          );
        })
        .join("");

      if (temMais) {
        if (!atalhosExpandidos) {
          htmlChips +=
            '<button type="button" class="cfg-fav-more-btn" id="btn-fav-saiba-mais">' +
            "<span>Saiba mais (+" +
            restantes +
            ")</span>" +
            '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>' +
            "</button>";
        } else {
          htmlChips +=
            '<button type="button" class="cfg-fav-more-btn is-expanded" id="btn-fav-saiba-mais">' +
            "<span>Mostrar menos</span>" +
            '<svg class="ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>' +
            "</button>";
        }
      }

      picker.innerHTML = htmlChips;

      var chips = picker.querySelectorAll(".cfg-fav-chip");
      for (var i = 0; i < chips.length; i++) {
        chips[i].addEventListener("click", function () {
          var nome = this.getAttribute("data-fav");
          var idx = prefs.atalhosFavoritos.indexOf(nome);
          if (idx !== -1) {
            prefs.atalhosFavoritos.splice(idx, 1);
          } else {
            if (prefs.atalhosFavoritos.length >= LIMITE_FAVORITOS) {
              mostrarToast(
                "cfg-toast-pessoal",
                "cfg-toast-pessoal-msg",
                "Limite de " + LIMITE_FAVORITOS + " atalhos rápidos atingido."
              );
              return;
            }
            prefs.atalhosFavoritos.push(nome);
          }
          renderizarAtalhosFavoritos();
        });
      }

      var btnMais = document.getElementById("btn-fav-saiba-mais");
      if (btnMais) {
        btnMais.addEventListener("click", function () {
          atalhosExpandidos = !atalhosExpandidos;
          renderizarAtalhosFavoritos();
        });
      }

      if (!favs.length) {
        sideBox.innerHTML =
          '<span class="cfg-field-hint">Marque páginas favoritas ao lado para fixá-las aqui.</span>';
      } else {
        sideBox.innerHTML = favs
          .map(function (nome) {
            return (
              '<a class="cfg-quick-link" href="' +
              esc(urlParaAtalho(nome)) +
              '">★ ' +
              esc(nome) +
              "</a>"
            );
          })
          .join("");
      }
    }

    function renderizarTabelaHistorico(tbodyId, lista, isGlobal) {
      var tb = document.getElementById(tbodyId);
      if (!tb) return;
      if (!Array.isArray(lista) || !lista.length) {
        tb.innerHTML =
          '<tr><td colspan="4" style="color:var(--text-muted)">Nenhum registro recente localizado.</td></tr>';
        return;
      }
      tb.innerHTML = lista
        .map(function (item) {
          if (isGlobal) {
            return (
              "<tr>" +
              "<td><strong>" +
              esc(item.ator || "Sistema") +
              "</strong></td>" +
              '<td><span class="cfg-acao-chip">' +
              esc(item.acao || "EVENTO") +
              "</span></td>" +
              "<td>" +
              esc(item.detalhes || item.entidade || "—") +
              "</td>" +
              '<td style="white-space:nowrap;color:var(--text-muted)">' +
              esc(item.quando || "Recente") +
              "</td>" +
              "</tr>"
            );
          }
          return (
            "<tr>" +
            '<td><span class="cfg-acao-chip">' +
            esc(item.acao || "ATUALIZAÇÃO") +
            "</span></td>" +
            "<td>" +
            esc(item.entidade || "SOFIA") +
            "</td>" +
            "<td>" +
            esc(item.detalhes || "—") +
            "</td>" +
            '<td style="white-space:nowrap;color:var(--text-muted)">' +
            esc(item.quando || "Recente") +
            "</td>" +
            "</tr>"
          );
        })
        .join("");
    }

    function sincronizarCamposComPrefs() {
      document.getElementById("cfg-regua-chk").checked = !!prefs.reguaLeitura;
      document.getElementById("cfg-motion-chk").checked = !!prefs.reduzirMovimento;
      document.getElementById("cfg-reuniao-chk").checked = !!prefs.modoReuniao;
      document.getElementById("cfg-alerta-lemb-chk").checked =
        prefs.alertaLembretes !== false;

      document.getElementById("cfg-home").value = prefs.paginaInicial || "inicio";
      document.getElementById("cfg-periodo").value = prefs.periodoPadrao || "tudo";
      document.getElementById("cfg-moeda").value = prefs.moedaFormato || "curto";
      document.getElementById("cfg-csv").value = prefs.csvFormato || "ptbr";
      var elCrit = document.getElementById("cfg-criterios-local");
      if (elCrit) {
        elCrit.value = prefs.criteriosLocal || "2";
      }

      sincronizarVisualTema();
      renderizarAtalhosFavoritos();
    }

    function aplicarDadosDoServidor(d) {
      if (!d || !d.ok) return;
      estadoServidor = d;
      loginAtual = d.login || d.email || "";

      if (d.urls) {
        for (var uk in d.urls) {
          if (d.urls[uk]) urlsAtuais[uk] = d.urls[uk];
        }
      }

      // Mescla preferências vindas do banco SOFIA_USUARIOS respeitando escolha local mais recente
      if (d.preferencias) {
        var pf = d.preferencias;
        var extrasSrv = {};
        var temExtrasDb = false;
        if (pf.prefsExtrasRaw) {
          try {
            extrasSrv = JSON.parse(pf.prefsExtrasRaw) || {};
            temExtrasDb = true;
          } catch (eJson) {}
        }
        var tsServidor = Number(extrasSrv._updatedAt || 0);
        var tsLocal = Number(prefs._updatedAt || 0);

        // Só aplica do banco se o usuário não tiver uma alteração local mais nova
        if (tsLocal === 0 || (temExtrasDb && tsServidor >= tsLocal)) {
          for (var ek in extrasSrv) {
            if (extrasSrv[ek] !== undefined) prefs[ek] = extrasSrv[ek];
          }
          if (pf.tema) prefs.tema = normalizarTemaEscolhido(pf.tema);
          if (pf.escalaFonte) prefs.escalaFonte = pf.escalaFonte;
          if (pf.paginaInicial) prefs.paginaInicial = pf.paginaInicial;
          if (pf.modoReuniao !== undefined) prefs.modoReuniao = !!pf.modoReuniao;
          if (pf.reguaLeitura !== undefined) prefs.reguaLeitura = !!pf.reguaLeitura;
          if (pf.reduzirMovimento !== undefined) {
            prefs.reduzirMovimento = !!pf.reduzirMovimento;
          }
          if (tsServidor > 0) prefs._updatedAt = tsServidor;
        }
      }

      if (motorTema) {
        prefs = motorTema.salvarCacheLocal(prefs, loginAtual, true);
      }

      // Monta lista de atalhos com base nos recursos reais liberados para o usuário
      opcoesAtalhos = CATALOGO_ATALHOS_PADRAO.slice();
      if (Array.isArray(d.recursosAutorizados) && d.recursosAutorizados.length) {
        d.recursosAutorizados.forEach(function (recNome) {
          var jaTem = opcoesAtalhos.some(function (o) {
            return o.nome === recNome;
          });
          if (!jaTem) {
            opcoesAtalhos.push({ nome: recNome, paginaKey: "inicio" });
          }
        });
      }

      var isAdmin = !!d.isAdmin;
      var isDev = !!d.isDev;
      var gerenciaAcessos = !!d.gerenciaAcessos;
      var papelNome = d.papelNome || "Colaborador";

      // Pílula RBAC (acoplada ao título padrão do APEX)
      acoplarPilulaNoTituloPadraoApex();
      var pill = document.getElementById("cfg-rbac-pill");
      var pillTxt = document.getElementById("cfg-rbac-pill-txt");
      if (pill) {
        pill.className = "cfg-rbac-pill " + (isAdmin ? "admin" : "colab");
      }
      if (pillTxt) {
        pillTxt.textContent =
          "Perfil Ativo: " +
          papelNome +
          (isAdmin ? " · Governança Total" : " · Espaço Operacional");
      }

      // Alternância limpa entre visão do Colaborador e visão do Administrador
      document.getElementById("card-espaco-colaborador").style.display = isAdmin
        ? "none"
        : "block";
      document.getElementById("card-diagnostico-admin").style.display = isAdmin
        ? "block"
        : "none";

      document.getElementById("nav-link-gov-admin").style.display = isAdmin
        ? "flex"
        : "none";
      document.getElementById("sec-governanca-admin").style.display = isAdmin
        ? "block"
        : "none";
      document.getElementById("bar-salvar-admin").style.display = isAdmin
        ? "flex"
        : "none";

      document.getElementById("nav-link-eng-dev").style.display = isDev
        ? "flex"
        : "none";
      document.getElementById("sec-engenharia-dev").style.display = isDev
        ? "block"
        : "none";

      // Dados específicos do Card Operacional do Colaborador / Chefe de Serviço
      document.getElementById("side-colab-role").textContent = papelNome;
      var qtdMod = Array.isArray(d.modulosAutorizados)
        ? d.modulosAutorizados.length
        : 0;
      document.getElementById("colab-qtd-modulos").textContent =
        qtdMod + (qtdMod === 1 ? " módulo ativo" : " módulos ativos");
      document.getElementById("colab-qtd-lembretes").innerHTML =
        d.lembretesNovos > 0
          ? '<a href="' +
            esc(urlsAtuais.lembretes) +
            '" style="color:var(--sofia-blue);text-decoration:none;font-weight:700;">' +
            d.lembretesNovos +
            " novo(s) →</a>"
          : "Nenhum pendente";

      var btnChefeP91 = document.getElementById("btn-chefe-p91");
      if (btnChefeP91) {
        btnChefeP91.style.display = !isAdmin && gerenciaAcessos ? "inline-flex" : "none";
        btnChefeP91.href = urlsAtuais.centralAcessos || "#";
        document.getElementById("lbl-chefe-p91").textContent =
          d.qtdSolicitacoesPendentes > 0
            ? "Central de Acessos (" + d.qtdSolicitacoesPendentes + " pendente)"
            : "Central de Acessos (Pág. 91)";
      }

      // Parâmetros Globais e Diagnóstico (Admin / Dev)
      var cg = d.configGlobal || {};
      var fieldCritLocal = document.getElementById("field-criterios-local");
      var selCritLocal = document.getElementById("cfg-criterios-local");
      var hintCritLocal = document.getElementById("hint-criterios-local");
      var travadoPelaCoord = cg.travarCriteriosColab !== false && !isAdmin;

      if (travadoPelaCoord) {
        if (fieldCritLocal) fieldCritLocal.style.display = "none";
        if (selCritLocal) {
          selCritLocal.value = cg.criteriosPadrao || "2";
          selCritLocal.disabled = true;
        }
      } else {
        if (fieldCritLocal) fieldCritLocal.style.display = "";
        if (selCritLocal) selCritLocal.disabled = false;
        if (hintCritLocal) {
          hintCritLocal.textContent = isAdmin
            ? "Preferência individual de abertura (ajuste o padrão de toda a unidade na seção Governança abaixo)."
            : "Ajuste exploratório liberado pela Coordenação para a sua sessão.";
        }
      }

      if (isAdmin) {
        document.getElementById("adm-criterios-global").value =
          cg.criteriosPadrao || "2";
        document.getElementById("adm-travar-colab-chk").checked =
          cg.travarCriteriosColab !== false;
        document.getElementById("adm-banner-ativo-chk").checked = !!cg.bannerAtivo;
        document.getElementById("adm-banner-tipo").value = cg.bannerTipo || "info";
        document.getElementById("adm-banner-texto").value = cg.bannerTexto || "";
        document.getElementById("lbl-cache-global").textContent =
          "Invalidar Cache Global (v" + (cg.cacheVersao || "1") + ")";

        document.getElementById("btn-adm-p91").href = urlsAtuais.centralAcessos || "#";
        document.getElementById("btn-adm-p93").href =
          urlsAtuais.gestaoPermissoes || "#";
        document.getElementById("lbl-adm-p91").textContent =
          d.qtdSolicitacoesPendentes > 0
            ? "Central de Acessos (" + d.qtdSolicitacoesPendentes + " pendentes)"
            : "Central de Acessos (Pág. 91)";

        if (d.diagnostico) {
          document.getElementById("adm-pkg-status").textContent =
            d.diagnostico.pkgOpmeStatus || "ONLINE";
          document.getElementById("adm-tab-ativa").textContent =
            d.diagnostico.tabelaOpmeAtiva || "COASIS_OPME_PRESTADOR";
          document.getElementById("adm-base-volume").textContent =
            nBr(d.diagnostico.opmeTotalItens) +
            " itens · " +
            nBr(d.diagnostico.opmeTotalGuias) +
            " guias";
          document.getElementById("adm-usr-ativos").textContent =
            nBr(d.diagnostico.usuariosAtivos) + " ativos";
        }

        if (isDev) {
          document.getElementById("dev-fonte-opme").value = cg.fonteDados || "AUTO";
          document.getElementById("dev-tolerancia-k").value =
            cg.toleranciaK || "1.10";
          document.getElementById("dev-telemetria-chk").checked = !!cg.telemetriaAjax;
          document.getElementById("row-telemetria-ms").style.display =
            cg.telemetriaAjax ? "flex" : "none";
        }
      }

      if (motorTema) {
        motorTema.salvarBannerGlobalCache({
          ativo: !!cg.bannerAtivo,
          tipo: cg.bannerTipo || "info",
          texto: cg.bannerTexto || "",
        });
      }

      if (isAdmin) {
        renderizarTabelaHistorico(
          "tbody-auditoria-global",
          d.auditoriaGlobal || [],
          true
        );
      }

      sincronizarCamposComPrefs();
    }

    function requisitarAjax(payload, onSuccess, onError) {
      var t0 = performance.now ? performance.now() : Date.now();

      if (window.SOFIA_MOCK_CONFIG_DATA && payload.x01 === "CARREGAR") {
        aplicarDadosDoServidor(window.SOFIA_MOCK_CONFIG_DATA);
        return;
      }

      if (!window.apex || !window.apex.server || !window.apex.server.process) {
        if (onSuccess) {
          onSuccess({
            ok: true,
            cacheVersao: String(
              Number(
                (estadoServidor &&
                  estadoServidor.configGlobal &&
                  estadoServidor.configGlobal.cacheVersao) ||
                  1
              ) + 1
            ),
            mensagem: "Suas preferências foram salvas com sucesso!",
          });
        }
        return;
      }

      try {
        window.apex.server.process(callbackName, payload, {
          dataType: "json",
          success: function (res) {
            var dt = Math.round(
              (performance.now ? performance.now() : Date.now()) - t0
            );
            var elMs = document.getElementById("adm-ajax-ms");
            if (elMs) elMs.textContent = dt + " ms";
            if (
              document.getElementById("dev-telemetria-chk") &&
              document.getElementById("dev-telemetria-chk").checked &&
              window.console
            ) {
              console.info("[SOFIA Telemetria AJAX]", payload.x01, dt + " ms", res);
            }
            if (onSuccess) onSuccess(res);
          },
          error: function () {
            if (onError) onError();
          },
        });
      } catch (e) {
        if (onError) onError();
      }
    }

    // Eventos interativos de Aparência (aplicam e persistem NA HORA!)
    var themeCards = root.querySelectorAll(".cfg-theme-card");
    for (var tc = 0; tc < themeCards.length; tc++) {
      themeCards[tc].addEventListener("click", function () {
        prefs.tema = normalizarTemaEscolhido(this.getAttribute("data-theme"));
        persistirAparenciaImediata();
      });
    }

    var btnsEscala = root.querySelectorAll("#seg-escala .cfg-seg-btn");
    for (var be = 0; be < btnsEscala.length; be++) {
      btnsEscala[be].addEventListener("click", function () {
        prefs.escalaFonte = this.getAttribute("data-val") || "padrao";
        persistirAparenciaImediata();
      });
    }

    document.getElementById("cfg-regua-chk").addEventListener("change", function () {
      prefs.reguaLeitura = this.checked;
      persistirAparenciaImediata();
    });
    document.getElementById("cfg-motion-chk").addEventListener("change", function () {
      prefs.reduzirMovimento = this.checked;
      persistirAparenciaImediata();
    });
    document.getElementById("cfg-reuniao-chk").addEventListener("change", function () {
      prefs.modoReuniao = this.checked;
      persistirAparenciaImediata();
    });

    // Navegação lateral suave
    var navLinks = root.querySelectorAll(".cfg-nav-link");
    for (var nl = 0; nl < navLinks.length; nl++) {
      navLinks[nl].addEventListener("click", function () {
        for (var j = 0; j < navLinks.length; j++) {
          navLinks[j].classList.remove("active");
        }
        this.classList.add("active");
      });
    }

    // Preview ao vivo do Comunicado Institucional quando Admin edita
    function atualizarPreviewBannerAdmin() {
      if (!motorTema) return;
      var ativo = document.getElementById("adm-banner-ativo-chk").checked;
      var tipo = document.getElementById("adm-banner-tipo").value;
      var texto = document.getElementById("adm-banner-texto").value;
      motorTema.renderizarBannerGlobal({ ativo: ativo, tipo: tipo, texto: texto });
    }
    document
      .getElementById("adm-banner-ativo-chk")
      .addEventListener("change", atualizarPreviewBannerAdmin);
    document
      .getElementById("adm-banner-tipo")
      .addEventListener("change", atualizarPreviewBannerAdmin);
    document
      .getElementById("adm-banner-texto")
      .addEventListener("input", atualizarPreviewBannerAdmin);

    document
      .getElementById("dev-telemetria-chk")
      .addEventListener("change", function () {
        document.getElementById("row-telemetria-ms").style.display = this.checked
          ? "flex"
          : "none";
      });

    // Modal Multiuso
    var modalBackdrop = document.getElementById("cfg-modal-backdrop");
    var modalTitle = document.getElementById("cfg-modal-title");
    var modalBody = document.getElementById("cfg-modal-body");
    var modalFoot = document.getElementById("cfg-modal-foot");

    function fecharModal() {
      modalBackdrop.classList.remove("open");
    }
    document.getElementById("btn-fechar-modal").addEventListener("click", fecharModal);
    modalBackdrop.addEventListener("click", function (ev) {
      if (ev.target === modalBackdrop) fecharModal();
    });

    function abrirModalModulosColaborador() {
      var liberados =
        (estadoServidor && estadoServidor.modulosAutorizados) || [];
      var disponiveis =
        (estadoServidor && estadoServidor.modulosDisponiveisSolicitar) || [];

      modalTitle.textContent = "Meus Módulos & Solicitação de Acesso";
      modalBody.innerHTML =
        "<div><strong>Módulos já liberados para o seu usuário (" +
        liberados.length +
        "):</strong></div>" +
        '<div class="cfg-mod-list">' +
        (liberados.length
          ? liberados
              .map(function (m) {
                return '<span class="cfg-mod-pill active-mod">✓ ' + esc(m) + "</span>";
              })
              .join("")
          : '<span class="cfg-field-hint">Nenhum módulo listado.</span>') +
        "</div>" +
        "<div><strong>Módulos disponíveis para solicitar (" +
        disponiveis.length +
        "):</strong></div>" +
        '<div class="cfg-mod-list">' +
        (disponiveis.length
          ? disponiveis
              .map(function (m) {
                return '<span class="cfg-mod-pill">+ ' + esc(m) + "</span>";
              })
              .join("")
          : '<span class="cfg-field-hint">Todos os módulos ativos já estão habilitados para você.</span>') +
        "</div>" +
        '<p style="margin:8px 0 0 0;font-size:12px;color:var(--text-muted)">As solicitações de acesso passam por aprovação da Coordenação / Chefia de Serviço na Central de Acessos da SOFIA.</p>';

      modalFoot.innerHTML =
        '<button type="button" class="cfg-btn-outline" id="m-btn-cancel">Fechar</button>' +
        '<a href="' +
        esc(urlsAtuais.solicitarAcesso || "#") +
        '" class="cfg-btn-primary" style="text-decoration:none;">Ir para Solicitar Acesso (Pág. 90)</a>';

      document.getElementById("m-btn-cancel").onclick = fecharModal;
      modalBackdrop.classList.add("open");
    }

    var btnAbrirModalMod = document.getElementById("btn-abrir-modal-modulo");
    if (btnAbrirModalMod) {
      btnAbrirModalMod.addEventListener("click", abrirModalModulosColaborador);
    }

    // Ação Colaborador: Limpar apenas filtros temporários de painéis
    document
      .getElementById("btn-limpar-filtros-locais")
      .addEventListener("click", function () {
        try {
          var remover = [];
          for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (k && (k.indexOf("coasis_filtro") === 0 || k.indexOf("opme_filtro") === 0)) {
              remover.push(k);
            }
          }
          remover.forEach(function (rk) {
            localStorage.removeItem(rk);
          });
        } catch (e) {}
        mostrarToast(
          "cfg-toast-pessoal",
          "cfg-toast-pessoal-msg",
          "Filtros temporários limpos! Suas preferências visuais foram mantidas."
        );
      });

    // Inspetor JSON Técnico (Exclusivo Desenvolvedor)
    document
      .getElementById("btn-inspecionar-json")
      .addEventListener("click", function () {
        modalTitle.textContent = "Inspetor Técnico de Estado & Diagnóstico (Dev)";
        modalBody.innerHTML =
          '<pre class="cfg-code-pre">' +
          esc(
            JSON.stringify(
              {
                temaEfetivoDOM:
                  document.documentElement.getAttribute("data-sofia-theme"),
                preferenciasLocais: prefs,
                payloadServidor: estadoServidor,
              },
              null,
              2
            )
          ) +
          "</pre>";
        modalFoot.innerHTML =
          '<button type="button" class="cfg-btn-primary" id="m-btn-ok">Fechar</button>';
        document.getElementById("m-btn-ok").onclick = fecharModal;
        modalBackdrop.classList.add("open");
      });

    // Restaurar Padrão Pessoal
    document
      .getElementById("btn-restaurar-pessoal")
      .addEventListener("click", function () {
        var defs = motorTema ? motorTema.DEFAULTS : {};
        for (var k in defs) {
          if (Object.prototype.hasOwnProperty.call(defs, k)) {
            prefs[k] = Array.isArray(defs[k]) ? defs[k].slice() : defs[k];
          }
        }
        if (motorTema) {
          prefs = motorTema.salvarCacheLocal(prefs, loginAtual, false);
        }
        sincronizarCamposComPrefs();
        mostrarToast(
          "cfg-toast-pessoal",
          "cfg-toast-pessoal-msg",
          "Preferências restauradas para o padrão institucional! Clique em Salvar para gravar no banco."
        );
      });

    // Salvar Minhas Preferências (Todos os Perfis -> SOFIA_USUARIOS)
    document
      .getElementById("btn-salvar-pessoal")
      .addEventListener("click", function () {
        prefs.paginaInicial = document.getElementById("cfg-home").value;
        prefs.periodoPadrao = document.getElementById("cfg-periodo").value;
        prefs.moedaFormato = document.getElementById("cfg-moeda").value;
        prefs.csvFormato = document.getElementById("cfg-csv").value;
        var elCritSave = document.getElementById("cfg-criterios-local");
        if (elCritSave && !elCritSave.disabled) {
          prefs.criteriosLocal = elCritSave.value;
        }
        prefs.alertaLembretes =
          document.getElementById("cfg-alerta-lemb-chk").checked;

        if (motorTema) {
          prefs = motorTema.salvarCacheLocal(prefs, loginAtual, false);
          motorTema.aplicar(prefs);
        }

        if (timerAutoSave) clearTimeout(timerAutoSave);

        var btn = document.getElementById("btn-salvar-pessoal");
        var ico = document.getElementById("ico-salvar-pessoal");
        var txt = document.getElementById("txt-salvar-pessoal");
        btn.disabled = true;
        ico.innerHTML = ICO_SPIN;
        txt.textContent = "Salvando...";

        requisitarAjax(
          montarPayloadSalvarPrefs(),
          function (res) {
            btn.disabled = false;
            if (res && res.ok) {
              btn.classList.add("is-saved");
              ico.innerHTML = ICO_CHECK;
              txt.textContent = "Preferências Salvas";
              mostrarToast(
                "cfg-toast-pessoal",
                "cfg-toast-pessoal-msg",
                res.mensagem || "Suas preferências foram salvas com sucesso!"
              );
              setTimeout(function () {
                btn.classList.remove("is-saved");
                ico.innerHTML = ICO_SAVE;
                txt.textContent = "Salvar Minhas Preferências";
              }, 2600);
            } else {
              ico.innerHTML = ICO_SAVE;
              txt.textContent = "Salvar Minhas Preferências";
              mostrarToast(
                "cfg-toast-pessoal",
                "cfg-toast-pessoal-msg",
                (res && res.mensagem) ||
                  "Preferências mantidas no navegador (falha ao gravar no banco)."
              );
            }
          },
          function () {
            btn.disabled = false;
            ico.innerHTML = ICO_SAVE;
            txt.textContent = "Salvar Minhas Preferências";
            mostrarToast(
              "cfg-toast-pessoal",
              "cfg-toast-pessoal-msg",
              "Preferências mantidas no navegador! Verifique o callback AJAX_CONFIGURACOES no APEX."
            );
          }
        );
      });

    // Salvar Parâmetros Globais COASIS (Exclusivo Admin -> SOFIA_CONFIG_SISTEMA)
    document
      .getElementById("btn-salvar-admin")
      .addEventListener("click", function () {
        var btn = document.getElementById("btn-salvar-admin");
        var ico = document.getElementById("ico-salvar-admin");
        var txt = document.getElementById("txt-salvar-admin");

        var bannerObj = {
          ativo: document.getElementById("adm-banner-ativo-chk").checked,
          tipo: document.getElementById("adm-banner-tipo").value,
          texto: document.getElementById("adm-banner-texto").value.trim(),
        };

        btn.disabled = true;
        ico.innerHTML = ICO_SPIN;
        txt.textContent = "Aplicando na Unidade...";

        requisitarAjax(
          {
            x01: "SALVAR_ADMIN",
            x02: document.getElementById("adm-criterios-global").value,
            x03: document.getElementById("adm-travar-colab-chk").checked ? "S" : "N",
            x04: bannerObj.ativo ? "S" : "N",
            x05: bannerObj.tipo,
            x06: bannerObj.texto,
            x07: document.getElementById("dev-fonte-opme").value,
            x08: document.getElementById("dev-tolerancia-k").value,
            x09: document.getElementById("dev-telemetria-chk").checked ? "S" : "N",
          },
          function (res) {
            btn.disabled = false;
            ico.innerHTML = ICO_CHECK;
            txt.textContent = "Parâmetros Aplicados";
            if (motorTema) motorTema.salvarBannerGlobalCache(bannerObj);
            mostrarToast(
              "cfg-toast-admin",
              "cfg-toast-admin-msg",
              (res && res.mensagem) ||
                "Parâmetros institucionais da COASIS salvos com sucesso!"
            );
            setTimeout(function () {
              ico.innerHTML = ICO_SAVE;
              txt.textContent = "Aplicar Parâmetros Globais da COASIS";
            }, 2600);
          },
          function () {
            btn.disabled = false;
            ico.innerHTML = ICO_SAVE;
            txt.textContent = "Aplicar Parâmetros Globais da COASIS";
          }
        );
      });

    // Invalidar Cache Global (Exclusivo Admin)
    document
      .getElementById("btn-invalidar-cache-global")
      .addEventListener("click", function () {
        requisitarAjax({ x01: "LIMPAR_CACHE_GLOBAL" }, function (res) {
          if (res && res.ok) {
            document.getElementById("lbl-cache-global").textContent =
              "Invalidar Cache Global (v" + (res.cacheVersao || "2") + ")";
            mostrarToast(
              "cfg-toast-admin",
              "cfg-toast-admin-msg",
              res.mensagem || "Cache global invalidado!"
            );
          }
        });
      });

    window.__SOFIA_CFG_SYNC_EXTERNO = function () {
      if (!motorTema) return;
      var maisRecente = motorTema.lerPreferencias(loginAtual);
      if (maisRecente && maisRecente.tema && maisRecente.tema !== prefs.tema) {
        prefs.tema = maisRecente.tema;
        prefs._updatedAt = maisRecente._updatedAt || prefs._updatedAt;
        sincronizarVisualTema();
      }
    };

    if (!window.__SOFIA_CFG_TEMA_LISTENER_BOUND) {
      window.__SOFIA_CFG_TEMA_LISTENER_BOUND = true;
      window.addEventListener("sofia:tema-alterado", function () {
        if (typeof window.__SOFIA_CFG_SYNC_EXTERNO === "function") {
          window.__SOFIA_CFG_SYNC_EXTERNO();
        }
      });
    }

    sincronizarCamposComPrefs();
    requisitarAjax({ x01: "CARREGAR" }, aplicarDadosDoServidor);
  }

  window.SOFIA_CONFIGURACOES = {
    init: init,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      if (document.getElementById("sofia-config-root")) {
        init("AJAX_CONFIGURACOES");
      }
    });
  } else if (document.getElementById("sofia-config-root")) {
    setTimeout(function () {
      init("AJAX_CONFIGURACOES");
    }, 0);
  }
})();
