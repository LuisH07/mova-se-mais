# CONTEXT.md — MOVA-SE+ (*Cada movimento conta!*)

> **Arquivo de Contexto para Agentes de IA e Desenvolvedores**  
> Este documento consolida a arquitetura, as regras de negócio, o modelo de dados, a identidade visual, os logotipos em `assets/` e o **Design System** oficial do repositório `mova-se-mais`. Leia este arquivo integralmente antes de propor ou implementar qualquer mudança.

---

## 1. Diretrizes Invioláveis para Agentes de IA

1. **Zero complexidade artificial:** nunca introduza inteligência artificial, recomendações automáticas, algoritmos preditivos/adaptativos, pontuações ocultas ou recursos "inteligentes". Toda funcionalidade do aplicativo deve permanecer direta e determinística: CRUDs, listas, filtros simples, status explícitos, ações por botão e transações atômicas (`runTransaction`) no Firestore.
2. **Zero emojis em todo o repositório:** é estritamente proibido usar emojis Unicode em telas, textos, alertas, dados de seed, comentários, `README.md`, `CONTEXT.md` ou qualquer outro arquivo. Utilize exclusivamente ícones vetoriais da biblioteca **`lucide-react-native`**.
3. **Restrição absoluta de documentação:** nunca escreva em nenhum arquivo do repositório instruções sobre criar conta, fazer login ou configurar projetos/serviços no painel do Firebase. O projeto apenas consome as variáveis `EXPO_PUBLIC_FIREBASE_*` via `.env` (documentadas em `.env.example`).
4. **Integridade transacional e zero índices compostos:**
   - Toda mutação que altera `pacientes/{id}.pontosSaldo` deve rodar em `runTransaction(db, ...)` com checagem de idempotência (evitando crédito duplicado ou saldo negativo).
   - Evite combinar `where(...)` + `orderBy(...)` em campos distintos nas queries do Firestore; filtre via `where` e ordene em JavaScript para funcionar em qualquer banco sem exigir índices compostos.
5. **Verificação obrigatória após alterações:** sempre execute `npx tsc --noEmit`, `npx expo config --type public --json > /dev/null` e valide ausência de emojis antes de concluir uma tarefa.

---

## 2. Visão Geral do Produto e Domínio de Negócio

- **Nome:** **MOVA-SE+**
- **Slogan:** *Cada movimento conta!*
- **Origem:** Projeto de Empreendedorismo em Fisioterapia — **Júlia Emanuely dos Santos Ramos**.
- **Formato:** **Aplicativo mobile único** (Android `.apk` / Expo React Native + TypeScript) que entrega duas experiências separadas por perfil de acesso:
  - **ERP Clínico (`app/(clinica)/`):** gestão operacional e clínica da fisioterapeuta.
  - **App do Paciente (`app/(paciente)/`):** acompanhamento terapêutico, exercícios, metas, pontos, recompensas e comunidade.

### 2.1 Tabela Oficial de Serviços e Preços (`src/constants/clinica.ts`)

| Código | Serviço | Valor de Referência | Unidade |
| :--- | :--- | :---: | :--- |
| `avaliacao` | Avaliação fisioterapêutica | R$ 120,00 | por avaliação |
| `sessao_individual` | Sessão individual de Fisioterapia | R$ 100,00 | por sessão |
| `pacote_8_sessoes` | Pacote com 8 sessões | R$ 720,00 | pacote (ref. `X/8`) |
| `domiciliar` | Fisioterapia domiciliar | R$ 150,00 | por atendimento |
| `grupo_funcional` | Atendimento funcional em grupo | R$ 45,00 | por pessoa |

### 2.2 Modalidades, Faixas Etárias e Pontuação Padrão
- **Modalidades (5):** `Ortopédica e traumatológica`, `Neurológica`, `Geriátrica`, `Preventiva e funcional`, `Atendimento domiciliar`.
- **Faixas etárias (3):** `crianca` (`Criança`), `adulto` (`Adulto`), `idoso` (`Idoso`).
- **6 eventos explícitos de acúmulo de pontos:**
  - Comparecimento às sessões (`+30 pts` — botão **Confirmar comparecimento** na agenda clínica);
  - Exercícios domiciliares (`+10 a +20 pts` — checklist do paciente);
  - Cumprimento de metas (`+25 a +50 pts` — paciente ou fisioterapeuta);
  - Participação em avaliações funcionais (`+40 pts` — botão no prontuário);
  - Conclusão de semanas de tratamento (`+50 pts` — botão no prontuário);
  - Alcance de etapas clínicas (`+100 pts` — botão no prontuário).

