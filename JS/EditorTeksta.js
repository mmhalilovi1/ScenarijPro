let EditorTeksta = function (divElement){
    if(!divElement.isContentEditable)
        throw "Neispravan DIV, ne posjeduje contenteditable atribut!";
    if(divElement.tagName.toLowerCase() !== "div")   
        throw "Pogresan tip elementa!";

    let dajBrojRijeci = function() {
        let U = 0, B = 0, I = 0;

        function jelRijec(str) {
            if (!/[A-Za-zÀ-ž]/.test(str)) return false;
            if (/[0-9]/.test(str)) return false;
            return /^[A-Za-zÀ-ž]+([-''][A-Za-zÀ-ž]+)*$/.test(str);
        }

        function analiziraj(node, bold = false, italic = false){
            if (node.nodeType === Node.ELEMENT_NODE){  
                let noviBold = bold;
                let noviItalic = italic;

                if (["B", "STRONG"].includes(node.tagName)) noviBold = true;
                if (["I", "EM"].includes(node.tagName)) noviItalic = true;

                node.childNodes.forEach(element => {
                    analiziraj(element, noviBold, noviItalic);
                });
            } else if (node.nodeType === Node.TEXT_NODE){
                let rijeci = node.textContent.split(/[\s.,!?;:"(){}\[\]]+/).filter(Boolean);

                for(let rijec of rijeci){
                    if(!jelRijec(rijec)) continue;

                    U++;
                    if(bold) B++;
                    if(italic) I++;
                }
            }
        }
        
        analiziraj(divElement);
        return {
            ukupno: U,
            boldiranih: B,
            italic: I
        }
    }
    
    // pomoćna funkcija koja se koristi u više funkcija
    function jelUloga(linija){
        if(!linija) return false;
        if(!/[A-Z]/.test(linija)) return false;    
        return /^[A-Z ]+$/.test(linija);     
    }


    let dajUloge = function() {                     
        let tekst = divElement.innerText;            
        let linijeTeksta = tekst.split(/\r?\n/).map(linija => linija.trim());    
    
        let uloge = [];
        
        function jelSamoNapomena(linija) {
            return /^\([^()]*\)$/.test(linija.trim());
        }   

        for (let i = 0; i < linijeTeksta.length; i++) {
            let linija = linijeTeksta[i];
            if (!jelUloga(linija)) continue;

            let j = i + 1;
            while (j < linijeTeksta.length && linijeTeksta[j].trim() === "") j++;

            if (j >= linijeTeksta.length) continue;

            let sljedeca = linijeTeksta[j];

            if (jelUloga(sljedeca)) continue;

            if (jelSamoNapomena(sljedeca)) {
                j++;
                while (j < linijeTeksta.length && linijeTeksta[j].trim() === "") j++;
                if (j >= linijeTeksta.length) continue;
                let nakonNapomene = linijeTeksta[j];

                if (jelUloga(nakonNapomene)) continue;

                if (!jelSamoNapomena(nakonNapomene) && nakonNapomene !== "") {
                    if (!uloge.includes(linija)) uloge.push(linija);
                }
                continue;
            }

            if (!jelSamoNapomena(sljedeca)) {
                if (!uloge.includes(linija)) uloge.push(linija);
            }
        }

        return uloge;
    }

    let pogresnaUloga = function() {
        let tekst = divElement.innerText;
        let linijeTeksta = tekst.split(/\r?\n/).map(linija => linija.trim());

        let uloge = dajUloge();
    
        let brojPonavljanja = {};
        for(let uloga of uloge) brojPonavljanja[uloga] = 0;

        for(let i = 0; i < linijeTeksta.length; i++){
            let linija = linijeTeksta[i];
            if (!jelUloga(linija)) continue;

            let sljedeca = linijeTeksta[i + 1] || "";
            if (sljedeca !== "" && !jelUloga(sljedeca)) 
                if (brojPonavljanja[linija] !== undefined) brojPonavljanja[linija]++;
        }

        function razlikaSlova(a, b) {
            let i = 0, j = 0;
            let razlika = 0;

            while (i < a.length && j < b.length) {
                if (a[i] !== b[j]) {
                    razlika++;
                    if (a.length > b.length) i++;
                    else if (b.length > a.length) j++;
                    else { i++; j++; }
                } else {
                    i++; j++;
                }
            }
            razlika += Math.abs((a.length - i) - (b.length - j));

            return razlika;
        }

        function slicno(a, b) {
            if (Math.abs(a.length - b.length) > 1) return false;
            let diff = razlikaSlova(a, b);
            if (Math.max(a.length, b.length) > 5) return diff <= 2;
            return diff <= 1;
        }

        let pogresne = [];
        for (let uloga_A of uloge){
            let brojac_A = brojPonavljanja[uloga_A];

            for (let uloga_B of uloge){
                let brojac_B = brojPonavljanja[uloga_B];

                if(!slicno(uloga_A, uloga_B)) continue;
                if(brojac_B >= 4 && (brojac_B - brojac_A) >= 3)
                    if(!pogresne.includes(uloga_A)) pogresne.push(uloga_A);
            }
        }

        return pogresne;
    }

    let brojLinijaTeksta = function(uloga) {
        let tekst = divElement.innerText;
        let linijeTeksta = tekst.split(/\r?\n/).map(linija => linija.trim());

        function jelNapomena(linija) {
            return /^\(.*\)$/.test(linija); 
        }

        let brojac = 0;
        for(let i = 0; i < linijeTeksta.length; i++){
            let linija = linijeTeksta[i];

            if(linija === uloga && jelUloga(linija)){
                let j = i+1;
                while(j < linijeTeksta.length){
                    let sljedeca = linijeTeksta[j];
                    if(sljedeca === "" || jelUloga(sljedeca)) break;
                    if(!jelNapomena(sljedeca)) brojac++;
                    j++;
                }
            }
        }

        return brojac;
    }

    let scenarijUloge = function(uloga) {
        let tekst = divElement.innerText;
        let linijeTeksta = tekst.split(/\r?\n/).map(linija => linija.trim());

        let ulogaUppercase = uloga.toUpperCase();

        function jelNaslovScene(linija){
            if (!linija) return false;
            if (!linija.startsWith("INT.") && !linija.startsWith("EXT.")) return false;
            if (!/[A-Z]/.test(linija)) return false;
            return /^[A-Z0-9 .\-]+$/.test(linija) && / - (DAY|NIGHT|AFTERNOON|EVENING|MORNING)$/.test(linija);
        }

        function jelZagrada(linija){
            return /^\(.*\)$/.test(linija);
        }

        function jelPrazna(linija){
            return linija === "";
        }

        function jelGovor(linija){
            if (jelUloga(linija)) return false;
            if (jelNaslovScene(linija)) return false;
            if (jelZagrada(linija)) return false;
            if (jelPrazna(linija)) return false;
            return true;
        }

        function jelAkcija(linija){
            if (jelUloga(linija)) return false;
            if (jelNaslovScene(linija)) return false;
            if (jelZagrada(linija)) return false;
            if (jelGovor(linija)) return false;
            return !jelPrazna(linija);
        }

        let listaScena = [];
        let trenutnaScena = { naslov: "NO SCENE", replike: [] };
        let trenutniSegment = []; 
        let trenutnaUloga = null;
        let trenutneLinije = [];

        function pushReplika(){
            if(trenutnaUloga && trenutneLinije.length > 0) {
                trenutniSegment.push({
                    role: trenutnaUloga,
                    lines: trenutneLinije.slice()
                });
            }
            trenutnaUloga = null;
            trenutneLinije = [];
        }

        function pushSegment() {
            if (trenutniSegment.length > 0) 
                trenutnaScena.replike.push(trenutniSegment.slice());
            trenutniSegment = [];
        }

        function pushScena() {
            if (trenutnaScena) 
                listaScena.push(JSON.parse(JSON.stringify(trenutnaScena)));
        }

        for (let i = 0; i < linijeTeksta.length; i++) {
            let ln = linijeTeksta[i];

            if (jelNaslovScene(ln)) {
                pushReplika();
                pushSegment();
                pushScena();
                trenutnaScena = { naslov: ln, replike: [] };
                continue;
            }

            if (jelUloga(ln)) {
                pushReplika();
                trenutnaUloga = ln;
                trenutneLinije = [];
                continue;
            }

            if (jelZagrada(ln)) {
                if (trenutnaUloga) 
                    trenutneLinije.push(ln); 
                continue;
            }

            if (jelGovor(ln)) {
                if (trenutnaUloga) 
                    trenutneLinije.push(ln);
                continue;
            }

            if (jelAkcija(ln)) {
                pushReplika();
                pushSegment();
                continue;
            }

            if (jelPrazna(ln)) {
                continue; 
            }
        }

        pushReplika();
        pushSegment();
        pushScena();

        let rezultat = [];
        for (let s of listaScena) {
            for (let seg of s.replike) {

                for (let idx = 0; idx < seg.length; idx++) {
                    let blok = seg[idx];

                    if (blok.role === ulogaUppercase) {
                        let prethodni = null;
                        let sljedeci = null;

                        if (idx > 0) {
                            prethodni = {
                                uloga: seg[idx - 1].role,
                                linije: seg[idx - 1].lines.slice()
                            };
                        }

                        if (idx < seg.length - 1) {
                            sljedeci = {
                                uloga: seg[idx + 1].role,
                                linije: seg[idx + 1].lines.slice()
                            };
                        }

                        rezultat.push({
                            scena: s.naslov,
                            pozicijaUTekstu: idx + 1,
                            prethodni: prethodni,
                            trenutni: {
                                uloga: blok.role,
                                linije: blok.lines.slice()
                            },
                            sljedeci: sljedeci
                        });
                    }
                }
            }
        }

        if (rezultat.length === 0) return "";
        return rezultat;
    }

    let grupisiUloge = function() {
        let tekst = divElement.innerText || "";
        let linije = tekst.split(/\r?\n/);

        function jelPrazan(red) {
            return red.trim() === "";
        }

        function jelZagrada(red) {
            let t = red.trim();
            return /^\(.*\)$/.test(t);
        }

        function jelScena(red) {
            if (!red) return false;
            let t = red.trim();
            if (!t.startsWith("INT.") && !t.startsWith("EXT.")) return false;
            if (!/[A-Z]/.test(t)) return false;
            return /^[A-Z0-9 .\-]+ - (DAY|NIGHT|AFTERNOON|EVENING|MORNING)$/.test(t);
        }

        function jelSvaVelikaSlova(str) {
            if (!str) return false;
            return /[A-Z]/.test(str) && /^[A-Z ]+$/.test(str.trim());
        }

        function jeLiUloga(red, linije, i) {
            if (!red) return false;
            let t = red.trim();
            if (!jelSvaVelikaSlova(t)) return false;

            for (let j = i + 1; j < linije.length; j++) {
                let sljedeci = linije[j];
                if (jelPrazan(sljedeci)) continue;
                if (jelZagrada(sljedeci)) continue;

                let tt = sljedeci.trim();

                if (jelScena(tt)) return false;
                if (jelSvaVelikaSlova(tt)) return false;

                return true; 
            }
            return false;
        }

        function parsiraj() {
            let scene = [];
            let trenutnaScena = null;
            let trenutniSegment = null;
            let trenutniGovor = null;
            let brojacReplici = 0;
            let uGovoru = false;

            for (let i = 0; i < linije.length; i++) {
                let red = linije[i];
                let t = (red || "").trim();

                if (jelScena(t)) {
                    if (trenutniSegment && trenutniSegment.replike.length > 0) {
                        if (trenutnaScena) trenutnaScena.segmenti.push(trenutniSegment);
                    }

                    trenutnaScena = { naslov: t, segmenti: [], linije: [] };
                    scene.push(trenutnaScena);

                    trenutniSegment = null;
                    trenutniGovor = null;
                    brojacReplici = 0;
                    uGovoru = false;
                    continue;
                }

                if (!trenutnaScena) {
                    trenutnaScena = { naslov: "", segmenti: [], linije: [] };
                    scene.push(trenutnaScena);
                }

                trenutnaScena.linije.push(red);

                if (jelPrazan(red)) {
                    trenutniGovor = null;
                    uGovoru = false;
                    continue;
                }

                if (jelZagrada(red)) continue;

                if (jeLiUloga(red, linije, i)) {
                    if (!trenutniSegment) {
                        trenutniSegment = {
                            broj: trenutnaScena.segmenti.length + 1,
                            replike: []
                        };
                    }

                    brojacReplici++;
                    trenutniGovor = {
                        uloga: t,
                        linije: [],
                        pozicija: brojacReplici
                    };

                    trenutniSegment.replike.push(trenutniGovor);
                    uGovoru = true;
                    continue;
                }

                if (uGovoru && trenutniGovor) {
                    trenutniGovor.linije.push(t);
                } else {
                    if (trenutniSegment && trenutniSegment.replike.length > 0) {
                        trenutnaScena.segmenti.push(trenutniSegment);
                        trenutniSegment = null;
                    }
                    trenutniGovor = null;
                    uGovoru = false;
                }
            }

            if (trenutniSegment && trenutniSegment.replike.length > 0) {
                if (trenutnaScena) trenutnaScena.segmenti.push(trenutniSegment);
            }

            return scene;
        }

        let scene = parsiraj();
        let rezultat = [];

        for (let s of scene) {
            for (let seg of s.segmenti) {
                let uloge = [];
                let viđeno = new Set();

                for (let r of seg.replike) {
                    if (!viđeno.has(r.uloga)) {
                        viđeno.add(r.uloga);
                        uloge.push(r.uloga);
                    }
                }

                if (uloge.length > 0) {
                    rezultat.push({
                        scena: s.naslov,
                        segment: seg.broj,
                        uloge: uloge
                    });
                }
            }
        }

        return rezultat;
    };


       
    let formatirajTekst = function(komanda) {
        const opcije = ["bold", "italic", "underline"];
        if (!opcije.includes(komanda)) return false;

        let selection = window.getSelection();
        if (!selection || selection.rangeCount === 0) return false;

        let range = selection.getRangeAt(0);
        if (range.collapsed) return false;
        if (!divElement.contains(range.commonAncestorContainer)) return false;

        document.execCommand(komanda, false, null);
        return true;
    };

    let dajTekst = function () {
        return divElement.innerText || "";
    };

    let ucitajTekst = function (tekst) {
        divElement.innerText = tekst;
    };


    return {
        dajBrojRijeci: dajBrojRijeci,
        dajUloge: dajUloge,
        pogresnaUloga: pogresnaUloga,
        brojLinijaTeksta: brojLinijaTeksta,
        scenarijUloge: scenarijUloge,
        grupisiUloge: grupisiUloge,
        formatirajTekst: formatirajTekst,
        dajTekst: dajTekst,
        ucitajTekst: ucitajTekst
    }
};