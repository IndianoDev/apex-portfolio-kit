"""Gera os artefatos prontos para subir no Oracle APEX 23.2.0.

Uso:
    python apex/gerar_pacote_apex.py

Saídas geradas em `apex/saida/` (pasta ignorada pelo git por governança):
  1. coasis_opme_carga.csv        -> Planilha pronta para o Data Workshop (tabela COASIS_OPME)
  2. arquivos_estaticos_apex.zip  -> ZIP único (plotly.min.js + CSS + JS) para Static Application Files
  3. preview_painel_apex.html     -> Simulador idêntico ao componente que roda dentro da página APEX
"""
import json
import shutil
import sys
import zipfile
from pathlib import Path

import numpy as np
import pandas as pd
import plotly

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ))

from src.agg import (  # noqa: E402
    K_MIN_DEGENERADO,
    TOL_K,
    categoria_estrutura,
    preparar_dash,
    situacao_item,
    tipo_material,
)
from src.load import carregar_base  # noqa: E402
from src.outliers import z_robusto  # noqa: E402

APEX_DIR = Path(__file__).resolve().parent
WEB_DIR = APEX_DIR / "web"
SAIDA_DIR = APEX_DIR / "saida"


def _num_ou_none(v, casas: int = 2):
    if v is None or pd.isna(v):
        return None
    return round(float(v), casas)


def exportar_csv_data_workshop(d: pd.DataFrame) -> Path:
    """CSV limpo com as 11 colunas do sistema de origem + R_IFOREST pré-calculado."""
    out = pd.DataFrame(
        {
            "HANDLE_OPME": d["HANDLE_OPME"].astype("int64"),
            "AUTORIZACAO": d["AUTORIZACAO"].astype("int64"),
            "DATAAUTORIZACAO": d["DATAAUTORIZACAO"].dt.strftime("%Y-%m-%d %H:%M:%S").fillna(""),
            "ESTRUTURA": d["ESTRUTURA"].fillna(""),
            "DESCRICAO": d["DESCRICAO"].fillna(""),
            "QUANTIDADESOLICITADA": d["QUANTIDADESOLICITADA"].fillna(1).astype("int64"),
            "VALORSOLICITADO": d["VALORSOLICITADO"].round(2),
            "VALORAUTORIZADO": d["VALORAUTORIZADO"].round(2),
            "K_VALORMAX": d["K_VALORMAX"].round(2),
            "K_VALORMED": d["K_VALORMED"].round(2),
            "K_VALORMIN": d["K_VALORMIN"].round(2),
            "R_IFOREST": d["r_iforest"].astype("int8"),
        }
    )
    destino = SAIDA_DIR / "coasis_opme_carga.csv"
    out.to_csv(destino, index=False, encoding="utf-8")
    return destino