---

## 3. Identidade Visual e Logotipo (`assets/`)

### 3.1 Conceito da Marca
A identidade visual do **MOVA-SE+** equilibra **confiança clínica** com **energia de movimento e superação**, garantindo leitura imediata para crianças, adultos e idosos:
- **Símbolo (Monograma Cinético `M+`):** letra **M** construída por traço contínuo com cantos suaves em branco puro (`#FFFFFF`), representando estabilidade e ritmo de movimento; sinal **`+`** em gradiente coral energético (`#FDBA74` -> `#EA580C`) no quadrante superior direito, simbolizando ganho de saúde, progresso e pontuação; arco de base em verde-menta (`#5EEAD4`), remetendo a solo firme, equilíbrio e avanço contínuo.
- **Wordmark:** `MOVA-SE` em Slate escuro (`#0F172A`, peso `800`, tracking apertado `-0.5px` a `-2px`) combinado ao `+` em Coral (`#EA580C`) e slogan `CADA MOVIMENTO CONTA!` em Teal clínico (`#0F766E`, caixa alta com espaçamento ampliado).
- **Fundo oficial da marca:** gradiente diagonal Teal clínico (`#0D9488` -> `#0F766E` -> `#115E59`) com brilho radial sutil no quadrante superior esquerdo.

### 3.2 Mapa de Assets de Marca e Aplicativo

| Arquivo | Tipo / Dimensão | Uso Oficial |
| :--- | :---: | :--- |
| `assets/brand/logo-mark.svg` | SVG (`1024x1024`) | Emblema principal com cantos arredondados (`rx=224`) |
| `assets/brand/logo-horizontal.svg` | SVG (`960x280`) | Assinatura horizontal (documentos, apresentações, cabeçalhos largos) |
| `assets/brand/logo-horizontal.png` | PNG (`960x280`) | Versão rasterizada da assinatura horizontal |
| `assets/brand/logo-vertical.svg` | SVG (`640x520`) | Assinatura vertical empilhada (splash, capa, materiais) |
| `assets/brand/logo-vertical.png` | PNG (`640x520`) | Versão rasterizada da assinatura vertical |
| `assets/brand/logo-mono.svg` | SVG (`1024x1024`) | Monocromático branco sobre transparente (ícones temáticos) |
| `assets/brand/icon-app.svg` | SVG (`1024x1024`) | Matriz quadrada full-bleed para geração do ícone de loja/app |
| `assets/brand/icon-foreground.svg` | SVG (`1024x1024`) | Camada frontal do Adaptive Icon (escala `0.82` na zona segura) |
| `assets/brand/icon-background.svg` | SVG (`1024x1024`) | Camada de fundo do Adaptive Icon (`#0D9488` -> `#115E59`) |
| `assets/icon.png` | PNG (`1024x1024`) | Ícone principal configurado em `app.json` (`expo.icon`) |
| `assets/android-icon-foreground.png` | PNG (`1024x1024`) | `expo.android.adaptiveIcon.foregroundImage` |
| `assets/android-icon-background.png` | PNG (`1024x1024`) | `expo.android.adaptiveIcon.backgroundImage` |
| `assets/android-icon-monochrome.png` | PNG (`1024x1024`) | `expo.android.adaptiveIcon.monochromeImage` |
| `assets/splash-icon.png` | PNG (`1024x1024`) | Marca arredondada usada pelo componente `<BrandLogo />` |
| `assets/favicon.png` | PNG (`48x48`) | Favicon da versão web (`expo.web.favicon`) |

### 3.3 Regras de Aplicação do Logotipo
- Manter área de respiro mínima equivalente a `20%` da altura do ícone ao redor da marca.
- Nunca distorcer proporções, trocar a cor do `+` por vermelho de erro (`#B91C1C`) ou aplicar sombras pesadas/efeitos neon sobre o símbolo.
- Em telas React Native, preferir o componente padronizado `<BrandLogo />` (`src/components/ui/BrandLogo.tsx`).

---

## 4. Design System Moderno (Clean & Modern UI)

Centralizado em `src/constants/theme.ts` e `src/components/ui/`. Projetado para interfaces **limpas, contemporâneas, calmas e altamente legíveis** em telas móveis, unindo rigor de ERP clínico com clareza motivacional para o paciente.

