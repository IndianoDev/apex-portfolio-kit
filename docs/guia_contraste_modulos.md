# Guia de Tokens de Contraste (`--si-*`) para Módulos Oracle APEX

Documentação técnica do sistema de variáveis CSS semânticas (`--si-*`) definido em `ui-components/sofia_tema_global.css` para padronizar contraste **WCAG 2.1 AA** nos temas `claro` e `escuro` em módulos customizados e quadros Kanban no Oracle APEX 23.2.

## 1. Tabela de Tokens Principais e Contraste Calculado

Todos os pares superfície/texto foram verificados matematicamente por luminância relativa (requisito WCAG AA: **≥ 4.5:1** para texto normal e **≥ 3.0:1** para texto grande, ícones e elementos gráficos).

| Variável CSS | Função | Claro | Escuro | Contraste Claro | Contraste Escuro |
|---|---|---|---|---|---|
| `--si-bg` | Fundo geral da página | `#F4F7FA` | `#0B1522` | — | — |
| `--si-board-bg` | Fundo de quadro / container amplo | `#EEF4FA` | `#0D1A2A` | — | — |
| `--si-surface` | Superfície primária (região, card resumo, coluna Kanban) | `#FFFFFF` | `#112236` | — | — |
| `--si-surface-2` | Superfície interna (box de estatística, painel inline) | `#F1F6FB` | `#172D46` | — | — |
| `--si-surface-3` | Card interno elevado (card de tarefa ou arquivo) | `#FFFFFF` | `#1A334F` | — | — |
| `--si-surface-hover` | Estado hover de cards e menus | `#E8F2FC` | `#203E60` | — | — |
| `--si-border` / `--si-border-strong` | Bordas suaves e destacadas | `#CFDCE8` / `#94B8D8` | `#294666` / `#3B648F` | — | — |
| `--si-heading` | Títulos (`h1–h3`, números de métricas, títulos de card) | `#0B1F33` | `#F4F9FF` | **16.69:1** | **12.17:1 – 17.33:1** |
| `--si-text` | Texto principal | `#162F48` | `#E4EFFA` | **13.69:1** | **11.06:1 – 13.80:1** |
| `--si-text-muted` | Subtítulos, descrições, metadados e datas | `#3E5975` | `#B8CEE4` | **6.68:1 – 7.26:1** | **7.97:1 – 11.35:1** |
| `--si-accent` | Eyebrow, ícones de apoio e destaques | `#015685` | `#67C9F8` | **7.86:1** | **6.92:1 – 9.86:1** |
| `--si-btn-primary-bg` / `--si-btn-primary-fg` | Botão primário | `#015685` / `#FFFFFF` | `#0B6FB8` / `#FFFFFF` | **7.86:1** | **5.28:1** (hover **6.99:1**) |
| `--si-btn-secondary-bg` / `--si-btn-secondary-fg` | Botão secundário | `#EDF5FC` / `#0B2E4E` | `#172F4A` / `#EAF3FC` | **12.59:1** | **12.14:1** |
| `--si-sidebar-bg` / `--si-sidebar-link` | Sidebar do módulo e itens inativos | `#074A72` / `#EAF4FC` | `#0A1726` / `#D6E7F8` | **8.44:1** | **14.31:1** |
| `--si-sidebar-active-bg` / `--si-sidebar-active-fg` | Item ativo da sidebar | `#FFFFFF` / `#0B1F33` | `#0B6FB8` / `#FFFFFF` | **16.69:1** | **5.28:1** |
| `--si-progress-track` / `--si-guias-accent` | Trilho de progresso e preenchimento | `#DCE9F5` / `#0284C7` | `#1C3552` / `#38BDF8` | **3.22:1** | **5.83:1** |
| `--si-chip-neutral-bg` / `--si-chip-neutral-fg` | Chip neutro | `#E8F0F8` / `#16324F` | `#213B59` / `#EAF3FC` | **11.38:1** | **10.21:1** |
| `--si-chip-info-bg` / `--si-chip-info-fg` | Chip informativo | `#E0F2FE` / `#074973` | `#123656` / `#CFEFFF` | **8.28:1** | **10.34:1** |
| `--si-chip-warn-bg` / `--si-chip-warn-fg` | Chip de atenção | `#FEF3C7` / `#78350F` | `#33240C` / `#FDE68A` | **8.15:1** | **12.06:1** |
| `--si-chip-ok-bg` / `--si-chip-ok-fg` | Chip concluído | `#DCFCE7` / `#14532D` | `#0F3326` / `#BBF7D0` | **8.30:1** | **11.39:1** |
| `--si-chip-danger-bg` / `--si-chip-danger-fg` | Chip crítico / alerta | `#FEE2E2` / `#991B1B` | `#381720` / `#FECACA` | **6.80:1** | **11.07:1** |

## 2. Diretrizes para Novos Módulos

1. **Zero cor fixa nos componentes**: referencie exclusivamente `var(--si-*)` ou utilize as classes-base `.sofia-mod-*`.
2. **Atributo `data-sofia-modulo`**: adicione `data-sofia-modulo="nome-do-modulo"` ao elemento raiz para desativar heurísticas genéricas de superfície e usar apenas os tokens dedicados.
3. **Polaridade consistente**: superfície escura recebe texto claro; superfície clara recebe texto escuro (`#0B1F33`).
4. **Dashboards sempre claros**: para painéis analíticos que não devem inverter cores no modo escuro, inclua o ID da página em `SOFIA_TEMA.PAGINAS_SEMPRE_CLARAS.pageIds` ou `data-sofia-painel-claro="1"`.

## 3. Snippet-Base Reutilizável

```html
<div class="novo-modulo-root" data-sofia-modulo="exemplo-modulo">
  <header>
    <span style="font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--si-accent);">
      MÓDULO OPERACIONAL
    </span>
    <h2 class="sofia-mod-title">Acompanhamento de Demandas</h2>
    <p class="sofia-mod-muted">Subtítulo com leitura confortável nos temas claro e escuro.</p>
  </header>

  <section class="sofia-mod-surface" style="border-radius:14px;padding:18px;">
    <article class="sofia-mod-card" style="border-radius:12px;padding:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <h3 class="sofia-mod-title">Demanda #101</h3>
        <span class="sofia-mod-chip" style="padding:2px 10px;border-radius:999px;font-size:12px;font-weight:600;">
          Em andamento
        </span>
      </div>
      <p class="sofia-mod-muted">Descrição resumida vinculada aos tokens semânticos.</p>
      <div class="sofia-mod-progress" style="height:8px;border-radius:999px;overflow:hidden;margin:12px 0;">
        <div class="sofia-mod-progress-fill" style="width:70%;height:100%;"></div>
      </div>
      <div style="display:flex;gap:8px;">
        <a href="#" class="sofia-mod-btn-primary" style="padding:8px 14px;border-radius:8px;font-weight:600;text-decoration:none;">
          Abrir Quadro
        </a>
        <button type="button" class="sofia-mod-btn-secondary" style="padding:8px 14px;border-radius:8px;font-weight:600;cursor:pointer;">
          Detalhes
        </button>
      </div>
    </article>
  </section>
</div>
```
