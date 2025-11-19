let EditorTeksta = function (divElement){
    if(!divElement.isContentEditable)
        throw "Neispravan DIV, ne posjeduje contenteditable atribut!";
    if(divElement.tagName.toLowerCase() !== "div")   
        throw "Pogresan tip elementa";

    let dajBrojRijeci = function() {
        let U = 0, B = 0, I = 0;

        function jelRijec(str) {
            return /^[A-Za-zÀ-ž0-9]+([-'][A-Za-zÀ-ž0-9]+)*$/.test(str);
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
                                                    
    let dajUloge = function() {                     
        let tekst = divElement.innerText;            
        let linijeTeksta = tekst.split(/\r?\n/).map(linija => linija.trim());    
    
        let uloge = [];
        
        function jelUloga(linija){
            if(!linija) return false;
            if (!/[A-Z]/.test(linija)) return false;    
            return /^[A-Z ]+$/.test(linija);     
        }

        for(let i = 0; i < linijeTeksta.length; i++){
            let linija = linijeTeksta[i];
            if(!jelUloga(linija)) continue;
            let sljedeca = linijeTeksta[i + 1] || "";

            if(sljedeca !== "" && !jelUloga(sljedeca))
                if(!uloge.includes(linija)) uloge.push(linija);
        }

        return uloge;
    }

    let pogresnaUloga = function() {
        let tekst = divElement.innerText;
        let linijeTeksta = tekst.split(/\r?\n/).map(linija => linija.trim());

        let uloge = dajUloge();
    
        function jelUloga(linija){
            if(!linija) return false;
            if (!/[A-Z]/.test(linija)) return false;   
            return /^[A-Z ]+$/.test(linija);   
        }

        let brojPonavljanja = {};
        for(let uloga of uloge) brojPonavljanja[uloga] = 0;

        for(let i = 0; i < linijeTeksta.length; i++){
            let linija = linijeTeksta[i];
            if (!jelUloga(linija)) continue;

            let sljedeca = linijeTeksta[i + 1] || "";
            if (sljedeca !== "" && !jelUloga(sljedeca)) 
                if (brojPonavljanja[linija] !== undefined) brojPonavljanja[linija]++;
        }

        function razlikaSlova(a, b){
            if (a.length !== b.length) return 100; 
            let razlika = 0;
            for (let i = 0; i < a.length; i++) 
                if (a[i] !== b[i]) razlika++;
            
            return razlika;
        }

        function slicno(a, b){
            if (a.length !== b.length) return false;
            let razlika = razlikaSlova(a, b);
            if(a.length > 5) return razlika <= 2;
            return razlika <= 1;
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

        function jelUloga(linija){
            if(!linija) return false;
            if (!/[A-Z]/.test(linija)) return false;   
            return /^[A-Z ]+$/.test(linija);   
        }

        let brojac = 0;
        for(let i = 0; i < linijeTeksta.length; i++){
            let linija = linijeTeksta[i];

            if(linija === uloga && jelUloga(linija)){
                let j = i+1;
                while(j < linijeTeksta.length){
                    let sljedeca = linijeTeksta[j];
                    if(sljedeca === "" || jelUloga(sljedeca)) break;
                    brojac++;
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

        function jelUloga(linija){
            if(!linija) return false;
            if (!/[A-Z]/.test(linija)) return false;   
            return /^[A-Z ]+$/.test(linija);   
        }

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
        let tekst = divElement.innerText;
        let linijeTeksta = tekst.split(/\r?\n/).map(linija => linija.trim());

        function jelUloga(linija){
            if(!linija) return false;
            if (!/[A-Z]/.test(linija)) return false;   
            return /^[A-Z ]+$/.test(linija);   
        }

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
        for (let scena of listaScena) {
            let brojSegmenata = scena.replike.length;

            for (let i = 0; i < brojSegmenata; i++) {
                let segment = scena.replike[i];

                if (segment.length === 0) continue;

                let uloge = [];
                for (let blok of segment) {
                    if (!uloge.includes(blok.role))
                        uloge.push(blok.role);
                }

                rezultat.push({
                    scena: scena.naslov,
                    segment: i + 1,
                    uloge: uloge
                });
            }
        }

        return rezultat;
    }
    
    let formatirajTekst = function(komanda) {
        let opcije = ["bold", "italic", "underline"];
        if (!opcije.includes(komanda)) return false;

        let selection = window.getSelection();
        if (!selection || selection.rangeCount === 0) return false;

        let range = selection.getRangeAt(0);
        if (range.collapsed) return false;

        if (!divElement.contains(range.commonAncestorContainer)) return false;

        let tag = "";
        if (komanda === "bold") tag = "B";
        if (komanda === "italic") tag = "I";
        if (komanda === "underline") tag = "U";

        let extracted = range.cloneContents();
        function istiTagovi(node) {
            if (node.nodeType === Node.ELEMENT_NODE) {
                if (node.tagName === tag) {
                    let frag = document.createDocumentFragment();
                    while(node.firstChild) frag.appendChild(istiTagovi(node.firstChild));
                    return frag;
                }

                let clone = node.cloneNode(false);
                node.childNodes.forEach(c => clone.appendChild(istiTagovi(c)));
                return clone;
            }
            return node.cloneNode(true);
        }

        let tagovi = istiTagovi(extracted);
        let formatirano = document.createElement(tag);
        formatirano.appendChild(tagovi);

        range.deleteContents();
        range.insertNode(formatirano);

        selection.removeAllRanges();
        let newRange = document.createRange();
        newRange.setStartAfter(formatirano);
        newRange.collapse(true);
        selection.addRange(newRange);
        return true;
    };

    return {
        dajBrojRijeci: dajBrojRijeci,
        dajUloge: dajUloge,
        pogresnaUloga: pogresnaUloga,
        brojLinijaTeksta: brojLinijaTeksta,
        scenarijUloge: scenarijUloge,
        grupisiUloge: grupisiUloge,
        formatirajTekst: formatirajTekst
    }
};