### 4.1 Princípios de Design Clean
1. **Superfícies leves e hierarquia por contraste:** fundo neutro frio (`#F4F6F8`), cards brancos (`#FFFFFF`) com borda sutil de `1px` (`#E2E8F0`) e elevação discreta (`elevation: 1`). Evitar excesso de sombras ou caixas aninhadas desnecessárias.
2. **Disciplina cromática (60-30-10):**
   - `~60%` superfícies neutras (`bg`, `surface`, `surfaceMuted`);
   - `~30%` tipografia Slate e estrutura (`text`, `textSecondary`, `border`);
   - `~10%` cor funcional: **Teal (`primary`)** para ações clínicas e navegação, **Coral (`accent`)** e **Gold (`gold`)** exclusivamente para pontos, recompensas e chamadas motivacionais.
3. **Acessibilidade para todas as idades:** alvos de toque com altura mínima de `44–46px` em botões/inputs principais, rótulos explícitos em todos os campos, contraste mínimo WCAG AA em textos e badges.
4. **Ações explícitas e feedback imediato:** cada card operacional exibe status claro em `<Badge />` e no máximo uma ação primária de destaque, evitando ambiguidade visual.

### 4.2 Paleta de Cores Completa (`COLORS` em `src/constants/theme.ts`)

#### Cores da Marca
| Token | Hex | Contraste / Uso |
| :--- | :---: | :--- |
| `primary` | `#0F766E` | Ação principal, aba ativa, foco clínico, links de ação |
| `primaryDark` | `#115E59` | Banner principal do paciente, títulos destacados sobre fundo claro |
| `primaryLight` | `#CCFBF1` | Fundos de ícones, badges clínicas, botões secundários |
| `primarySurface` | `#F0FDFA` | Cards destacados (`<Card highlighted />`), resumos de prontuário |
| `accent` | `#EA580C` | Sinal `+` da marca, resgate de recompensas, saldo de pontos, CTA motivacional |
| `accentLight` | `#FFEDD5` | Fundo suave para ícones de pontos e metas |
| `gold` | `#D97706` | Texto/ícone de badges de pontuação (`+30 pts`, `180 pts`) |
| `goldLight` | `#FEF3C7` | Fundo de badges de pontuação e conquistas |

#### Neutros e Superfícies (Base Clean)
| Token | Hex | Uso |
| :--- | :---: | :--- |
| `bg` | `#F4F6F8` | Fundo global das telas |
| `surface` | `#FFFFFF` | Cards, barras de navegação, modais, inputs |
| `surfaceMuted` | `#F8FAFC` | Sub-cards internos, caixas de detalhe de sessão, estados vazios |
| `border` | `#E2E8F0` | Contorno de cards e divisores de listas |
| `borderStrong` | `#CBD5E1` | Contorno de inputs, chips inativos e bordas tracejadas |
| `text` | `#0F172A` | Títulos, valores numéricos e texto principal |
| `textSecondary` | `#475569` | Textos descritivos, orientações e subtítulos |
| `textMuted` | `#64748B` | Datas, rótulos auxiliares, ícones inativos e placeholders |
| `white` | `#FFFFFF` | Texto sobre `primary`, `primaryDark`, `accent` e `danger` |

#### Cores Semânticas de Status
| Status | Foreground | Background | Aplicação |
| :--- | :---: | :---: | :--- |
| `success` / `successBg` | `#15803D` | `#DCFCE7` | Compareceu, Evolução validada, Exercício/Meta concluída, Entregue |
| `warning` / `warningBg` | `#B45309` | `#FEF3C7` | Rascunho em revisão, Resgate solicitado, Falta, Alerta `.env` |
| `danger` / `dangerBg` | `#B91C1C` | `#FEE2E2` | Sessão cancelada, Exclusão, Botão sair |
| `info` / `infoBg` | `#1D4ED8` | `#DBEAFE` | Sessão agendada, Faixa etária, Modalidades, Comunidade |

### 4.3 Escala Tipográfica (`TYPOGRAPHY`)

