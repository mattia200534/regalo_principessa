/* IL MUSEO DI NOI — contenuti e interazioni dell'anniversario.
   Modifica le domande, le risposte e i testi in questo file: non serve cambiare la struttura HTML. */
(() => {
    'use strict';

    // PERSONALIZZA QUI GLI ENIGMI. Le risposte non distinguono maiuscole/minuscole.
    // Per più risposte valide, inserisci più elementi nell'array answers.
    const clues = [
        {
            type: 'INDIZIO N. 01 · ARCHIVIO',
            title: 'La data del primo capitolo',
            text: 'Ogni storia ha un inizio. Cerca il giorno in cui la nostra è diventata ufficiale: quale data è scritta sul primo capitolo?',
            visual: 'Il giorno in cui tutto è cominciato...',
            answers: ['23/12/2022', '23 12 2022', '23 dicembre 2022', '23122022'],
            digit: '2',
            success: 'Il primo frammento è tuo. Ogni grande storia comincia da qualche parte.'
        },
        {
            type: 'INDIZIO N. 02 · IDENTITÀ SEGRETA',
            title: 'Il nome in codice',
            text: 'Una detective, una mente curiosa e un nome che ormai conosci bene. Qual è il soprannome che ti ho dato?',
            visual: 'Una giovane detective... 🕵️‍♀️',
            answers: ['enola holmes', 'enola'],
            digit: '3',
            success: 'Identità confermata. La nostra detective ha trovato il secondo frammento.'
        },
        {
            type: 'INDIZIO N. 03 · RAPPORTO DI MISSIONE',
            title: 'La fuga da San Lorenzo',
            text: 'Una notte, un ritorno e un mezzo di trasporto trovato in qualche modo. Come si chiamava il mezzo che ci ha riportati indietro?',
            visual: '▰  ▰  ▰  ?  ▰',
            answers: ['navetta', 'la navetta', 'navetta scroccata', 'navetta scroccata di san lorenzo'],
            digit: '7',
            success: 'Caso San Lorenzo archiviato. Non dimenticheremo facilmente quella missione.'
        },
        {
            type: 'INDIZIO N. 04 · DESTINAZIONE SEGRETA',
            title: 'Una meta da raggiungere',
            text: 'Tra le pagine del nostro futuro c’è un viaggio che sogniamo di fare. Quale Paese è nascosto in questo indizio?',
            visual: 'Una destinazione europea ci aspetta... ✈',
            answers: ['francia', 'la francia'],
            digit: '1',
            success: 'Coordinate trovate. Il quarto frammento è al sicuro.'
        },
        {
            type: 'INDIZIO N. 05 · IL PRIMO RICORDO',
            title: 'Un giro speciale',
            text: 'Cerca nella memoria una delle nostre prime esperienze da coppia: eravamo sospesi in alto, con il mondo sotto di noi. Su cosa siamo saliti?',
            visual: '◯  ↑  ◯',
            answers: ['ruota panoramica', 'la ruota panoramica', 'ruota'],
            digit: '9',
            success: 'Ultimo frammento recuperato. La cassaforte può finalmente essere aperta.'
        }
    ];
    const capsuleLetters = {
        past: { eyebrow: 'LETTERA 01 · IL PASSATO', title: 'Quando tutto è cominciato', text: 'Quando abbiamo iniziato questa storia non potevo sapere esattamente cosa sarebbe successo. Sapevo solo che stare con te mi faceva stare bene e che avevo voglia di scoprire dove ci avrebbe portati tutto questo. Ripensandoci oggi, sono felice che sia andato tutto così, non potevo desiderare altro ' },
        present: { eyebrow: 'LETTERA 02 · IL PRESENTE', title: 'Quello che sei per me', text: 'Oggi sei la persona con cui voglio condividere le cose importanti e quelle che possono sembrare insignificanti. Sei una presenza, una complice, una certezza nei giorni belli e in quelli complicati. Voglio continuare a sceglierti, ascoltarti, farti ridere e costruire ricordi al tuo fianco.' },
        future: { eyebrow: 'LETTERA 03 · IL FUTURO', title: 'Quello che sogno per noi', text: 'Non so quali posti visiteremo, quali obiettivi raggiungeremo o quante nuove abitudini inventeremo. Mi auguro soltanto che ci siano ancora tante prime volte, tante risate e tante fotografie da aggiungere a questo museo. Non desidero una storia perfetta: desidero una storia con la ragazza perfetta e nessuno è o sarà mai meglio di te .' }
    };

    const $ = (id) => document.getElementById(id);
    const normalize = (value) => value.toLocaleLowerCase('it-IT').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[.,!?;:'’“”"\-]/g, ' ').replace(/\s+/g, ' ').trim();
    let currentClue = 0;
    const foundDigits = [];

    // Schede dei motivi: mostra/nasconde la descrizione al tocco.
    document.querySelectorAll('.reason-card').forEach(card => {
        card.addEventListener('click', () => {
            const isOpen = card.classList.contains('open');
            card.classList.toggle('open', !isOpen);
            card.setAttribute('aria-expanded', String(!isOpen));
        });
    });

    // Caccia al tesoro.
    function renderClue() {
        const clue = clues[currentClue];
        $('huntProgressText').textContent = `INDIZIO ${currentClue + 1} DI ${clues.length}`;
        $('huntProgressBar').style.width = `${((currentClue + 1) / clues.length) * 100}%`;
        $('clueType').textContent = clue.type;
        $('clueTitle').textContent = clue.title;
        $('clueText').textContent = clue.text;
        $('clueVisual').textContent = clue.visual;
        $('clueAnswer').value = '';
        $('clueFeedback').textContent = '';
        $('clueAnswer').focus();
        document.querySelectorAll('.fragment-slots i').forEach((slot, index) => { slot.textContent = foundDigits[index] || '?'; });
    }

    // ========================================
    // CONTATORE DINAMICO DEI GIORNI INSIEME
    // ========================================

    function aggiornaGiorniInsieme() {
        const dataInizio = new Date(2022, 11, 23);
        const oggi = new Date();

        // Ignora le ore e considera soltanto le date
        dataInizio.setHours(0, 0, 0, 0);
        oggi.setHours(0, 0, 0, 0);

        const differenza = oggi - dataInizio;
        const giorni = Math.floor(differenza / (1000 * 60 * 60 * 24));

        const contatore = document.getElementById("daysTogether");

        if (contatore) {
            contatore.textContent = giorni.toLocaleString("it-IT");
        }
    }

    // Aggiorna il contatore quando si apre la pagina
    aggiornaGiorniInsieme();

    $('startHunt').addEventListener('click', () => {
        $('startHunt').classList.add('hidden');
        $('huntGame').classList.remove('hidden');
        renderClue();
        $('huntGame').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    $('clueForm').addEventListener('submit', (event) => {
        event.preventDefault();
        const answer = normalize($('clueAnswer').value);
        const clue = clues[currentClue];
        const valid = clue.answers.some(candidate => normalize(candidate) === answer);

        if (!valid) {
            $('clueFeedback').textContent = 'Non è la soluzione giusta. Osserva di nuovo l’indizio e riprova.';
            $('clueAnswer').focus();
            return;
        }

        foundDigits[currentClue] = clue.digit;
        $('clueFeedback').textContent = clue.success;
        document.querySelectorAll('.fragment-slots i').forEach((slot, index) => { slot.textContent = foundDigits[index] || '?'; });

        const submit = $('clueForm').querySelector('button');
        submit.disabled = true;
        submit.style.opacity = '.55';

        window.setTimeout(() => {
            currentClue++;

            if (currentClue < clues.length) {
                submit.disabled = false;
                submit.style.opacity = '1';
                renderClue();
            } else {
                $('huntGame').classList.add('hidden');
                $('safeBox').classList.remove('hidden');
                $('finalCode').textContent = foundDigits.join(' · ');
                $('safeBox').scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }, 1050);
    });

    $('openLetter').addEventListener('click', () => {
        $('treasureLetter').classList.remove('hidden');
        $('openLetter').textContent = 'LETTERA APERTA ♥';
        $('openLetter').disabled = true;
        $('treasureLetter').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    // Wrapped: otto schermate navigabili.
    const slides = [...document.querySelectorAll('.wrapped-slide')];
    const dots = [...document.querySelectorAll('#wrappedDots i')];
    let slideIndex = 0;

    function showSlide(index) {
        slideIndex = (index + slides.length) % slides.length;
        slides.forEach((slide, i) => slide.classList.toggle('active', i === slideIndex));
        dots.forEach((dot, i) => dot.classList.toggle('selected', i === slideIndex));
        $('wrappedCounter').textContent = `${String(slideIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    }

    $('wrappedPrev').addEventListener('click', () => showSlide(slideIndex - 1));
    $('wrappedNext').addEventListener('click', () => showSlide(slideIndex + 1));
    dots.forEach((dot, i) => dot.addEventListener('click', () => showSlide(i)));

    // Capsula del tempo.
    document.querySelectorAll('.capsule-letter').forEach(button => {
        button.addEventListener('click', () => {
            const letter = capsuleLetters[button.dataset.letter];
            $('capsuleEyebrow').textContent = letter.eyebrow;
            $('capsuleTitle').textContent = letter.title;
            $('capsuleText').textContent = letter.text;
            $('capsuleReading').classList.remove('hidden');
            $('capsuleReading').scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
    });

    $('closeCapsule').addEventListener('click', () => $('capsuleReading').classList.add('hidden'));

    $('futurePreview').addEventListener('click', () => {
        $('futurePreviewText').classList.toggle('hidden');
        $('futurePreview').textContent = $('futurePreviewText').classList.contains('hidden') ? 'Leggi il messaggio sulla busta ↗' : 'Nascondi il messaggio ↑';
    });

    // Piccola finestra informativa per il pulsante audio.
    $('ambientToggle').addEventListener('click', () => {
        const modal = $('museumModal');
        $('modalTitle').textContent = 'Una colonna sonora tutta nostra';
        $('modalText').textContent = 'Se vuoi aggiungere musica, inserisci un file audio tuo nella cartella images/anniversario e collega qui un elemento audio. Ho lasciato il pulsante senza riproduzione automatica per rispettare la scelta di chi visita il museo.';
        modal.classList.remove('hidden');
    });

    $('modalClose').addEventListener('click', () => $('museumModal').classList.add('hidden'));
    $('museumModal').addEventListener('click', event => {
        if (event.target === $('museumModal')) $('museumModal').classList.add('hidden');
    });

    // Aggiorna la dicitura della capsula senza sbloccarla in anticipo.
    const unlockDate = new Date('2030-12-23T00:00:00');
    const now = new Date();

    if (now >= unlockDate) {
        $('futureCountdown').textContent = '23 · 12 · 2030 — È ARRIVATO IL MOMENTO';
        $('futurePreview').textContent = 'La lettera è pronta: il momento è arrivato.';
        $('futurePreviewText').classList.remove('hidden');
        $('futurePreview').disabled = true;
        $('futurePreview').style.opacity = '.6';
        $('futurePreview').textContent = 'MESSAGGIO DEL FUTURO';
    }
})();