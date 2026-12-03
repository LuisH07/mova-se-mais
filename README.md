<p align="center">
  <img src="https://raw.githubusercontent.com/devicons/devicon/master/icons/react/react-original.svg" width="85" alt="React Native Logo" />
  &nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/devicons/devicon/master/icons/typescript/typescript-original.svg" width="85" alt="TypeScript Logo" />
  &nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/devicons/devicon/master/icons/firebase/firebase-original.svg" width="85" alt="Firebase Logo" />
  &nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/devicons/devicon/master/icons/android/android-original.svg" width="85" alt="Android Logo" />
</p>

<h1 align="center">MOVA-SE+</h1>

<p align="center">
  <strong>Cada movimento conta!</strong> — ERP Clínico e Aplicativo do Paciente para Empreendedorismo em Fisioterapia
</p>

<p align="center">
  <a href="#"><img src="https://img.shields.io/badge/React%20Native-0.88-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React Native" /></a>
  <a href="#"><img src="https://img.shields.io/badge/Expo-SDK%2058-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo" /></a>
  <a href="#"><img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="#"><img src="https://img.shields.io/badge/Firebase-JS%20SDK-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase JS SDK" /></a>
  <a href="#"><img src="https://img.shields.io/badge/Android-APK%20Build-3DDC84?style=for-the-badge&logo=android&logoColor=black" alt="Android APK" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Expo%20Router-File--Based-0F766E?style=for-the-badge&logo=expo&logoColor=white" alt="Expo Router" />
  <img src="https://img.shields.io/badge/Lucide-Icons-EA580C?style=for-the-badge&logo=lucide&logoColor=white" alt="Lucide Icons" />
  <img src="https://img.shields.io/badge/Git-Conventional%20Commits-F05032?style=for-the-badge&logo=git&logoColor=white" alt="Conventional Commits" />
</p>

---

## Descrição

O **MOVA-SE+** (*Cada movimento conta!*) é um aplicativo mobile que une um **ERP Clínico** para a fisioterapeuta e o **Aplicativo do Paciente** em uma única plataforma, estruturado a partir do plano de **Empreendedorismo em Fisioterapia** de **Júlia Emanuely dos Santos Ramos**.

A plataforma foi projetada com foco em adesão terapêutica por pontos e recompensas, acompanhamento clínico transparente e operação direta sem complexidade artificial: todos os fluxos funcionam por cadastros/CRUD, filtros simples, status explícitos, ações diretas por botão, cache/persistência offline e transações atômicas (`runTransaction`) no Firestore.

### Perfis de acesso

| Perfil | Descrição |
|--------|-----------|
| **Fisioterapeuta (ERP Clínico)** | Acessa painel gerencial com indicadores e metas de referência, cadastra pacientes (crianças, adultos e idosos), preenche a ficha de avaliação digital, registra evoluções com revisão/validação antes de publicar, gerencia agenda com tabela oficial de preços e confirmação de comparecimento, prescreve metas/exercícios domiciliares (com vídeo opcional), administra recompensas/entregas e publica eventos da Comunidade MOVA-SE+. |
| **Paciente (App MOVA-SE+)** | Acompanha saldo de pontos em tempo real, etapa e semana atual de tratamento, cumpre checklist de exercícios domiciliares e metas, consulta extrato de pontos, resgata recompensas com validação de saldo via transação, lê evoluções validadas pela fisioterapeuta, visualiza sua agenda e participa das atividades da Comunidade MOVA-SE+. |

> **Modo Demonstração:** a tela inicial oferece os botões **Entrar como Paciente Demo** e **Entrar como Fisioterapeuta Demo**, com carga inicial automática (*auto-seed* idempotente) caso o banco esteja vazio e botão **Resetar Dados Demo** na aba de Ajustes.

---

## Catálogo Clínico e Pontuação

### Tabela Oficial de Serviços e Preços de Referência

| Serviço | Valor de Referência |
|---------|---------------------|
| Avaliação fisioterapêutica | R$ 120,00 |
| Sessão individual de Fisioterapia | R$ 100,00 |
| Pacote com 8 sessões | R$ 720,00 |
| Fisioterapia domiciliar | R$ 150,00 |
| Atendimento funcional em grupo | R$ 45,00 / pessoa |

* **Modalidades atendidas:** Ortopédica e traumatológica, Neurológica, Geriátrica, Preventiva e funcional, e Atendimento domiciliar.
* **Formas de acúmulo de pontos:** comparecimento às sessões (`+30 pts`), exercícios em casa (`+10 a +20 pts`), cumprimento de metas (`+25 a +50 pts`), participação em avaliações funcionais (`+40 pts`), conclusão de semanas de tratamento (`+50 pts`) e alcance de etapas (`+100 pts`).

---

## Tecnologias Utilizadas

### Mobile e Interface

