# ScenarijPro

**ScenarijPro** je web aplikacija za pisanje i kolaborativno uređivanje filmskih scenarija. Projekat je razvijan kroz četiri faze u okviru predmeta **Web tehnologije** na Elektrotehničkom fakultetu u Sarajevu. Svaka nova faza nadograđuje prethodnu i uvodi nove funkcionalnosti, od statičkog interfejsa do kompletnog backend sistema sa verzionisanjem i bazom podataka.

---

## 🎯 Cilj projekta

Cilj aplikacije je omogućiti:
- pisanje scenarija u standardizovanom filmskom formatu,
- pregled i organizaciju više scenarija,
- analizu strukture scenarija (scene, uloge, dijalozi),
- kolaborativno uređivanje uz sprječavanje konflikata,
- praćenje historije izmjena i vraćanje scenarija na ranija stanja.

---

## 🧩 Razvoj projekta po fazama

### Faza 1 – Statički frontend
U prvoj fazi implementiran je kompletan **statički korisnički interfejs** aplikacije korištenjem HTML5 i CSS3:
- stranica za pregled svih scenarija,
- stranica za pisanje scenarija,
- stranica za uređivanje korisničkog profila.

Fokus je bio na layoutu, responzivnosti, strukturi stranica i vizuelnoj konzistentnosti aplikacije.

---

### Faza 2 – Logika editora i analiza teksta
Druga faza uvodi **JavaScript modul za obradu i analizu teksta scenarija** (`EditorTeksta.js`), koji omogućava:
- prebrojavanje riječi i detekciju formatiranja (bold, italic),
- prepoznavanje i analizu uloga,
- detekciju potencijalno pogrešno napisanih imena likova,
- analizu dijaloga po scenama i segmentima,
- grupisanje uloga po dijalozima,
- primjenu formatiranja nad selektovanim tekstom.

Ova faza daje editoru funkcionalnost specifičnu za rad sa filmskim scenarijima.

---

### Faza 3 – Backend API i kolaborativno uređivanje
U trećoj fazi razvijen je **backend servis** koristeći **Node.js i Express**:
- REST API za kreiranje, dohvat i uređivanje scenarija,
- uređivanje linija teksta uz automatsko prelamanje,
- mehanizam zaključavanja (locking) linija i imena likova,
- bilježenje svih izmjena kroz delta zapise,
- asinhrona komunikacija sa frontendom putem AJAX-a.

Podaci su pohranjeni u JSON datotekama, a sistem je dizajniran za istovremeni rad više korisnika.

---

### Faza 4 – Baza podataka i verzionisanje
Završna faza zamjenjuje datotečni sistem **relacionom MySQL bazom podataka** uz korištenje **Sequelize ORM-a**:
- trajno čuvanje scenarija, linija, delti i checkpointa,
- implementacija sistema verzionisanja (checkpoints),
- rekonstrukcija scenarija za bilo koji trenutak u prošlosti,
- očuvanje kompletne funkcionalnosti iz prethodne spirale.

Ovom fazom aplikacija dobija karakteristike ozbiljnog kolaborativnog sistema sa historijom izmjena.

---

## ✅ Zaključak

ScenarijPro je cjelovita web aplikacija koja demonstrira razvoj modernog web sistema kroz više faza — od dizajna korisničkog interfejsa, preko napredne obrade teksta, do kolaborativnog backend sistema sa verzionisanjem i bazom podataka.