def empacotar_estaticos() -> tuple[Path, Path]:
    """Cria o ZIP para Static Application Files (com Unzip File = Yes no APEX)."""
    plotly_js = Path(plotly.__file__).parent / "package_data" / "plotly.min.js"
    if not plotly_js.exists():
        raise FileNotFoundError(f"plotly.min.js não encontrado em {plotly_js}")

    destino_zip = SAIDA_DIR / "arquivos_estaticos_apex.zip"
    extras_web = [
        "sofia_meu_perfil.css",
        "sofia_meu_perfil.js",
        "sofia_navbar_perfil.js",
        "sofia_navbar_tema.js",
        "sofia_tema_global.css",
        "sofia_tema_global.js",
        "sofia_configuracoes.css",
        "sofia_configuracoes.js",
    ]
    with zipfile.ZipFile(destino_zip, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
        zf.write(plotly_js, arcname="plotly.min.js")
        zf.write(WEB_DIR / "coasis_dash.css", arcname="coasis_dash.css")
        zf.write(WEB_DIR / "coasis_dash.js", arcname="coasis_dash.js")
        for nome_arq in extras_web:
            if (WEB_DIR / nome_arq).exists():
                zf.write(WEB_DIR / nome_arq, arcname=nome_arq)

    destino_zip_perfil = SAIDA_DIR / "meu_perfil_estaticos_apex.zip"
    if (WEB_DIR / "sofia_meu_perfil.css").exists() and (WEB_DIR / "sofia_meu_perfil.js").exists():
        with zipfile.ZipFile(destino_zip_perfil, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zfp:
            zfp.write(WEB_DIR / "sofia_meu_perfil.css", arcname="sofia_meu_perfil.css")
            zfp.write(WEB_DIR / "sofia_meu_perfil.js", arcname="sofia_meu_perfil.js")
            if (WEB_DIR / "sofia_navbar_perfil.js").exists():
                zfp.write(WEB_DIR / "sofia_navbar_perfil.js", arcname="sofia_navbar_perfil.js")
            if (WEB_DIR / "sofia_navbar_tema.js").exists():
                zfp.write(WEB_DIR / "sofia_navbar_tema.js", arcname="sofia_navbar_tema.js")

    destino_zip_cfg = SAIDA_DIR / "configuracoes_estaticos_apex.zip"
    arqs_cfg = [
        "sofia_tema_global.css",
        "sofia_tema_global.js",
        "sofia_navbar_tema.js",
        "sofia_configuracoes.css",
        "sofia_configuracoes.js",
    ]
    if all((WEB_DIR / a).exists() for a in arqs_cfg):
        with zipfile.ZipFile(destino_zip_cfg, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zfc:
            for a in arqs_cfg:
                zfc.write(WEB_DIR / a, arcname=a)
    shutil.copy2(WEB_DIR / "coasis_dash.css", SAIDA_DIR / "coasis_dash.css")
    shutil.copy2(WEB_DIR / "coasis_dash.js", SAIDA_DIR / "coasis_dash.js")
    return destino_zip, plotly_js


def _txt_ou_none(v, max_len: int | None = None) -> str | None:
    if v is None or pd.isna(v):
        return None
    s = str(v).strip()
    if not s:
        return None
    return s[:max_len] if max_len else s


def carregar_base_v2_sql_preview() -> pd.DataFrame | None:
    """Carrega a extração oficial de 14 colunas (saneada) espelhando exatamente a PKG_COASIS_OPME."""
    csv_bruto = RAIZ / "query_oficial_opme_painel.csv"
    csv_limpo = SAIDA_DIR / "opme_carga_limpa_apex.csv"

    if csv_bruto.exists() and (
        not csv_limpo.exists() or csv_limpo.stat().st_mtime < csv_bruto.stat().st_mtime
    ):
        from apex.limpar_carga_opme import processar_e_validar

        processar_e_validar(csv_bruto, csv_limpo)

    if not csv_limpo.exists():
        return None

    raw = pd.read_csv(
        csv_limpo,
        dtype={
            "CODIGO_EVENTO": str,
            "DESCRICAO_EVENTO": str,
            "PRESTADOR_SOLICITANTE": str,
            "NIVEL_AUTORIZACAO": str,
            "REVERTIDO_POR": str,
        },
    )

    dt = pd.to_datetime(raw["DATA_AUTORIZACAO"], errors="coerce")
    qtd = pd.to_numeric(raw["QUANTIDADE_SOLICITADA"], errors="coerce").fillna(1).astype("int64")
    solic = pd.to_numeric(raw["VALOR_SOLICITADO"], errors="coerce")
    autor = pd.to_numeric(raw["VALOR_AUTORIZADO"], errors="coerce")
    kmin = pd.to_numeric(raw["VALOR_MINIMO"], errors="coerce")
    kmed = pd.to_numeric(raw["VALOR_MEDIO"], errors="coerce")
    kmax = pd.to_numeric(raw["VALOR_MAXIMO"], errors="coerce")
    estr = raw["CODIGO_EVENTO"].fillna("").astype(str).str.strip()
    desc = raw["DESCRICAO_EVENTO"].fillna("").astype(str).str.strip()

    d = pd.DataFrame(
        {
            "AUTORIZACAO": pd.to_numeric(raw["AUTORIZACAO"], errors="raise").astype("int64"),
            "DATAAUTORIZACAO": dt,
            "mes": dt.dt.to_period("M").dt.to_timestamp(),
            "ESTRUTURA": estr,
            "DESCRICAO": desc,
            "QUANTIDADESOLICITADA": qtd,
            "VALORSOLICITADO": solic,
            "VALORAUTORIZADO": autor,
            "K_VALORMIN": kmin,
            "K_VALORMED": kmed,
            "K_VALORMAX": kmax,
            "PRESTADOR_SOLICITANTE": raw.get("PRESTADOR_SOLICITANTE", pd.Series("", index=raw.index)).fillna(""),
            "NIVEL_AUTORIZACAO": raw.get("NIVEL_AUTORIZACAO", pd.Series("", index=raw.index)).fillna(""),
            "REVERTIDO_POR": raw.get("REVERTIDO_POR", pd.Series("", index=raw.index)).fillna(""),
        }
    )

    d["categoria"] = categoria_estrutura(d["ESTRUTURA"])
    d["tipo_material"] = tipo_material(d["DESCRICAO"])
    d["situacao"] = situacao_item(d)

    k_ok = d["K_VALORMAX"].notna() & (d["K_VALORMAX"] != d["K_VALORMIN"]) & (d["K_VALORMIN"] > K_MIN_DEGENERADO)
    d["excesso_rs"] = np.where(
        k_ok, (d["VALORAUTORIZADO"] - d["K_VALORMAX"]).clip(lower=0).fillna(0) * qtd, 0.0
    )

    ln_autor = np.log(d["VALORAUTORIZADO"].where(d["VALORAUTORIZADO"] > 0))
    n_grupo = d["ESTRUTURA"].map(d["ESTRUTURA"].value_counts())
    d["r_grupo"] = (z_robusto(ln_autor, d["ESTRUTURA"]).abs() > 3.5) & (n_grupo >= 8)
    d["r_extremo"] = z_robusto(ln_autor).abs() > 3.5
    d["r_acima_k"] = k_ok & (d["VALORAUTORIZADO"] > d["K_VALORMAX"] * (1 + TOL_K))
    d["score_rev"] = (
        d["r_grupo"].astype("int8") + d["r_extremo"].astype("int8") + d["r_acima_k"].astype("int8")
    )

    nomes_mot = [
        ("r_grupo", "fora do padrão do código"),
        ("r_extremo", "valor extremo"),
        ("r_acima_k", "autorizado acima da faixa K"),
    ]
    mot_txt = np.full(len(d), "", dtype=object)
    for col_m, rot_m in nomes_mot:
        mot_txt = mot_txt + np.where(d[col_m].to_numpy(), rot_m + "; ", "").astype(object)
    d["motivos"] = pd.Series(mot_txt, index=d.index).str.rstrip("; ")
    return d


def gerar_preview_html(d: pd.DataFrame, plotly_js: Path) -> Path:
    """Gera um HTML local usando exatamente o mesmo payload JSON do PKG_COASIS_OPME."""
    datas_iso = d["DATAAUTORIZACAO"].dt.strftime("%Y-%m-%d")
    meses_iso = d["mes"].dt.strftime("%Y-%m")
    tem_prest = "PRESTADOR_SOLICITANTE" in d.columns
    tem_nivel = "NIVEL_AUTORIZACAO" in d.columns
    tem_rev = "REVERTIDO_POR" in d.columns

    rows = []
    for i in range(len(d)):
        dt_val = datas_iso.iat[i]
        mes_val = meses_iso.iat[i]
        rows.append(
            [
                int(d["AUTORIZACAO"].iat[i]),
                None if pd.isna(dt_val) else str(dt_val),
                None if pd.isna(mes_val) else str(mes_val),
                str(d["categoria"].iat[i]),
                str(d["tipo_material"].iat[i]),
                str(d["situacao"].iat[i]),
                str(d["ESTRUTURA"].iat[i]),
                str(d["DESCRICAO"].iat[i])[:220],
                int(d["QUANTIDADESOLICITADA"].iat[i]),
                _num_ou_none(d["VALORSOLICITADO"].iat[i]),
                _num_ou_none(d["VALORAUTORIZADO"].iat[i]),
                _num_ou_none(d["K_VALORMAX"].iat[i]),
                round(float(d["excesso_rs"].iat[i]), 2),
                int(d["score_rev"].iat[i]),
                str(d["motivos"].iat[i] or ""),
                _txt_ou_none(d["PRESTADOR_SOLICITANTE"].iat[i], 140) if tem_prest else None,
                _txt_ou_none(d["NIVEL_AUTORIZACAO"].iat[i], 30) if tem_nivel else None,
                _txt_ou_none(d["REVERTIDO_POR"].iat[i], 100) if tem_rev else None,
            ]
        )

    payload_json = json.dumps({"versao": "23.2", "rows": rows}, ensure_ascii=False, separators=(",", ":"))
    css_txt = (WEB_DIR / "coasis_dash.css").read_text(encoding="utf-8")
    js_txt = (WEB_DIR / "coasis_dash.js").read_text(encoding="utf-8")
    plotly_uri = plotly_js.resolve().as_uri()
    fundo_jpg = SAIDA_DIR / "fundo_sofia.jpg"
    bg_extra = (
        f'background-image: url("{fundo_jpg.resolve().as_uri()}"); '
        "background-size: cover; background-position: center; background-attachment: fixed;"
        if fundo_jpg.exists()
        else "background: radial-gradient(ellipse at 50% 38%, #FFFFFF 0%, #E6F4FF 42%, #7CC4F2 78%, #0766B5 100%) fixed;"
    )

    html = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Preview SOFIA-COASIS (APEX 23.2.0) — Controle de OPME</title>
  <style>
    html, body {{ margin: 0; padding: 0; min-height: 100vh; {bg_extra} }}
    .apex-sim-bar {{
      background: #005CA9; color: rgba(255,255,255,0.88); font-family: "Segoe UI", sans-serif;
      font-size: 13px; height: 44px; padding: 0 18px; box-shadow: 0 2px 8px rgba(0,38,77,0.22);
      display: flex; justify-content: space-between; align-items: center;
    }}
    .apex-sim-bar b {{ color: #FFFFFF; letter-spacing: 0.4px; }}
    {(WEB_DIR / "sofia_tema_global.css").read_text(encoding="utf-8") if (WEB_DIR / "sofia_tema_global.css").exists() else ""}
    {css_txt}
  </style>
</head>
<body>
  <div class="apex-sim-bar t-Header-navBar">
    <div><b>☰ &nbsp;SOFIA-COASIS</b></div>
    <div class="sim-instituicao" style="border:1px solid rgba(0,30,65,0.45);padding:3px 18px;font-size:11px;font-weight:700;color:#062343">INSTITUIÇÃO</div>
    <div style="display:flex;align-items:center;gap:12px;font-size:11.5px">
      <a href="preview_configuracoes_apex.html" style="color:#FFF;text-decoration:none;background:rgba(255,255,255,0.14);padding:4px 10px;border-radius:999px;font-weight:600;">⚙ Configurações</a>
      <span>Simulador Página 20 · APEX 23.2.0</span>
    </div>
  </div>
  <div id="coasis-opme-root"></div>
  <script>{(WEB_DIR / "sofia_tema_global.js").read_text(encoding="utf-8") if (WEB_DIR / "sofia_tema_global.js").exists() else ""}</script>
  <script>{(WEB_DIR / "sofia_navbar_tema.js").read_text(encoding="utf-8") if (WEB_DIR / "sofia_navbar_tema.js").exists() else ""}</script>
  <script src="{plotly_uri}"></script>
  <script>window.COASIS_INLINE_DATA = {payload_json};</script>
  <script>{js_txt}</script>
</body>
</html>
"""
    destino_html = SAIDA_DIR / "preview_painel_apex.html"
    destino_html.write_text(html, encoding="utf-8")
    return destino_html


def injetar_pagina_20() -> Path | None:
    """Se f219_page_20.sql estiver em apex/saida/, gera f219_page_20_painel_opme.sql pronto para Import."""
    import shutil

    orig = SAIDA_DIR / "f219_page_20.sql"
    bkp = SAIDA_DIR / "f219_page_20_backup_original.sql"
    novo = SAIDA_DIR / "f219_page_20_painel_opme.sql"

    fonte = bkp if bkp.exists() else orig
    if not fonte.exists():
        return None
    if not bkp.exists():
        shutil.copy2(orig, bkp)

    txt = fonte.read_text(encoding="ascii")

    # 1. JS + CSS File URLs na definição da Página 20 (preservando sofia_sala_situacao.css)
    alvo_css = ",p_css_file_urls=>'#APP_FILES#sofia_sala_situacao.css?v=20261019_02'"
    novo_js_css = (
        ",p_javascript_file_urls=>wwv_flow_string.join(wwv_flow_t_varchar2(\n"
        "'#APP_FILES#sofia_tema_global.js?v=20261210_01',\n"
        "'#APP_FILES#plotly.min.js',\n"
        "'#APP_FILES#coasis_dash.js'))\n"
        ",p_css_file_urls=>wwv_flow_string.join(wwv_flow_t_varchar2(\n"
        "'#APP_FILES#sofia_sala_situacao.css?v=20261019_02',\n"
        "'#APP_FILES#sofia_tema_global.css?v=20261210_01',\n"
        "'#APP_FILES#coasis_dash.css'))"
    )
    assert alvo_css in txt, "p_css_file_urls original não encontrado em f219_page_20.sql"
    txt = txt.replace(alvo_css, novo_js_css, 1)

    # 2. Oculta cabeçalho/padding extra das regiões container do APEX
    alvo_inline_fim = "'    border-radius: 0 !important;',\n'}'))"
    novo_inline_fim = (
        "'    border-radius: 0 !important;',\n"
        "'}',\n"
        "'',\n"
        "'#sofia-dashboard-content > .t-Region-header,',\n"
        "'#coasis-opme-region > .t-Region-header {',\n"
        "'    display: none !important;',\n"
        "'}',\n"
        "'#sofia-dashboard-content .t-Region-body,',\n"
        "'#coasis-opme-region .t-Region-body {',\n"
        "'    padding: 0 !important;',\n"
        "'}'))"
    )
    assert alvo_inline_fim in txt, "bloco p_inline_css final não encontrado"
    txt = txt.replace(alvo_inline_fim, novo_inline_fim, 1)

    # 3. Injeta região Static Content dentro de Conteúdo e oculta o gráfico antigo com NEVER
    alvo_grafico_antigo = (
        "wwv_flow_imp_page.create_page_plug(\n"
        " p_id=>wwv_flow_imp.id(1979711058463369804)"
    )
    nova_regiao = (
        "wwv_flow_imp_page.create_page_plug(\n"
        " p_id=>wwv_flow_imp.id(1979712010000369821)\n"
        ",p_plug_name=>'Painel Controle de OPME'\n"
        ",p_region_name=>'coasis-opme-region'\n"
        ",p_parent_plug_id=>wwv_flow_imp.id(3741169360073724339)\n"
        ",p_region_template_options=>'#DEFAULT#'\n"
        ",p_plug_template=>wwv_flow_imp.id(3478230096450883561)\n"
        ",p_plug_display_sequence=>10\n"
        ",p_plug_source=>'<div id=\"coasis-opme-root\"></div>'\n"
        ",p_attribute_01=>'N'\n"
        ",p_attribute_02=>'HTML'\n"
        ");\n"
        + alvo_grafico_antigo
    )
    assert alvo_grafico_antigo in txt, "região do gráfico antigo não encontrada"
    txt = txt.replace(alvo_grafico_antigo, nova_regiao, 1)

    alvo_ajax_antigo = ",p_ajax_items_to_submit=>'P20_COD_ESTRUTURA'\n);"
    assert alvo_ajax_antigo in txt, "fim da região do gráfico antigo não encontrado"
    txt = txt.replace(
        alvo_ajax_antigo,
        ",p_ajax_items_to_submit=>'P20_COD_ESTRUTURA'\n,p_plug_display_condition_type=>'NEVER'\n);",
        1,
    )

    # 4. Adiciona o Ajax Callback GET_OPME_DATA
    alvo_fim_bloco = ",p_affected_region_id=>wwv_flow_imp.id(1979711058463369804)\n);\nend;\n/"
    novo_fim_bloco = (
        ",p_affected_region_id=>wwv_flow_imp.id(1979711058463369804)\n"
        ");\n"
        "wwv_flow_imp_page.create_page_process(\n"
        " p_id=>wwv_flow_imp.id(1979712020000369822)\n"
        ",p_process_sequence=>10\n"
        ",p_process_point=>'ON_DEMAND'\n"
        ",p_process_type=>'NATIVE_PLSQL'\n"
        ",p_process_name=>'GET_OPME_DATA'\n"
        ",p_process_sql_clob=>'PKG_COASIS_OPME.p_dados_json;'\n"
        ",p_process_clob_language=>'PLSQL'\n"
        ");\n"
        "end;\n"
        "/"
    )
    assert alvo_fim_bloco in txt, "bloco final da Página 20 não encontrado"
    txt = txt.replace(alvo_fim_bloco, novo_fim_bloco, 1)

    novo.write_bytes(txt.encode("ascii"))
    return novo


def injetar_pagina_5() -> Path | None:
    """Injeta a página Meu Perfil no export f219_page_5.sql preservando a região original com NEVER."""
    import re

    candidatos = [
        Path("D:/Downloads/f219_page_5 (1).sql"),
        Path("D:/Downloads/f219_page_5.sql"),
        SAIDA_DIR / "f219_page_5.sql",
        APEX_DIR / "f219_page_5.sql",
        SAIDA_DIR / "f219_page_5_meu_perfil.sql",
    ]
    origem = next((p for p in candidatos if p.exists()), None)
    if origem is None:
        return None

    txt = origem.read_text(encoding="utf-8").replace("\r\n", "\n")
    novo = SAIDA_DIR / "f219_page_5_meu_perfil.sql"

    if "sofia_meu_perfil.js" in txt:
        txt = re.sub(
            r",p_javascript_file_urls=>(?:wwv_flow_string\.join\(wwv_flow_t_varchar2\(\n[^\)]+\)\)|'[^']*sofia_meu_perfil\.js[^']*')",
            ",p_javascript_file_urls=>wwv_flow_string.join(wwv_flow_t_varchar2(\n'#APP_FILES#sofia_tema_global.js?v=20261210_01',\n'#APP_FILES#sofia_meu_perfil.js?v=20261210_01'))",
            txt,
        )
        txt = re.sub(
            r",p_css_file_urls=>(?:wwv_flow_string\.join\(wwv_flow_t_varchar2\(\n[^\)]+\)\)|'[^']*sofia_meu_perfil\.css[^']*')",
            ",p_css_file_urls=>wwv_flow_string.join(wwv_flow_t_varchar2(\n'#APP_FILES#sofia_tema_global.css?v=20261210_01',\n'#APP_FILES#sofia_meu_perfil.css?v=20261210_01'))",
            txt,
        )
        novo.write_bytes(txt.encode("utf-8"))
        return novo

    alvo_page = ",p_autocomplete_on_off=>'OFF'\n,p_page_template_options=>'#DEFAULT#'"
    novo_page = (
        ",p_autocomplete_on_off=>'OFF'\n"
        ",p_javascript_file_urls=>wwv_flow_string.join(wwv_flow_t_varchar2(\n"
        "'#APP_FILES#sofia_tema_global.js?v=20261210_01',\n"
        "'#APP_FILES#sofia_meu_perfil.js?v=20261210_01'))\n"
        ",p_css_file_urls=>wwv_flow_string.join(wwv_flow_t_varchar2(\n"
        "'#APP_FILES#sofia_tema_global.css?v=20261210_01',\n"
        "'#APP_FILES#sofia_meu_perfil.css?v=20261210_01'))\n"
        ",p_inline_css=>wwv_flow_string.join(wwv_flow_t_varchar2(\n"
        "'.t-Body-contentInner,',\n"
        "'.t-Body-contentInner > .container {',\n"
        "'    width: 100% !important;',\n"
        "'    max-width: 100% !important;',\n"
        "'    padding-left: 10px !important;',\n"
        "'    padding-right: 10px !important;',\n"
        "'}',\n"
        "'#sofia-meu-perfil-region > .t-Region-header {',\n"
        "'    display: none !important;',\n"
        "'}',\n"
        "'#sofia-meu-perfil-region .t-Region-body {',\n"
        "'    padding: 0 !important;',\n"
        "'}',\n"
        "'#sofia-meu-perfil-region {',\n"
        "'    background: transparent !important;',\n"
        "'    border: none !important;',\n"
        "'    box-shadow: none !important;',\n"
        "'}'))\n"
        ",p_page_template_options=>'#DEFAULT#'"
    )
    assert alvo_page in txt, "cabeçalho da Página 5 não encontrado"
    txt = txt.replace(alvo_page, novo_page, 1)

    alvo_end = ",p_menu_template_id=>wwv_flow_imp.id(3478371436695883876)\n);\nend;\n/"
    novo_end = (
        ",p_menu_template_id=>wwv_flow_imp.id(3478371436695883876)\n"
        ",p_plug_display_condition_type=>'NEVER'\n"
        ");\n"
        "wwv_flow_imp_page.create_page_plug(\n"
        " p_id=>wwv_flow_imp.id(3712603110000108086)\n"
        ",p_plug_name=>'Meu Perfil COASIS'\n"
        ",p_region_name=>'sofia-meu-perfil-region'\n"
        ",p_region_template_options=>'#DEFAULT#'\n"
        ",p_plug_template=>wwv_flow_imp.id(3478230096450883561)\n"
        ",p_plug_display_sequence=>20\n"
        ",p_plug_source=>'<div id=\"sofia-meu-perfil-root\"></div><script>window.addEventListener(\"load\",function(){if(window.SOFIA_MEU_PERFIL)window.SOFIA_MEU_PERFIL.init(\"AJAX_MEU_PERFIL\");});</script>'\n"
        ",p_attribute_01=>'N'\n"
        ",p_attribute_02=>'HTML'\n"
        ");\n"
        "wwv_flow_imp_page.create_page_process(\n"
        " p_id=>wwv_flow_imp.id(3712603220000108087)\n"
        ",p_process_sequence=>10\n"
        ",p_process_point=>'ON_DEMAND'\n"
        ",p_process_type=>'NATIVE_PLSQL'\n"
        ",p_process_name=>'AJAX_MEU_PERFIL'\n"
        ",p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(\n"
        "'BEGIN',\n"
        "'  PKG_SOFIA_MEU_PERFIL.PROCESSAR_AJAX(',\n"
        "'    p_usuario_id => TO_NUMBER(:G_USUARIO_ID),',\n"
        "'    p_app_user   => :APP_USER,',\n"
        "'    p_papel_cod  => :G_USUARIO_PAPEL',\n"
        "'  );',\n"
        "'END;'))\n"
        ",p_process_clob_language=>'PLSQL'\n"
        ");\n"
        "end;\n"
        "/"
    )
    assert alvo_end in txt, "bloco final da Página 5 não encontrado"
    txt = txt.replace(alvo_end, novo_end, 1)

    novo.write_bytes(txt.encode("utf-8"))
    return novo


def injetar_pagina_0() -> Path | None:
    """Injeta a sincronização server-side (zero flash / 0 ms) na Página 0 (Página Global)."""
    candidatos = [
        SAIDA_DIR / "f219_page_0_backup_original.sql",
        SAIDA_DIR / "f219_page_0.sql",
        APEX_DIR / "f219_page_0.sql",
        Path("D:/Downloads/f219_page_0.sql"),
    ]
    origem = next((p for p in candidatos if p.exists()), None)
    if origem is None:
        return None

    txt = origem.read_text(encoding="utf-8").replace("\r\n", "\n")
    novo = SAIDA_DIR / "f219_page_0_com_perfil.sql"

    if "sofia-perfil-header-sync" in txt:
        novo.write_bytes(txt.encode("utf-8"))
        return novo

    plsql_lines = r"""
DECLARE
    l_html      CLOB;
    l_usr_id    NUMBER := TO_NUMBER(v('G_USUARIO_ID') DEFAULT NULL ON CONVERSION ERROR);
    l_app_user  VARCHAR2(255) := TRIM(v('APP_USER'));
    l_cracha    VARCHAR2(120);
    l_email     VARCHAR2(255);
    l_login     VARCHAR2(255);
    l_foto      CLOB;
    l_tem_foto  BOOLEAN := FALSE;
    l_tema      VARCHAR2(30) := 'claro';
    l_escala    VARCHAR2(20) := 'padrao';
    l_reuniao   VARCHAR2(1)  := 'N';
    l_regua     VARCHAR2(1)  := 'S';
    l_mov       VARCHAR2(1)  := 'N';
    l_prefs_sub VARCHAR2(4000) := '';
    l_db_saved  BOOLEAN      := FALSE;
    l_db_ts     VARCHAR2(30) := '0';
    l_b_ativo   VARCHAR2(1)  := 'N';
    l_b_tipo    VARCHAR2(20) := 'info';
    l_b_texto   VARCHAR2(1000) := '';
    l_len       PLS_INTEGER;
    l_pos       PLS_INTEGER := 1;
    l_chunk     VARCHAR2(4000);
    l_head      VARCHAR2(32767);
    l_tail      VARCHAR2(32767);
BEGIN
    IF v('APP_PAGE_ID') = '9999' OR l_app_user IS NULL THEN
        RETURN NULL;
    END IF;

    BEGIN
        EXECUTE IMMEDIATE
            'SELECT TRIM(u.NOME_CRACHA), TRIM(u.EMAIL_INSTITUCIONAL), TRIM(u.LOGIN_INSTITUCIONAL), u.FOTO_BASE64 ' ||
            '  FROM SOFIA_USUARIOS u ' ||
            ' WHERE (:1 IS NOT NULL AND u.ID = :2) ' ||
            '    OR UPPER(TRIM(u.LOGIN_INSTITUCIONAL)) = UPPER(:3) ' ||
            '    OR UPPER(TRIM(u.EMAIL_INSTITUCIONAL)) = UPPER(:4) ' ||
            '    OR UPPER(TRIM(u.EMAIL_INSTITUCIONAL)) LIKE UPPER(:5) || ''@%'' ' ||
            ' ORDER BY CASE WHEN :6 IS NOT NULL AND u.ID = :7 THEN 0 ELSE 1 END, ' ||
            '          CASE WHEN u.STATUS = ''ATIVO'' THEN 0 ELSE 1 END, u.ID ' ||
            ' FETCH FIRST 1 ROWS ONLY'
          INTO l_cracha, l_email, l_login, l_foto
         USING l_usr_id, l_usr_id, l_app_user, l_app_user, l_app_user, l_usr_id, l_usr_id;
    EXCEPTION
        WHEN OTHERS THEN
            NULL;
    END;

    -- Leitura defensiva das preferencias visuais (nao sobrescreve escolha local se nunca salvou no banco)
    BEGIN
        EXECUTE IMMEDIATE
            'SELECT NVL(u.TEMA_INTERFACE, ''claro''), NVL(u.ESCALA_FONTE, ''padrao''), ' ||
            '       NVL(u.MODO_REUNIAO, ''N''), NVL(u.REGUA_LEITURA, ''S''), ' ||
            '       NVL(u.REDUZIR_MOVIMENTO, ''N''), DBMS_LOB.SUBSTR(u.PREFS_CONFIG_JSON, 4000, 1) ' ||
            '  FROM SOFIA_USUARIOS u ' ||
            ' WHERE (:1 IS NOT NULL AND u.ID = :2) ' ||
            '    OR UPPER(TRIM(u.LOGIN_INSTITUCIONAL)) = UPPER(:3) ' ||
            '    OR UPPER(TRIM(u.EMAIL_INSTITUCIONAL)) = UPPER(:4) ' ||
            '    OR UPPER(TRIM(u.EMAIL_INSTITUCIONAL)) LIKE UPPER(:5) || ''@%'' ' ||
            ' ORDER BY CASE WHEN :6 IS NOT NULL AND u.ID = :7 THEN 0 ELSE 1 END, ' ||
            '          CASE WHEN u.STATUS = ''ATIVO'' THEN 0 ELSE 1 END, u.ID ' ||
            ' FETCH FIRST 1 ROWS ONLY'
          INTO l_tema, l_escala, l_reuniao, l_regua, l_mov, l_prefs_sub
         USING l_usr_id, l_usr_id, l_app_user, l_app_user, l_app_user, l_usr_id, l_usr_id;

        IF l_tema NOT IN ('claro', 'escuro') THEN
            l_tema := 'claro';
        END IF;

        IF l_prefs_sub IS NOT NULL OR l_tema = 'escuro' THEN
            l_db_saved := TRUE;
            l_db_ts := NVL(REGEXP_SUBSTR(l_prefs_sub, '"_updatedAt"\s*:\s*([0-9]+)', 1, 1, NULL, 1), '1');
        END IF;
    EXCEPTION
        WHEN OTHERS THEN
            l_db_saved := FALSE;
    END;

    BEGIN
        EXECUTE IMMEDIATE
            'SELECT MAX(CASE WHEN CHAVE = ''BANNER_GLOBAL_ATIVO'' THEN VALOR END), ' ||
            '       MAX(CASE WHEN CHAVE = ''BANNER_GLOBAL_TIPO''  THEN VALOR END), ' ||
            '       MAX(CASE WHEN CHAVE = ''BANNER_GLOBAL_TEXTO'' THEN VALOR END) ' ||
            '  FROM SOFIA_CONFIG_SISTEMA'
          INTO l_b_ativo, l_b_tipo, l_b_texto;
    EXCEPTION
        WHEN OTHERS THEN
            NULL;
    END;

    l_tem_foto := (l_foto IS NOT NULL AND DBMS_LOB.GETLENGTH(l_foto) > 20);

    DBMS_LOB.CREATETEMPORARY(l_html, TRUE);

    l_head := '<style id="sofia-nav-avatar-inline-css">' ||
        '#sofia-perfil-header-sync,#sofia-tema-global-assets{display:none!important;width:0!important;height:0!important;margin:0!important;padding:0!important;}' ||
        '.t-Header-navBar .t-NavigationBar{display:flex!important;align-items:center!important;}' ||
        '.t-Header-navBar .t-NavigationBar-item{display:inline-flex!important;align-items:center!important;}' ||
        '.t-Header-navBar [data-sofia-user-btn="1"]{display:inline-flex!important;align-items:center!important;' ||
        'justify-content:center!important;vertical-align:middle!important;line-height:1!important;}' ||
        '.t-Header-navBar [data-sofia-user-btn="1"] .t-Button-label,' ||
        '.t-Header-navBar [data-sofia-user-btn="1"] .a-MenuBar-label,' ||
        '.t-Header-navBar [data-sofia-user-btn="1"] .sofia-nav-cracha-txt{' ||
        'display:inline-flex!important;align-items:center!important;line-height:1!important;vertical-align:middle!important;}' ||
        '.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-cracha="1"],' ||
        '.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-cracha="1"] .t-Button-label,' ||
        '.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-cracha="1"] .a-MenuBar-label,' ||
        '.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-cracha="1"] .sofia-nav-cracha-txt{text-transform:none!important;}' ||
        '.t-Header-navBar [data-sofia-user-btn="1"] .a-Icon{display:inline-flex!important;align-items:center!important;line-height:1!important;}' ||
        '.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-foto="1"] .t-Icon:not(.sofia-nav-avatar),' ||
        '.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-foto="1"] .fa-user,' ||
        '.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-foto="1"] .fa-user-o,' ||
        '.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-foto="1"] .fa-user-circle,' ||
        '.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-foto="1"] .fa-user-circle-o,' ||
        '.t-Header-navBar [data-sofia-user-btn="1"][data-sofia-has-foto="1"] .icon-user{display:none!important;}' ||
        '.sofia-nav-avatar{width:22px!important;height:22px!important;min-width:22px!important;min-height:22px!important;' ||
        'border-radius:50%!important;overflow:hidden!important;display:inline-flex!important;align-items:center!important;' ||
        'justify-content:center!important;border:1.5px solid rgba(255,255,255,0.9)!important;' ||
        'box-shadow:0 1px 3px rgba(0,20,45,0.24)!important;margin:0 7px 0 0!important;padding:0!important;' ||
        'vertical-align:middle!important;flex-shrink:0!important;background:#015685!important;box-sizing:border-box!important;}' ||
        '.sofia-nav-avatar img{width:100%!important;height:100%!important;object-fit:cover!important;display:block!important;margin:0!important;padding:0!important;}' ||
        CASE WHEN l_tem_foto THEN
            '.t-Header-navBar .has-username .fa-user,.t-Header-navBar .has-username .fa-user-o,' ||
            '.t-Header-navBar .has-username .fa-user-circle,.t-Header-navBar .has-username .icon-user{display:none!important;}'
        ELSE '' END ||
        '</style><script>(function(){' ||
        'var pf={tema:' || APEX_JAVASCRIPT.ADD_VALUE(NVL(l_tema, 'claro'), FALSE) ||
        ',escalaFonte:' || APEX_JAVASCRIPT.ADD_VALUE(NVL(l_escala, 'padrao'), FALSE) ||
        ',modoReuniao:' || CASE WHEN l_reuniao = 'S' THEN 'true' ELSE 'false' END ||
        ',reguaLeitura:' || CASE WHEN l_regua = 'N' THEN 'false' ELSE 'true' END ||
        ',reduzirMovimento:' || CASE WHEN l_mov = 'S' THEN 'true' ELSE 'false' END ||
        ',_updatedAt:' || NVL(l_db_ts, '0') || '};' ||
        'var dbs=' || CASE WHEN l_db_saved THEN 'true' ELSE 'false' END || ';' ||
        'var uk=' || APEX_JAVASCRIPT.ADD_VALUE(LOWER(NVL(l_login, NVL(l_email, l_app_user))), FALSE) || ';' ||
        'window.__SOFIA_PREFS_PREPAINTED={userKey:uk,dbSaved:dbs,prefs:pf};' ||
        'window.__SOFIA_BANNER_PREPAINTED={ativo:' || CASE WHEN l_b_ativo = 'S' THEN 'true' ELSE 'false' END ||
        ',tipo:' || APEX_JAVASCRIPT.ADD_VALUE(NVL(l_b_tipo, 'info'), FALSE) ||
        ',texto:' || APEX_JAVASCRIPT.ADD_VALUE(NVL(l_b_texto, ''), FALSE) || '};' ||
        'var ef=pf;try{var raw=(uk&&localStorage.getItem("sofia_prefs_v1_"+uk))||localStorage.getItem("sofia_prefs_v1_active")||sessionStorage.getItem("sofia_prefs_v1_active");' ||
        'if(raw){var lp=JSON.parse(raw);if(lp&&(!dbs||Number(lp._updatedAt||0)>=Number(pf._updatedAt||0)))ef=lp;}}catch(e){}' ||
        'var rt=(ef.tema==="escuro")?"escuro":"claro";' ||
        'var pid=' || APEX_JAVASCRIPT.ADD_VALUE(NVL(v('APP_PAGE_ID'), ''), FALSE) || ';' ||
        'var h=document.documentElement;h.setAttribute("data-sofia-theme-choice",rt);h.setAttribute("data-sofia-theme",rt);' ||
        'if(pid==="20")h.setAttribute("data-sofia-painel","1");' ||
        'h.setAttribute("data-sofia-font",ef.escalaFonte||"padrao");' ||
        'h.setAttribute("data-sofia-regua",ef.reguaLeitura===false?"0":"1");h.setAttribute("data-sofia-reuniao",ef.modoReuniao?"1":"0");' ||
        'var d={appUser:' || APEX_JAVASCRIPT.ADD_VALUE(NVL(l_app_user, ''), FALSE) ||
        ',cracha:' || APEX_JAVASCRIPT.ADD_VALUE(NVL(l_cracha, ''), FALSE) ||
        ',email:' || APEX_JAVASCRIPT.ADD_VALUE(NVL(l_email, ''), FALSE) ||
        ',login:' || APEX_JAVASCRIPT.ADD_VALUE(NVL(l_login, ''), FALSE) ||
        ',foto:"';

    DBMS_LOB.WRITEAPPEND(l_html, LENGTH(l_head), l_head);

    IF l_tem_foto THEN
        l_len := DBMS_LOB.GETLENGTH(l_foto);
        WHILE l_pos <= l_len LOOP
            l_chunk := TRANSLATE(DBMS_LOB.SUBSTR(l_foto, 4000, l_pos), 'x''"\' || CHR(10) || CHR(13), 'x');
            IF l_chunk IS NOT NULL AND LENGTH(l_chunk) > 0 THEN
                DBMS_LOB.WRITEAPPEND(l_html, LENGTH(l_chunk), l_chunk);
            END IF;
            l_pos := l_pos + 4000;
        END LOOP;
    END IF;

    l_tail := '"};window.__SOFIA_NAV_PREPAINTED=d;var busy=false,obsOk=false;' ||
        'function getNav(){return document.querySelector(".t-Header-navBar")||' ||
        'document.querySelector("header#t_Header .t-NavigationBar");}' ||
        'function getLbl(b){var l=b.querySelector(".t-Button-label,.sofia-nav-cracha-txt");if(l)return l;' ||
        'if(!b.classList||!b.classList.contains("a-MenuBar-label")){l=b.querySelector(".a-MenuBar-label");if(l)return l;}' ||
        'var sp=b.querySelectorAll("span");for(var i=0;i<sp.length;i++){var c=sp[i].className||"";' ||
        'if(c.indexOf("Icon")===-1&&c.indexOf("icon-")===-1&&c.indexOf("fa-")===-1&&c.indexOf("badge")===-1&&' ||
        'c.indexOf("sofia-nav-avatar")===-1&&sp[i].textContent.trim().length>0)return sp[i];}' ||
        'for(var n=0;n<b.childNodes.length;n++){var nd=b.childNodes[n];' ||
        'if(nd.nodeType===3&&String(nd.nodeValue||"").trim().length>0){' ||
        'var w=document.createElement("span");w.className="sofia-nav-cracha-txt";' ||
        'w.textContent=String(nd.nodeValue||"").trim();b.replaceChild(w,nd);return w;}}return null;}' ||
        'function sync(ov){if(busy)return;var x=ov||window.__SOFIA_NAV_PREPAINTED||d;if(!x)return;' ||
        'window.__SOFIA_NAV_PREPAINTED=x;var nav=getNav();if(!nav)return;busy=true;try{' ||
        'var btn=nav.querySelector("[data-sofia-user-btn]");' ||
        'if(!btn){var dr=nav.querySelector(".t-NavigationBar-item.has-username>.t-Button,' ||
        '.t-NavigationBar-item.has-username>a,.t-NavigationBar-item.has-username>button,' ||
        '.a-MenuBar-item.has-username>.a-MenuBar-label,.has-username .t-Button,.has-username .a-MenuBar-label");' ||
        'if(dr&&(!dr.closest||!dr.closest(".t-NavigationBar-menu,.a-Menu")))btn=dr;}' ||
        'if(!btn){var au=String(x.appUser||"").trim().toLowerCase(),em=String(x.email||"").trim().toLowerCase(),' ||
        'lg=String(x.login||"").trim().toLowerCase(),els=nav.querySelectorAll("button,a");' ||
        'for(var i=0;i<els.length;i++){var el=els[i];' ||
        'if(el.closest&&el.closest(".t-NavigationBar-menu,.a-Menu,.sofia-header-reminders"))continue;' ||
        'if(el.id==="sofia-nav-tema-btn"||(el.getAttribute&&el.getAttribute("data-sofia-tema-btn")==="1"))continue;' ||
        'if(el.classList&&el.classList.contains("sofia-header-reminders__link"))continue;' ||
        'if(el.querySelector(".fa-bell,.fa-bell-o,.fa-commenting-o,.fa-comments,.fa-comments-o,.fa-key,.fa-lock,.icon-bell"))continue;' ||
        'var tx=String(el.textContent||"").trim().toLowerCase();' ||
        'if(el.querySelector(".fa-user,.fa-user-o,.fa-user-circle,.fa-user-circle-o,.icon-user")||' ||
        '(au&&tx===au)||(em&&tx.indexOf(em)!==-1)||(lg&&tx.indexOf(lg)!==-1)||tx.indexOf("@")!==-1){btn=el;break;}}}' ||
        'if(!btn)return;var cr=String(x.cracha||"").trim(),ft=x.foto||"";' ||
        'btn.setAttribute("data-sofia-user-btn","1");btn.setAttribute("data-sofia-has-cracha",cr?"1":"0");' ||
        'btn.setAttribute("data-sofia-has-foto",ft?"1":"0");' ||
        'var ul=btn.closest?btn.closest(".t-NavigationBar,.a-MenuBar-list"):null;' ||
        'if(ul){var sib=ul.querySelector(".t-NavigationBar-item:not(.has-username)>.t-Button,' ||
        '.t-NavigationBar-item:not(.has-username)>a,.a-MenuBar-item:not(.has-username)>.a-MenuBar-label");' ||
        'if(sib&&sib!==btn){var r=sib.getBoundingClientRect();if(r&&r.height>=24){var h=Math.round(r.height)+"px";' ||
        'btn.style.setProperty("height",h,"important");btn.style.setProperty("min-height",h,"important");' ||
        'btn.style.setProperty("max-height",h,"important");btn.style.setProperty("padding-top","0px","important");' ||
        'btn.style.setProperty("padding-bottom","0px","important");}}}' ||
        'var lbl=getLbl(btn);if(lbl){var og=lbl.getAttribute("data-sofia-orig-email");' ||
        'if(!og){og=lbl.textContent.trim()||x.email||x.appUser||"";lbl.setAttribute("data-sofia-orig-email",og);}' ||
        'var nt=cr?cr:(x.email||og);if(nt&&lbl.textContent!==nt)lbl.textContent=nt;}' ||
        'var ico=btn.querySelector(".t-Icon:not(.sofia-nav-avatar),.fa-user,.fa-user-o,.fa-user-circle,.fa-user-circle-o,.icon-user"),' ||
        'av=btn.querySelector(".sofia-nav-avatar");' ||
        'if(ft){if(ico)ico.style.display="none";if(!av){av=document.createElement("span");av.className="sofia-nav-avatar";' ||
        'if(lbl&&lbl.parentNode===btn)btn.insertBefore(av,lbl);else if(ico&&ico.parentNode)ico.parentNode.insertBefore(av,ico);' ||
        'else btn.insertBefore(av,btn.firstChild);}var im=av.querySelector("img");' ||
        'if(!im){im=document.createElement("img");im.alt="Foto de Perfil";av.appendChild(im);}' ||
        'if(im.getAttribute("src")!==ft)im.setAttribute("src",ft);}else{if(av&&av.parentNode)av.parentNode.removeChild(av);' ||
        'if(ico)ico.style.display="";}' ||
        'if(!obsOk&&typeof MutationObserver!=="undefined"){obsOk=true;' ||
        'new MutationObserver(function(){if(!busy&&!nav.querySelector("[data-sofia-user-btn]"))sync();})' ||
        '.observe(nav,{childList:true,subtree:true});}' ||
        '}finally{busy=false;}}' ||
        'window.__SOFIA_NAV_APPLY=sync;sync(d);document.addEventListener("DOMContentLoaded",function(){sync();});' ||
        'if(window.jQuery)window.jQuery(document).on("apexreadyend",function(){sync();});' ||
        'window.addEventListener("load",function(){sync();});' ||
        '})();</script>';

    DBMS_LOB.WRITEAPPEND(l_html, LENGTH(l_tail), l_tail);
    RETURN l_html;
EXCEPTION
    WHEN OTHERS THEN
        RETURN NULL;
END;
""".strip("\n").splitlines()

    def sql_quote(line: str) -> str:
        return "'" + line.replace("'", "''") + "'"

    joined_plsql = ",\n".join(sql_quote(ln) for ln in plsql_lines)

    alvo_end = ",p_attribute_01=>'N'\n,p_attribute_02=>'HTML'\n);\nend;\n/"
    nova_regiao_p0 = (
        ",p_attribute_01=>'N'\n"
        ",p_attribute_02=>'HTML'\n"
        ");\n"
        "wwv_flow_imp_page.create_page_plug(\n"
        " p_id=>wwv_flow_imp.id(1970638510000159715)\n"
        ",p_plug_name=>'Perfil Navbar Header'\n"
        ",p_region_name=>'sofia-perfil-header-sync'\n"
        ",p_region_css_classes=>'u-hidden'\n"
        ",p_region_template_options=>'#DEFAULT#'\n"
        ",p_plug_template=>wwv_flow_imp.id(3478230096450883561)\n"
        ",p_plug_display_sequence=>33\n"
        ",p_plug_display_point=>'AFTER_NAVIGATION_BAR'\n"
        ",p_function_body_language=>'PLSQL'\n"
        ",p_plug_source=>wwv_flow_string.join(wwv_flow_t_varchar2(\n"
        f"{joined_plsql}))\n"
        ",p_lazy_loading=>false\n"
        ",p_plug_source_type=>'NATIVE_DYNAMIC_CONTENT'\n"
        ");\n"
        "wwv_flow_imp_page.create_page_plug(\n"
        " p_id=>wwv_flow_imp.id(1970638505000159714)\n"
        ",p_plug_name=>'Tema Global SOFIA'\n"
        ",p_region_name=>'sofia-tema-global-assets'\n"
        ",p_region_css_classes=>'u-hidden'\n"
        ",p_region_template_options=>'#DEFAULT#'\n"
        ",p_plug_template=>wwv_flow_imp.id(3478230096450883561)\n"
        ",p_plug_display_sequence=>34\n"
        ",p_plug_display_point=>'AFTER_NAVIGATION_BAR'\n"
        ",p_plug_source=>'<link rel=\"stylesheet\" href=\"#APP_FILES#sofia_tema_global.css?v=20261210_01\"><script src=\"#APP_FILES#sofia_tema_global.js?v=20261210_01\"></script><script src=\"#APP_FILES#sofia_navbar_tema.js?v=20261210_01\"></script>'\n"
        ",p_attribute_01=>'N'\n"
        ",p_attribute_02=>'HTML'\n"
        ");\n"
        "end;\n"
        "/"
    )
    assert alvo_end in txt, "bloco final da Página 0 não encontrado"
    txt = txt.replace(alvo_end, nova_regiao_p0, 1)
    novo.write_bytes(txt.encode("utf-8"))
    return novo


def gerar_pagina_6() -> Path:
    """Gera o export completo f219_page_6_configuracoes.sql para importação direta no App 219."""
    sql = """prompt --application/set_environment
set define off verify off feedback off
whenever sqlerror exit sql.sqlcode rollback
--------------------------------------------------------------------------------
--
-- Oracle APEX export file
-- Application 219 - SOFIA-COASIS - Page 6 (Configuracoes)
--
--------------------------------------------------------------------------------
begin
wwv_flow_imp.import_begin (
 p_version_yyyy_mm_dd=>'2023.10.31'
,p_release=>'23.2.0'
,p_default_workspace_id=>1314352117633314957
,p_default_application_id=>219
,p_default_id_offset=>1914952897799837322
,p_default_owner=>'COASIS'
);
end;
/
 
prompt APPLICATION 219 - SOFIA-COASIS

begin
null;
end;
/
prompt --application/pages/delete_00006
begin
wwv_flow_imp_page.remove_page (p_flow_id=>wwv_flow.g_flow_id, p_page_id=>6);
end;
/
prompt --application/pages/page_00006
begin
wwv_flow_imp_page.create_page(
 p_id=>6
,p_name=>unistr('Configura\\00E7\\00F5es')
,p_alias=>'CONFIGURACOES'
,p_step_title=>unistr('Configura\\00E7\\00F5es')
,p_autocomplete_on_off=>'OFF'
,p_javascript_file_urls=>wwv_flow_string.join(wwv_flow_t_varchar2(
'#APP_FILES#sofia_tema_global.js?v=20261210_01',
'#APP_FILES#sofia_configuracoes.js?v=20261210_01'))
,p_css_file_urls=>wwv_flow_string.join(wwv_flow_t_varchar2(
'#APP_FILES#sofia_tema_global.css?v=20261210_01',
'#APP_FILES#sofia_configuracoes.css?v=20261210_01'))
,p_inline_css=>wwv_flow_string.join(wwv_flow_t_varchar2(
'.t-Body-contentInner,',
'.t-Body-contentInner > .container {',
'    width: 100% !important;',
'    max-width: 100% !important;',
'    padding-left: 10px !important;',
'    padding-right: 10px !important;',
'}',
'#sofia-config-region > .t-Region-header {',
'    display: none !important;',
'}',
'#sofia-config-region .t-Region-body {',
'    padding: 0 !important;',
'}',
'#sofia-config-region {',
'    background: transparent !important;',
'    border: none !important;',
'    box-shadow: none !important;',
'}'))
,p_page_template_options=>'#DEFAULT#'
,p_protection_level=>'C'
,p_page_component_map=>'11'
,p_last_updated_by=>'ADMIN'
,p_last_upd_yyyymmddhh24miss=>'20261203093000'
);
wwv_flow_imp_page.create_page_plug(
 p_id=>wwv_flow_imp.id(3712606018020108095)
,p_plug_name=>'Breadcrumb'
,p_region_template_options=>'#DEFAULT#:t-BreadcrumbRegion--useBreadcrumbTitle'
,p_component_template_options=>'#DEFAULT#'
,p_plug_template=>wwv_flow_imp.id(3478303670839883711)
,p_plug_display_sequence=>10
,p_plug_display_point=>'REGION_POSITION_01'
,p_menu_id=>wwv_flow_imp.id(3478193334431883475)
,p_plug_source_type=>'NATIVE_BREADCRUMB'
,p_menu_template_id=>wwv_flow_imp.id(3478371436695883876)
);
wwv_flow_imp_page.create_page_plug(
 p_id=>wwv_flow_imp.id(3712606110000108096)
,p_plug_name=>'Configuracoes COASIS'
,p_region_name=>'sofia-config-region'
,p_region_template_options=>'#DEFAULT#'
,p_plug_template=>wwv_flow_imp.id(3478230096450883561)
,p_plug_display_sequence=>20
,p_plug_source=>'<div id="sofia-config-root"></div><script>window.addEventListener("load",function(){if(window.SOFIA_CONFIGURACOES)window.SOFIA_CONFIGURACOES.init("AJAX_CONFIGURACOES");});</script>'
,p_attribute_01=>'N'
,p_attribute_02=>'HTML'
);
wwv_flow_imp_page.create_page_process(
 p_id=>wwv_flow_imp.id(3712606220000108097)
,p_process_sequence=>10
,p_process_point=>'ON_DEMAND'
,p_process_type=>'NATIVE_PLSQL'
,p_process_name=>'AJAX_CONFIGURACOES'
,p_process_sql_clob=>wwv_flow_string.join(wwv_flow_t_varchar2(
'BEGIN',
'  PKG_SOFIA_CONFIGURACOES.PROCESSAR_AJAX;',
'END;'))
,p_process_clob_language=>'PLSQL'
,p_internal_uid=>3712606220000108097
);
end;
/
prompt --application/end_environment
begin
wwv_flow_imp.import_end(p_auto_install_sup_obj => nvl(wwv_flow_application_install.get_auto_install_sup_obj, false));
commit;
end;
/
set verify on feedback on define on
prompt  ...done
"""
    destino = SAIDA_DIR / "f219_page_6_configuracoes.sql"
    destino.write_bytes(sql.encode("utf-8"))
    return destino


def gerar_preview_configuracoes_html() -> Path | None:
    """Gera o simulador HTML local da Página 6 (Configurações) com todos os 5 papéis RBAC e Modo Escuro."""
    arq_tema_css = WEB_DIR / "sofia_tema_global.css"
    arq_tema_js = WEB_DIR / "sofia_tema_global.js"
    arq_cfg_css = WEB_DIR / "sofia_configuracoes.css"
    arq_cfg_js = WEB_DIR / "sofia_configuracoes.js"
    if not all(p.exists() for p in (arq_tema_css, arq_tema_js, arq_cfg_css, arq_cfg_js)):
        return None

    tema_css = arq_tema_css.read_text(encoding="utf-8")
    tema_js = arq_tema_js.read_text(encoding="utf-8")
    cfg_css = arq_cfg_css.read_text(encoding="utf-8")
    cfg_js = arq_cfg_js.read_text(encoding="utf-8")

    html = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Preview SOFIA-COASIS (Página 6) — Configurações</title>
  <style>
    html, body {{ margin: 0; padding: 0; min-height: 100vh; background: #F4F7FA; font-family: "Segoe UI", system-ui, sans-serif; }}
    .sofia-shell {{ display: flex; flex-direction: column; min-height: 100vh; }}
    .sofia-topbar {{
      height: 48px; background: #005CA9; color: #FFF; display: flex;
      align-items: center; justify-content: space-between; padding: 0 18px;
      box-shadow: 0 2px 8px rgba(0, 38, 77, 0.2); z-index: 100;
    }}
    .sofia-topbar-left {{ display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 14px; letter-spacing: 0.4px; }}
    .sofia-topbar-center {{ border: 1px solid rgba(255,255,255,0.65); padding: 3px 20px; font-size: 11px; font-weight: 700; color: #FFF; letter-spacing: 0.5px; }}
    .sofia-topbar-right {{ display: flex; align-items: center; gap: 12px; font-size: 12px; }}
    .rbac-select {{
      background: #FFF; color: #015685; border: none; border-radius: 999px;
      padding: 4px 12px; font-size: 11.5px; font-weight: 700; cursor: pointer; outline: none;
    }}
    .sofia-body {{ display: flex; flex: 1; }}
    .sofia-sidebar {{ width: 230px; background: #054F73; color: #FFF; display: flex; flex-direction: column; flex-shrink: 0; }}
    .sofia-nav-item {{
      display: flex; align-items: center; gap: 11px; padding: 13px 18px; font-size: 13px; font-weight: 600;
      color: rgba(255,255,255,0.95); border-bottom: 1px solid rgba(0,25,45,0.26); text-decoration: none;
    }}
    .sofia-nav-item:hover {{ background: rgba(0,30,52,0.35); }}
    .sofia-nav-item.active {{ background: #1C242B; color: #FFF; border-left: 4px solid #0294DB; padding-left: 14px; }}
    .sofia-content-col {{ flex: 1; min-width: 0; display: flex; flex-direction: column; }}
    .t-Body-title {{ background: #FFFFFF; border-bottom: 1px solid #E5ECF3; padding: 14px 24px; }}
    .t-BreadcrumbRegion {{ display: flex; align-items: center; justify-content: space-between; }}
    .t-BreadcrumbRegion-titleText {{ margin: 0; font-size: 24px; font-weight: 700; color: #12202E; }}
    .sofia-main {{ flex: 1; min-width: 0; padding: 16px 20px; }}
    @media (max-width: 860px) {{ .sofia-sidebar {{ display: none; }} }}
    {tema_css}
    {cfg_css}
  </style>
</head>
<body>
  <div class="sofia-shell">
    <header class="sofia-topbar">
      <div class="sofia-topbar-left">☰ &nbsp;SOFIA-COASIS</div>
      <div class="sofia-topbar-center">INSTITUIÇÃO</div>
      <div class="sofia-topbar-right">
        <label for="sim-rbac-select" style="font-weight:600;font-size:11.5px;">Simular papel (:G_USUARIO_PAPEL):</label>
        <select id="sim-rbac-select" class="rbac-select">
          <option value="COLABORADOR">Colaborador (Operacional)</option>
          <option value="CHEFE_SERVICO">Chefe de Serviço (Setor + Pág. 91)</option>
          <option value="COORDENADOR">Coordenador (Governança Admin)</option>
          <option value="DESENVOLVEDOR" selected>Desenvolvedor (Admin + Engenharia)</option>
          <option value="EXTERNO_COASIS">Externo COASIS (Consulta)</option>
        </select>
      </div>
    </header>
    <div class="sofia-body">
      <aside class="sofia-sidebar">
        <a class="sofia-nav-item" href="preview_painel_apex.html">📊 Sala de Situação (OPME)</a>
        <a class="sofia-nav-item" href="preview_meu_perfil_apex.html">👤 Meu Perfil (Página 5)</a>
        <a class="sofia-nav-item active" href="#">⚙️ Configurações (Página 6)</a>
      </aside>
      <div class="sofia-content-col">
        <div class="t-Body-title" id="t_Body_title">
          <div class="t-BreadcrumbRegion">
            <div class="t-BreadcrumbRegion-top">
              <div class="t-BreadcrumbRegion-buttons t-BreadcrumbRegion-buttons--start"></div>
              <div class="t-BreadcrumbRegion-body">
                <h1 class="t-BreadcrumbRegion-titleText">Configurações</h1>
              </div>
              <div class="t-BreadcrumbRegion-buttons t-BreadcrumbRegion-buttons--end"></div>
            </div>
          </div>
        </div>
        <main class="sofia-main">
          <div id="sofia-config-root"></div>
        </main>
      </div>
    </div>
  </div>
  <script>{tema_js}</script>
  <script>{(WEB_DIR / "sofia_navbar_tema.js").read_text(encoding="utf-8") if (WEB_DIR / "sofia_navbar_tema.js").exists() else ""}</script>
  <script>
    (function() {{
      var BASE_GLOBAL = {{
        criteriosPadrao: "2",
        travarCriteriosColab: true,
        bannerAtivo: false,
        bannerTipo: "info",
        bannerTexto: "Base oficial de OPME atualizada (jan/2024 a nov/2026) na Sala de Situação.",
        cacheVersao: "1",
        fonteDados: "AUTO",
        toleranciaK: "1.10",
        telemetriaAjax: true
      }};
      var MOCKS = {{
        COLABORADOR: {{
          ok: true, usuarioId: 42, nome: "Servidor Colaborador", cracha: "Colaborador",
          login: "colaborador@exemplo.com", email: "colaborador@exemplo.com",
          papelCodigo: "COLABORADOR", papelNome: "Colaborador", isAdmin: false, isDev: false, gerenciaAcessos: false,
          lembretesNovos: 2, qtdSolicitacoesPendentes: 0,
          urls: {{ inicio: "#", meuPerfil: "preview_meu_perfil_apex.html", painelOpme: "preview_painel_apex.html", lembretes: "#", solicitarAcesso: "#" }},
          modulosAutorizados: ["Sala de Situação COASIS", "Segunda Instância"],
          modulosDisponiveisSolicitar: ["Biblioteca Virtual COASIS", "Solicitação de Tecnologia"],
          recursosAutorizados: ["Segunda Instância — Guias de 2ª Instância", "Segunda Instância — Processos CORA"],
          configGlobal: BASE_GLOBAL,
          meuHistorico: [
            {{ acao: "ATUALIZAR_PERFIL", entidade: "SOFIA_USUARIOS", detalhes: "Atualização de ramal e foto no Meu Perfil.", quando: "02/12/2026 15:40" }},
            {{ acao: "ACESSO_APROVADO", entidade: "SOFIA_USUARIO_MODULOS", detalhes: "Liberação do módulo Sala de Situação COASIS.", quando: "28/11/2026 10:15" }}
          ]
        }},
        CHEFE_SERVICO: {{
          ok: true, usuarioId: 43, nome: "Chefe de Serviço COASIS", cracha: "Chefia",
          login: "chefia@exemplo.com", email: "chefia@exemplo.com",
          papelCodigo: "CHEFE_SERVICO", papelNome: "Chefe de Serviço", isAdmin: false, isDev: false, gerenciaAcessos: true,
          lembretesNovos: 1, qtdSolicitacoesPendentes: 3,
          urls: {{ inicio: "#", meuPerfil: "preview_meu_perfil_apex.html", painelOpme: "preview_painel_apex.html", lembretes: "#", solicitarAcesso: "#", centralAcessos: "#" }},
          modulosAutorizados: ["Sala de Situação COASIS", "Segunda Instância", "Solicitação de Tecnologia"],
          modulosDisponiveisSolicitar: ["Biblioteca Virtual COASIS"],
          recursosAutorizados: ["Segunda Instância — Guias de 2ª Instância", "Solicitação de Tecnologia — Pareceres"],
          configGlobal: BASE_GLOBAL,
          meuHistorico: [
            {{ acao: "APROVAR_SOLICITACAO", entidade: "SOFIA_SOLICITACOES_ACESSO", detalhes: "Análise de acesso de colaborador externo.", quando: "02/12/2026 17:10" }}
          ]
        }},
        COORDENADOR: {{
          ok: true, usuarioId: 44, nome: "Coordenador COASIS", cracha: "Coordenação",
          login: "coordenacao@exemplo.com", email: "coordenacao@exemplo.com",
          papelCodigo: "COORDENADOR", papelNome: "Coordenador", isAdmin: true, isDev: false, gerenciaAcessos: true,
          lembretesNovos: 0, qtdSolicitacoesPendentes: 3,
          urls: {{ inicio: "#", meuPerfil: "preview_meu_perfil_apex.html", painelOpme: "preview_painel_apex.html", lembretes: "#", centralAcessos: "#", gestaoPermissoes: "#" }},
          modulosAutorizados: ["Sala de Situação COASIS", "Biblioteca Virtual COASIS", "Solicitação de Tecnologia", "Segunda Instância", "Configurações"],
          modulosDisponiveisSolicitar: [],
          recursosAutorizados: ["Segunda Instância — Processos CORA", "Gestão de Permissões (Pág. 93)"],
          configGlobal: BASE_GLOBAL,
          diagnostico: {{ pkgOpmeStatus: "ONLINE", tabelaOpmeAtiva: "TABELA_ORIGEM_EXEMPLO", opmeTotalItens: 27246, opmeTotalGuias: 6322, usuariosAtivos: 28 }},
          meuHistorico: [
            {{ acao: "ATUALIZAR_CONFIG_GLOBAL", entidade: "SOFIA_CONFIG_SISTEMA", detalhes: "Padronização de ≥ 2 critérios na triagem OPME.", quando: "02/12/2026 18:05" }}
          ],
          auditoriaGlobal: [
            {{ ator: "Demo", acao: "ATUALIZAR_PERFIL", detalhes: "Foto e crachá sincronizados na Página 5.", quando: "02/12/2026 21:50" }},
            {{ ator: "Coordenação", acao: "CONCEDER_MODULO", detalhes: "Acesso liberado para Sala de Situação COASIS.", quando: "02/12/2026 16:22" }},
            {{ ator: "Demo", acao: "INVALIDAR_CACHE_GLOBAL", detalhes: "Recarga de base OPME V2 (N itens).", quando: "01/12/2026 21:45" }}
          ]
        }},
        DESENVOLVEDOR: {{
          ok: true, usuarioId: 41, nome: "Usuário Demo", cracha: "Demo",
          login: "usuario.demo@exemplo.com", email: "usuario.demo@exemplo.com",
          papelCodigo: "DESENVOLVEDOR", papelNome: "Desenvolvedor", isAdmin: true, isDev: true, gerenciaAcessos: true,
          lembretesNovos: 1, qtdSolicitacoesPendentes: 2,
          urls: {{ inicio: "#", meuPerfil: "preview_meu_perfil_apex.html", painelOpme: "preview_painel_apex.html", lembretes: "#", centralAcessos: "#", gestaoPermissoes: "#" }},
          modulosAutorizados: ["Sala de Situação COASIS", "Biblioteca Virtual COASIS", "Solicitação de Tecnologia", "Segunda Instância", "Configurações"],
          modulosDisponiveisSolicitar: [],
          recursosAutorizados: ["Segunda Instância — Guias de 2ª Instância", "Segunda Instância — Processos CORA", "Gestão de Permissões (Pág. 93)"],
          configGlobal: BASE_GLOBAL,
          diagnostico: {{ pkgOpmeStatus: "ONLINE", tabelaOpmeAtiva: "TABELA_ORIGEM_EXEMPLO", opmeTotalItens: 27246, opmeTotalGuias: 6322, usuariosAtivos: 28 }},
          meuHistorico: [
            {{ acao: "ATUALIZAR_PREFERENCIAS", entidade: "SOFIA_USUARIOS", detalhes: "Configuração de aparência do navegador.", quando: "03/12/2026 09:15" }},
            {{ acao: "ATUALIZAR_PERFIL", entidade: "SOFIA_USUARIOS", detalhes: "Cadastro atualizado na Página 5 - Meu Perfil.", quando: "01/12/2026 21:50" }}
          ],
          auditoriaGlobal: [
            {{ ator: "Demo", acao: "ATUALIZAR_CONFIG_GLOBAL", detalhes: "Fonte OPME AUTO (TABELA_ORIGEM_EXEMPLO).", quando: "03/12/2026 09:10" }},
            {{ ator: "Coordenação", acao: "CONCEDER_MODULO", detalhes: "Permissão concedida na Página 93.", quando: "02/12/2026 16:22" }},
            {{ ator: "Chefia", acao: "APROVAR_SOLICITACAO", detalhes: "Solicitação aprovada na Central de Acessos.", quando: "02/12/2026 14:08" }}
          ]
        }},
        EXTERNO_COASIS: {{
          ok: true, usuarioId: 49, nome: "Consultor Externo", cracha: "Externo",
          login: "externo@exemplo.com", email: "externo@exemplo.com",
          papelCodigo: "EXTERNO_COASIS", papelNome: "Externo COASIS", isAdmin: false, isDev: false, gerenciaAcessos: false,
          lembretesNovos: 0, qtdSolicitacoesPendentes: 0,
          urls: {{ inicio: "#", meuPerfil: "preview_meu_perfil_apex.html", painelOpme: "preview_painel_apex.html", lembretes: "#", solicitarAcesso: "#" }},
          modulosAutorizados: ["Biblioteca Virtual COASIS"],
          modulosDisponiveisSolicitar: ["Sala de Situação COASIS", "Solicitação de Tecnologia"],
          recursosAutorizados: ["Biblioteca Virtual — Acervo Técnico"],
          configGlobal: BASE_GLOBAL,
          meuHistorico: [
            {{ acao: "PRIMEIRO_ACESSO", entidade: "SOFIA_USUARIOS", detalhes: "Credencial externa habilitada via Página 92.", quando: "30/11/2026 11:00" }}
          ]
        }}
      }};

      window.SOFIA_MOCK_CONFIG_DATA = MOCKS.DESENVOLVEDOR;
      window.addEventListener("DOMContentLoaded", function() {{
        var sel = document.getElementById("sim-rbac-select");
        sel.addEventListener("change", function() {{
          window.SOFIA_MOCK_CONFIG_DATA = MOCKS[sel.value] || MOCKS.COLABORADOR;
          window.SOFIA_CONFIGURACOES.init("AJAX_CONFIGURACOES", true);
        }});
      }});
    }})();
  </script>
  <script>{cfg_js}</script>
</body>
</html>
"""
    destino = SAIDA_DIR / "preview_configuracoes_apex.html"
    destino.write_text(html, encoding="utf-8")
    return destino


def gerar_preview_meu_perfil_html() -> Path | None:
    """Gera o simulador HTML local da Página 5 (Meu Perfil) com a navbar alinhada da SOFIA."""
    arq_css = WEB_DIR / "sofia_meu_perfil.css"
    arq_js = WEB_DIR / "sofia_meu_perfil.js"
    if not (arq_css.exists() and arq_js.exists()):
        return None

    css_txt = arq_css.read_text(encoding="utf-8")
    js_txt = arq_js.read_text(encoding="utf-8")

    html = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Preview SOFIA-COASIS (Página 5) — Meu Perfil</title>
  <style>
    html, body {{ margin: 0; padding: 0; background: #F4F7FA; font-family: "Segoe UI", system-ui, sans-serif; }}
    .t-Header-navBar {{
      height: 48px; background: #005CA9; color: #FFF; display: flex;
      align-items: center; justify-content: space-between; padding: 0 20px;
      box-shadow: 0 2px 8px rgba(0, 38, 77, 0.2);
    }}
    .sim-brand {{ font-weight: 700; font-size: 14px; letter-spacing: 0.4px; }}
    .sim-instituicao {{ border: 1px solid rgba(255,255,255,0.65); padding: 3px 20px; font-size: 11px; font-weight: 700; color: #FFF; letter-spacing: 0.5px; }}
    .sim-right {{ display: flex; align-items: center; gap: 8px; }}
    .sim-role-switch {{ background: rgba(5,30,58,0.4); border: 1px solid rgba(255,255,255,0.3); color: #FFF; border-radius: 999px; padding: 4px 10px; font-size: 11.5px; font-weight: 600; margin-right: 6px; }}
    .t-NavigationBar {{ list-style: none; margin: 0; padding: 0; display: flex; align-items: center; gap: 4px; }}
    .t-NavigationBar-item .t-Button {{
      background: transparent; border: none; color: #FFF; display: inline-flex;
      align-items: center; gap: 6px; height: 32px; padding: 0 10px; font-size: 12.5px; font-weight: 500;
      cursor: pointer; border-radius: 8px; text-decoration: none; line-height: 1;
    }}
    .t-NavigationBar-item .t-Button:hover {{ background: rgba(255,255,255,0.12); }}
    .sim-wrap {{ max-width: 1380px; margin: 16px auto; padding: 0 14px; }}
    {(WEB_DIR / "sofia_tema_global.css").read_text(encoding="utf-8") if (WEB_DIR / "sofia_tema_global.css").exists() else ""}
    {css_txt}
  </style>
</head>
<body>
  <header id="t_Header" class="t-Header-navBar">
    <div class="sim-brand">SOFIA-COASIS</div>
    <div class="sim-instituicao">INSTITUIÇÃO</div>
    <div class="sim-right">
      <a href="preview_configuracoes_apex.html" style="color:#FFF;text-decoration:none;background:rgba(255,255,255,0.14);padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:600;">⚙ Configurações</a>
      <select id="sim-role" class="sim-role-switch" title="Simular perfil no preview">
        <option value="DEV">Simular: Desenvolvedor (5 módulos / 6 páginas)</option>
        <option value="COLAB">Simular: Colaborador (2 módulos / 3 páginas)</option>
      </select>
      <ul class="t-NavigationBar">
        <li class="t-NavigationBar-item"><a href="#" class="t-Button t-Button--navBar"><span class="t-Icon">💼</span><span class="t-Button-label">0</span></a></li>
        <li class="t-NavigationBar-item"><a href="#" class="t-Button t-Button--navBar"><span class="t-Icon">🔑</span><span class="t-Button-label">Permissões</span></a></li>
        <li class="t-NavigationBar-item has-username">
          <button type="button" class="t-Button t-Button--navBar">
            <span class="t-Icon fa-user">👤</span>
            <span class="t-Button-label">usuario.demo@exemplo.com</span>
            <span class="a-Icon icon-down-arrow">▾</span>
          </button>
        </li>
      </ul>
    </div>
  </header>
  <div class="t-Body-title" id="t_Body_title"></div>
  <main class="sim-wrap">
    <div id="sofia-meu-perfil-root"></div>
  </main>
  <script>
    (function() {{
      var PERFIS = {{
        DEV: {{
          ok: true, usuarioId: 41, nome: "Usuário Demo", cracha: "Demo",
          login: "usuario.demo@exemplo.com", email: "usuario.demo@exemplo.com",
          whatsapp: "00000000000", nascimento: "2000-01-01", ramal: "",
          bio: "Desenvolvedor", notifWpp: true, notifEmail: true, bannerTema: "esmeralda",
          papelCodigo: "DESENVOLVEDOR", papelNome: "Desenvolvedor", isAdmin: true, gerenciaAcessos: true, qtdSolicitacoesPendentes: 1,
          escopoRegra: "Acesso Total Institucional (Perfil com acesso integral a todos os módulos)",
          modulos: ["Sala de Situação COASIS", "Biblioteca Virtual COASIS", "Solicitação de Tecnologia", "Segunda Instância", "Configurações"],
          recursos: ["Segunda Instância — Card da página inicial", "Segunda Instância — Guias de Segunda Instância", "Segunda Instância — Processos CORA", "Segunda Instância — Arquivados", "Segunda Instância — Início / Progresso", "Segunda Instância — Início"]
        }},
        COLAB: {{
          ok: true, usuarioId: 41, nome: "Usuário Demo", cracha: "Demo",
          login: "usuario.demo@exemplo.com", email: "usuario.demo@exemplo.com",
          whatsapp: "00000000000", nascimento: "2000-01-01", ramal: "",
          bio: "Desenvolvedor", notifWpp: true, notifEmail: true, bannerTema: "oceano",
          papelCodigo: "COLABORADOR", papelNome: "Colaborador", isAdmin: false, gerenciaAcessos: false, qtdSolicitacoesPendentes: 0,
          escopoRegra: "Permissões granulares definidas na Gestão de Permissões",
          modulos: ["Sala de Situação COASIS", "Segunda Instância"],
          recursos: ["Segunda Instância — Card da página inicial", "Segunda Instância — Guias de Segunda Instância", "Segunda Instância — Processos CORA"]
        }}
      }};
      window.SOFIA_MOCK_PERFIL_DATA = PERFIS.DEV;
      window.addEventListener("DOMContentLoaded", function() {{
        document.getElementById("sim-role").addEventListener("change", function(e) {{
          window.SOFIA_MOCK_PERFIL_DATA = PERFIS[e.target.value];
          window.SOFIA_MEU_PERFIL.init("AJAX_MEU_PERFIL", true);
        }});
      }});
    }})();
  </script>
  <script>{(WEB_DIR / "sofia_tema_global.js").read_text(encoding="utf-8") if (WEB_DIR / "sofia_tema_global.js").exists() else ""}</script>
  <script>{(WEB_DIR / "sofia_navbar_perfil.js").read_text(encoding="utf-8") if (WEB_DIR / "sofia_navbar_perfil.js").exists() else ""}</script>
  <script>{(WEB_DIR / "sofia_navbar_tema.js").read_text(encoding="utf-8") if (WEB_DIR / "sofia_navbar_tema.js").exists() else ""}</script>
  <script>{js_txt}</script>
</body>
</html>
"""
    destino = SAIDA_DIR / "preview_meu_perfil_apex.html"
    destino.write_text(html, encoding="utf-8")
    return destino


def main() -> None:
    SAIDA_DIR.mkdir(parents=True, exist_ok=True)
    print("1/5 Carregando e preparando base de OPME...")
    d = preparar_dash(carregar_base())

    print("2/5 Gerando CSV enriquecido para o Data Workshop (coasis_opme_carga.csv)...")
    arq_csv = exportar_csv_data_workshop(d)

    print("3/5 Empacotando arquivos estáticos para o APEX 23.2 (arquivos_estaticos_apex.zip)...")
    arq_zip, plotly_js = empacotar_estaticos()

    print("4/5 Gerando simuladores HTML locais (OPME, Meu Perfil e Configurações)...")
    d_v2 = carregar_base_v2_sql_preview()
    d_preview = d_v2 if d_v2 is not None else d
    arq_html = gerar_preview_html(d_preview, plotly_js)
    arq_html_pf = gerar_preview_meu_perfil_html()
    arq_html_cfg = gerar_preview_configuracoes_html()

    print("5/5 Gerando/injetando páginas exportadas do APEX (Páginas 0, 5, 6 e 20)...")
    arq_p0 = injetar_pagina_0()
    arq_p20 = injetar_pagina_20()
    arq_p5 = injetar_pagina_5()
    arq_p6 = gerar_pagina_6()

    # Valida também quantos itens disparam com e sem Isolation Forest (para referência)
    score_sql_puro = (
        d["r_grupo"].astype(int) + d["r_extremo"].astype(int) + d["r_acima_k"].astype(int)
    )
    print("\nPacote Oracle APEX 23.2.0 gerado com sucesso:")
    print(f"  - CSV Data Workshop : {arq_csv} ({arq_csv.stat().st_size / 1e6:.2f} MB)")
    print(f"  - ZIP Static Files  : {arq_zip} ({arq_zip.stat().st_size / 1e6:.2f} MB)")
    print(f"  - Preview OPME      : {arq_html} ({arq_html.stat().st_size / 1e6:.2f} MB)")
    if arq_html_pf:
        print(f"  - Preview Meu Perfil: {arq_html_pf} ({arq_html_pf.stat().st_size / 1e3:.1f} KB)")
    if arq_html_cfg:
        print(f"  - Preview Config.   : {arq_html_cfg} ({arq_html_cfg.stat().st_size / 1e3:.1f} KB)")
    if arq_p0:
        print(f"  - Página 0 Global   : {arq_p0} ({arq_p0.stat().st_size / 1e3:.1f} KB)")
    if arq_p6:
        print(f"  - Página 6 Pronta   : {arq_p6} ({arq_p6.stat().st_size / 1e3:.1f} KB)")
    if arq_p20:
        print(f"  - Página 20 Pronta  : {arq_p20} ({arq_p20.stat().st_size / 1e3:.1f} KB)")
    print(f"  - Itens p/ revisão (4 critérios c/ CSV enriquecido): {int((d['score_rev'] >= 2).sum())}")
    print(f"  - Itens p/ revisão (3 critérios SQL puro s/ Python): {int((score_sql_puro >= 2).sum())}")


if __name__ == "__main__":
    main()

