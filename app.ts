
export {};

type Kierunek = "prawo" | "lewo";
type Akcja = "karta" | "bezpiecznik" | "napraw" | "wyjdz";
type TypKomunikatu = "info" | "sukces" | "blad" | "system";

const MAKS_ENERGIA: number = 10;

interface StanGry {
  pokoj: number;
  energia: number;
  karta: boolean;
  bezpiecznik: boolean;
  zasilanie: boolean;
  koniec: boolean;
  wygrana: boolean;
}

interface Komunikat {
  tekst: string;
  typ: TypKomunikatu;
}

const stanGry: StanGry = {
  pokoj: 1,
  energia: MAKS_ENERGIA,
  karta: false,
  bezpiecznik: false,
  zasilanie: false,
  koniec: false,
  wygrana: false
};

function element(id: string): HTMLElement {
  const el = document.getElementById(id);

  if (!el) {
    throw new Error("Nie znaleziono elementu: " + id);
  }

  return el;
}

function komunikat(
  tekst: string,
  typ: TypKomunikatu = "info"
): void {

  const log = element("log");

  const wpis = document.createElement("div");

  wpis.className = `log-entry ${typ}`;
  wpis.textContent = tekst;

  log.appendChild(wpis);
  log.scrollTop = log.scrollHeight;
}

function start(): void {
  stanGry.pokoj = 1;
  stanGry.energia = MAKS_ENERGIA;
  stanGry.karta = false;
  stanGry.bezpiecznik = false;
  stanGry.zasilanie = false;
  stanGry.koniec = false;
  stanGry.wygrana = false;

  element("log").innerHTML = "";

  komunikat(
    "UCIECZKA Z SERWEROWNI. Zasilanie awaryjne wystarczy na 10 tur.",
    "system"
  );

  pomoc();
  rozejrzyj();
  aktualizujGUI();
}

function zakonczTure(): void {
  stanGry.energia--;

  komunikat(
    "Pozostała energia: " + stanGry.energia,
    "system"
  );

  if (stanGry.wygrana) {
    komunikat(
      "WYGRANA! Drzwi otwarte. Możesz wrócić do domu.",
      "sukces"
    );
  }
  else if (stanGry.energia <= 0) {
    stanGry.energia = 0;
    stanGry.koniec = true;

    komunikat(
      "PRZEGRANA. Zasilanie awaryjne padło.",
      "blad"
    );
  }

  aktualizujGUI();
}

function nazwaPokoju(numer: number): string {
  switch (numer) {
    case 1:
      return "Recepcja";

    case 2:
      return "Magazyn";

    case 3:
      return "Serwerownia";

    case 4:
      return "Wyjście";

    default:
      return "Nieznane pomieszczenie!";
  }
}

function pomoc(): void {
  komunikat(
    "Dostępne akcje: ruch w lewo, ruch w prawo, karta, bezpiecznik, naprawa, wyjście.",
    "info"
  );

  komunikat(
    "Każdy ruch i poprawna akcja kosztują 1 energię. Opisy, mapa i status są bezpłatne.",
    "info"
  );

  komunikat(
    "Gdy energia wyniesie zero, przegrywasz.",
    "system"
  );
}

function status(): void {
  komunikat("Pokój: " + stanGry.pokoj);
  komunikat("Energia: " + stanGry.energia + " z 10");

  if (stanGry.karta && stanGry.bezpiecznik) {
    komunikat("Przedmioty: Karta i Bezpiecznik");
  }
  else if (stanGry.karta) {
    komunikat("Przedmioty: Karta");
  }
  else if (stanGry.bezpiecznik) {
    komunikat("Przedmioty: Bezpiecznik");
  }
  else {
    komunikat("Przedmioty: Brak");
  }

  komunikat(
    "Zasilanie: " + (stanGry.zasilanie ? "Włączone" : "Wyłączone")
  );

  komunikat(
    "Karta: " + (stanGry.karta ? "Posiadasz" : "Brak")
  );
}

function mapa(): void {
  for (let i = 1; i <= 4; i++) {
    if (i === stanGry.pokoj) {
      komunikat(
        `${i} ${nazwaPokoju(i)} <- Jesteś tutaj`
      );
    }
    else {
      komunikat(`${i} ${nazwaPokoju(i)}`);
    }
  }
}

function rozejrzyj(): void {
  switch (stanGry.pokoj) {
    case 1:
      if (!stanGry.karta) {
        komunikat("Karta leży na biurku!");
      }
      else {
        komunikat("Recepcja świeci pustkami.");
      }
      break;

    case 2:
      if (!stanGry.bezpiecznik && !stanGry.zasilanie) {
        komunikat("Na półce leży przykurzony bezpiecznik.");
      }
      else {
        komunikat("W magazynie widzisz tylko stare kable i komputery.");
      }
      break;

    case 3:
      if (stanGry.zasilanie) {
        komunikat("Zasilanie przywrócone! Już niedługo się wydostaniesz.");
      }
      else {
        komunikat("Zasilanie nadal nie działa.");
      }
      break;

    case 4:
      komunikat("Do wyjścia potrzebujesz karty i działającego zasilania.");
      break;
  }

  aktualizujGUI();
}