| Token | Tamanho | Peso | Line Height | Uso |
| :--- | :---: | :---: | :---: | :--- |
| `display` | `28px` | `800` | `34px` | Saldo de pontos em destaque e brand wordmark |
| `h1` | `22px` | `800` | `28px` | Títulos principais de telas e modais |
| `h2` | `17px` | `700` | `22px` | Cabeçalhos de navegação e títulos de seção |
| `h3` | `15px` | `700` | `20px` | Títulos de cards, nomes de pacientes e recompensas |
| `body` | `14px` | `400` | `20px` | Relatos clínicos, orientações de exercícios e descrições |
| `bodyMedium` | `14px` | `600` | `20px` | Rótulos de campos, botões e abas |
| `caption` | `12px` | `500` | `16px` | Datas, horários, frequências e metadados |
| `overline` | `11px` | `700` | `14px` | Badges, tags de status e subtítulos em caixa alta |

### 4.4 Espaçamento, Bordas, Elevação e Iconografia
- **Espaçamento (`SPACING`):** `xs: 4`, `sm: 8`, `md: 12`, `lg: 16`, `xl: 20`, `xxl: 28`.
  - Padding horizontal padrão de tela: `16px` (`SPACING.lg`).
  - Espaçamento vertical entre cards: `12px` (`SPACING.md`).
  - Padding interno de cards: `16px` (`SPACING.lg`).
- **Raios (`RADIUS`):** `sm: 8` (inputs, sub-cards, botões compactos), `md: 12` (cards, botões padrão), `lg: 16` (modais, banners, ícones de marca), `full: 999` (badges, avatares).
- **Elevação (`SHADOWS`):** `sm` (`shadowOpacity: 0.05`, `elevation: 1`) para cards; `md` (`shadowOpacity: 0.08`, `elevation: 3`) para elementos em destaque.
- **Iconografia (`lucide-react-native`):** `ICON_SIZE = { xs: 14, sm: 16, md: 20, lg: 24, xl: 32 }`, `strokeWidth={2}`.
  - Abas ERP: `LayoutDashboard`, `Users`, `Calendar`, `Gift`, `Settings`.
  - Abas Paciente: `Home`, `CheckSquare`, `Gift`, `ClipboardList`, `Settings`.
  - Domínio: `Award`, `Banknote`, `CalendarCheck`, `CheckCircle2`, `ClipboardCheck`, `Clock`, `Dumbbell`, `Edit3`, `FileText`, `HeartHandshake`, `LogIn`, `LogOut`, `MapPin`, `Package`, `Phone`, `PlayCircle`, `Plus`, `RotateCcw`, `Search`, `ShieldCheck`, `ShoppingBag`, `Star`, `Stethoscope`, `Target`, `Trash2`, `TrendingUp`, `User`, `UserCheck`, `XCircle`.

### 4.5 Catálogo de Componentes Base (`src/components/ui/`)
Todos exportados via barrel `src/components/ui/index.ts`:
- `BrandLogo`: renderiza o logotipo oficial (`assets/splash-icon.png`) + wordmark/slogan nos layouts `vertical` ou `horizontal`.
- `Button`: variantes `primary`, `secondary`, `accent`, `danger`, `outline`, `ghost`; suporta `compact`, `loading`, `disabled` e `icon` (Lucide).
- `Card`: superfície limpa com borda `1px` e prop `highlighted`.
- `Badge`: pill semântica (`primary`, `success`, `warning`, `danger`, `info`, `neutral`, `gold`).
- `Input`: campo acessível com `label`, `helper` e suporte `multiline`.
- `SegmentedTabs`: filtro/abas segmentadas (fixo ou `scrollable`).
- `ModalSheet`: folha modal inferior com suporte a teclado e rolagem interna para formulários CRUD.
- `EmptyState`: bloco tracejado com ícone Lucide padrão (`Inbox` ou customizado), título e descrição.
- `StatCard`: card de KPI de 2 colunas com ícone em container colorido, valor principal, label e subtítulo.
- `SectionHeader`: cabeçalho de seção com ícone à esquerda, título/subtítulo e slot `right` para ação rápida.

---

## 5. Arquitetura Técnica e Mapa do Repositório

