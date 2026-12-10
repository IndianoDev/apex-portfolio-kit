"""Limpa e padroniza a extração bruta de OPME do sistema de origem (14 colunas) para carga sem erros no Oracle APEX.

Uso:
    python apex/limpar_carga_opme.py
    python apex/limpar_carga_opme.py caminho_entrada.csv caminho_saida.csv

Segurança / Governança (LGPD):
    - Processamento 100% local.
    - O relatório de console exibe APENAS contagens e validações agregadas (zero dados individuais).
    - Preserva intactos todos os arquivos existentes do painel.
"""
from __future__ import annotations

import csv
import io
import re
import sys
from collections import Counter
from datetime import datetime
from pathlib import Path

import pandas as pd

RAIZ = Path(__file__).resolve().parent.parent
ENTRADA_PADRAO = RAIZ / "query_oficial_opme_painel.csv"
SAIDA_PADRAO = RAIZ / "apex" / "saida" / "opme_carga_limpa_apex.csv"

COLUNAS_OFICIAIS = [
    "AUTORIZACAO",
    "DATA_AUTORIZACAO",
    "HANDLE_RECEBEDOR",
    "PRESTADOR_SOLICITANTE",
    "CODIGO_EVENTO",
    "DESCRICAO_EVENTO",
    "NIVEL_AUTORIZACAO",
    "QUANTIDADE_SOLICITADA",
    "VALOR_SOLICITADO",
    "VALOR_AUTORIZADO",
    "VALOR_MINIMO",
    "VALOR_MEDIO",
    "VALOR_MAXIMO",
    "REVERTIDO_POR",
]

N_COLUNAS = len(COLUNAS_OFICIAIS)  # 14

FORMATOS_DATA = (
    "%d/%m/%Y %H:%M:%S",
    "%d/%m/%Y %H:%M",
    "%d/%m/%Y",
    "%Y-%m-%d %H:%M:%S",
    "%Y-%m-%d %H:%M",
    "%Y-%m-%d",
)

RE_ESPACOS = re.compile(r"\s+")
RE_CONTROLE = re.compile(r"[\x00-\x1f\x7f\xa0]+")


def decodificar_bytes(raw: bytes) -> tuple[str, str]:
    for enc in ("utf-8-sig", "utf-8", "cp1252", "latin-1"):
        try:
            return raw.decode(enc), enc
        except UnicodeDecodeError:
            continue
    raise ValueError("Não foi possível decodificar o arquivo de entrada.")


def limpar_texto(s: str) -> str:
    if not s:
        return ""
    s = s.replace("“", '"').replace("”", '"').replace("’", "'").replace("‘", "'")
    s = RE_CONTROLE.sub(" ", s)
    s = RE_ESPACOS.sub(" ", s).strip()
    if s.upper() in ("NULL", "NONE", "NAN"):
        return ""
    return s


def parse_data_iso(s: str) -> str:
    s = limpar_texto(s)
    if not s:
        return ""
    for fmt in FORMATOS_DATA:
        try:
            dt = datetime.strptime(s, fmt)
            if not (2000 <= dt.year <= 2035):
                raise ValueError("Ano fora do intervalo esperado de governança.")
            return dt.strftime("%Y-%m-%d %H:%M:%S")
        except ValueError:
            continue
    raise ValueError("Formato de data inválido detectado.")


def parse_inteiro(s: str, obrigatorio: bool = False) -> str:
    s = limpar_texto(s)
    if not s:
        if obrigatorio:
            raise ValueError("Campo inteiro obrigatório vazio.")
        return ""
    val = parse_float_num(s)
    if val is None or abs(val - round(val)) > 1e-6:
        raise ValueError("Valor não inteiro em coluna inteira.")
    return str(int(round(val)))


def parse_nivel_autorizacao(s: str) -> str:
    """Normaliza NIVEL_AUTORIZACAO preservando inteiro limpo quando numérico ou código textual."""
    s = limpar_texto(s)
    if not s:
        return ""
    try:
        val = parse_float_num(s)
        if val is not None and abs(val - round(val)) <= 1e-6:
            return str(int(round(val)))
    except ValueError:
        pass
    return s


