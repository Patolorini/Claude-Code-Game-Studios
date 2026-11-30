// PROTOTYPE - NOT FOR PRODUCTION
// Question: montare, cablare e configurare ogni macchina con i minigiochi, e poi scoprire quale ordine di macchine produce il pezzo migliore, regge come loop rilassante?
// Date: 2026-11-19
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // ---- Economia di partenza ----
  startCoins: { value: 900, min: 0, max: 5000, step: 50 },   // monete all'inizio

  // ---- Macchine: costo (monete) ----
  costT: { value: 200, min: 50, max: 2000, step: 10 },       // Troncatrice CNC
  costL: { value: 450, min: 100, max: 4000, step: 10 },      // Tornio CNC
  costF: { value: 900, min: 200, max: 8000, step: 50 },      // Fresa CNC
  costD: { value: 1600, min: 300, max: 12000, step: 50 },    // Foratrice CNC
  costX: { value: 5000, min: 1000, max: 40000, step: 100 },  // Centro di lavoro 5 assi
  copyMult: { value: 0.5, min: 0, max: 2, step: 0.05 },      // ogni copia in più costa +50%
  sellRefund: { value: 0.5, min: 0, max: 1, step: 0.05 },    // quota rimborsata vendendo una macchina

  // ---- Macchine: livello di sblocco ----
  unlockT: { value: 1, min: 1, max: 50, step: 1 },
  unlockL: { value: 3, min: 1, max: 50, step: 1 },
  unlockF: { value: 6, min: 1, max: 50, step: 1 },
  unlockD: { value: 9, min: 1, max: 50, step: 1 },
  unlockX: { value: 12, min: 1, max: 50, step: 1 },

  // ---- Macchine: tempo di lavorazione per pezzo (s) ----
  timeT: { value: 1.6, min: 0.3, max: 10, step: 0.1 },
  timeL: { value: 2.4, min: 0.3, max: 10, step: 0.1 },
  timeF: { value: 2.8, min: 0.3, max: 10, step: 0.1 },
  timeD: { value: 2.0, min: 0.3, max: 10, step: 0.1 },
  timeX: { value: 4.0, min: 0.3, max: 15, step: 0.1 },

  // ---- Macchine: bulloni da montare (minigioco Montaggio) ----
  boltsT: { value: 4, min: 2, max: 10, step: 1 },
  boltsL: { value: 5, min: 2, max: 10, step: 1 },
  boltsF: { value: 6, min: 2, max: 10, step: 1 },
  boltsD: { value: 6, min: 2, max: 10, step: 1 },
  boltsX: { value: 8, min: 2, max: 10, step: 1 },

  // ---- Macchine: parametri da tarare (minigioco Configurazione) ----
  dialsT: { value: 2, min: 1, max: 5, step: 1 },
  dialsL: { value: 3, min: 1, max: 5, step: 1 },
  dialsF: { value: 3, min: 1, max: 5, step: 1 },
  dialsD: { value: 3, min: 1, max: 5, step: 1 },
  dialsX: { value: 4, min: 1, max: 5, step: 1 },

  // ---- Linee di produzione ----
  spawnGap: { value: 1.2, min: 0.3, max: 5, step: 0.1 },     // s tra una barra grezza e la successiva, per Magazzino
  stockCap: { value: 8, min: 1, max: 50, step: 1 },          // pezzi massimi di un tipo nel magazzino interno del capannone
  opsBase: { value: 2, min: 1, max: 10, step: 1 },           // operatori al livello 1
  phoneBelow: { value: 0.8, min: 0.3, max: 1.5, step: 0.05 },   // sotto questa scala dello schermo il gioco si comporta da telefono
  phoneMinText: { value: 16, min: 10, max: 24, step: 1 },       // sul telefono i testi piccoli crescono fino a questa misura
  phoneTextGrow: { value: 1.45, min: 1, max: 2, step: 0.05 },   // di quanto cresce un testo piccolo sul telefono
  phoneTextRoom: { value: 1.2, min: 1, max: 1.6, step: 0.05 },  // quanto spazio in più può prendere (poi si stringe)
  phoneTouch: { value: 44, min: 30, max: 64, step: 2 },         // un pulsante piccolo prende i tocchi entro questa misura (pixel veri)
  phoneHalf: { value: 40, min: 30, max: 56, step: 2 },          // layout telefono: passo minimo tra due pulsanti vicini, in dp (40 = 20 dp di mezza misura sicura)
  phoneText: { value: 12, min: 9, max: 16, step: 1 },           // layout telefono: testo principale, in dp
  guideFullSec: { value: 18, min: 3, max: 60, step: 1 },        // secondi in cui un consiglio di Noah resta aperto intero, poi si chiude del tutto (tocca Noah per riaprirlo)
  skipBreakMult: { value: 1.5, min: 1, max: 5, step: 0.1 },   // simulando fino a un giorno del calendario i guasti sono così più probabili (1,5 = +50%)
  skipMaxDays: { value: 15, min: 1, max: 365, step: 1 },        // quanti giorni avanti si possono simulare al massimo
  skipEveryDays: { value: 60, min: 0, max: 365, step: 5 },      // giorni di attesa tra una simulazione e la successiva (60 = una ogni 2 mesi)
  skipSpeed: { value: 8, min: 1, max: 40, step: 1 },            // passo di tempo della simulazione (non cambia il risultato, solo la precisione)
  skipBudgetMs: { value: 12, min: 2, max: 40, step: 1 },        // millisecondi di calcolo per fotogramma mentre simula
  netBreakBase: { value: 0.004, min: 0, max: 0.3, step: 0.001 }, // probabilità ogni ora di lavoro che la rete di una sede si riempia di BUG (a x1)
  netItSave: { value: 0.5, min: 0, max: 1, step: 0.05 },       // con un Informatico nella sede i guasti di rete sono moltiplicati per questo
  bugBase: { value: 6, min: 1, max: 30, step: 1 },             // BUG da schiacciare nel minigioco del guasto di rete
  bugPerMach: { value: 1, min: 0, max: 5, step: 0.5 },         // BUG in più per ogni macchina in rete
  parBug: { value: 0.8, min: 0.2, max: 4, step: 0.05 },        // s ottimi per schiacciare un BUG
  bugSpeed: { value: 0.16, min: 0.02, max: 1, step: 0.01 },    // velocità dei BUG lungo i cavi (cavi al secondo)
  multiMat0: { value: 1, min: 1, max: 5, step: 1 }, multiMat1: { value: 2, min: 1, max: 5, step: 1 }, multiMat2: { value: 3, min: 1, max: 5, step: 1 }, // materiali diversi in un solo ordine multiplo, per sede
  multiMat3: { value: 4, min: 1, max: 5, step: 1 }, multiMat4: { value: 5, min: 1, max: 5, step: 1 },
  cartSteps: { value: 20, min: 4, max: 100, step: 1 },          // il passo del carrello è il magazzino diviso per questo (più grande il magazzino, più grande il passo)
  newRecipePieces: { value: 25, min: 0, max: 200, step: 5 },   // la prima volta che produci una ricetta nuova: premio pari a tanti pezzi
  newRecipeXp: { value: 3, min: 1, max: 10, step: 0.5 },        // e l'esperienza della scoperta moltiplicata per questo
  xpValueRef: { value: 10, min: 1, max: 200, step: 1 },        // esperienza per pezzo venduto = radice quadrata di (valore / questo), almeno 1
  tipEverySec: { value: 70, min: 10, max: 600, step: 5 },      // dopo il tutorial Noah dà un consiglio ogni tanti secondi (gli avvisi urgenti subito)
  noahSiteOdds: { value: 0.15, min: 0, max: 1, step: 0.05 },   // a ogni sosta, probabilità che Noah vada in un'altra sede
  techLvl: { value: 8, min: 1, max: 50, step: 1 },             // livello che sblocca il lavoro di Tecnico
  techChance: { value: 0.35, min: 0, max: 1, step: 0.05 },      // per ogni Tecnico nella sede: probabilità che installi da solo una macchina nuova (niente minigioco)
  techMax: { value: 0.8, min: 0, max: 1, step: 0.05 },          // probabilità massima anche con tanti Tecnici
  techPct: { value: 85, min: 40, max: 100, step: 1 },           // percentuale di montaggio e configurazione quando installa il Tecnico
  wageBase: { value: 60, min: 0, max: 5000, step: 10 },          // stipendio mensile di una persona assunta, al livello 1
  wagePerLvl: { value: 40, min: 0, max: 2000, step: 5 },         // in più per ogni livello del giocatore
  rack1Cost: { value: 0, min: 0, max: 20000, step: 50 }, rack2Cost: { value: 2500, min: 0, max: 50000, step: 50 }, rack3Cost: { value: 9000, min: 0, max: 90000, step: 100 }, // mini, medio, grande (il primo mini di ogni sede è gratis, gli altri costano rackCost)
  rack1Cap: { value: 3, min: 1, max: 20, step: 1 }, rack2Cap: { value: 6, min: 1, max: 30, step: 1 }, rack3Cap: { value: 10, min: 1, max: 40, step: 1 }, // macchine che ogni rack può collegare
  rack2Lvl: { value: 12, min: 1, max: 50, step: 1 }, rack3Lvl: { value: 22, min: 1, max: 50, step: 1 }, // livelli che sbloccano il rack medio e quello grande (il mini: rackLvl)
  pzLvl: { value: 35, min: 1, max: 50, step: 1 },              // livello da cui si apre la prima sezione della centrale
  pzStep: { value: 4, min: 0, max: 10, step: 1 },              // livelli in più per ogni sezione successiva
  pzCost: { value: 20000, min: 0, max: 500000, step: 1000 },   // costo base di una sezione (x sede, x numero della sezione)
  pzPower: { value: 0.25, min: 0.05, max: 2, step: 0.05 },     // ogni sezione aggiunge questa quota della corrente base della sede
  pzDays: { value: 2, min: 0, max: 30, step: 1 },              // giorni di lavori per costruire una sezione
  machGap: { value: 1, min: 0, max: 2, step: 1 },              // caselle libere obbligatorie tra una macchina e l'altra (anche in diagonale)
  opsPerMag: { value: 2, min: 1, max: 10, step: 1 },        // macchine servite da un magazziniere quando la Squadra si organizza da sola
  opsPerLvl: { value: 0.5, min: 0, max: 5, step: 0.25 }, // operatori in più per ogni livello (0,5 = uno ogni due livelli)
  qualityBase: { value: 0.5, min: 0, max: 1, step: 0.05 },   // resa = qualityBase + qualità% / 100

  // ---- Ricette: monete per pezzo (prima della qualità) ----
  val_T: { value: 10, min: 1, max: 5000, step: 1 },          // Barra tagliata
  val_TD: { value: 22, min: 1, max: 5000, step: 1 },         // Distanziale forato
  val_TL: { value: 30, min: 1, max: 5000, step: 1 },         // Perno tornito
  val_TF: { value: 34, min: 1, max: 5000, step: 1 },         // Piastra fresata
  val_TFL: { value: 60, min: 1, max: 5000, step: 1 },        // Mozzo
  val_TLF: { value: 85, min: 1, max: 5000, step: 1 },        // Albero scanalato
  val_TLD: { value: 75, min: 1, max: 5000, step: 1 },        // Boccola
  val_TFD: { value: 95, min: 1, max: 5000, step: 1 },        // Flangia forata
  val_TFLD: { value: 160, min: 1, max: 5000, step: 1 },      // Ingranaggio
  val_TLFD: { value: 200, min: 1, max: 5000, step: 1 },      // Albero motore
  val_TX: { value: 150, min: 1, max: 5000, step: 1 },        // Staffa complessa
  val_TFX: { value: 260, min: 1, max: 5000, step: 1 },       // Supporto lavorato
  val_TLX: { value: 320, min: 1, max: 5000, step: 1 },       // Girante turbina
  val_TFDX: { value: 420, min: 1, max: 5000, step: 1 },      // Blocco motore
  val_TLFDX: { value: 900, min: 1, max: 9000, step: 1 },     // Pala aeronautica
  val_scrap: { value: 3, min: 0, max: 100, step: 1 },        // Scarto (ordine sbagliato)

  // ---- Esperienza e livelli ----
  xpBase: { value: 80, min: 10, max: 500, step: 5 }, // XP totali per il livello 2
  xpExp: { value: 2.0, min: 1, max: 3, step: 0.05 }, // soglia(L) = xpBase * (L-1)^xpExp: più alto = livelli più lenti
  maxLevel: { value: 50, min: 2, max: 100, step: 1 }, // livello massimo: i token bastano a completare la ragnatela
  xpPerSale: { value: 1, min: 0, max: 20, step: 1 },         // XP per pezzo venduto
  xpRecipe: { value: 40, min: 0, max: 500, step: 5 },        // XP per ricetta scoperta
  xpPerPct: { value: 0.1, min: 0, max: 2, step: 0.01 },      // XP per punto % in un minigioco

  // ---- Minigiochi: percentuale dal tempo ----
  limitMult: { value: 3, min: 1.5, max: 6, step: 0.1 },      // tempo limite = tempo ottimo x questo
  pctFloor: { value: 40, min: 0, max: 90, step: 5 },         // percentuale minima (mai fallimento)
  mgPenalty: { value: 1.0, min: 0, max: 5, step: 0.1 },      // s aggiunti per ogni errore
  // Montaggio
  parBolt: { value: 1.1, min: 0.3, max: 4, step: 0.05 },     // s ottimi per bullone
  boltTurns: { value: 4, min: 1, max: 8, step: 1 },          // giri per bullone con la Chiave liv. 1
  // Rete
  netObstacles: { value: 9, min: 0, max: 20, step: 1 },      // ostacoli sulla griglia
  parCell: { value: 0.28, min: 0.1, max: 1, step: 0.02 },    // s ottimi per cella di cavo
  parCrimp: { value: 1.0, min: 0.2, max: 4, step: 0.1 },     // s ottimi per la crimpatura
  crimpTaps: { value: 4, min: 1, max: 8, step: 1 },          // tocchi di crimpatura con la Crimpatrice liv. 1
  // Configurazione
  parDial: { value: 1.6, min: 0.4, max: 5, step: 0.1 },      // s ottimi per parametro
  zoneBase: { value: 0.13, min: 0.03, max: 0.5, step: 0.01 },// ampiezza zona verde con il Tester liv. 1
  zonePerLvl: { value: 0.05, min: 0, max: 0.2, step: 0.01 }, // zona verde in più per livello
  needleSpeed: { value: 2.4, min: 0.5, max: 8, step: 0.1 },  // velocità ago (rad/s) al liv. 1
  needleSlowPerLvl: { value: 0.15, min: 0, max: 0.3, step: 0.01 }, // rallentamento per livello

  // ---- Attrezzi ----
  toolMax: { value: 4, min: 2, max: 4, step: 1 }, /* the top tool level: there are prices (toolCost2..4) for levels up to 4 */
  toolCost2: { value: 400, min: 0, max: 20000, step: 50 },
  toolCost3: { value: 1500, min: 0, max: 50000, step: 50 },
  toolCost4: { value: 5000, min: 0, max: 90000, step: 100 },
  toolReqW: { value: 4, min: 1, max: 50, step: 1 },          // livello giocatore per Chiave liv. 2
  toolReqC: { value: 6, min: 1, max: 50, step: 1 },          // per Crimpatrice liv. 2
  toolReqT: { value: 8, min: 1, max: 50, step: 1 },          // per Tester liv. 2
  toolReqStep: { value: 5, min: 0, max: 15, step: 1 },        // livelli in più per ogni livello attrezzo

  // ---- Logistica (piazzamento libero) ----
  sourceCost: { value: 300, min: 0, max: 5000, step: 10 },    // Magazzino barre in più
  crateCost: { value: 150, min: 0, max: 5000, step: 10 },     // Cassa vendita in più
  logisticsCopyMult: { value: 0.5, min: 0, max: 2, step: 0.05 }, // ogni Magazzino/Cassa in più costa +50%

  rackCost: { value: 400, min: 0, max: 5000, step: 10 },      // Rack di rete in più (il primo di ogni capannone è gratis)
  // ---- Persone e corrente per sede ----
  staffCap0: { value: 6, min: 1, max: 60, step: 1 }, staffCap1: { value: 10, min: 1, max: 60, step: 1 }, staffCap2: { value: 14, min: 1, max: 60, step: 1 }, // persone che lavorano in ogni sede
  staffCap3: { value: 20, min: 1, max: 60, step: 1 }, staffCap4: { value: 28, min: 1, max: 60, step: 1 },
  power0: { value: 24, min: 1, max: 2000, step: 1 }, power1: { value: 50, min: 1, max: 2000, step: 1 }, power2: { value: 90, min: 1, max: 2000, step: 1 }, // kW di corrente di ogni sede
  power3: { value: 150, min: 1, max: 2000, step: 1 }, power4: { value: 260, min: 1, max: 2000, step: 1 },
  powT: { value: 4, min: 1, max: 100, step: 1 }, powL: { value: 6, min: 1, max: 100, step: 1 }, powF: { value: 8, min: 1, max: 100, step: 1 }, // kW di una macchina Mk I
  powD: { value: 5, min: 1, max: 100, step: 1 }, powX: { value: 12, min: 1, max: 100, step: 1 },
  rackLvl: { value: 5, min: 1, max: 50, step: 1 },           // livello che sblocca Rack di rete e Postazione PC
  pcCost: { value: 300, min: 0, max: 5000, step: 10 },        // Postazione PC in più (la prima di ogni capannone è gratis)
  magSpeed: { value: 4, min: 0.3, max: 6, step: 0.1 },      // celle al secondo di un magazziniere
  handTime: { value: 0.2, min: 0, max: 3, step: 0.05 },      // s per prendere o posare un pezzo
  workPose: { value: 1, min: 0, max: 1, step: 1 },            // tecnici e informatici fermi al lavoro: busto che si china, mani che lavorano a scatti, testa che guarda (1) o solo dondolio (0)
  techStayMin: { value: 3, min: 0.5, max: 15, step: 0.5 },    // s minimi che un tecnico passa a una macchina
  techStayMax: { value: 6.5, min: 0.5, max: 20, step: 0.5 },  // s massimi che un tecnico passa a una macchina
  itSpeed: { value: 1.4, min: 0.3, max: 6, step: 0.1 },       // celle al secondo di un informatico
  itCheckMin: { value: 1.5, min: 0, max: 10, step: 0.1 },     // s minimi che passa a controllare una macchina, il rack o il PC
  itCheckMax: { value: 4, min: 0, max: 20, step: 0.1 },       // s massimi
  itMachineOdds: { value: 0.55, min: 0, max: 1, step: 0.05 }, // probabilità di andare a una macchina
  itRackOdds: { value: 0.2, min: 0, max: 1, step: 0.05 },     // probabilità di andare al rack (il resto: torna al PC)
  netBonus: { value: 0.1, min: 0, max: 2, step: 0.01 },       // resa in più di una macchina in rete al 100%, all'inizio (0.1 = +10%)
  netBonusPerLvl: { value: 0.05, min: 0, max: 1, step: 0.01 }, // in più per ogni livello della Crimpatrice oltre il primo

  // ---- Sedi della storia: misura (celle) di ogni sede, livello che la sblocca e costo del trasloco ----
  shed0Cols: { value: 8, min: 3, max: 20, step: 1 },
  shed0Rows: { value: 7, min: 3, max: 20, step: 1 },
  shed1Cols: { value: 10, min: 3, max: 20, step: 1 },
  shed1Rows: { value: 8, min: 3, max: 20, step: 1 },
  shed1Lvl: { value: 6, min: 1, max: 60, step: 1 },
  shed1Cost: { value: 1500, min: 0, max: 90000, step: 100 },
  shed2Cols: { value: 12, min: 3, max: 22, step: 1 },
  shed2Rows: { value: 10, min: 3, max: 22, step: 1 },
  shed2Lvl: { value: 14, min: 1, max: 60, step: 1 },
  shed2Cost: { value: 4000, min: 0, max: 90000, step: 100 },
  shed3Cols: { value: 15, min: 3, max: 24, step: 1 },
  shed3Rows: { value: 11, min: 3, max: 24, step: 1 },
  shed3Lvl: { value: 24, min: 1, max: 60, step: 1 },
  shed3Cost: { value: 9000, min: 0, max: 90000, step: 100 },
  shed4Cols: { value: 18, min: 3, max: 26, step: 1 },
  shed4Rows: { value: 14, min: 3, max: 26, step: 1 },
  shed4Lvl: { value: 34, min: 1, max: 60, step: 1 },
  shed4Cost: { value: 18000, min: 0, max: 90000, step: 100 },

  // ---- Prestazioni ----
  layoutSliceMs: { value: 6, min: 1, max: 30, step: 1 },      // ms per frame che il gioco dedica a preparare la città (a pezzi, così nessun fotogramma si blocca)
  layoutGateMs: { value: 30, min: 5, max: 100, step: 5 },     // idem mentre il gioco aspetta la città (schermata di caricamento)
  fpsPlay: { value: 60, min: 15, max: 120, step: 5 },         // fotogrammi al secondo nel gioco normale
  fpsMenu: { value: 30, min: 10, max: 120, step: 5 },         // tetto nel titolo, nella pausa e con un pannello aperto (risparmia batteria)
  fpsCityIdle: { value: 30, min: 10, max: 120, step: 5 },     // tetto nella vista città quando non tocchi nulla
  fpsIdleSec: { value: 1.5, min: 0.2, max: 10, step: 0.1 },   // secondi senza tocchi prima del tetto della città
  fpsWakeSec: { value: 0.4, min: 0, max: 2, step: 0.1 },      // dopo un tocco o un tasto il gioco torna a pieno ritmo per questi secondi

  // ---- Video intro ----
  introLength: { value: 14, min: 4, max: 40, step: 0.5 },     // s del sorvolo sulla città fino alla fabbrica
  moveLength: { value: 9, min: 3, max: 30, step: 0.5 },       // s del volo dalla vecchia sede alla nuova nel trasloco

  // ---- Esterno (usato dal sorvolo e dalle versioni precedenti) ----
  worldCols: { value: 30, min: 10, max: 60, step: 1 },        // larghezza del prato (caselle)
  worldRows: { value: 24, min: 10, max: 60, step: 1 },        // profondità del prato (caselle)
  worldZoom: { value: 1.0, min: 0.4, max: 3, step: 0.05 },    // zoom iniziale all'esterno
  cellCost: { value: 10, min: 0, max: 500, step: 1 },         // monete per cella di capannone (costruire o ingrandire)
  areaBase: { value: 30, min: 9, max: 200, step: 1 },         // celle massime di un capannone (con tutte le sue parti) al livello 1
  areaPerLvl: { value: 12, min: 0, max: 50, step: 1 },        // celle massime in più per ogni livello
  minSide: { value: 3, min: 2, max: 6, step: 1 },             // lato minimo di un capannone
  minGap: { value: 1, min: 1, max: 6, step: 1 },              // caselle di prato libero tra due capannoni separati (anche in diagonale)
  joinWidth: { value: 3, min: 1, max: 6, step: 1 },           // un pezzo attaccato deve toccare il capannone per almeno tante celle di fila
  joinDepth: { value: 2, min: 1, max: 6, step: 1 },           // e sporgere almeno tante celle: un passaggio 3×2 per i nastri
  maxCols: { value: 14, min: 4, max: 14, step: 1 },           // lato massimo (colonne)
  maxRows: { value: 10, min: 4, max: 10, step: 1 },           // lato massimo (file)
  maxBuildings: { value: 4, min: 1, max: 4, step: 1 },        // capannoni separati (quelli attaccati diventano uno solo); building2..4 qui sotto
  building2Lvl: { value: 4, min: 1, max: 10, step: 1 },       // livello per il secondo capannone
  building2Cost: { value: 1000, min: 0, max: 90000, step: 100 }, // permesso di costruzione, oltre alle celle
  building3Lvl: { value: 7, min: 1, max: 10, step: 1 },
  building3Cost: { value: 4000, min: 0, max: 90000, step: 100 },
  building4Lvl: { value: 9, min: 1, max: 10, step: 1 },
  building4Cost: { value: 9000, min: 0, max: 90000, step: 100 },
  cellsPerWorker: { value: 60, min: 4, max: 200, step: 1 },   // un muratore in più ogni tot celle di capannone

  // ---- Obiettivi ----
  goalCoins: { value: 100, min: 0, max: 2000, step: 10 },    // monete premio (x numero obiettivo/3+1)
  goalXp: { value: 20, min: 0, max: 500, step: 5 },          // XP premio per obiettivo

  // ---- Visuale ----
  zoomMin: { value: 0.7, min: 0.3, max: 2, step: 0.05 },
  zoomMax: { value: 2.8, min: 1, max: 5, step: 0.05 },
  zoomStart: { value: 1.75, min: 0.5, max: 3, step: 0.05 },
  panSpeed: { value: 420, min: 50, max: 2000, step: 10 },    // px/s con le frecce
  workerSpeed: { value: 1.3, min: 0.2, max: 5, step: 0.1 },  // celle al secondo
  dayLength: { value: 525, min: 50, max: 3000, step: 5 },   // s reali di una giornata a x1: il turno di 8 ore (08-16) ne è l'80% = 7 minuti; a fine turno il tempo si ferma
  machMaxH: { value: 120, min: 60, max: 260, step: 5 },      // altezza massima di una macchina sullo schermo (a zoom 1)
  machMaxW: { value: 150, min: 60, max: 260, step: 5 },      // larghezza massima di una macchina sullo schermo (a zoom 1)
  machLevelStep: { value: 0.1, min: 0, max: 0.2, step: 0.01 },  // ogni livello in meno la macchina è disegnata il 10% più piccola
  shadowLen: { value: 0.6, min: 0.2, max: 1.2, step: 0.05 },     // lunghezza delle ombre delle macchine rispetto alla loro altezza
  pillars: { value: 0, min: 0, max: 1, step: 1 },            // 1 = pilastri portanti messi a caso nel capannone
  piecePx: { value: 18, min: 8, max: 40, step: 1 },           // grandezza (lato maggiore, in pixel a zoom 1) dei pezzi lavorati disegnati sulle macchine e in mano agli operai
  barPx: { value: 24, min: 8, max: 48, step: 1 },             // grandezza (lato maggiore, in pixel a zoom 1) di una barra grezza
  pieceTint: { value: 0.85, min: 0, max: 1, step: 0.05 },     // quanto il colore del materiale tinge un pezzo lavorato (l'acciaio resta com'è)
  darkOutside: { value: 1, min: 0, max: 1, step: 1 },          // 1: dentro la fabbrica si vede solo lo stabilimento, i dintorni sono al buio; 0: si vedono i dintorni
  outsideCut: { value: 160, min: 40, max: 400, step: 10 },      // quanti pixel sopra il pavimento resta visibile la colonna dello stabilimento (macchine alte e persone vicino ai muri di fondo)
  machTapPad: { value: 6, min: 0, max: 30, step: 1 },         // margine in pixel dello schermo intorno al disegno di una macchina che conta ancora come tocco sulla macchina
  machSpriteFit: { value: 0.96, min: 0.6, max: 1.2, step: 0.01 }, // larghezza degli sprite delle macchine rispetto all'ingombro sullo schermo
  backdropScale: { value: 2.5, min: 1, max: 6, step: 0.1 }, // celle di fabbrica per ogni cella della mappa: quanto è ingrandito il quartiere intorno
  perkSpeed: { value: 0.8, min: 0.3, max: 1, step: 0.05 },   // abilità 'più veloce': tempo per pezzo moltiplicato per questo
  perkQuality: { value: 0.15, min: 0, max: 1, step: 0.05 },  // abilità 'precisione': qualità aggiunta ai pezzi
  hdArt: { value: 1, min: 0, max: 1, step: 1 },             // personaggi e alberi in pixel art realistica (1) o disegnati come prima (0)
  hdWorkerH: { value: 50, min: 24, max: 80, step: 1 },       // altezza degli operatori 3D sullo schermo
  hdTreeH: { value: 78, min: 30, max: 140, step: 1 },        // altezza degli alberi 3D
  hdTexCells: { value: 2, min: 1, max: 8, step: 1 },
  facesPerJob: { value: 2, min: 1, max: 4, step: 1 },
  hideAreaSigns: { value: 1, min: 0, max: 1, step: 1 },     // 1 = niente cartelli Ufficio, Magazzino, Ingresso personale
  quietShiftEnd: { value: 0, min: 0, max: 1, step: 1 },     // 1 = nessun suono di fine turno nemmeno giocando (nelle simulazioni non suona mai)
  sitC: { value: 0.40, min: 0, max: 1, step: 0.01 },         // dove sta la sedia di chi lavora al pc, lungo la colonna della scrivania
  sitR: { value: 0.72, min: 0, max: 1, step: 0.01 },         // e lungo la riga
  sitH: { value: 1.0, min: 0.4, max: 1.4, step: 0.01 },     // altezza di chi è seduto rispetto a chi è in piedi        // facce diverse per mestiere (2 hanno la camminata animata)
  backdropMargin: { value: 0.35, min: 0, max: 1, step: 0.05 }, // bordo extra dello sfondo attorno alla fabbrica: trascinando la vista lo si sposta senza ridisegnarlo
  backdropRefresh: { value: 10, min: 1, max: 60, step: 1 },   // ogni quanti secondi si ridisegna comunque lo sfondo
  officeWallGap: { value: 0.3, min: 0.1, max: 0.6, step: 0.05 }, // quanto gli impiegati stanno lontani dalle vetrate dell'ufficio (celle)
  parkIndK: { value: 0.45, min: 0, max: 1, step: 0.05 },      // da quanto è industriale una via in su si mettono i grandi capannoni in fila
  texMip: { value: 1, min: 0, max: 1, step: 1 },            // 1: da lontano le texture (campi, erba, strade) usano copie rimpicciolite e sfumate, così non sfarfallano
  streetW: { value: 0.8, min: 0.5, max: 1.2, step: 0.05 },     // larghezza di tutte le strade (vie, strade dei camion, sterrate), in celle
  bridgeHalf: { value: 1.75, min: 1.2, max: 2.5, step: 0.05 },   // mezza lunghezza di ogni ponte: tutti uguali
  plainSurroundings: { value: 1, min: 0, max: 1, step: 1 }, // 1: attorno alla fabbrica solo piazzale, strada per lo scarico, container, camion ed erba (0: il quartiere della mappa)
  surrLots: { value: 5, min: 0, max: 12, step: 1 },          // quanti gruppi di container o camion parcheggiati attorno alla fabbrica
  apron: { value: 2.5, min: 0, max: 6, step: 0.5 },          // larghezza del piazzale in cemento attorno alla fabbrica (celle)
  grassPatch: { value: 0.55, min: 0, max: 1, step: 0.05 },   // più è alto, meno macchie d'erba
  surrTreeEvery: { value: 16, min: 4, max: 60, step: 1 },    // attorno alla fabbrica, un albero ogni tante celle d'erba
  bridges: { value: 1, min: 0, max: 1, step: 1 },           // 1: ponti dove le strade di campagna attraversano il fiume (le circonvallazioni lontane lo attraversano)
  flowerEvery: { value: 9, min: 3, max: 80, step: 1 },     // un ciuffo di fiori ogni tante celle d'erba libere (città e dintorni)
  entryPath: { value: 1, min: 0, max: 1, step: 1 },           // 1: vialetto con piante e fiori davanti all'ingresso del personale
  entryPathLen: { value: 2.6, min: 1, max: 5, step: 0.1 },    // lunghezza del vialetto (celle)
  roadReach: { value: 1.5, min: 0.5, max: 4, step: 0.1 },
  tileBudgetMs: { value: 5, min: 1, max: 30, step: 1 },        // millisecondi per fotogramma per disegnare i pezzi nuovi del terreno della città mentre ti sposti
  tileKeep: { value: 160, min: 20, max: 600, step: 10 },        // quanti pezzi di terreno della città tenere pronti in memoria
  driveReach: { value: 0.9, min: 0.3, max: 3, step: 0.1 },   // un edificio più lontano di tante celle dal bordo di una strada riceve un vialetto fino alla strada più vicina
  driveW: { value: 0.42, min: 0.2, max: 0.8, step: 0.02 },     // mezza larghezza dell'asfalto di un vialetto (una via è 0.6)    // una casa o un parcheggio di camion deve avere una strada entro tante celle
  autoRes: { value: 1, min: 0, max: 1, step: 1 },           // 1: se il gioco rallenta disegna meno pixel da solo
  resMin: { value: 0.5, min: 0.3, max: 1, step: 0.05 },      // la risoluzione più bassa che può usare
  resLowFps: { value: 28, min: 10, max: 60, step: 1 },        // sotto questi fotogrammi al secondo abbassa la risoluzione
  resHighFps: { value: 50, min: 20, max: 120, step: 1 },      // sopra questi la rialza
  maxPixelRatio: { value: 2, min: 1, max: 4, step: 0.5 },     // densità di pixel massima (schermi retina a 3x disegnano come 2x)
  menuSlide: { value: 8, min: 3, max: 20, step: 1 },        // secondi per ogni vista del menu (città, fabbrica)
  workFps: { value: 7, min: 2, max: 16, step: 1 },            // fotogrammi al secondo dell'animazione di lavoro degli operatori alla macchina
  handOff: { value: 0.6, min: 0.3, max: 1.2, step: 0.05 },     // a che distanza dall'operatore si ferma il magazziniere per prendere il pezzo finito
  cheerTime: { value: 2.5, min: 0.5, max: 10, step: 0.5 },    // secondi che l'operatore tiene il pezzo finito alzato al cielo prima di posarlo a terra davanti a sé
  liftTime: { value: 1.3, min: 0.2, max: 3, step: 0.1 },       // secondi che il magazziniere impiega a prendere il pezzo finito e alzarlo sopra la testa
  hairColours: { value: 1, min: 0, max: 1, step: 1 },          // 1: gli operatori hanno colori di capelli diversi tra loro (biondo, ramato, grigio, castano, nero), sulle stesse immagini e animazioni
  walkStride: { value: 0.8, min: 0.4, max: 1.6, step: 0.05 },  // strada percorsa in un passo completo (8 fotogrammi), in altezze della persona: le gambe seguono il terreno, non il tempo
  walkTurnK: { value: 0.3, min: 0, max: 0.9, step: 0.05 },     // quanto deve cambiare la direzione prima che una persona si giri (evita lo scatto avanti-indietro tra vista davanti e di spalle)
  walkFps: { value: 9, min: 4, max: 16, step: 1 },          // velocità dei fotogrammi della camminata
  idleSpeed: { value: 1.2, min: 0.3, max: 3, step: 0.1 }, // celle al secondo di chi non ha una macchina e passeggia
  idleWaitMin: { value: 3, min: 0, max: 20, step: 1 }, // secondi fermo tra una passeggiata e l'altra
  idleWaitMax: { value: 9, min: 1, max: 40, step: 1 },
  walkAnim: { value: 1, min: 0, max: 1, step: 1 },           // camminata con le gambe che si muovono (1) o dondolio (0)
  walkSwing: { value: 0.32, min: 0.05, max: 0.7, step: 0.01 }, // quanto oscillano le gambe a ogni passo
  walkHip: { value: 0.44, min: 0.3, max: 0.6, step: 0.01 },   // altezza dei fianchi rispetto al personaggio
  texInside: { value: 0.75, min: 0.25, max: 3, step: 0.05 },   // scala delle texture del terreno intorno alla fabbrica rispetto alla città         // caselle coperte da una ripetizione di pavimento e prato
  pixelInside: { value: 1, min: 1, max: 5, step: 1 },        // grandezza del pixel dentro la fabbrica (1 = nitido)
  pixelTown: { value: 2, min: 1, max: 5, step: 1 },          // grandezza del pixel nella vista della città
  townCamMargin: { value: 3, min: 0, max: 40, step: 1 },     // in città la telecamera sta fissa sulle fabbriche: margine (celle) intorno alle cinque sedi, si zooma solo lì
  townZoomMin: { value: 0.5, min: 0.2, max: 1, step: 0.05 }, townZoomMax: { value: 2.4, min: 1, max: 4, step: 0.1 },
  townZoom: { value: 1.1, min: 0.3, max: 3, step: 0.05 },    // zoom quando esci dalla fabbrica
  nightDark: { value: 0.4, min: 0, max: 0.8, step: 0.05 },    // quanto si scurisce di notte
  // ---- Calendario, velocità e imprevisti ----
  speedMid: { value: 3, min: 1, max: 20, step: 1 },          // velocità del secondo pulsante
  speedFast: { value: 8, min: 1, max: 40, step: 1 },         // velocità del terzo pulsante
  breakBase: { value: 0.003, min: 0, max: 0.2, step: 0.001 }, // probabilità ogni ora di lavoro che una macchina si guasti (a x1, nuova)
  breakFastMult: { value: 3, min: 1, max: 10, step: 0.5 },    // quanto aumentano i guasti col tempo veloce (alla velocità più alta)
  ageRef: { value: 60, min: 5, max: 400, step: 5 },          // giorni dopo cui una macchina si guasta il doppio
  maxAge: { value: 120, min: 10, max: 1000, step: 5 },        // giorni dopo cui una macchina è troppo vecchia e va sostituita
  replaceCost: { value: 0.6, min: 0, max: 2, step: 0.05 },    // quota del prezzo per sostituire una macchina vecchia
  // ---- Magazzino e ufficio ----
  barsStart: { value: 40, min: 0, max: 500, step: 5 },        // barre in magazzino all'inizio
  barCost: { value: 1, min: 0, max: 100, step: 1 },           // monete per barra ordinata
  barsPerCell: { value: 20, min: 1, max: 100, step: 1 },      // barre che stanno in una cella della zona magazzino
  deliveryHours: { value: 2, min: 0, max: 24, step: 0.5 },    // ore di gioco perché arrivi un ordine
  storeBase: { value: 30, min: 0, max: 500, step: 5 },        // pezzi finiti che il magazzino tiene da parte nella prima sede
  storePerStage: { value: 30, min: 0, max: 500, step: 5 },    // in più per ogni sede successiva
  dialGrace: { value: 0.03, min: 0, max: 0.2, step: 0.01 },  // tolleranza ai bordi della zona verde dei manometri
  unloadTime: { value: 3.5, min: 0.5, max: 15, step: 0.5 }, // secondi reali che il camion impiega a scaricare
  autoBelow: { value: 0.25, min: 0, max: 0.9, step: 0.05 },   // il riordino automatico scatta sotto questa quota del magazzino
  annex0W: { value: 2, min: 1, max: 6, step: 1 }, officeW0: { value: 2, min: 1, max: 8, step: 1 }, office0H: { value: 1, min: 1, max: 6, step: 1 }, // per sede: colonne dell'ala magazzino a destra; larghezza e profondità dell'ufficio staccato davanti
  annex1W: { value: 3, min: 1, max: 6, step: 1 }, officeW1: { value: 3, min: 1, max: 8, step: 1 }, office1H: { value: 1, min: 1, max: 6, step: 1 },
  annex2W: { value: 3, min: 1, max: 6, step: 1 }, officeW2: { value: 3, min: 1, max: 8, step: 1 }, office2H: { value: 2, min: 1, max: 6, step: 1 },
  annex3W: { value: 4, min: 1, max: 6, step: 1 }, officeW3: { value: 4, min: 1, max: 8, step: 1 }, office3H: { value: 2, min: 1, max: 6, step: 1 },
  annex4W: { value: 4, min: 1, max: 6, step: 1 }, officeW4: { value: 5, min: 1, max: 8, step: 1 }, office4H: { value: 2, min: 1, max: 6, step: 1 },
  build1Days: { value: 8, min: 0, max: 200, step: 1 },        // giorni di cantiere della sede del capitolo 2
  build2Days: { value: 14, min: 0, max: 200, step: 1 },
  build3Days: { value: 20, min: 0, max: 200, step: 1 },
  build4Days: { value: 28, min: 0, max: 200, step: 1 },
  workers: { value: 1, min: 0, max: 8, step: 1 },            // muratori che costruiscono le macchine, per capannone
};