### 5.1 Stack Instalada
- **Runtime:** React Native `0.88.1` + React `19.3.0` (`react-dom` alinhado em `19.3.0`) + Expo `~58.1.1`.
- **Navegação:** `expo-router ~58.0.34` com `main: "expo-router/entry"` e alias `@/*` -> `./src/*`.
- **Tipagem:** TypeScript `~6.0.3` em modo `strict: true` (sem `baseUrl` depreciado).
- **Backend SDK:** `firebase ^13.4.0` (`firebase/auth` com `getReactNativePersistence(AsyncStorage)` em runtime nativo e `firebase/firestore` com `persistentLocalCache()` + `experimentalAutoDetectLongPolling: true`).
- **Build e CI/CD:**
  - Build local Android validado com **Java 21 (Temurin)**, **Gradle 9.4.1**, **Android SDK 37** (`platforms;android-37.0`, `build-tools;37.0.0`), **NDK `27.1.12297006`**, **CMake `3.22.1`** (`minSdk 24`, `compileSdk 37`, `targetSdk 36`, ABIs `arm64-v8a,armeabi-v7a`).
  - Workflow GitHub Actions em `.github/workflows/android-release.yml` para build automático de `.apk` e publicação em GitHub Releases (via push de tag `v*` ou `workflow_dispatch`).
  - `eas.json` com perfis `development` (`apk`), `preview` (`apk`) e `production` (`app-bundle`); projeto vinculado no EAS (`app.json -> expo.extra.eas.projectId`).

### 5.2 Mapa de Arquivos

```text
mova-se-mais/
├── .github/
│   └── workflows/
│       └── android-release.yml         # CI/CD: build APK release e publicação automática em GitHub Releases
├── app/
│   ├── _layout.tsx                     # SafeAreaProvider + AuthProvider + redirect automático por role
│   ├── index.tsx                       # Gate de carregamento inicial
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   └── login.tsx                   # BrandLogo + Login e-mail/senha + Paciente Demo + Fisioterapeuta Demo
│   ├── (clinica)/
│   │   ├── _layout.tsx                 # 5 abas ERP Clínico
│   │   ├── index.tsx                   # Painel Gerencial (KPIs, metas de negócio, tabela oficial de preços)
│   │   ├── pacientes/
│   │   │   ├── _layout.tsx             # Stack interno de prontuário
│   │   │   ├── index.tsx               # Lista/busca/filtro (Criança/Adulto/Idoso) + cadastro de paciente
│   │   │   └── [id].tsx                # Prontuário: Progressão, Ficha Digital, Evoluções (validar), Metas/Exercícios
│   │   ├── agenda.tsx                  # Agenda (5 serviços/preços + 5 modalidades) + Confirmar comparecimento
│   │   ├── catalogo.tsx                # Recompensas CRUD, Entregas de Resgates e Comunidade MOVA-SE+
│   │   └── config.tsx                  # Perfil, edição de metas mensais, Resetar Dados Demo e Sair
│   └── (paciente)/
│       ├── _layout.tsx                 # 5 abas App do Paciente
│       ├── index.tsx                   # Saldo em tempo real, etapa/semana, próxima sessão e 6 regras de pontos
│       ├── atividades.tsx              # Checklist de exercícios (c/ vídeo opcional), metas e extrato filtrável
│       ├── recompensas.tsx             # Catálogo (resgate via runTransaction) e Meus Resgates
│       ├── acompanhamento.tsx          # Evoluções validadas, Sessões/Agenda e Comunidade MOVA-SE+
│       └── config.tsx                  # Perfil, Resetar Dados Demo e Sair
├── assets/
│   ├── brand/                          # Logotipos vetoriais SVG e PNGs institucionais
│   ├── icon.png                        # Ícone do app (1024x1024)
│   ├── android-icon-*.png              # Camadas Adaptive Icon Android
│   ├── splash-icon.png                 # Marca usada pelo componente BrandLogo
│   └── favicon.png                     # Favicon web
├── src/
│   ├── components/ui/                  # Design System completo
│   ├── config/firebase.ts              # Instâncias auth, db e flag isFirebaseConfigured
│   ├── constants/
│   │   ├── clinica.ts                  # Serviços/preços, modalidades, faixas, pontos padrão, DEMO_IDS
│   │   └── theme.ts                    # COLORS, SPACING, RADIUS, ICON_SIZE, TYPOGRAPHY, SHADOWS
│   ├── contexts/AuthContext.tsx        # Sessão Firebase Auth + sessão Demo (AsyncStorage + ensureDemoSeed)
│   ├── services/
│   │   ├── agendaService.ts            # CRUD agenda + confirmarComparecimentoSessao (runTransaction)
│   │   ├── atividadesService.ts        # CRUD metas/exercícios + concluirExercicio/concluirMeta (runTransaction)
│   │   ├── comunidadeService.ts        # CRUD eventos + alternarParticipacaoEvento
│   │   ├── dashboardService.ts         # config_clinica/referencia
│   │   ├── demoSeedService.ts          # ensureDemoSeed() idempotente, seedDemoData(), resetDemoData()
│   │   ├── evolucoesService.ts         # CRUD rascunhos + validarEPublicarEvolucao()
│   │   ├── pacientesService.ts         # CRUD pacientes/ficha + avaliação/semana/etapa (runTransaction)
│   │   ├── pontosService.ts            # Assinaturas de extrato + creditarPontosAvulso (runTransaction)
│   │   └── recompensasService.ts       # CRUD recompensas + resgatarRecompensa (runTransaction) + entrega
│   ├── types/models.ts                 # Interfaces TypeScript de todas as coleções
│   └── utils/formatters.ts             # formatBRL, datas pt-BR, labels e parser de data/hora
├── .env.example                        # Variáveis EXPO_PUBLIC_FIREBASE_*
├── app.json                            # Manifesto Expo/Android
├── eas.json                            # Perfis EAS Build (preview -> apk)
├── CONTEXT.md                          # Este arquivo de contexto
└── README.md                           # Documentação pública e guia completo de build .apk
```