def parse_float_num(s: str) -> float | None:
    s = limpar_texto(s)
    if not s:
        return None
    if "." in s and "," in s:
        s = s.replace(".", "").replace(",", ".")
    elif "," in s:
        s = s.replace(",", ".")
    return float(s)


def formatar_decimal(s: str) -> tuple[str, float | None]:
    val = parse_float_num(s)
    if val is None:
        return "", None
    arred = round(val, 2)
    # Formato com ponto decimal limpo para o Data Workshop do Oracle APEX reconhecer NUMBER
    txt = f"{arred:.2f}"
    return txt, arred


def eh_data_valida(s: str) -> bool:
    try:
        return bool(parse_data_iso(s))
    except ValueError:
        return False


def extrair_registros_brutos(txt: str) -> tuple[list[dict[str, str]], dict]:
    # Detecta se é spool do sistema de origem separado por ';' (com possíveis '"' de polegadas sem escape)
    linhas_fisicas = [ln for ln in txt.splitlines() if ln.strip()]
    if not linhas_fisicas:
        raise ValueError("Arquivo CSV vazio.")

    n_amostra = min(200, len(linhas_fisicas))
    semi_med = sorted(ln.count(";") for ln in linhas_fisicas[:n_amostra])[n_amostra // 2]
    usa_ponto_virgula = semi_med >= 11

    stats = {
        "linhas_fisicas": len(linhas_fisicas),
        "tinha_cabecalho": False,
        "layout_detectado": "",
        "linhas_ponto_virgula_interno_reconstruidas": 0,
        "linhas_com_aspas_polegada_tratadas": sum(1 for ln in linhas_fisicas if '"' in ln),
    }

    if usa_ponto_virgula:
        rows = [
            r
            for r in csv.reader(io.StringIO(txt), delimiter=";", quoting=csv.QUOTE_NONE)
            if any(c.strip() for c in r)
        ]
    else:
        rows = [
            r
            for r in csv.reader(io.StringIO(txt), delimiter=",", quotechar='"')
            if any(c.strip() for c in r)
        ]

    if not rows:
        raise ValueError("Arquivo CSV vazio.")

    # Verifica se a primeira linha é cabeçalho
    r0_upper = [limpar_texto(c).strip('"').upper() for c in rows[0] if limpar_texto(c)]
    conhecidos = set(COLUNAS_OFICIAIS) | {
        "DATAAUTORIZACAO",
        "RECEBEDOR",
        "ESTRUTURA",
        "DESCRICAO",
        "NIVELAUTORIZACAO",
        "QUANTIDADESOLICITADA",
        "VALORSOLICITADO",
        "VALORAUTORIZADO",
        "K_VALORMIN",
        "K_VALORMED",
        "K_VALORMAX",
        "USUARIOLIBERACAO",
    }
    if sum(1 for c in r0_upper if c in conhecidos) >= 6:
        stats["tinha_cabecalho"] = True
        cabecalho = [limpar_texto(c).strip('"').upper() for c in rows[0]]
        if cabecalho and cabecalho[-1] == "":
            cabecalho = cabecalho[:-1]
        dados_rows = rows[1:]
    else:
        cabecalho = None
        dados_rows = rows

    if not dados_rows:
        raise ValueError("Arquivo CSV contém apenas cabeçalho, sem linhas de dados.")

    # Detecta no nível do arquivo se todas as linhas possuem ';' final extra (padrão spool Benner),
    # evitando remover erroneamente a última coluna quando REVERTIDO_POR estiver vazia.
    largura_min = min(len(r) for r in dados_rows)
    tem_ponto_virgula_final = (
        usa_ponto_virgula
        and largura_min in (13, 15)
        and all(r[-1].strip() == "" for r in dados_rows)
    )

    def limpar_fim_linha(r: list[str]) -> list[str]:
        if tem_ponto_virgula_final:
            return [c.strip('"') if usa_ponto_virgula and c.startswith('"') and c.endswith('"') and len(c) >= 2 else c for c in r[:-1]]
        if usa_ponto_virgula:
            return [c.strip('"') if c.startswith('"') and c.endswith('"') and len(c) >= 2 else c for c in r]
        return r[:]

    if cabecalho is not None:
        stats["layout_detectado"] = "cabecalho_explicito"
        alias_map = {
            "DATAAUTORIZACAO": "DATA_AUTORIZACAO",
            "RECEBEDOR": "HANDLE_RECEBEDOR",
            "ESTRUTURA": "CODIGO_EVENTO",
            "DESCRICAO": "DESCRICAO_EVENTO",
            "NIVELAUTORIZACAO": "NIVEL_AUTORIZACAO",
            "QUANTIDADESOLICITADA": "QUANTIDADE_SOLICITADA",
            "VALORSOLICITADO": "VALOR_SOLICITADO",
            "VALORAUTORIZADO": "VALOR_AUTORIZADO",
            "K_VALORMIN": "VALOR_MINIMO",
            "K_VALORMED": "VALOR_MEDIO",
            "K_VALORMAX": "VALOR_MAXIMO",
        }
        cab_norm = [alias_map.get(c, c) for c in cabecalho]
        idx_por_nome = {nome: i for i, nome in enumerate(cab_norm) if nome in COLUNAS_OFICIAIS}
        faltantes = [c for c in COLUNAS_OFICIAIS if c not in idx_por_nome]
        if faltantes:
            if set(faltantes) == {"NIVEL_AUTORIZACAO", "REVERTIDO_POR"}:
                raise ValueError(
                    "O CSV de entrada ainda está no layout antigo de 12 colunas "
                    "(faltam NIVEL_AUTORIZACAO e REVERTIDO_POR). "
                    "Baixe a nova extração de 14 colunas no Benner e substitua o arquivo de entrada."
                )
            raise ValueError(f"Colunas ausentes no cabeçalho: {faltantes}")

        n_cab = len(cab_norm)
        idx_desc = idx_por_nome["DESCRICAO_EVENTO"]
        cauda_len = n_cab - idx_desc - 1

        saida = []
        for r in dados_rows:
            r_limpo = limpar_fim_linha(r)
            if usa_ponto_virgula and len(r_limpo) > n_cab:
                stats["linhas_ponto_virgula_interno_reconstruidas"] += 1
                desc_rec = ";".join(r_limpo[idx_desc : len(r_limpo) - cauda_len])
                r_ajustado = (
                    r_limpo[:idx_desc]
                    + [desc_rec]
                    + (r_limpo[len(r_limpo) - cauda_len :] if cauda_len > 0 else [])
                )
            else:
                r_ajustado = r_limpo
            saida.append(
                {
                    col: (r_ajustado[idx_por_nome[col]] if idx_por_nome[col] < len(r_ajustado) else "")
                    for col in COLUNAS_OFICIAIS
                }
            )
        return saida, stats

    largura_base = largura_min - 1 if tem_ponto_virgula_final else largura_min
    if largura_base == 12:
        raise ValueError(
            "O CSV de entrada ainda está no layout antigo de 12 colunas "
            "(faltam NIVEL_AUTORIZACAO e REVERTIDO_POR). "
            "Baixe a nova extração de 14 colunas no Benner e substitua o arquivo de entrada."
        )

    amostras = [limpar_fim_linha(r) for r in dados_rows[: min(50, len(dados_rows))]]
    datas_col2 = sum(1 for a in amostras if len(a) > 2 and eh_data_valida(a[2]))
    datas_col1 = sum(1 for a in amostras if len(a) > 1 and eh_data_valida(a[1]))

    # Sem cabeçalho: spool do sistema de origem exporta colunas em ordem alfabética do alias (14 colunas):
    #   0: AUTORIZACAO
    #   1: CODIGO_EVENTO
    #   2: DATA_AUTORIZACAO
    #   3: DESCRICAO_EVENTO (pode conter ';' internos)
    #   cauda[-10:]:
    #     0: HANDLE_RECEBEDOR      | 5: VALOR_AUTORIZADO
    #     1: NIVEL_AUTORIZACAO     | 6: VALOR_MAXIMO
    #     2: PRESTADOR_SOLICITANTE | 7: VALOR_MEDIO
    #     3: QUANTIDADE_SOLICITADA | 8: VALOR_MINIMO
    #     4: REVERTIDO_POR         | 9: VALOR_SOLICITADO
    if datas_col2 > datas_col1 and datas_col2 >= max(1, len(amostras) // 2):
        stats["layout_detectado"] = "spool_benner_14cols_ponto_virgula"
        saida = []
        for r in dados_rows:
            r_limpo = limpar_fim_linha(r)
            if len(r_limpo) < N_COLUNAS:
                raise ValueError(f"Linha com menos de {N_COLUNAS} colunas encontrada (largura={len(r_limpo)}).")
            if len(r_limpo) > N_COLUNAS:
                stats["linhas_ponto_virgula_interno_reconstruidas"] += 1
                desc_reconstruida = ";".join(r_limpo[3:-10])
                cauda = r_limpo[-10:]
            else:
                desc_reconstruida = r_limpo[3]
                cauda = r_limpo[4:14]

            saida.append(
                {
                    "AUTORIZACAO": r_limpo[0],
                    "CODIGO_EVENTO": r_limpo[1],
                    "DATA_AUTORIZACAO": r_limpo[2],
                    "DESCRICAO_EVENTO": desc_reconstruida,
                    "HANDLE_RECEBEDOR": cauda[0],
                    "NIVEL_AUTORIZACAO": cauda[1],
                    "PRESTADOR_SOLICITANTE": cauda[2],
                    "QUANTIDADE_SOLICITADA": cauda[3],
                    "REVERTIDO_POR": cauda[4],
                    "VALOR_AUTORIZADO": cauda[5],
                    "VALOR_MAXIMO": cauda[6],
                    "VALOR_MEDIO": cauda[7],
                    "VALOR_MINIMO": cauda[8],
                    "VALOR_SOLICITADO": cauda[9],
                }
            )
        return saida, stats

    # Sem cabeçalho na ordem exata do SELECT SQL (data na coluna 1, DESCRICAO_EVENTO na coluna 5)
    if datas_col1 >= max(1, len(amostras) // 2):
        stats["layout_detectado"] = "ordem_select_sql_14cols"
        saida = []
        for r in dados_rows:
            r_limpo = limpar_fim_linha(r)
            if len(r_limpo) < N_COLUNAS:
                raise ValueError(f"Linha com largura menor que {N_COLUNAS} ({len(r_limpo)}) na ordem SQL.")
            if usa_ponto_virgula and len(r_limpo) > N_COLUNAS:
                stats["linhas_ponto_virgula_interno_reconstruidas"] += 1
                desc_reconstruida = ";".join(r_limpo[5:-8])
                r_ajustado = r_limpo[:5] + [desc_reconstruida] + r_limpo[-8:]
            elif len(r_limpo) == N_COLUNAS:
                r_ajustado = r_limpo
            else:
                raise ValueError(f"Linha com largura inesperada ({len(r_limpo)}) na ordem SQL.")
            saida.append(dict(zip(COLUNAS_OFICIAIS, r_ajustado)))
        return saida, stats

    raise ValueError("Não foi possível identificar com segurança a posição da coluna de data.")


def processar_e_validar(caminho_entrada: Path, caminho_saida: Path) -> None:
    if not caminho_entrada.exists():
        raise FileNotFoundError(f"Arquivo não encontrado: {caminho_entrada}")

    raw = caminho_entrada.read_bytes()
    txt, enc_usado = decodificar_bytes(raw)
    registros_brutos, stats = extrair_registros_brutos(txt)

    linhas_limpas: list[list[str]] = []
    anos = Counter()
    guias_distintas: set[str] = set()
    chaves_item: Counter[tuple[str, str, str, str, str]] = Counter()
    violacoes_k = 0
    autor_maior_solic = 0
    pares_pos = 0
    triplas_k = 0
    qtd_nivel_preenchido = 0
    qtd_revertido_preenchido = 0
    max_bytes_desc = 0
    max_bytes_prest = 0
    max_bytes_rev = 0

    for reg in registros_brutos:
        autorizacao = parse_inteiro(reg["AUTORIZACAO"], obrigatorio=True)
        guias_distintas.add(autorizacao)

        data_iso = parse_data_iso(reg["DATA_AUTORIZACAO"])
        if data_iso:
            anos[int(data_iso[:4])] += 1

        handle_recebedor = parse_inteiro(reg["HANDLE_RECEBEDOR"], obrigatorio=False)
        prestador = limpar_texto(reg["PRESTADOR_SOLICITANTE"])
        codigo_evento = limpar_texto(reg["CODIGO_EVENTO"])
        descricao_evento = limpar_texto(reg["DESCRICAO_EVENTO"])
        nivel_autorizacao = parse_nivel_autorizacao(reg["NIVEL_AUTORIZACAO"])
        revertido_por = limpar_texto(reg["REVERTIDO_POR"])

        if not codigo_evento:
            raise ValueError("CODIGO_EVENTO vazio detectado.")

        if nivel_autorizacao:
            qtd_nivel_preenchido += 1
        if revertido_por:
            qtd_revertido_preenchido += 1

        max_bytes_prest = max(max_bytes_prest, len(prestador.encode("utf-8")))
        max_bytes_desc = max(max_bytes_desc, len(descricao_evento.encode("utf-8")))
        max_bytes_rev = max(max_bytes_rev, len(revertido_por.encode("utf-8")))

        qtd = parse_inteiro(reg["QUANTIDADE_SOLICITADA"], obrigatorio=True)
        v_solic_s, v_solic = formatar_decimal(reg["VALOR_SOLICITADO"])
        v_autor_s, v_autor = formatar_decimal(reg["VALOR_AUTORIZADO"])
        v_min_s, v_min = formatar_decimal(reg["VALOR_MINIMO"])
        v_med_s, v_med = formatar_decimal(reg["VALOR_MEDIO"])
        v_max_s, v_max = formatar_decimal(reg["VALOR_MAXIMO"])

        chaves_item[(autorizacao, codigo_evento, qtd, v_solic_s, v_autor_s)] += 1

        if v_min is not None and v_med is not None and v_max is not None:
            triplas_k += 1
            if not (v_min - 1e-4 <= v_med <= v_max + 1e-4):
                violacoes_k += 1

        if v_autor is not None and v_solic is not None and v_autor > 0 and v_solic > 0:
            pares_pos += 1
            if v_autor > v_solic + 1e-4:
                autor_maior_solic += 1

        linhas_limpas.append(
            [
                autorizacao,
                data_iso,
                handle_recebedor,
                prestador,
                codigo_evento,
                descricao_evento,
                nivel_autorizacao,
                qtd,
                v_solic_s,
                v_autor_s,
                v_min_s,
                v_med_s,
                v_max_s,
                revertido_por,
            ]
        )

    if violacoes_k > 0:
        raise ValueError(f"Falha de integridade matemática nas colunas K: {violacoes_k} violações (MIN <= MED <= MAX).")

    caminho_saida.parent.mkdir(parents=True, exist_ok=True)
    with caminho_saida.open("w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f, delimiter=",", quotechar='"', quoting=csv.QUOTE_MINIMAL, lineterminator="\n")
        writer.writerow(COLUNAS_OFICIAIS)
        writer.writerows(linhas_limpas)

    # Revalidação estrita de leitura (RFC-4180 + Pandas) garantindo 0 quebra no APEX
    with caminho_saida.open("r", encoding="utf-8", newline="") as f:
        lidas_csv = list(csv.reader(f, delimiter=",", quotechar='"'))
    assert lidas_csv[0] == COLUNAS_OFICIAIS, "Cabeçalho gravado difere do oficial."
    assert len(lidas_csv) - 1 == len(linhas_limpas), "Divergência na contagem de linhas pós-gravação."
    assert all(len(r) == N_COLUNAS for r in lidas_csv), f"Linha com número de colunas diferente de {N_COLUNAS} pós-gravação."

    df_check = pd.read_csv(
        caminho_saida,
        dtype={
            "CODIGO_EVENTO": str,
            "PRESTADOR_SOLICITANTE": str,
            "DESCRICAO_EVENTO": str,
            "NIVEL_AUTORIZACAO": str,
            "REVERTIDO_POR": str,
        },
    )
    assert len(df_check) == len(linhas_limpas), "Divergência na leitura via Pandas."
    assert str(df_check["AUTORIZACAO"].dtype) in ("int64", "Int64"), "AUTORIZACAO não reconhecida como inteiro."
    assert str(df_check["QUANTIDADE_SOLICITADA"].dtype) in ("int64", "Int64"), "QUANTIDADE_SOLICITADA não reconhecida como inteiro."
    for c_num in ("VALOR_SOLICITADO", "VALOR_AUTORIZADO", "VALOR_MINIMO", "VALOR_MEDIO", "VALOR_MAXIMO"):
        assert pd.api.types.is_numeric_dtype(df_check[c_num]), f"{c_num} não reconhecida como numérica."
    dt_parsed = pd.to_datetime(df_check["DATA_AUTORIZACAO"], format="%Y-%m-%d %H:%M:%S", errors="raise")
    assert dt_parsed.notna().all(), "Datas nulas ou inválidas pós-gravação."

    linhas_extras_mesma_chave = sum(cnt - 1 for cnt in chaves_item.values() if cnt > 1)

    # Relatório 100% cego (sem expor nenhum valor individual, nome ou número de guia)
    print("=== RELATORIO DE SANEAMENTO (14 COLUNAS · 100% CEGO / SEM DADOS SENSIVEIS) ===")
    print(f"Codificacao original detectada         : {enc_usado} -> convertido para UTF-8")
    print(f"Tinha linha de cabecalho no original?  : {'Sim' if stats['tinha_cabecalho'] else 'Nao (inserido automaticamente)'}")
    print(f"Layout fisico identificado             : {stats['layout_detectado']}")
    print(f"Total de linhas fisicas de entrada     : {stats['linhas_fisicas']}")
    print(f"Total de registros validos exportados  : {len(linhas_limpas)} (0 linhas perdidas)")
    print(f"Total de autorizacoes (guias) distintas: {len(guias_distintas)}")
    print(f"Linhas c/ mesma chave guia+item+valor  : {linhas_extras_mesma_chave}")
    print(f"Linhas c/ ';' interno reconstruidas    : {stats['linhas_ponto_virgula_interno_reconstruidas']}")
    print(f"Linhas c/ '\"' (polegadas) normalizadas : {stats['linhas_com_aspas_polegada_tratadas']}")
    print(f"Preenchimento NIVEL_AUTORIZACAO        : {qtd_nivel_preenchido}/{len(linhas_limpas)}")
    print(f"Preenchimento REVERTIDO_POR            : {qtd_revertido_preenchido}/{len(linhas_limpas)}")
    print(f"Distribuicao de anos (DATA_AUTORIZACAO): {dict(sorted(anos.items()))}")
    print(f"Invariante K (MIN <= MED <= MAX)       : {triplas_k}/{triplas_k} OK (0 violacoes)")
    print(f"Invariante Autorizado <= Solicitado    : {pares_pos - autor_maior_solic}/{pares_pos} (acima={autor_maior_solic})")
    print(f"Tamanho max UTF-8 (PREST/DESC/REVERT.) : {max_bytes_prest} B / {max_bytes_desc} B / {max_bytes_rev} B")
    print(f"Arquivo gerado pronto para o APEX      : {caminho_saida} ({caminho_saida.stat().st_size / 1e6:.2f} MB)")


def main() -> None:
    entrada = Path(sys.argv[1]) if len(sys.argv) > 1 else ENTRADA_PADRAO
    saida = Path(sys.argv[2]) if len(sys.argv) > 2 else SAIDA_PADRAO
    processar_e_validar(entrada, saida)


if __name__ == "__main__":
    main()
