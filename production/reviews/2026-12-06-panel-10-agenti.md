# Panel di 10 agenti su Workline Factory: sintesi (6 dicembre 2026)

Dieci profili (`.claude/agents/panel-01…10`), dal principiante di 12 anni al game director, hanno giocato a 1280×720 e a 800×360 e poi si sono confrontati in due round. Rapporti completi: scratchpad `panel/r1-NN.md` e `panel/r2-NN.md`. Le segnalazioni sono di agenti giocatori: sotto è indicato cosa ho verificato nel codice.

## Dove sono tutti d'accordo
1. **Il video guida non deve partire da solo sopra l'intro.** Verificato: `index.html` riga 6953, al primo avvio `openVideo()` si apre mentre la scena è `intro`. Proposta unanime: video solo su richiesta, intro saltabile con un tap, "Gioca" porta dritto in fabbrica.
2. **Il testo è troppo piccolo a 800×360** (7–12 px). Proposta: minimo 14 px, bersagli da 44 px, interfaccia a scala, icone al posto delle parole dove si può.
3. **La prima commessa sembra bloccata.** Verificato in parte: nel codice il primo giorno non ci sono ordini veri (voluto, riga `refreshOffers`), compare solo una richiesta "bloccata" (Fresatrice livello 6) come traguardo da inseguire. Per un principiante è un lucchetto. Proposta: una prima commessa facile con la sola macchina iniziale, e Obiettivo sempre aperto con barra di avanzamento.
4. **I minigiochi chiedono troppi tocchi** (fino a 7 tra spiegazioni e conferme). Proposta: spiegazione una sola volta per tipo, un solo "Avanti" dopo il risultato.
5. **Esc e X non sono coerenti**: Esc apre la Pausa invece di chiudere il pannello. In Pausa "Ricomincia da zero" sta troppo vicino a "Riprendi": separarlo e chiedere conferma.

## Dove discutono
| Tema | Posizioni | Compromesso proposto |
|---|---|---|
| Orologio fermo nei menu | Chiara, Davide: fermo. Paolo: solo opzione. Elena contraria | fermo solo in tutorial, risultati e pannelli informativi; opzione "Pausa nei menu" per il resto |
| Scadenze orarie | Davide, Marco, Roberto: 16:00. Chiara, Luca, Giulia, Marta: sono barriere | scadenza che dà bonus, mai penale; "Ago lento" e "Senza tempo" |
| Soglia dei minigiochi | Elena, Giulia: 100%/serie perfette. Sara: 85%. Marco: scalini 60/80/95 | scalini, nessun 100% obbligatorio |
| Numeri nel risultato | Paolo: più dettagli. Marta: meno parole | due righe semplici, dettaglio a richiesta (% → resa, errori, confronto con l'ultima prova) |
| Casualità | Marta, Marco: bonus a caso. Elena contraria | solo il guasto al 5% da riparare, il resto deterministico |

## Sfida finale concordata: "Ordine del giorno"
- Ogni mattina alle 08:00 un ordine, a tre scalini (6 / 12 / 18 pezzi), da consegnare entro le 16:00, sempre aperto, **senza penale**.
- Per ogni scalino premio crescente (monete ×2 al massimo), con minigioco sopra l'80% per il bonus.
- Un guasto al 5% da riparare col minigioco.
- Serie giornaliera: gettone "Turbo" a 3 giorni, token abilità a 5; un giorno saltato su 7 è perdonato.
- Accessibilità: "Ago lento" e "Senza tempo" tolgono la pressione del tempo.

## Da tagliare o rimandare (Roberto)
Album di figurine, serie di più minigiochi al 100%, collaudi ripetuti, skin per le macchine. Modalità daltonici: Roberto la rimanda a dopo il rilascio, Chiara la vuole prima. Resta aperto: servono almeno forme oltre al colore nelle informazioni.

## Ordine di lavoro suggerito (costo)
1. Video su richiesta, intro saltabile, Gioca → fabbrica (basso)
2. Prima commessa facile + Obiettivo aperto con barra (basso)
3. Spiegazione minigiochi una volta, un solo Avanti, Esc/X coerenti, Ricomincia separato (basso/medio)
4. Risultato con % → resa; orologio fermo nei modali (medio)
5. Testo minimo 14 px e interfaccia a scala su telefono (medio/alto)
6. "Ordine del giorno" con serie e Ago lento (medio/alto)

## Non verificato
Chiudi del video che non risponde al clic (Chiara) e "chiudere il video riporta al titolo" (Marta); tutorial di Noah che si blocca se compri la macchina prima degli scaffali (Luca, Marco); la rete (nessuno l'ha giocata).
