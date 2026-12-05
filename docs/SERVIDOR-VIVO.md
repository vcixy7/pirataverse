# Servidor vivo: piratas que vivem com o jogo fechado

O motor é um script que roda de graça no GitHub Actions a cada 30 minutos. Ele:

1. abre o próprio jogo sem tela;
2. lê do Supabase a ficha de todos os piratas;
3. faz cada pirata viver o tempo que passou, vendo os outros, o que inclui encontrar, conversar e brigar;
4. grava tudo de volta no Supabase.

Quando você abre o site, o seu pirata já está em dia, e aparece o resumo do que ele fez.

Regras do motor:

- **Dono com o jogo aberto:** quem comanda é o navegador dele, e o motor não mexe.
- **Dono que passa 30 dias sem entrar:** o pirata para e espera até ele voltar.
- **Chave secreta:** fica só nos segredos do GitHub. Nunca vai para o site nem para o `config.js`.

## Passo a passo (uns 5 minutos)

### 1. Copie a chave secreta do Supabase

1. Entre em [supabase.com/dashboard](https://supabase.com/dashboard) e abra o projeto do jogo.
2. No menu da esquerda, vá em **Project Settings** (a engrenagem) e depois em **API Keys**.
3. Na parte **Secret keys**, clique no olho da chave `default` (começa com `sb_secret_`) e copie.
   - Se não tiver essa parte, abra a aba **Legacy API Keys** e copie a `service_role`.
4. Não cole essa chave em nenhum arquivo do projeto nem em conversa.

### 2. Guarde a chave no GitHub

1. Abra o repositório no GitHub e vá em **Settings**.
2. Abra **Secrets and variables** e depois **Actions**.
3. Clique em **New repository secret** e crie os dois segredos:

   | Name | Secret |
   |---|---|
   | `SUPABASE_URL` | o endereço do projeto, o mesmo de `supabaseUrl` no `config.js` (ex.: `https://xxxx.supabase.co`) |
   | `SUPABASE_SECRET_KEY` | a chave que você copiou no passo 1 |

### 2b. Dê permissão ao motor no banco (uma vez)

No Supabase, abra **SQL Editor**, clique em **New query**, cole e clique em **Run**:

```sql
grant usage on schema public to service_role;
grant select, insert, update, delete on public.piratas, public.diarios to service_role;
```

Sem isso o motor recebe `permission denied for table piratas`. (Isso já está no `supabase/schema.sql`.)

### 3. Ligue o motor e teste

1. No repositório, abra a aba **Actions**.
   - Se aparecer um aviso pedindo para ativar os workflows, clique em **I understand my workflows, go ahead and enable them**.
2. Na lista da esquerda, clique em **Motor (servidor vivo)**.
3. Clique em **Run workflow**, deixe `main` e confirme.
4. Espere um minuto e abra a execução. No passo **Avançar os piratas** deve aparecer algo como:

   ```
   motor: 3 piratas avançados, 0 pulados (dono entrou), 0 com erro, em 9.8 s
   ```

Pronto. A partir daí ele roda sozinho de meia em meia hora.

O agendamento do GitHub pode atrasar alguns minutos em horários cheios. É normal.

## Se der erro

| Mensagem | O que fazer |
|---|---|
| `Faltam SUPABASE_URL e SUPABASE_SECRET_KEY` | Os segredos não foram criados ou o nome está diferente. Confira o passo 2: o nome tem que ser exatamente igual. |
| `401` ou `Invalid API key` | A chave copiada está errada ou incompleta. Copie de novo e atualize o segredo `SUPABASE_SECRET_KEY`. |
| `permission denied for table piratas` | Falta o passo 2b. |
| `0 piratas avançados` | Ninguém precisava andar: todo mundo está com o jogo aberto, ou ninguém entra há mais de 30 dias. |

## Custo

- **Supabase:** fica no plano grátis.
  - O motor ainda evita que o projeto entre em pausa por falta de uso.
- **GitHub (repositório privado):** o plano grátis dá 2.000 minutos por mês. O motor gasta cerca de 1 minuto por execução, cerca de 1.440 minutos por mês.
  - Para ver o gasto, abra **Settings** da sua conta, depois **Billing and plans** e então **Usage**.
  - Se for chegar perto do limite, deixe o motor de hora em hora. Em `.github/workflows/motor.yml`, troque `'7,37 * * * *'` por `'7 * * * *'`.
  - Passar do limite não gera cobrança no plano grátis: o motor só para até o mês virar.
- **GitHub (repositório público):** não tem limite de minutos.

## Desligar

Abra **Actions** e depois **Motor (servidor vivo)**. No menu **⋯**, clique em **Disable workflow**.

Sem o motor, o jogo volta ao "modo calmo" de antes.

## Rodar em outro lugar

O GitHub pode limitar um uso que considere fora do propósito do Actions. Se isso acontecer, o mesmo motor roda em qualquer computador ligado que tenha Node 20 ou mais novo e Chrome instalados. Na pasta do projeto, instale uma vez:

```bash
npm install --prefix motor
```

Depois rode o motor, de preferência agendado a cada 30 minutos:

```bash
SUPABASE_URL=https://xxxx.supabase.co SUPABASE_SECRET_KEY=sb_secret_... node motor/motor.mjs
```

## Como funciona por dentro

| Arquivo | Papel |
|---|---|
| `.github/workflows/motor.yml` | o agendamento |
| `motor/motor.mjs` | Lê e grava no Supabase com a chave secreta. Abre `index.html?motor=1` num Chrome sem tela, com a página servida do próprio repositório, sem internet e sem chave nenhuma. |
| `index.html` | No modo motor, `window.__motor.run()` avança cada pirata com o mesmo código do jogo aberto e devolve as fichas. |

- O motor marca as fichas com `sess: 'motor'`. O navegador do dono reconhece essa marca e não confunde com "aberto em outra aba".
- Se a aba ficou dormindo, o navegador pega o estado do motor em vez de refazer o tempo.
- O motor só grava se a ficha não mudou desde que ele leu. Se o dono abriu o jogo no meio, vale o que o navegador do dono fez.
