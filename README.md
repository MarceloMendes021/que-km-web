<div align="center">

# Que KM é Esse? — Frontend

App mobile-first para motoristas de aplicativo saberem, no fim do dia, se a jornada compensou.

[Abrir o App](https://que-km-web.vercel.app) · [Repositório da API](https://github.com/MarceloMendes021/que-km-api) · [Reportar Bug](https://github.com/MarceloMendes021/que-km-web/issues)

![Deploy](https://img.shields.io/badge/deploy-vercel-black?style=flat-square&logo=vercel)
[![Web CI](https://github.com/MarceloMendes021/que-km-web/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/MarceloMendes021/que-km-web/actions/workflows/ci.yml?query=branch%3Adevelop)
![TypeScript](https://img.shields.io/badge/typescript-5.9-007ACC?style=flat-square&logo=typescript)
![React](https://img.shields.io/badge/react-19-61DAFB?style=flat-square&logo=react&logoColor=black)

</div>

---

## O Problema

Motorista de app olha pro saldo no final do dia e acha que foi bom. Mas esse número não conta metade da história — gasolina, desgaste, manutenção, horas parado no trânsito. Tudo isso come a margem sem aparecer em lugar nenhum.

O **Que KM é Esse?** resolve isso de forma direta: registra o início e o fim da jornada, lança o que entrou e o que saiu, e entrega uma resposta objetiva sobre quanto foi ganho por quilômetro rodado.

Funciona como PWA instalável, orientação retrato, sem precisar de loja de apps.

---

## Preview

<div align="center">
  <img src="docs/mockup-login.png" alt="Tela de login do Que KM é Esse?" width="350" />
  <img src="docs/mockup-home.png" alt="Tela inicial com resumo da jornada" width="350" />
</div>

<div align="center">
  <img src="docs/mockup-result.png" alt="Resultado financeiro de uma jornada" width="350" />
  <img src="docs/mockup-expenses.png" alt="Tela de despesas" width="350" />
</div>

<div align="center">
  <img src="docs/mockup-despesas-insights.png" alt="Tela de despesas e insights financeiros" width="600" />
</div>
---

## Fluxo principal de uso

O fluxo resume a jornada da pessoa no app, da autenticação ao encerramento da sessão.

<div align="center">
  <img src="docs/diagrama-fluxo.svg" alt="Fluxo principal de uso do Que KM é esse?" width="600" />
</div>

## Arquitetura do sistema

Para ver como a aplicação Web, o Clerk, a API e o PostgreSQL se integram, consulte o [diagrama C4 de containers no README da API](https://github.com/MarceloMendes021/que-km-api#arquitetura-do-sistema).

## Funcionalidades

- Registra odômetro no início e fim da jornada
- Lança ganhos separados por plataforma (Uber, 99, particular)
- Registra despesas por categoria e forma de pagamento
- Calcula valor ganho por KM rodado com avaliação da corrida
- Permite editar e excluir jornadas pelo histórico, com confirmação para exclusão
- Histórico de jornadas navegável por mês
- Insights financeiros mensais com gráficos
- Perfil com configuração de metas e veículo

---

## Stack

| Tecnologia            | Versão     | Uso                                          |
| --------------------- | ---------- | -------------------------------------------- |
| React                 | 19         | Base do projeto                              |
| TypeScript            | 5.9        | Tipagem em todo o código                     |
| Vite                  | 7          | Build e servidor de desenvolvimento          |
| Tailwind CSS          | v4         | Estilização                                  |
| Zustand               | 5          | Estado global da jornada ativa com persist   |
| TanStack Query        | 5          | Cache e sincronização com a API              |
| React Router DOM      | 7          | Roteamento com rotas públicas e privadas     |
| React Hook Form + Zod | 7 + 4      | Formulários com validação tipada             |
| shadcn/ui             | radix-nova | Componentes acessíveis via `@/components/ui` |
| Recharts              | 3          | Gráficos nos insights mensais                |
| Framer Motion         | 12         | Animações de transição entre telas           |
| Axios                 | 1          | Comunicação com a API                        |
| Clerk React           | 5          | Autenticação e sessão no cliente             |
| Geist                 | variável   | Fonte principal                              |

---

## Estrutura de Pastas

```
src/
├── app/
│   ├── providers/
│   │   └── AppProviders.tsx        # ClerkProvider, QueryClientProvider e demais wrappers
│   ├── router/
│   │   ├── AppRouter.tsx           # Cria o router com createBrowserRouter
│   │   └── routes.tsx              # Rotas públicas, privadas, erro e página não encontrada
│   └── ProtectedRoute.tsx          # Verifica sessão do Clerk; redireciona para /login se necessário
│
├── pages/                          # Uma página por rota da aplicação
│   ├── HomePage.tsx
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── OnboardingPage.tsx
│   ├── ForgotPasswordPage.tsx
│   ├── SSOCallbackPage.tsx
│   ├── WorkdayStartPage.tsx
│   ├── WorkdayFinishPage.tsx
│   ├── WorkdayResultPage.tsx
│   ├── ExpensesPage.tsx
│   ├── HistoryPage.tsx
│   ├── InsightsPage.tsx
│   ├── KmCalculatorPage.tsx
│   ├── ProfilePage.tsx
│   ├── MyJourneyPage.tsx
│   ├── HelpPage.tsx
│   ├── AppErrorPage.tsx
│   └── NotFoundPage.tsx
│
├── features/                       # Lógica organizada por domínio
│   ├── workday/
│   │   ├── components/
│   │   │   └── WorkdayActionButton.tsx
│   │   ├── config/
│   │   │   └── apps.ts             # Configuração das plataformas (Uber, 99, particular)
│   │   ├── stores/
│   │   │   └── useWorkdayStore.ts  # Zustand store com persist da jornada ativa
│   │   └── utils/
│   │       ├── validateOdometer.ts
│   │       └── validateWorkdayFinish.ts  # Validação e cálculo do resultado do dia
│   ├── expenses/
│   │   ├── components/
│   │   │   └── ExpenseSheet.tsx
│   │   └── utils/
│   │       └── expensesUtils.ts    # Configuração de categorias e formas de pagamento
│   ├── history/
│   │   └── utils/
│   │       └── historyUtils.ts     # calculateWorkdayMetrics
│   ├── home/
│   │   └── components/
│   │       ├── HomeStatCard.tsx
│   │       └── MonthSummaryCard.tsx
│   └── tools/
│       └── km-calculator/
│           └── utils/
│               └── calculateRideValue.ts
│
├── services/                       # Camada HTTP — todas as chamadas à API passam por aqui
│   ├── apiClient.ts                # Instância Axios com interceptor que injeta o token do Clerk
│   ├── workdayService.ts           # startWorkday, finishWorkday, getActiveWorkday
│   ├── expensesService.ts          # getExpenses, addExpense, deleteExpenses
│   ├── historyService.ts           # getWorkdayHistory com mapeamento dos campos da API
│   ├── insightsService.ts          # getMonthlyInsights
│   ├── journeyConfigService.ts     # getJourneyConfig, updateJourneyConfig
│   └── profileService.ts          # getProfile, updateProfile
│
└── shared/
    ├── components/
    │   └── DatePicker.tsx
    ├── constants/
    │   └── months.ts
    ├── hooks/
    │   └── useCurrencyInput.ts     # Formata input monetário em tempo real
    ├── layout/
    │   ├── AppHeader.tsx
    │   ├── BottomTabBar.tsx        # Barra de navegação inferior
    │   ├── PageHeader.tsx
    │   └── UserMenu.tsx
    ├── lib/
    │   ├── query-client.ts         # Configuração do TanStack QueryClient
    │   └── utils.ts                # cn() para merge de classes Tailwind
    └── utils/
        ├── formatCurrency.ts
        ├── getCurrentMonth.ts
        └── getRecentMonths.ts
```

---

## Rotas

| Rota               | Acesso  | O que é                                     |
| ------------------ | ------- | ------------------------------------------- |
| `/login`           | público | Login com e-mail ou social                  |
| `/register`        | público | Cadastro                                    |
| `/onboarding`      | público | Configuração inicial do perfil              |
| `/forgot-password` | público | Recuperação de senha                        |
| `/sso-callback`    | público | Callback do login social (Clerk)            |
| `/help`            | público | Ajuda                                       |
| `/`                | privado | Home com resumo do dia                      |
| `/workday/start`   | privado | Iniciar jornada com odômetro                |
| `/workday/finish`  | privado | Encerrar jornada e lançar ganhos e despesas |
| `/workday/result`  | privado | Resultado calculado do dia                  |
| `/expenses`        | privado | Lançar e visualizar despesas                |
| `/history`         | privado | Histórico mensal de jornadas                |
| `/insights`        | privado | Insights financeiros do mês                 |
| `/km-calculator`   | privado | Calculadora de valor por KM                 |
| `/profile`         | privado | Perfil e metas                              |
| `/my-journey`      | privado | Configuração do veículo e jornada           |
| `*`                | público | Página para rotas não encontradas (404)      |

---

## Pré-requisitos

Antes de rodar o projeto, você precisa ter:

- [Node.js](https://nodejs.org) v22 (versão usada no CI)
- [npm](https://npmjs.com) (já vem com o Node)
- A API (`que-km-api`) rodando localmente ou acessível via URL
- Uma conta no [Clerk](https://clerk.com) com um aplicativo criado

---

## Configuração

**1. Clone o repositório**

```bash
git clone https://github.com/MarceloMendes021/que-km-web.git
cd que-km-web
```

**2. Instale as dependências**

```bash
npm install
```

**3. Configure as variáveis de ambiente**

Crie um arquivo `.env` na raiz do projeto:

```bash
cp .env.example .env
```

Abra o `.env` e preencha:

```env
# Chave pública da instância Clerk Development — pode ser exposta no client
# Onde encontrar: dashboard.clerk.com > seu app > API Keys > Publishable key
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here

# URL base da API backend
# Em desenvolvimento, aponta para o servidor local
# Em produção, use a URL do Render
VITE_API_URL=http://localhost:3000
```

---

## Rodando o Projeto

Com as dependências instaladas e o `.env` configurado:

```bash
npm run dev
```

O app abre em `http://localhost:5173`.

Para funcionar completamente, a API precisa estar rodando em paralelo. Veja as instruções no repositório [que-km-api](https://github.com/MarceloMendes021/que-km-api).

**Outros scripts:**

```bash
npm run build     # Build de produção (tsc + vite build)
npm run preview   # Visualiza a build localmente antes do deploy
npm run lint      # Roda o ESLint
npm test          # Executa os testes automatizados
```

A suíte automatizada cobre validações de jornadas, recuperação de operações após falhas de rede, repetição segura de criação de despesas, estados de erro das páginas e rotas inexistentes. Execute `npm test` localmente para ver o resultado detalhado.

Os testes ficam organizados por camada e área: `tests/app/router` cobre o roteamento e páginas de erro; `tests/pages` cobre os fluxos das telas; `tests/services` verifica a comunicação com a API; `tests/shared` cobre componentes compartilhados; e `tests/helpers` contém utilitários de renderização.

O workflow público **Web CI** executa `npm ci`, `npm test`, `npm run lint` e `npm run build` em cada push para `develop` e Pull Request para `main`. O selo **Web CI** no início deste README mostra o estado mais recente da branch; os resultados e a saída de cada teste ficam disponíveis em **Actions → Web CI** no GitHub.

---

## Como Funciona a Autenticação

O `apiClient.ts` intercepta toda requisição antes de enviá-la e busca o token da sessão via `window.Clerk.session.getToken()`. O token é enviado no header `Authorization: Bearer <token>`. Se a API retornar 401 e o Clerk não tiver um usuário autenticado, o interceptor redireciona para `/login`. Com uma sessão ativa, o interceptor não redireciona; o erro é devolvido à tela que iniciou a requisição.

Rotas privadas são protegidas pelo `ProtectedRoute`. Ele usa `useAuth()` do Clerk e, se `isSignedIn` for falso após o carregamento, redireciona para `/login`.

```
Usuário acessa rota privada
        |
ProtectedRoute verifica isSignedIn (Clerk)
        |
Componente renderiza e chama o service
        |
apiClient injeta Bearer token no header
        |
API valida o token e retorna os dados
```

---

## Decisões Técnicas

**Zustand com persist**
A jornada ativa fica salva no localStorage enquanto está em andamento. O motorista pode fechar o app e retomar sem perder nada. O estado é limpo ao encerrar a jornada.

**TanStack Query**
Cada chamada à API tem cache automático. Ao registrar uma despesa, a query de listagem é invalidada e os dados atualizam sozinhos sem nenhum estado manual de loading ou refresh.

**Serviços isolados em `src/services/`**
Todas as chamadas HTTP ficam em um único lugar. Se a URL de um endpoint mudar, muda em um arquivo só. As páginas e features não conhecem o Axios, só chamam funções tipadas.

**Validação antes da requisição**
`validateOdometer.ts` e `validateWorkdayFinish.ts` validam os dados no client antes de qualquer chamada à API. Se o dado for inválido, o erro aparece na tela sem consumir a rede.

---

## Autor

Feito por **Marcelo Mendes**

[![GitHub](https://img.shields.io/badge/GitHub-MarceloMendes021-181717?style=flat-square&logo=github)](https://github.com/MarceloMendes021)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-marcelo021-0077B5?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/marcelo021)