* React Native
* Expo (SDK 58)
* TypeScript (strict mode)
* Expo Router (navegação baseada em arquivos)
* Design System próprio (`src/constants/theme.ts` e `src/components/ui/`)
* Lucide React Native (`lucide-react-native` + `react-native-svg`)

### Dados e Persistência

* Firebase JS SDK (`firebase/auth` e `firebase/firestore`)
* Persistência de sessão com `@react-native-async-storage/async-storage`
* Cache e persistência offline do Firestore
* Operações críticas de pontuação e resgate com `runTransaction`

### Build e Ferramentas

* GitHub Actions (`.github/workflows/android-release.yml` — build e publicação automática de `.apk` em GitHub Releases)
* Expo Prebuild + Gradle 9.4.1 (build local Android com Java 21 + Android SDK 37 + NDK 27)
* EAS Build (`eas.json` com perfil `preview` gerando `.apk`)
* Git e Conventional Commits

---

## Arquitetura do Projeto

```text
mova-se-mais/
├── .github/workflows/
│   └── android-release.yml         # CI/CD: compila APK release e publica GitHub Release
├── app/
│   ├── _layout.tsx                 # Root Layout e controle de sessão por perfil
│   ├── (auth)/login.tsx            # Login e-mail/senha + botões Paciente Demo e Fisioterapeuta Demo
│   ├── (clinica)/                  # ERP Clínico (Painel, Pacientes/[id], Agenda, Catálogo, Ajustes)
│   └── (paciente)/                 # App Paciente (Início, Atividades, Recompensas, Clínica, Ajustes)
├── assets/
│   ├── brand/                      # Logotipos vetoriais SVG e PNGs institucionais MOVA-SE+
│   └── *.png                       # Ícones do app, Adaptive Icon Android, splash e favicon
├── src/
│   ├── components/ui/              # Componentes do Design System (BrandLogo, Button, Card, Badge, Input, ModalSheet...)
│   ├── config/firebase.ts          # Inicialização do SDK com persistência offline
│   ├── constants/                  # Tabela de preços/modalidades da clínica e tokens de tema
│   ├── contexts/AuthContext.tsx    # Contexto de autenticação e sessão de demonstração
│   ├── services/                   # CRUDs, transações de pontos/resgates e seed/reset demo
│   ├── types/models.ts             # Tipagem TypeScript das coleções
│   └── utils/formatters.ts         # Formatação BRL, datas pt-BR e rótulos
├── .env.example                    # Modelo das variáveis de ambiente
├── app.json                        # Configuração Expo / Android
├── eas.json                        # Perfis de build (preview -> APK)
└── CONTEXT.md                      # Contexto técnico, modelagem, identidade visual e Design System
```

---

## Instalação e Execução

### Pré-requisitos

* Node.js 20+
* npm
* Git

Verifique:

```bash
node -v
npm -v
```

### Configuração do `.env`

Antes de executar ou compilar o aplicativo, crie o arquivo `.env` na raiz do repositório a partir do modelo `.env.example`:

```bash
cp .env.example .env
```

Preencha as variáveis abaixo no arquivo `.env`:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

### Rodando em Desenvolvimento

Na raiz do projeto:

```bash
# Instalar dependências
npm install

# Validar tipagem TypeScript
npm run typecheck

# Iniciar o servidor Expo
npm start
```

Para abrir diretamente em emulador ou dispositivo Android conectado via USB:

```bash
npm run android
```

---

## Build do Executável `.apk` Android

O projeto suporta geração do instalável `.apk` de três formas: **Build Local Android** (Gradle direto na máquina, sem fila), **Release Automática via GitHub Actions** (CI/CD publicando direto em GitHub Releases) e **EAS Build** (perfil `preview`).

### Opção 1: Build Local Android (Expo Prebuild + Gradle — Sem Fila)

Não é necessário instalar o Android Studio completo; basta o **Java JDK 21** e o **Android Command-Line Tools**.

#### Dependências nativas exatas (Expo SDK 58 / React Native 0.88)

* **Node.js** 20+ (recomendado 22+) e `npm`
* **Java JDK 21** (ex.: Temurin 21) configurado em `JAVA_HOME`
* **Android Command-Line Tools** instalado em `~/Android/Sdk/cmdline-tools/latest`
* **Pacotes do Android SDK** (instalados via `sdkmanager`):
  * `platform-tools` (`adb`)
  * `platforms;android-37.0` (`compileSdk 37`, `targetSdk 36`, `minSdk 24`)
  * `build-tools;37.0.0`
  * `ndk;27.1.12297006`
  * `cmake;3.22.1`
* Arquivo `.env` preenchido na raiz do projeto

#### Passo a passo (Linux)

1. Instale o Android Command-Line Tools em `~/Android/Sdk` (apenas na primeira vez):

