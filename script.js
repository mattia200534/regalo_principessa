
/* DATA DELLA RELAZIONE */
const dataInizio = new Date(2022, 11, 23);

/* DATA SBLOCCO ANNIVERSARIO */
const dataAnniversario = new Date(2026, 11, 23, 0, 0, 0);

/* CONTATORE GIORNI INSIEME */
function aggiornaContatore() {

    const elementoGiorni = document.getElementById("days");

    // Se il contatore non esiste nella pagina, non fare nulla
    if (!elementoGiorni) return;

    const oggi = new Date();

    const inizio = Date.UTC(
        dataInizio.getFullYear(),
        dataInizio.getMonth(),
        dataInizio.getDate()
    );

    const attuale = Date.UTC(
        oggi.getFullYear(),
        oggi.getMonth(),
        oggi.getDate()
    );

    const giorni = Math.floor((attuale - inizio) / 86400000);

    elementoGiorni.textContent = giorni.toLocaleString("it-IT");
}


/* BLOCCO E CONTO ALLA ROVESCIA */
function controllaAnniversario() {

    const blocco = document.getElementById("anniversary-lock");
    const pulsante = document.getElementById("anniversary-button");

    if (!blocco || !pulsante) return;

    const oggi = new Date();
    const differenza = dataAnniversario - oggi;

    if (differenza <= 0) {
        blocco.style.display = "none";
        pulsante.classList.remove("locked-button");
        return;
    }

    blocco.style.display = "block";
    pulsante.classList.add("locked-button");

    const giorni = Math.floor(differenza / 86400000);
    const ore = Math.floor((differenza % 86400000) / 3600000);
    const minuti = Math.floor((differenza % 3600000) / 60000);

    const giorniElement = document.getElementById("count-days");
    const oreElement = document.getElementById("count-hours");
    const minutiElement = document.getElementById("count-minutes");

    if (giorniElement) giorniElement.textContent = giorni;
    if (oreElement) oreElement.textContent = ore;
    if (minutiElement) minutiElement.textContent = minuti;
}


/* AVVIO */
aggiornaContatore();

controllaAnniversario();

setInterval(controllaAnniversario, 1000);


/* PROTEZIONE PAGINA ANNIVERSARIO */
if (window.location.pathname.endsWith("anniversario.html")) {

    if (new Date() < dataAnniversario) {

        window.location.replace("index.html");

    }

}


// ================================
// INTERAZIONI PAGINA COMPLEANNO
// ================================

// Apertura della lettera
const openLetterButton = document.getElementById("openLetter");
const loveLetter = document.getElementById("loveLetter");

if (openLetterButton && loveLetter) {
    openLetterButton.addEventListener("click", () => {
        loveLetter.hidden = !loveLetter.hidden;

        openLetterButton.querySelector("span:nth-child(2)").textContent =
            loveLetter.hidden ? "Apri la tua lettera" : "Chiudi la lettera";

        if (!loveLetter.hidden) {
            loveLetter.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }
    });
}

// Riscatto dei coupon



/* ================================
   COUPON - SISTEMA DI RISCATTO
================================ */


function inizializzaCoupon() {

    const coupons = document.querySelectorAll(".coupon-card");

    console.log("Coupon trovati:", coupons.length);

    coupons.forEach(card => {

        const button = card.querySelector(".redeem-btn");
        const id = card.dataset.coupon;

        if (!button || !id) return;

        // Controlla se è già stato riscattato
        if (localStorage.getItem("coupon-" + id) === "true") {
            card.classList.add("redeemed");
            button.textContent = "Già riscattato ♡";
            button.disabled = true;
        }

        button.addEventListener("click", () => {

            if (card.classList.contains("redeemed")) return;

            const conferma = confirm(
                "Vuoi davvero riscattare questo regalo? ♡"
            );

            if (!conferma) return;

            // Salva il riscatto
            localStorage.setItem("coupon-" + id, "true");

            button.textContent = "Già riscattato ♡";
            button.disabled = true;

            // Avvia animazione del coupon
            card.classList.add("redeeming");

            setTimeout(() => {
                card.classList.remove("redeeming");
                card.classList.add("redeemed");
            }, 650);

            // Pioggia di cuoricini
            for (let i = 0; i < 25; i++) {

                const heart = document.createElement("span");

                heart.className = "floating-heart";
                heart.textContent = ["♡", "♥", "💕"][i % 3];

                heart.style.left = Math.random() * 100 + "vw";
                heart.style.top = "75vh";

                document.body.appendChild(heart);

                setTimeout(() => heart.remove(), 2000);
            }
        });
    });
}

// Avvio
inizializzaCoupon();



