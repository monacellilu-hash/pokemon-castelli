# Motore delle animazioni di Smeraldo

`js/motore-smeraldo.wasm` contiene il codice originale delle animazioni di battaglia di
Pokémon Smeraldo (progetto pret/pokeemerald), compilato per il browser. Questi file servono
solo a rigenerarlo: il gioco non li usa.

- `build.py`: prende sorgenti, grafica e copioni da una copia di pret/pokeemerald e compila
- `colla.c`: ciò che manca attorno (memoria, schermo del GBA, posizioni dei nostri Pokémon)
- `toppe.py`: piccole modifiche all'originale (schermo più alto, divisioni per zero)
- `presi.h`, `inc/`: pezzi e intestazioni di supporto
- `prova.mjs`: prova tutte le 354 mosse senza browser

## Rigenerare

    git clone https://github.com/pret/pokeemerald
    POKEEMERALD=/percorso/pokeemerald python3 build.py
    node prova.mjs
    cp out/motore.wasm ../../js/motore-smeraldo.wasm

Servono clang, wasm-ld, python3 con Pillow. Poi alzare `?v=` di `FILE` in `js/motore-smeraldo.js`.
