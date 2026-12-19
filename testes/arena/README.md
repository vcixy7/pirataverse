# Arena das Marés

Atualização de vcixy7/pirataverse sobre 7d4f3bc7df32137cb762909634ac1ab7244f8734. Os arquivos do pacote seguem o caminho relativo à raiz do projeto. Conserve os demais arquivos da mesma versão, inclusive config.js, assets e os demais módulos de combate. Para testar o HTML independente, abra PirataVerse-Arena.html em um navegador fora do projeto. Ele não usa a conta do jogo.

## Instalação em uma cópia de teste

1. Crie uma branch a partir da versão indicada e extraia o ZIP na raiz, mantendo a estrutura de pastas. Se a base mudou, faça a integração em uma cópia da versão indicada antes de mesclar outras mudanças.
2. Instale a dependência de teste e execute os comandos abaixo na raiz. O jogo em si não usa essa dependência.
3. Publique index.html e os quatro arquivos JS juntos. Recarregue ambas as abas antes do primeiro duelo da nova versão. Para reverter, restaure os cinco arquivos em conjunto.

```sh
npm install --no-save @napi-rs/canvas
node testes/arena/porto.cjs regras
node testes/arena/porto.cjs sistemas
node testes/arena/porto.cjs carga
node testes/arena/duelos.cjs
node testes/arena/duelos.cjs queda
```

## Cobertura

- **Regras** verifica presença, saldo, navegação, golpes repetidos, consumo de essência, recarga, dano e efeitos. Os 2.500 confrontos controlados comparam níveis com 100 PV, ataque proporcional ao nível e alternância entre fruta de fogo e soco. Não modelam todas as estratégias, estados, equipamentos e equipes.
- **Sistemas** inclui confrontos espelhados e PvE, além de testes de progressão.
- **Duelos** executa o jogo em dois ambientes isolados com relógio de rede simulado, latência, perdas, duplicatas e velocidades de animação diferentes. O argumento queda testa o fechamento em combate. Não conecta ao servidor real.

Antes de liberar para todos, valide com duas contas de teste em dispositivos diferentes. Verifique aceitar, recusar e expirar o convite, interromper a conexão, manter os dois na mesma ilha, usar um remédio uma vez, conferir o resultado dos dois lados e entrar em novo duelo. Verifique também a troca de aba e o retorno ao mapa. O canal de mensagens continua entre clientes e não há arbitragem do servidor nesta atualização.