```bash
mkdir -p "$HOME/Android/Sdk/cmdline-tools"
curl -fL "https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip" -o /tmp/cmdline-tools.zip
unzip -q /tmp/cmdline-tools.zip -d /tmp/cmdline-unpack
mv /tmp/cmdline-unpack/cmdline-tools "$HOME/Android/Sdk/cmdline-tools/latest"
rm -rf /tmp/cmdline-tools.zip /tmp/cmdline-unpack
```

2. Exporte as variáveis de ambiente e instale os pacotes exatos do Android SDK:

```bash
export JAVA_HOME="/caminho/para/jdk-21" # ex.: $(asdf where java temurin-21.0.12+8.0.LTS)
export ANDROID_HOME="$HOME/Android/Sdk"
export ANDROID_SDK_ROOT="$HOME/Android/Sdk"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH"

yes | sdkmanager --licenses > /dev/null
sdkmanager "platform-tools" "platforms;android-37.0" "build-tools;37.0.0" "ndk;27.1.12297006" "cmake;3.22.1"
```

3. Instale as dependências JS, gere o projeto nativo Android e configure `local.properties`:

```bash
npm install
npx expo prebuild --platform android --clean
echo "sdk.dir=$ANDROID_HOME" > android/local.properties
```

4. Carregue o `.env` e compile o `.apk` de release (arquiteturas `arm64-v8a` e `armeabi-v7a` para cobrir celulares Android físicos com build mais rápido e menor tamanho):

```bash
set -a && source .env && set +a
cd android
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a,armeabi-v7a
```

5. Localize o executável gerado (~50 MB):

```text
android/app/build/outputs/apk/release/app-release.apk
```

6. Verifique a assinatura (opcional) e instale no aparelho Android via ADB (cabo USB) ou copiando o arquivo `.apk` para o celular:

```bash
"$ANDROID_HOME/build-tools/37.0.0/apksigner" verify --print-certs android/app/build/outputs/apk/release/app-release.apk
adb install -r android/app/build/outputs/apk/release/app-release.apk
```

---

### Opção 2: Release Automática via GitHub Actions

O workflow `.github/workflows/android-release.yml` compila automaticamente o `.apk` em `ubuntu-latest` (com Node 22, Java 21, Android SDK 37, NDK 27 e cache Gradle) e publica o arquivo pronto em **GitHub Releases**.

1. No repositório do GitHub, acesse **Settings -> Secrets and variables -> Actions -> New repository secret** e cadastre as 6 variáveis do `.env`:
   * `EXPO_PUBLIC_FIREBASE_API_KEY`
   * `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`
   * `EXPO_PUBLIC_FIREBASE_PROJECT_ID`
   * `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`
   * `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   * `EXPO_PUBLIC_FIREBASE_APP_ID`

2. Dispare uma nova release de uma das duas formas:
   * **Criando uma tag Git:**
     ```bash
     git tag v1.0.0
     git push origin v1.0.0
     ```
   * **Manualmente:** na aba **Actions -> Android APK Release -> Run workflow**, informe a tag desejada (ex.: `v1.0.0`).

Ao finalizar, o arquivo `mova-se-mais-<tag>.apk` fica disponível para download direto na aba **Releases** do repositório.

---

### Opção 3: EAS Build (Perfil `preview` -> `.apk`)

O arquivo `eas.json` já define o perfil `preview` com `"buildType": "apk"`.

1. Instale as dependências do projeto e a CLI do EAS:

```bash
npm install
npm install -g eas-cli
```

2. Autentique-se e vincule o projeto ao EAS (apenas na primeira execução):

```bash
eas login
eas init
```

3. Envie as variáveis `EXPO_PUBLIC_FIREBASE_*` para o ambiente `preview`:

```bash
eas env:push --environment preview --path .env
```

4. Execute o build do `.apk`:

```bash
npm run build:apk:eas
# equivalente a: eas build --platform android --profile preview
```

5. Ao finalizar, utilize o link ou QR Code exibido no terminal para baixar o `.apk` e instalá-lo no dispositivo Android.

---

## Verificações de Qualidade

```bash
# Verificação estrita de tipos TypeScript
npx tsc --noEmit

# Validação da configuração pública do Expo
npx expo config --type public
```

---

## Guia de Contribuição

### Fluxo de versionamento

* Crie uma branch dedicada para cada funcionalidade ou correção a partir da `main`
* Mantenha o escopo objetivo e sem recursos de IA ou automações implícitas
* Utilize exclusivamente ícones do `lucide-react-native` (sem emojis na interface ou documentação)
* Valide `npx tsc --noEmit` antes de abrir o Pull Request

### Padrão de commit

```text
tipo(escopo): descrição curta
```

Exemplos:

```text
feat(agenda): adicionar confirmação de comparecimento com crédito transacional

- Adicionado botão Confirmar comparecimento na agenda clínica
- Registrado lançamento automático no extrato de pontos via runTransaction
```

```text
fix(recompensas): validar estoque antes de concluir resgate

- Impedido resgate quando estoque zerado na transação do Firestore
```