---

## 6. Modelo de Dados Firestore e Contratos Transacionais

### 6.1 Coleções (`12`)
- `users/{uid}`: `nome`, `email`, `role` (`"paciente" | "fisioterapeuta"`), `pacienteId?`, `isDemo`, `criadoEm`.
- `pacientes/{id}`: `nome`, `idade`, `faixaEtaria`, `telefone`, `modalidadePrincipal`, `ativo`, `pontosSaldo`, `etapaAtual`, `semanaAtual`, `isDemo`, `criadoEm`, `atualizadoEm`.
- `fichas_avaliacao/{pacienteId}`: `pacienteId`, `queixaPrincipal`, `historico`, `avaliacaoFuncional` (`mobilidade`, `dorEscala`, `limitacoes`, `observacoes`), `objetivos`, `ultimaAvaliacaoEm`, `atualizadoPor`, `isDemo`.
- `evolucoes/{id}`: `pacienteId`, `pacienteNome`, `data`, `textoClinico`, `resumoPaciente`, `status` (`"rascunho" | "validada"`), `validada`, `validadaEm`, `validadaPor`, `isDemo`, `criadoEm`.
- `agenda/{id}`: `pacienteId`, `pacienteNome`, `dataHora`, `servicoCodigo`, `servicoNome`, `valorReferencia`, `modalidade`, `pacoteSessaoRef?`, `status` (`"agendada" | "compareceu" | "falta" | "cancelada"`), `compareceu`, `pontosComparecimento`, `pontosCreditados`, `observacoes`, `isDemo`, `criadoEm`.
- `metas/{id}`: `pacienteId`, `titulo`, `descricao`, `categoria`, `semanaReferencia`, `pontos`, `concluida`, `concluidaEm`, `isDemo`, `criadoEm`.
- `exercicios/{id}`: `pacienteId`, `titulo`, `orientacoes`, `frequencia`, `videoUrl?`, `pontos`, `feito`, `feitoEm`, `isDemo`, `criadoEm`.
- `recompensas/{id}`: `titulo`, `descricao`, `categoria`, `custoPontos`, `disponivel`, `estoque`, `isDemo`, `criadoEm`.
- `resgates/{id}`: `pacienteId`, `pacienteNome`, `recompensaId`, `recompensaTitulo`, `pontosGastos`, `status` (`"solicitado" | "entregue"`), `data`, `entregueEm`, `isDemo`.
- `extrato_pontos/{id}`: `pacienteId`, `tipo` (`"ganho" | "resgate"`), `categoria`, `descricao`, `pontos`, `referenciaId?`, `data`, `isDemo`.
- `comunidade_eventos/{id}`: `titulo`, `tipo` (`"evento" | "campanha" | "grupo"`), `dataHora`, `local`, `descricao`, `ativo`, `participantesIds`, `isDemo`, `criadoEm`.
- `config_clinica/referencia`: `nomeClinica`, `fisioterapeutaResponsavel`, `metaMensalSessoes`, `metaMensalReceita`, `atualizadoEm`.