function idz(kierunek: Kierunek): void {
  if (stanGry.koniec) {
    komunikat("Gra zakończona.", "blad");
    return;
  }

  let nastepnyPokoj: number = stanGry.pokoj;

  switch (kierunek) {
    case "prawo":
      nastepnyPokoj++;
      break;

    case "lewo":
      nastepnyPokoj--;
      break;
  }

  if (nastepnyPokoj < 1 || nastepnyPokoj > 4) {
    komunikat("Nie możesz przejść dalej. Tutaj jest ściana.");
    return;
  }

  stanGry.pokoj = nastepnyPokoj;

  komunikat(
    "Przechodzisz do: " + nazwaPokoju(stanGry.pokoj),
    "system"
  );

  rozejrzyj();
  zakonczTure();
}

function akcja(co: Akcja): void {
  if (stanGry.koniec) {
    komunikat("Gra zakończona.", "blad");
    return;
  }

  switch (co) {

    case "karta":

      if (stanGry.pokoj !== 1 || stanGry.karta) {
        komunikat("Tutaj nie ma karty do zabrania.", "blad");
        return;
      }

      stanGry.karta = true;

      komunikat("Zabierasz kartę.", "sukces");
      break;

    case "bezpiecznik":

      if (
        stanGry.pokoj !== 2 ||
        stanGry.bezpiecznik ||
        stanGry.zasilanie
      ) {
        komunikat("Tutaj nie ma bezpiecznika do zabrania.", "blad");
        return;
      }

      stanGry.bezpiecznik = true;

      komunikat("Zabierasz bezpiecznik.", "sukces");
      break;

    case "napraw":

      if (
        stanGry.pokoj !== 3 ||
        !stanGry.bezpiecznik ||
        stanGry.zasilanie
      ) {
        komunikat(
          `Nie można wykonać zadania${
            stanGry.zasilanie
              ? " - zasilanie działa"
              : !stanGry.bezpiecznik
                ? " - nie masz bezpiecznika"
                : " - nie jesteś w serwerowni"
          }`,
          "blad"
        );
        return;
      }

      komunikat("Naprawa wykonana.", "sukces");

      stanGry.bezpiecznik = false;
      stanGry.zasilanie = true;

      break;

    case "wyjdz":

      if (
        stanGry.pokoj !== 4 ||
        !stanGry.karta ||
        !stanGry.zasilanie
      ) {
        komunikat(
          `Nie można wyjść${
            !stanGry.karta
              ? " - nie masz karty"
              : !stanGry.zasilanie
                ? " - zasilanie nie działa"
                : " - nie jesteś przy wyjściu"
          }`,
          "blad"
        );
        return;
      }

      stanGry.wygrana = true;

      break;
  }

  zakonczTure();
}

function aktualizujGUI(): void {

  element("energia").textContent =
    `${stanGry.energia} / ${MAKS_ENERGIA}`;

  const pasek = element("energy-fill");

  pasek.style.width =
    `${stanGry.energia / MAKS_ENERGIA * 100}%`;

  element("pokoj").textContent =
    nazwaPokoju(stanGry.pokoj);

  const przedmioty: string[] = [];

  if (stanGry.karta) {
    przedmioty.push("Karta dostępu");
  }

  if (stanGry.bezpiecznik) {
    przedmioty.push("Bezpiecznik");
  }

  element("ekwipunek").textContent =
    przedmioty.length > 0
      ? przedmioty.join(", ")
      : "Brak przedmiotów";
      
  element("zasilanie").textContent =
    "Zasilanie: " +
    (stanGry.zasilanie ? "Włączone" : "Wyłączone");

  element("opis").textContent = opisAktualnegoPokoju();

  const mapaHTML = element("mapa");
  mapaHTML.innerHTML = "";

  for (let i = 1; i <= 4; i++) {
    const pokojHTML = document.createElement("div");

    pokojHTML.className =
      i === stanGry.pokoj ? "room active" : "room";

    pokojHTML.textContent =
      `${i}. ${nazwaPokoju(i)}`;

    mapaHTML.appendChild(pokojHTML);
  }

  const przyciski: string[] = [
    "lewo",
    "prawo",
    "karta",
    "bezpiecznik",
    "napraw",
    "wyjdz"
  ];

  for (const id of przyciski) {
    (element(id) as HTMLButtonElement).disabled =
      stanGry.koniec;
  }
}

function opisAktualnegoPokoju(): string {
  switch (stanGry.pokoj) {
    case 1:
      return stanGry.karta
        ? "Recepcja świeci pustkami."
        : "Karta leży na biurku.";

    case 2:
      return !stanGry.bezpiecznik && !stanGry.zasilanie
        ? "Na półce znajduje się bezpiecznik."
        : "Widzisz stare kable i komputery.";

    case 3:
      return stanGry.zasilanie
        ? "Zasilanie zostało przywrócone."
        : "Serwerownia jest pozbawiona zasilania.";

    case 4:
      return "Do otwarcia drzwi potrzebujesz karty i zasilania.";

    default:
      return "Nieznane pomieszczenie.";
  }
}

element("lewo").addEventListener("click", () => {
  idz("lewo");
});

element("prawo").addEventListener("click", () => {
  idz("prawo");
});

element("karta").addEventListener("click", () => {
  akcja("karta");
});

element("bezpiecznik").addEventListener("click", () => {
  akcja("bezpiecznik");
});

element("napraw").addEventListener("click", () => {
  akcja("napraw");
});

element("wyjdz").addEventListener("click", () => {
  akcja("wyjdz");
});

element("restart").addEventListener("click", start);

start();
