# Guardiões do Cristal V16 — Servidor de Raid Online (Termux)

Este é o servidor autoritativo em **Node.js + WebSocket (`ws`)** para partidas cooperativas reais entre **2 a 6 jogadores** (sem bots!).

## 1. Instalação no Termux (Android)

```bash
pkg update && pkg upgrade -y
pkg install nodejs git -y
```

Copie a pasta `raid-server` para o celular e entre nela:

```bash
cd raid-server
npm install
```

## 2. Como iniciar o servidor

```bash
PORT=8080 node server.js
```

Você verá:
`[Raid Server V16] Online em ws://0.0.0.0:8080/ws/raid (Termux ready)`

Teste se está no ar abrindo no navegador:
`http://localhost:8080/health`

## 3. Conectando dois celulares

### Mesma rede Wi-Fi (LAN)
1. Descubra o IP do celular servidor no Termux: `ip addr | grep inet` (ex.: `192.168.1.42`).
2. No jogo → **Raids Online**, informe o endereço do servidor:
   `ws://192.168.1.42:8080/ws/raid`
3. O Jogador 1 cria a sala e compartilha o **código de convite** (6 letras/números).
4. O Jogador 2 entra pelo código, ambos marcam **Pronto** e o líder clica em **Iniciar Raid**.

### Pela Internet (redes diferentes)
Para jogar fora do Wi-Fi local, use uma das opções:
- **Cloudflare Tunnel** (sem abrir portas no roteador):
  `cloudflared tunnel --url http://localhost:8080`
  Use o endereço `wss://<seu-link>.trycloudflare.com/ws/raid`.
- **ngrok**:
  `ngrok http 8080`
  Use `wss://<seu-link>.ngrok-free.app/ws/raid`.
- **Redirecionamento de porta (Port Forwarding)** no roteador para a porta `8080`.

## 4. Segurança e Regras do Servidor
- **Mínimo obrigatório de 2 jogadores reais conectados e prontos** para iniciar qualquer Raid (nenhum bot simula jogador).
- **Servidor autoritativo**: HP do chefe, fases, escudos cooperativos, telegraphs, dano e recompensas são calculados exclusivamente no servidor.
- **Recompensas exclusivas anti-duplicação**: cada conclusão gera um `claimId` único e assinatura HMAC para impedir duplicação ou manipulação no cliente.
- **Reconexão**: jogadores desconectados têm até **30 segundos** para retornar à sala ativa com seu token de sessão.