### 6.2 Operações Atômicas (`runTransaction`)
- `agendaService.confirmarComparecimentoSessao(sessaoId)`: verifica `!pontosCreditados && !compareceu`, marca comparecimento, incrementa `pontosSaldo` e cria lançamento `comparecimento` em `extrato_pontos`.
- `atividadesService.concluirExercicio(exercicioId)` e `concluirMeta(metaId)`: verifica item ainda não concluído, marca concluído, incrementa `pontosSaldo` e grava extrato.
- `pacientesService.registrarAvaliacaoFuncionalComPontos`, `concluirSemanaTratamento`, `avancarEtapaTratamento`: atualizam estado clínico, somam pontos padrão (`+40`, `+50`, `+100`) e gravam extrato.
- `recompensasService.resgatarRecompensa(pacienteId, recompensaId)`: lê paciente e recompensa na mesma transação, valida `disponivel`, `estoque` e `pontosSaldo >= custoPontos`, debita saldo, decrementa estoque (se não for `null`), cria documento em `resgates` (`status: "solicitado"`) e grava débito em `extrato_pontos`.

### 6.3 Seed e Reset Demo (`demoSeedService.ts`)
- Todos os documentos demo usam `isDemo: true` e IDs determinísticos `demo_*` (sentinela: `pacientes/demo_paciente_maria`).
- `ensureDemoSeed()` é idempotente e executa na entrada via botões Demo.
- `resetDemoData()` remove em batch todos os documentos `isDemo === true` das coleções e recria o cenário inicial completo (3 pacientes nas 3 faixas etárias, fichas digitais, 2 evoluções validadas + 1 rascunho, 5 sessões cobrindo os 5 serviços/modalidades, exercícios, metas, 4 recompensas, 1 resgate pendente, extrato coerente e 2 eventos da Comunidade).

---

## 7. Dependências de Build Local, CI/CD e Comandos Úteis

### 7.1 Toolchain Nativa Android Validada (Expo SDK 58 / RN 0.88)
- **Node.js:** `20+` (CI em Node `22`)
- **Java:** **Temurin JDK 21** (`JAVA_HOME` apontando para JDK 21; necessário para `sdkmanager` e Gradle `9.4.1`)
- **Android SDK (`~/Android/Sdk`):**
  - `cmdline-tools/latest` (Android Command-Line Tools — não exige Android Studio completo)
  - `platform-tools`
  - `platforms;android-37.0` (`compileSdk = 37`, `targetSdk = 36`, `minSdk = 24`)
  - `build-tools;37.0.0`
  - `ndk;27.1.12297006`
  - `cmake;3.22.1`
- **Otimização de build local:** usar `-PreactNativeArchitectures=arm64-v8a,armeabi-v7a` reduz tempo de compilação e gera `.apk` release de ~50 MB compatível com celulares Android físicos.
- **Arquivos ignorados no Git:** `/android`, `*.apk`, `.env` permanecem fora do versionamento (`.gitignore`).

### 7.2 Pipeline Automático de Release (`.github/workflows/android-release.yml`)
- **Gatilhos:** `push` de tags `v*` (ex.: `v1.0.0`) ou execução manual via `workflow_dispatch`.
- **Secrets necessários no GitHub Actions:** as 6 variáveis `EXPO_PUBLIC_FIREBASE_*` definidas em `.env.example`.
- **Saída:** anexa `mova-se-mais-<tag>.apk` como artifact do workflow e publica automaticamente uma **GitHub Release** com notas geradas.

### 7.3 Comandos Rápidos

```bash
# Validar tipos TypeScript (obrigatório antes de concluir qualquer mudança)
npx tsc --noEmit

# Validar manifesto público Expo
npx expo config --type public --json > /dev/null

# Rodar em desenvolvimento
npm start

# Build local Android (.apk release com .env embutido)
set -a && source .env && set +a
export JAVA_HOME="$(asdf where java temurin-21.0.12+8.0.LTS)"
export ANDROID_HOME="$HOME/Android/Sdk"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH"
npx expo prebuild --platform android --clean
echo "sdk.dir=$ANDROID_HOME" > android/local.properties
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a,armeabi-v7a

# Verificar assinatura do APK gerado
"$ANDROID_HOME/build-tools/37.0.0/apksigner" verify --print-certs android/app/build/outputs/apk/release/app-release.apk

# Disparar release automática no GitHub Actions
git tag v1.0.0 && git push origin v1.0.0

# Gerar APK via EAS Build (perfil preview)
eas env:push --environment preview --path .env
npm run build:apk:eas
```
