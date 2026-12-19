# Minecraft AI Bot 1.21.8

Baza bota Minecraft na **Mineflayer** przygotowana pod **Paper 1.21.8** i uruchamianie na **Railway**.

## Funkcje v1.0
- logowanie do serwera
- reconnect po rozłączeniu
- anti-AFK
- czytanie czatu
- reakcja na imię bota
- odpowiedzi do właściciela `FranciQ`
- `/msg FranciQ ...` przy problemach
- prosta pamięć w `data/memory.json`
- start pod Railway przez `npm start`

## Uruchomienie lokalnie
```bash
npm install
cp .env.example .env
npm start
```

## Zmienne środowiskowe
- `MC_HOST` — adres serwera
- `MC_PORT` — port serwera
- `MC_VERSION` — wersja Minecraft, np. `1.21.8`
- `BOT_USERNAME` — nick bota
- `OWNER_USERNAME` — Twój nick, domyślnie `FranciQ`
- `MC_PASSWORD` — hasło do `/login` lub `/register`
- `AUTO_LOGIN` — `true` albo `false`
- `AUTO_REGISTER` — `true` albo `false`
- `CHAT_PREFIX` — prefix komend, domyślnie `!`

## Railway
1. Wgraj projekt do repo albo wrzuć ZIP.
2. Dodaj zmienne środowiskowe.
3. Ustaw start command na `npm start`.
4. Włącz deploy.

## Komendy (tylko właściciel dla ruchu)
- `!follow`, `!stay`, `!wander`, `!farm`, `!fish`
- `/msg bot napisz /tpaccept`: bot wpisuje na czacie dowolny tekst lub komendę (tylko właściciel)
- `!status`, `!help`, `!say tekst`, `!stop` (wyłącza bota)

## Jedzenie
Bot sam je, gdy głód spadnie do 7 udek: wybiera jedzenie, które się nie zmarnuje, i nie rusza rzeczy szkodliwych (kolczocha, trujące ziemniaki, złote jabłka). Przy łowieniu przerywa wędkę, żeby zjeść. Bez jedzenia raz na 10 minut pisze, że jest głodny.

## Słaby hosting (256 MB)
Użyj `npm run start:low` i ustaw zmienną `PORT` tylko wtedy, gdy hosting wymaga health checka.

## Bot-Hosting.net
1. Wgraj pliki (bez `node_modules`), wybierz Node.js 22+.
2. Skopiuj `.env.example` jako `.env` i uzupełnij.
3. Plik startowy: `index.js`.
