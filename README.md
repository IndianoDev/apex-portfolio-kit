# Oracle APEX & Data Automation Portfolio

Repositório público dedicado a soluções, geradores de código, componentes de interface e utilitários desenvolvidos para **Oracle APEX** e automação de pipelines de dados — **sem dados sensíveis, credenciais ou regras institucionais**.

## Estrutura do Projeto

- `generators/` — Scripts em Python para geração automatizada de pacotes, páginas e artefatos SQL para Oracle APEX.
- `ui-components/` — Componentes front-end reutilizáveis (`CSS` e `JS`) para temas globais, navegação, perfis, configurações e dashboards.
- `previews/` — Pré-visualizações HTML estáticas e capturas de tela para demonstração visual das interfaces.
- `scripts/` — Utilitários genéricos de limpeza, padronização e preparação de cargas (com exemplos utilizando apenas dados sintéticos).
- `docs/` — Guias de arquitetura front-end, padrões de contraste WCAG 2.1 AA (`--si-*`) e integração de componentes no Oracle APEX.

## Boas Práticas de Segurança Adotadas

- Nenhum arquivo de dados reais (`.xlsx`, `.csv`, `.json` de produção) é versionado.
- Variáveis de ambiente (`.env`) e caches locais são bloqueados pelo `.gitignore`.
- Todos os identificadores de workspace, aplicação, schemas e tabelas são parametrizados ou genéricos.
