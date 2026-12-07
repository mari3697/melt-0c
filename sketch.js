let markers = [];
let activeSelectedMarker = null;
let showInfoModal = false;
let activeRelazioneTab = 0; 
let selectedClimatePoint = null;
let currentTimelineYear = 2026;
let isPlayingTimeline = false;
let timelineTimer = null;
let zoom = 1.35;
let targetZoom = 1.35;
let offsetX = 0;
let offsetY = 0;
let targetOffsetX = 0;
let targetOffsetY = 0;
let isDragging = false;
let startDragX = 0;
let startDragY = 0;
let clickStartTime = 0;
let worldGeoJSON = null;
let gameState = 'intro'; 
let briefingStep = 0;
let briefingStepAlpha = 0;
let countdownStartMillis = 0;
let transitionProgress = 0; 
let isDraggingSlider = false;

let activeHudTab = 0;
let hudRevealTimer = 0;

const briefingSteps = [
    {
        tag: "01 · La soglia",
        title: "Un limite invisibile",
        body: "Esiste una soglia termica oltre la quale gli equilibri del pianeta smettono di autoregolarsi."
    },
    {
        tag: "02 · Il tempo residuo",
        title: "Ciò che resta prima dell'irreversibilità",
        body: "Il conto alla rovescia che stai per vedere misura il tempo che separa il sistema Terra dal superamento definitivo di +1.5°C."
    },
    {
        tag: "03 · La traccia",
        title: "Oltre il punto di non ritorno",
        body: "Superato quel margine, i ghiacci, gli ecosistemi e gli stessi confini geografici iniziano a dissolversi."
    }
];

const relazioneSections = [
    {
        tab: "01 · Concept",
        subtitle: "Poetica della dissoluzione",
        paragraphs: [
            "MELT . 0°C è un atlante interattivo che indaga il rapporto tra misurazione scientifica e percezione sensibile della crisi climatica nell'epoca dell'Antropocene.",
            "Il punto di svolta narrativo è fissato al 2030, orizzonte critico per il superamento della soglia di +1.5°C stabilita dall'Accordo di Parigi: oltre questo limite, i territori interrogati subiscono una progressiva erosione morfologica e cromatica, perdendo la nitidezza dei propri confini geografici.",
            "L'opera trasforma così un archivio telemetrico in un dispositivo di memoria visiva, dove il dato non resta astratto ma corrode fisicamente la rappresentazione del mondo."
        ]
    },
    {
        tab: "02 · Dati",
        subtitle: "Modello parametrico e proiezioni",
        paragraphs: [
            "L'architettura informativa traduce in telemetria interattiva gli indicatori quantitativi legati all'evoluzione climatica globale e locale.",
            "I parametri dell'HUD (anomalia termica, amplificazione polare, innalzamento del livello marino, contrazione glaciale ed erosione della biodiversità) sono modellati sulle proiezioni di riferimento NASA GISS, IPCC AR6 e NOAA sull'arco temporale 1900–2050.",
            "Selezionando un punto qualsiasi del planisfero o uno dei sei osservatori critici, il modello ricalcola in tempo reale l'impatto termico ed ecosistemico in funzione della latitudine e dell'anno selezionato."
        ]
    },
    {
        tab: "03 · Design",
        subtitle: "Gerarchia tipografica e sistema cromatico",
        paragraphs: [
            "La regia visiva adotta una palette notturna ad alto contrasto che evolve gradualmente dal blu abissale (equilibrio pre-industriale) al cremisi (stress sistemico), accompagnata da una scala termica ciano → ambra → rosso.",
            "Sul piano tipografico, il dialogo tra un carattere serif editoriale (Georgia, riservato ai toponimi, ai bio-indicatori e alla scansione storica) e un sistema lineare/monospace (per coordinate, scale e telemetria) separa la dimensione narrativa da quella analitica.",
            "Per evitare il sovraccarico cognitivo, il pannello telemetrico utilizza una divulgazione progressiva a schede con comparsa sequenziale."
        ]
    },
    {
        tab: "04 · Crediti",
        subtitle: "Crediti",
        paragraphs: [
            "Realizzato da Marina Martino, secondo anno biennio di Graphic Design — corso Tecniche dei nuovi media integrati, prof. Antonio Belluscio."
        ]
    }
];

let countryName = "Nessun territorio";
let regionName = "In attesa di coordinate";
let poeticLoss = "";
let keystoneSpecies = "";
let climateStatusLabel = "In attesa di rilevazione";
let localAnomaly = 0;
let displayedAnomaly = 0;     
let previousAnomaly = null;    
let anomalyDelta = 0;         
let anomalyHighlight = 0;     
let seaLevelRiseCm = 0;
let iceLossPercent = 0;
let endangeredSpecies = 0; 
let currentRiskPercentage = 0; 
let lostTrees = 0;                 
let currentDeforestPercentage = 0; 
let currentLatDisplay = "0.00° N";
let currentLonDisplay = "0.00° E";
let exhibitionMode = false;
let captureFlashAlpha = 0;
let introParticles = [];
let climateParticles = [];
let selectedFeatureIndex = -1; 
let fadeProgress = 0;          

const hudX = 35;
const hudY = 82;
const hudW = 350;
const hudH = 445;

const anthropoceneHotspots = [
    {
        id: "01",
        name: "Svalbard · Artico",
        lat: 78.22,
        lon: 15.63,
        species: "Ursus maritimus · Pagophila eburnea",
        loss: "Fusione permafrost · Collasso banchisa artica",
        desc: "L'Artico si riscalda quasi quattro volte più velocemente della media globale. La perdita di albedo accelera il ciclo termico planetario."
    },
    {
        id: "02",
        name: "Bacino Amazzonico",
        lat: -3.46,
        lon: -62.21,
        species: "Panthera onca · Harpia harpyja",
        loss: "Savanizzazione · Perdita pompa biotica",
        desc: "La deforestazione combinata allo stress idrico sta spingendo la foresta pluviale verso il punto di non ritorno ecologico."
    },
    {
        id: "03",
        name: "Bacino del Mediterraneo",
        lat: 40.82,
        lon: 14.14,
        species: "Posidonia oceanica · Caretta caretta",
        loss: "Tropicalizzazione marina · Desertificazione",
        desc: "Hotspot climatico con tasso di riscaldamento superiore del 20% alla media mondiale. Ondate di calore marine distruggono le praterie sommerse."
    },
    {
        id: "04",
        name: "Grande Barriera Corallina",
        lat: -18.28,
        lon: 147.69,
        species: "Acropora millepora · Dugong dugon",
        loss: "Sbiancamento di massa · Acidificazione",
        desc: "Oltre +1.5°C i fenomeni di sbiancamento corallino diventano annuali, cancellando il 90% degli ecosistemi di barriera."
    },
    {
        id: "05",
        name: "Permafrost Siberiano",
        lat: 67.50,
        lon: 133.38,
        species: "Rangifer tarandus · Grus leucogeranus",
        loss: "Rilascio metano · Sprofondamento suolo",
        desc: "Lo scongelamento dei suoli artici libera gigatonnellate di carbonio e metano intrappolati da millenni nel ghiaccio."
    },
    {
        id: "06",
        name: "Ghiacciai Himalayani",
        lat: 28.59,
        lon: 83.93,
        species: "Panthera uncia · Ailurus fulgens",
        loss: "Esaurimento torri d'acqua asiatiche",
        desc: "Il ritiro dei ghiacciai del Terzo Polo minaccia le riserve idriche di oltre due miliardi di persone a valle."
    }
];

function setup() {
    createCanvas(windowWidth, windowHeight);

    offsetX = width / 2;
    offsetY = height / 2 + 20;
    targetOffsetX = offsetX;
    targetOffsetY = offsetY;

    for (let h of anthropoceneHotspots) {
        markers.push({
            id: h.id,
            name: h.name,
            lat: h.lat,
            lon: h.lon,
            species: h.species,
            loss: h.loss,
            desc: h.desc,
            color: color(244, 63, 94)
        });
    }

    for (let i = 0; i < 70; i++) {
        introParticles.push({
            x: random(windowWidth),
            y: random(windowHeight),
            speedY: random(-0.3, -1.5),
            size: random(1.5, 4),
            alpha: random(40, 140)
        });
    }

    fetch('https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json')
        .then(res => res.json())
        .then(data => { worldGeoJSON = data; })
        .catch(err => { console.error("GeoJSON load failed:", err); });
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}

function draw() {
    cursor(ARROW); 

    if (gameState === 'intro') {
        drawIntroScreen();
    } else if (gameState === 'briefing') {
        drawBriefingScreen();
    } else if (gameState === 'loading') {
        drawLoadingScreen();
    } else if (gameState === 'transition') {
        drawTransitionScreen();
    } else {
        zoom = lerp(zoom, targetZoom, 0.15);
        offsetX = lerp(offsetX, targetOffsetX, 0.15);
        offsetY = lerp(offsetY, targetOffsetY, 0.15);

        displayedAnomaly = lerp(displayedAnomaly, localAnomaly, 0.18);
        if (abs(displayedAnomaly - localAnomaly) < 0.002) {
            displayedAnomaly = localAnomaly;
        }
        anomalyHighlight = lerp(anomalyHighlight, 0, 0.045);

        if (hudRevealTimer < 1.0) {
            hudRevealTimer = min(1.0, hudRevealTimer + 0.032);
        }

        let warmIntensity = map(currentTimelineYear, 1900, 2050, 0, 1);
        let baseColor = color(6, 12, 22);       
        let dangerColor = color(32, 6, 12);     
        let bgColor = lerpColor(baseColor, dangerColor, warmIntensity);
        
        noStroke();
        fill(red(bgColor), green(bgColor), blue(bgColor), 210);
        rect(0, 0, width, height);

        push();
        translate(offsetX, offsetY);
        scale(zoom);

        drawMinimalistGeoGrid();
        drawWorldMap();
        updateAndDrawClimateParticles();
        drawSelectedThermalZone();
        drawPins();

        pop();

        drawBackgroundMonumentalYear();

        if (!exhibitionMode) {
            drawMapRulersAndCoordinates();
            updateCursorCoords(); 
            drawTopBar();
            drawEditorialHUD();
            drawMapLegend();
            drawMapControls();
            if (activeSelectedMarker) {
                drawPinModal();
            } else if (showInfoModal) {
                drawInfoModal();
            }
        } else {
            drawExhibitionRestoreButton();
        }

        if (captureFlashAlpha > 0) {
            noStroke();
            fill(255, 255, 255, captureFlashAlpha);
            rect(0, 0, width, height);
            captureFlashAlpha = max(0, captureFlashAlpha - 15);
        }
    }
}

function getBlockReveal(index) {
    let start = index * 0.18;
    let end = start + 0.45;
    let t = constrain(map(hudRevealTimer, start, end, 0, 1), 0, 1);
    let ease = 1 - pow(1 - t, 3);
    return {
        alpha: ease,
        offsetY: (1 - ease) * 8
    };
}

function drawTransitionScreen() {
    transitionProgress += 0.009; 

    background(6, 12, 22);

    if (transitionProgress < 0.5) {
        let fadeOut = map(transitionProgress, 0, 0.5, 255, 0);
        let glitchSpread = map(transitionProgress, 0, 0.5, 0, 35);

        push();
        textAlign(CENTER, CENTER);
        textFont('sans-serif');
        textSize(12);
        fill(244, 63, 94, fadeOut);
        text("Soglia acquisita · Apertura atlante", width / 2, height / 2 - 80);

        textFont('Georgia');
        textSize(min(36, width * 0.06));
        fill(244, 63, 94, fadeOut * 0.65);
        text("00 anni · 00 mesi · 00 giorni", width / 2 - glitchSpread, height / 2 - 20);
        fill(56, 189, 248, fadeOut * 0.65);
        text("00 anni · 00 mesi · 00 giorni", width / 2 + glitchSpread, height / 2 - 20);
        fill(255, fadeOut);
        text("00 anni · 00 mesi · 00 giorni", width / 2, height / 2 - 20);
        pop();
    }

    if (transitionProgress > 0.25) {
        let mapReveal = map(transitionProgress, 0.25, 1.0, 0, 1);
        let mapEase = 1 - pow(1 - constrain(mapReveal, 0, 1), 4);
        let currentTransZoom = lerp(0.5, targetZoom, mapEase);

        push();
        textAlign(CENTER, CENTER);
        textFont('Georgia');
        textStyle(ITALIC);
        textSize(min(width * 0.25, 290));
        fill(255, 255, 255, 12 * mapEase);
        noStroke();
        text(currentTimelineYear, width / 2, height / 2);
        pop();

        push();
        translate(targetOffsetX, targetOffsetY);
        scale(currentTransZoom);
        drawMinimalistGeoGrid();
        drawWorldMap();
        drawPins();
        pop();

        noStroke();
        fill(6, 12, 22, map(mapEase, 0, 1, 255, 0));
        rect(0, 0, width, height);

        let maxDiag = dist(0, 0, width, height);
        let shockRadius = mapEase * maxDiag * 1.15;
        noFill();
        stroke(56, 189, 248, map(mapEase, 0, 1, 160, 0));
        strokeWeight(1.5);
        ellipse(width / 2, height / 2, shockRadius);

        stroke(244, 63, 94, map(mapEase, 0, 1, 120, 0));
        strokeWeight(1);
        ellipse(width / 2, height / 2, shockRadius * 0.85);
    }

    if (transitionProgress >= 1.0) {
        zoom = targetZoom;
        offsetX = targetOffsetX;
        offsetY = targetOffsetY;
        gameState = 'map';
    }
}

function drawExhibitionRestoreButton() {
    let btnW = 175;
    let btnH = 38;
    let btnX = width - btnW - 28;
    let btnY = height - btnH - 28;

    let isHover = mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH;
    if (isHover) cursor(HAND);

    fill(6, 12, 22, isHover ? 240 : 195);
    stroke(isHover ? color(244, 63, 94) : color(255, 255, 255, 90));
    strokeWeight(1);
    rect(btnX, btnY, btnW, btnH);

    push();
    translate(btnX + 20, btnY + btnH / 2);
    noFill();
    stroke(isHover ? color(244, 63, 94) : color(255));
    strokeWeight(1.4);
    arc(0, 0, 16, 11, PI, TWO_PI);
    arc(0, 0, 16, 11, 0, PI);
    fill(isHover ? color(244, 63, 94) : color(255));
    noStroke();
    ellipse(0, 0, 4, 4);
    pop();

    noStroke();
    fill(255);
    textFont('sans-serif');
    textSize(12);
    textAlign(LEFT, CENTER);
    text("Mostra controlli [H]", btnX + 36, btnY + btnH / 2);
}

function drawBackgroundMonumentalYear() {
    push();
    
    let posX = width - 48;
    let posY = 128;

    let stressShake = fadeProgress * 3.5;
    let jx = random(-stressShake, stressShake);
    let jy = random(-stressShake, stressShake);

    textAlign(RIGHT, BOTTOM);
    textFont('sans-serif');
    textSize(11.5);
    noStroke();
    fill(currentTimelineYear >= 2030 ? color(244, 63, 94, 220) : color(56, 189, 248, 200));
    text(currentTimelineYear >= 2030 ? "Soglia superata · Erosione" : "Orizzonte temporale", posX, posY - 52);

    textAlign(RIGHT, CENTER);
    textFont('Georgia');
    textStyle(ITALIC);
    let yearSize = min(width * 0.085, 96);
    textSize(yearSize);

    if (fadeProgress > 0.05) {
        fill(244, 63, 94, 130 * fadeProgress);
        text(currentTimelineYear, posX + jx * 2.0, posY + jy * 2.0);
    }

    let yearColor = currentTimelineYear >= 2030 ? color(255, 210, 215, 220) : color(255, 255, 255, 165);
    fill(yearColor);
    noStroke();
    text(currentTimelineYear, posX + jx, posY + jy);

    pop();
}

function drawIntroScreen() {
    background(6, 12, 22);
    
    noStroke();
    for (let p of introParticles) {
        fill(244, 63, 94, p.alpha);
        ellipse(p.x, p.y, p.size);
        p.y += p.speedY; 
        if (p.y < 0) {
            p.y = height;
            p.x = random(width);
        }
    }

    stroke(255, 255, 255, 25);
    strokeWeight(1);
    noFill();
    rect(30, 30, width - 60, height - 60);

    let centerX = width / 2;
    let centerY = height / 2;

    fill(56, 189, 248, 200);
    noStroke();
    textAlign(CENTER, CENTER);
    textFont('sans-serif');
    textSize(12);
    text("Archivio telemetrico dell'Antropocene · 1900—2050", centerX, centerY - 110);

    textFont('Georgia');
    textSize(min(64, width * 0.1));
    textStyle(NORMAL);
    fill(255);
    text("MELT . 0°C", centerX, centerY - 45);

    stroke(244, 63, 94, 150);
    strokeWeight(1);
    line(centerX - 60, centerY + 5, centerX + 60, centerY + 5);

    noStroke();
    textFont('sans-serif');
    textSize(14);
    fill(148, 163, 184);
    text("Atlante sensibile sulla dissoluzione dei territori,\nl'erosione della biodiversità e la memoria termica terrestre.", centerX, centerY + 45);

    let btnW = 220;
    let btnH = 44;
    let btnX = centerX - btnW / 2;
    let btnY = centerY + 105;

    let isHover = mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH;
    
    noFill();
    if (isHover) {
        stroke(255);
        fill(255, 255, 255, 15);
        cursor(HAND); 
    } else {
        stroke(255, 255, 255, 90);
    }
    strokeWeight(1);
    rect(btnX, btnY, btnW, btnH);

    noStroke();
    fill(255);
    textFont('sans-serif');
    textSize(13);
    text("Entra nell'atlante →", centerX, btnY + btnH / 2);
}

function drawBriefingScreen() {
    background(6, 12, 22);

    noStroke();
    for (let p of introParticles) {
        fill(244, 63, 94, p.alpha * 0.6);
        ellipse(p.x, p.y, p.size);
        p.y += p.speedY;
        if (p.y < 0) {
            p.y = height;
            p.x = random(width);
        }
    }

    stroke(255, 255, 255, 25);
    strokeWeight(1);
    noFill();
    rect(30, 30, width - 60, height - 60);

    briefingStepAlpha = lerp(briefingStepAlpha, 255, 0.08);

    let centerX = width / 2;
    let centerY = height / 2;
    let boxW = min(520, width - 100);
    let stepData = briefingSteps[briefingStep];
    let backW = 104;
    let backH = 30;
    let backX = 30 + 18;
    let backY = 30 + 16;
    let isBackHover = mouseX > backX && mouseX < backX + backW && mouseY > backY && mouseY < backY + backH;

    noFill();
    stroke(isBackHover ? color(255, 255, 255, 160) : color(255, 255, 255, 45));
    strokeWeight(1);
    rect(backX, backY, backW, backH);
    if (isBackHover) cursor(HAND);

    noStroke();
    fill(isBackHover ? 255 : color(148, 163, 184));
    textFont('sans-serif');
    textSize(11.5);
    textAlign(CENTER, CENTER);
    text("← Indietro", backX + backW / 2, backY + backH / 2);


    let skipW = 84;
    let skipH = 30;
    let skipX = width - 30 - skipW - 18;
    let skipY = 30 + 16;
    let isSkipHover = mouseX > skipX && mouseX < skipX + skipW && mouseY > skipY && mouseY < skipY + skipH;

    noFill();
    stroke(isSkipHover ? color(255, 255, 255, 160) : color(255, 255, 255, 45));
    strokeWeight(1);
    rect(skipX, skipY, skipW, skipH);
    if (isSkipHover) cursor(HAND);

    noStroke();
    fill(isSkipHover ? 255 : color(148, 163, 184));
    textFont('sans-serif');
    textSize(11.5);
    textAlign(CENTER, CENTER);
    text("Salta →", skipX + skipW / 2, skipY + skipH / 2);

    for (let i = 0; i < briefingSteps.length; i++) {
        let dotX = centerX + (i - 1) * 18;
        let dotY = centerY - 140;
        noStroke();
        fill(i === briefingStep ? color(244, 63, 94) : color(255, 255, 255, 50));
        ellipse(dotX, dotY, i === briefingStep ? 7 : 5);
    }

    fill(244, 63, 94, briefingStepAlpha);
    noStroke();
    textAlign(CENTER, CENTER);
    textFont('sans-serif');
    textSize(12);
    text(stepData.tag, centerX, centerY - 105);

    textFont('Georgia');
    textStyle(ITALIC);
    textSize(min(30, width * 0.05));
    fill(255, briefingStepAlpha);
    text(stepData.title, centerX, centerY - 65);
    textStyle(NORMAL);

    stroke(255, 255, 255, 35 * (briefingStepAlpha / 255));
    strokeWeight(1);
    line(centerX - 50, centerY - 35, centerX + 50, centerY - 35);

    noStroke();
    textFont('sans-serif');
    textSize(15);
    fill(203, 213, 225, briefingStepAlpha);
    textAlign(CENTER, TOP);
    text(stepData.body, centerX - boxW / 2, centerY - 12, boxW, 110);

    let isLastStep = briefingStep === briefingSteps.length - 1;
    let btnW = 210;
    let btnH = 44;
    let btnX = centerX - btnW / 2;
    let btnY = centerY + 105;

    let isHover = mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH;

    if (isHover) {
        stroke(isLastStep ? color(244, 63, 94) : color(255));
        fill(isLastStep ? color(244, 63, 94, 30) : color(255, 255, 255, 15));
        cursor(HAND);
    } else {
        stroke(isLastStep ? color(244, 63, 94, 160) : color(255, 255, 255, 90));
        fill(isLastStep ? color(244, 63, 94, 10) : color(255, 255, 255, 0));
    }
    strokeWeight(1);
    rect(btnX, btnY, btnW, btnH);

    noStroke();
    fill(255);
    textFont('sans-serif');
    textSize(13);
    textAlign(CENTER, CENTER);
    text(isLastStep ? "Vedi il conto alla rovescia →" : "Continua →", centerX, btnY + btnH / 2);
}

function drawLoadingScreen() {
    let elapsedMs = millis() - countdownStartMillis;
    let secondFraction = (elapsedMs % 1000) / 1000.0;
    let pulseBeat = pow(1 - secondFraction, 3); 

   
    let initialTotalDays = (3 * 360) + (8 * 30) + 14; 
    let burnedDays = floor(elapsedMs / 140);
    let remainingTotalDays = max(0, initialTotalDays - burnedDays);

    let yrs = floor(remainingTotalDays / 360);
    let mths = floor((remainingTotalDays % 360) / 30);
    let dys = remainingTotalDays % 30;

    let dayProgress = (elapsedMs % 140) / 140.0;
    let remainingDaySecs = remainingTotalDays > 0 ? floor((1 - dayProgress) * 86400) : 0;

    let hrs = floor(remainingDaySecs / 3600);
    let mins = floor((remainingDaySecs % 3600) / 60);
    let secs = floor(remainingDaySecs % 60);
    let millisRem = remainingTotalDays > 0 ? (999 - floor(elapsedMs % 1000)) : 0;

    let isZeroReached = (remainingTotalDays === 0);
    let urgencyBoost = isZeroReached ? 1.0 : map(remainingTotalDays, initialTotalDays, 0, 0, 0.85);

   
    let bgRed = lerp(12, 54, max(pulseBeat, urgencyBoost * 0.5)) + sin(millis() * 0.03) * 5;
    background(bgRed, 8, 16);

  
    noFill();
    stroke(244, 63, 94, 50 + pulseBeat * 140 + urgencyBoost * 50);
    strokeWeight(1.5 + pulseBeat * 2.5);
    rect(30, 30, width - 60, height - 60);

  
    stroke(244, 63, 94, 20 + pulseBeat * 35);
    strokeWeight(1);
    for (let k = 0; k < 6; k++) {
        let scanY = ((millis() * 0.42 + k * 125) % (height - 60)) + 30;
        line(30, scanY, width - 30, scanY);
    }

    let centerX = width / 2;
    let centerY = height / 2;

   
    noFill();
    for (let r = 0; r < 3; r++) {
        let waveProg = ((elapsedMs / 1000.0) + r * 0.33) % 1.0;
        let rad = map(waveProg, 0, 1, 60, max(width, height) * 0.72);
        stroke(244, 63, 94, map(waveProg, 0, 1, 105, 0));
        strokeWeight(1.3);
        ellipse(centerX, centerY - 25, rad);
    }

  
    let backW = 104;
    let backH = 30;
    let backX = 30 + 18;
    let backY = 30 + 16;
    let isBackHover = mouseX > backX && mouseX < backX + backW && mouseY > backY && mouseY < backY + backH;

    noFill();
    stroke(isBackHover ? color(255, 255, 255, 180) : color(255, 255, 255, 55));
    strokeWeight(1);
    rect(backX, backY, backW, backH);
    if (isBackHover) cursor(HAND);

    noStroke();
    fill(isBackHover ? 255 : color(180, 190, 205));
    textFont('sans-serif');
    textSize(11.5);
    textAlign(CENTER, CENTER);
    text("← Indietro", backX + backW / 2, backY + backH / 2);


    let blinkAlpha = 180 + sin(millis() * 0.035) * 75;
    fill(244, 63, 94, blinkAlpha);
    noStroke();
    textAlign(CENTER, CENTER);
    textFont('sans-serif');
    textSize(12.5);
    text(
        isZeroReached
            ? "⚠ SOGLIA +1.5°C SUPERATA · PUNTO DI NON RITORNO RAGGIUNTO"
            : "⚠ Soglia +1.5°C · Margine residuo al punto di non ritorno",
        centerX,
        centerY - 135
    );

    
    let shakeAmt = (1.5 + pulseBeat * 4.5) * (1 + urgencyBoost * 0.6);
    let jx = random(-shakeAmt, shakeAmt);
    let jy = random(-shakeAmt * 0.6, shakeAmt * 0.6);
    let glitchOffset = (3.0 + pulseBeat * 7.5) * (1 + urgencyBoost * 0.5);

    let mainDateStr = `${nf(yrs, 2)} anni · ${nf(mths, 2)} mesi · ${nf(dys, 2)} giorni`;
    textFont('Georgia');
    textSize(min(42, width * 0.065));

    fill(244, 63, 94, 160 + pulseBeat * 90);
    text(mainDateStr, centerX - glitchOffset + jx, centerY - 62 + jy);
    fill(56, 189, 248, 120);
    text(mainDateStr, centerX + glitchOffset - jx, centerY - 62 - jy);
    fill(isZeroReached ? color(255, 190, 200) : color(255));
    text(mainDateStr, centerX + jx * 0.5, centerY - 62 + jy * 0.5);

 
    let clockStr = `${nf(hrs, 2)}h : ${nf(mins, 2)}m : ${nf(secs, 2)}s . ${nf(millisRem, 3)}`;
    textFont('monospace');
    textSize(min(26, width * 0.045));

    fill(244, 63, 94, 190);
    text(clockStr, centerX - glitchOffset * 0.8, centerY - 4);
    fill(255, 215 + pulseBeat * 40, 215 + pulseBeat * 40);
    text(clockStr, centerX + jx, centerY - 4 + jy);

 
    let barW = min(380, width - 120);
    let barY = centerY + 26;
    stroke(255, 255, 255, 35);
    strokeWeight(2);
    line(centerX - barW / 2, barY, centerX + barW / 2, barY);

    let totalProgressBar = map(remainingTotalDays, 0, initialTotalDays, centerX - barW / 2, centerX + barW / 2);
    stroke(244, 63, 94, 240);
    strokeWeight(3);
    line(centerX - barW / 2, barY, totalProgressBar, barY);

    noStroke();
    fill(203, 213, 225, 215);
    textFont('sans-serif');
    textSize(13.5);
    let boxW = min(460, width - 100);
    textAlign(CENTER, TOP);
    text(
        isZeroReached
            ? "Il margine di sicurezza è esaurito. Entra nell'atlante per osservare l'erosione dei territori oltre il 2030."
            : "Ogni istante riduce irreversibilmente il bilancio di carbonio disponibile prima del collasso degli equilibri climatici.",
        centerX - boxW / 2,
        centerY + 42,
        boxW,
        56
    );

  
    let btnW = 225;
    let btnH = 46;
    let btnX = centerX - btnW / 2;
    let btnY = centerY + 114;

    let isHover = mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH;

    noFill();
    stroke(244, 63, 94, 80 + pulseBeat * 150);
    strokeWeight(1.2);
    rect(btnX - 4 - pulseBeat * 3, btnY - 4 - pulseBeat * 3, btnW + 8 + pulseBeat * 6, btnH + 8 + pulseBeat * 6);

    if (isHover) {
        stroke(255);
        fill(244, 63, 94, 220);
        cursor(HAND);
    } else {
        stroke(244, 63, 94, 250);
        fill(244, 63, 94, 50 + pulseBeat * 65);
    }
    strokeWeight(1.5);
    rect(btnX, btnY, btnW, btnH);

    noStroke();
    fill(255);
    textFont('sans-serif');
    textSize(13.5);
    textAlign(CENTER, CENTER);
    text("Vedi mappa →", centerX, btnY + btnH / 2);
}

function geoToMap(lon, lat) {
    const mapWidth = 1500;
    const x = (lon / 180) * (mapWidth / 2);
    const safeLat = Math.max(-85, Math.min(85, lat));
    const latRad = (safeLat * Math.PI) / 180;
    const y = -Math.log(Math.tan(Math.PI / 4 + latRad / 2)) * (mapWidth / (2 * Math.PI));
    return { x, y };
}

function mapToGeo(x, y) {
    const mapWidth = 1500;
    const lon = (x / (mapWidth / 2)) * 180;
    const val = -y / (mapWidth / (2 * Math.PI));
    const latRad = 2 * (Math.atan(Math.exp(val)) - Math.PI / 4);
    const lat = (latRad * 180) / Math.PI;
    return { lat, lon };
}

function drawMinimalistGeoGrid() {
    stroke(255, 255, 255, 14);
    strokeWeight(0.6 / zoom);
    const mapWidth = 1500;
    const mapHeight = 1200;

    for (let lon = -180; lon <= 180; lon += 30) {
        const pos = geoToMap(lon, 0);
        line(pos.x, -mapHeight / 2, pos.x, mapHeight / 2);
    }
    for (let lat = -60; lat <= 80; lat += 30) {
        const pos = geoToMap(0, lat);
        line(-mapWidth / 2, pos.y, mapWidth / 2, pos.y);
    }

    stroke(56, 189, 248, 80);
    strokeWeight(1.0 / zoom);
    const eq = geoToMap(0, 0);
    line(-mapWidth / 2, eq.y, mapWidth / 2, eq.y);

    const specialLatitudes = [
        { lat: 66.5, label: "Circolo Polare Artico · 66.5°N" },
        { lat: 23.5, label: "Tropico del Cancro · 23.5°N" },
        { lat: -23.5, label: "Tropico del Capricorno · 23.5°S" },
        { lat: -66.5, label: "Circolo Polare Antartico · 66.5°S" }
    ];

    for (let sl of specialLatitudes) {
        const p = geoToMap(0, sl.lat);
        stroke(244, 63, 94, 45);
        strokeWeight(0.7 / zoom);
        line(-mapWidth / 2, p.y, mapWidth / 2, p.y);

        noStroke();
        fill(255, 255, 255, 85);
        textFont('sans-serif');
        textSize(10 / zoom);
        textAlign(LEFT, BOTTOM);
        text(sl.label, -mapWidth / 2 + 15 / zoom, p.y - 3 / zoom);
    }
}

function drawWorldMap() {
    if (!worldGeoJSON) return;
    const landColor = color(14, 28, 46, 225);
    const coastStroke = color(56, 189, 248, 130);

    if (selectedFeatureIndex !== -1 && currentTimelineYear >= 2030) {
        let targetFade = constrain(map(currentTimelineYear, 2030, 2050, 0, 1), 0, 1);
        fadeProgress = lerp(fadeProgress, targetFade, 0.12);
    } else {
        fadeProgress = lerp(fadeProgress, 0, 0.15);
    }

    noFill();
    stroke(56, 189, 248, 22);
    strokeWeight(5.5 / zoom);
    for (let i = 0; i < worldGeoJSON.features.length; i++) {
        let feature = worldGeoJSON.features[i];
        if (!feature.geometry) continue;
        if (i === selectedFeatureIndex && fadeProgress > 0.01) continue;
        drawGeometry(feature.geometry, 0);
    }

    for (let i = 0; i < worldGeoJSON.features.length; i++) {
        let feature = worldGeoJSON.features[i];
        if (!feature.geometry) continue;

        if (i === selectedFeatureIndex) {
            let fillAlpha = map(fadeProgress, 0, 1, 240, 0);
            let strokeAlpha = map(fadeProgress, 0, 1, 255, 0);

            if (fadeProgress > 0.05) {
                noFill();
                stroke(255, 255, 255, 42 * fadeProgress);
                strokeWeight(0.6 / zoom);
                drawGeometry(feature.geometry, 0);
            }

            if (fadeProgress > 0.01) {
                push();
                let shift = fadeProgress * 4.5;
                translate(random(-shift, shift), random(-shift, shift));
                noFill();
                stroke(244, 63, 94, strokeAlpha * 0.85);
                strokeWeight(1.4 / zoom);
                drawGeometry(feature.geometry, fadeProgress * 22);
                pop();

                push();
                translate(random(-shift * 0.6, shift * 0.6), random(-shift * 0.6, shift * 0.6));
                noFill();
                stroke(56, 189, 248, strokeAlpha * 0.5);
                strokeWeight(1.0 / zoom);
                drawGeometry(feature.geometry, fadeProgress * 14);
                pop();
            }

            fill(24, 46, 74, fillAlpha);
            stroke(fadeProgress > 0.01 ? color(255, 120, 140, strokeAlpha) : color(255, 255, 255, 240));
            strokeWeight(1.4 / zoom);
            drawGeometry(feature.geometry, fadeProgress * 15);

        } else {
            fill(landColor);
            stroke(coastStroke);
            strokeWeight(0.75 / zoom);
            drawGeometry(feature.geometry, 0);
        }
    }
}

function drawGeometry(geometry, distortion = 0) {
    if (!geometry) return;
    if (geometry.type === 'Polygon') {
        for (let ring of geometry.coordinates) drawRing(ring, distortion);
    } else if (geometry.type === 'MultiPolygon') {
        for (let poly of geometry.coordinates) {
            for (let ring of poly) drawRing(ring, distortion);
        }
    }
}

function drawRing(ring, distortion = 0) {
    beginShape();
    for (let i = 0; i < ring.length; i++) {
        let pt = ring[i];
        const pos = geoToMap(pt[0], pt[1]);
        if (distortion > 0) {
            let nX = map(noise(pos.x * 0.04, pos.y * 0.04, frameCount * 0.03), 0, 1, -distortion, distortion);
            let nY = map(noise(pos.y * 0.04, pos.x * 0.04, frameCount * 0.03 + 100), 0, 1, -distortion, distortion);
            vertex(pos.x + nX / zoom, pos.y + nY / zoom);
        } else {
            vertex(pos.x, pos.y);
        }
    }
    endShape(CLOSE);
}

function updateAndDrawClimateParticles() {
    if (selectedClimatePoint) {
        const pos = geoToMap(selectedClimatePoint.lon, selectedClimatePoint.lat);
        let spawnCount = floor(map(localAnomaly, 0, 5, 1, 5));
        for (let i = 0; i < spawnCount; i++) {
            if (climateParticles.length < 220) {
                let isPolar = Math.abs(selectedClimatePoint.lat) > 55;
                climateParticles.push({
                    x: pos.x + random(-14, 14) / zoom,
                    y: pos.y + random(-14, 14) / zoom,
                    vx: random(-0.45, 0.45) / zoom,
                    vy: random(-0.2, -1.3) / zoom,
                    life: 255,
                    size: random(2, 5.5) / zoom,
                    col: isPolar ? color(180, 240, 255) : (localAnomaly > 2.2 ? color(244, 63, 94) : color(250, 204, 21))
                });
            }
        }
    }

    noStroke();
    for (let i = climateParticles.length - 1; i >= 0; i--) {
        let p = climateParticles[i];
        p.x += p.vx + sin(frameCount * 0.05 + i) * (0.2 / zoom);
        p.y += p.vy;
        p.life -= 3.0;

        fill(red(p.col), green(p.col), blue(p.col), p.life);
        ellipse(p.x, p.y, p.size);

        if (p.life <= 0) {
            climateParticles.splice(i, 1);
        }
    }
}

function findFeatureIndexAt(lon, lat) {
    if (!worldGeoJSON) return -1;
    let pt = [lon, lat];
    for (let i = 0; i < worldGeoJSON.features.length; i++) {
        let feature = worldGeoJSON.features[i];
        if (feature.geometry && isPointInGeometry(pt, feature.geometry)) {
            return i;
        }
    }
    return -1;
}

function isPointInGeometry(pt, geometry) {
    if (!geometry) return false;
    if (geometry.type === 'Polygon') {
        return pointInPolygon(pt, geometry.coordinates[0]);
    } else if (geometry.type === 'MultiPolygon') {
        for (let poly of geometry.coordinates) {
            if (poly.length > 0 && pointInPolygon(pt, poly[0])) return true;
        }
    }
    return false;
}

function pointInPolygon(point, ring) {
    let x = point[0], y = point[1];
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        let xi = ring[i][0], yi = ring[i][1];
        let xj = ring[j][0], yj = ring[j][1];
        let intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
        if (intersect) inside = !inside;
    }
    return inside;
}

function drawSelectedThermalZone() {
    if (!selectedClimatePoint) return;
    const pos = geoToMap(selectedClimatePoint.lon, selectedClimatePoint.lat);
    
    let pointColor = color(56, 189, 248);
    if (localAnomaly >= 1.6 && localAnomaly < 2.8) pointColor = color(250, 204, 21);
    else if (localAnomaly >= 2.8) pointColor = color(244, 63, 94);

    noFill();
    for (let k = 0; k < 3; k++) {
        let progress = ((frameCount + k * 25) % 75) / 75.0;
        let radius = map(progress, 0, 1, 4, 115) / zoom;
        let ringAlpha = map(progress, 0, 1, 220, 0);
        stroke(red(pointColor), green(pointColor), blue(pointColor), ringAlpha);
        strokeWeight(1.2 / zoom);
        ellipse(pos.x, pos.y, radius);
    }
    
    stroke(255, 255, 255, 180);
    strokeWeight(0.8 / zoom);
    let cross = 12 / zoom;
    line(pos.x - cross, pos.y, pos.x + cross, pos.y);
    line(pos.x, pos.y - cross, pos.x, pos.y + cross);

    if (poeticLoss !== "") {
        push();
        translate(pos.x + 16 / zoom, pos.y - 10 / zoom);
        scale(1 / zoom);
        fill(255, 255, 255, 225);
        noStroke();
        textFont('Georgia');
        textStyle(ITALIC);
        textSize(13.5);
        textAlign(LEFT, CENTER);
        text(poeticLoss, 0, 0);

        if (keystoneSpecies !== "") {
            fill(56, 189, 248, 220);
            textFont('sans-serif');
            textStyle(ITALIC);
            textSize(11.5);
            text(keystoneSpecies, 0, 18);
            textStyle(NORMAL);
        }
        pop();
    }
}

function drawPins() {
    markers.forEach((m, idx) => {
        const pos = geoToMap(m.lon, m.lat);
        push();
        translate(pos.x, pos.y);
        const pinScale = constrain(1 / (zoom * 0.8), 0.7, 1.25);
        scale(pinScale);

        let pulse = (sin(frameCount * 0.06 + idx) + 1) * 0.5;
        noFill();
        stroke(244, 63, 94, 80 + pulse * 100);
        strokeWeight(1);
        ellipse(0, 0, 14 + pulse * 10, 14 + pulse * 10);

        fill(244, 63, 94);
        noStroke();
        ellipse(0, 0, 5, 5);

        stroke(255, 255, 255, 120);
        strokeWeight(0.8);
        line(0, 0, 10, -14);
        line(10, -14, 18, -14);

        noStroke();
        fill(255, 255, 255, 230);
        textFont('sans-serif');
        textSize(11.5);
        textAlign(LEFT, CENTER);
        text(`${m.id} · ${m.name}`, 21, -14);
        pop();
    });
}

function drawMapRulersAndCoordinates() {
    const rulerSize = 24;
    fill(6, 12, 22, 235);
    noStroke();
    
    rect(0, 0, width, rulerSize);
    rect(0, height - rulerSize, width, rulerSize);
    rect(0, 0, rulerSize, height);
    rect(width - rulerSize, 0, rulerSize, height);
    
    fill(148, 163, 184, 185);
    textFont('monospace');
    textSize(10);
    textAlign(CENTER, CENTER);

    for (let lat = -90; lat <= 90; lat += 30) {
        const screenPos = geoToMap(0, lat);
        const yOnScreen = screenPos.y * zoom + offsetY;
        if (yOnScreen > rulerSize && yOnScreen < height - rulerSize) {
            let label = Math.abs(lat) + "°" + (lat > 0 ? "N" : (lat < 0 ? "S" : ""));
            if (lat === 0) label = "0°";
            text(label, rulerSize / 2, yOnScreen);
            text(label, width - rulerSize / 2, yOnScreen);
        }
    }

    for (let lon = -180; lon <= 180; lon += 30) {
        const screenPos = geoToMap(lon, 0);
        const xOnScreen = screenPos.x * zoom + offsetX;
        if (xOnScreen > rulerSize && xOnScreen < width - rulerSize) {
            let label = Math.abs(lon) + "°" + (lon > 0 ? "E" : (lon < 0 ? "W" : ""));
            if (lon === 0) label = "0°";
            text(label, xOnScreen, rulerSize / 2);
            text(label, xOnScreen, height - rulerSize / 2);
        }
    }
    
    noFill();
    stroke(255, 255, 255, 30);
    strokeWeight(1);
    rect(rulerSize, rulerSize, width - rulerSize * 2, height - rulerSize * 2);
}

function drawTopBar() {
    let barY = 38;
    fill(255);
    noStroke();
    textAlign(LEFT, CENTER);
    textFont('Georgia');
    textSize(18);
    textStyle(NORMAL);
    text("MELT . 0°C", 35, barY);

    fill(148, 163, 184);
    textFont('sans-serif');
    textSize(12.5);
    text("· Atlante della dissoluzione", 132, barY + 1);

    textAlign(RIGHT, CENTER);
    textFont('monospace');
    textSize(11.5);
    fill(56, 189, 248, 220);
    text(`${currentLatDisplay}   ${currentLonDisplay}`, width - 35, barY);
}

function drawMapLegend() {
    let legX = hudX;
    let legY = height - 48;

    noStroke();
    fill(244, 63, 94, 210);
    ellipse(legX + 5, legY, 6, 6);
    fill(148, 163, 184, 210);
    textFont('sans-serif');
    textSize(11);
    textAlign(LEFT, CENTER);
    text("Hotspot critici", legX + 15, legY);
}

function drawEditorialHUD() {
    let panelH = selectedClimatePoint ? hudH : 225;

    fill(6, 12, 22, 205);
    noStroke();
    rect(hudX, hudY, hudW, panelH);

    stroke(255, 255, 255, 45);
    strokeWeight(1);
    line(hudX, hudY, hudX, hudY + panelH);

    let leftMargin = hudX + 20;
    let rightMargin = hudX + hudW - 20;

    let headerY = hudY + 22;
    fill(255);
    noStroke();
    textFont('sans-serif');
    textSize(12.5);
    textAlign(LEFT, CENTER);
    text("Telemetria climatica", leftMargin, headerY);

    stroke(244, 63, 94);
    strokeWeight(1.5);
    line(leftMargin, headerY + 13, leftMargin + 68, headerY + 13);

    let r0 = getBlockReveal(0);
    let contentY = hudY + 52 + r0.offsetY;
    
    fill(148, 163, 184, 230 * r0.alpha);
    noStroke();
    textFont('sans-serif');
    textSize(11.5);
    textAlign(LEFT, TOP);
    text("Territorio · Fascia climatica", leftMargin, contentY);

    fill(255, 255 * r0.alpha);
    textFont('Georgia');
    textStyle(ITALIC);
    textSize(17.5);
    text(countryName !== "Nessun territorio" ? `${countryName} · ${regionName}` : regionName, leftMargin, contentY + 18, hudW - 40, 46);
    textStyle(NORMAL);

    stroke(255, 255, 255, 25);
    strokeWeight(1);
    line(leftMargin, contentY + 56, rightMargin, contentY + 56);
    contentY = hudY + 120;

    if (selectedClimatePoint) {
        let tabW = (hudW - 40) / 2;
        let tabH = 30;
        let tabY = contentY;

        const tabs = ["01 · Termica", "02 · Ecosistemi"];
        for (let i = 0; i < 2; i++) {
            let tx = leftMargin + i * tabW;
            let isActive = activeHudTab === i;
            let isTabHover = mouseX > tx && mouseX < tx + tabW && mouseY > tabY && mouseY < tabY + tabH;
            if (isTabHover) cursor(HAND);

            noStroke();
            fill(isActive ? color(255, 255, 255, 18) : (isTabHover ? color(255, 255, 255, 8) : color(0, 0)));
            rect(tx, tabY, tabW, tabH);

            if (isActive) {
                stroke(244, 63, 94);
                strokeWeight(1.5);
                line(tx, tabY + tabH, tx + tabW, tabY + tabH);
            } else {
                stroke(255, 255, 255, 25);
                strokeWeight(1);
                line(tx, tabY + tabH, tx + tabW, tabY + tabH);
            }

            noStroke();
            fill(isActive ? 255 : color(148, 163, 184));
            textFont('sans-serif');
            textSize(12);
            textAlign(CENTER, CENTER);
            text(tabs[i], tx + tabW / 2, tabY + tabH / 2);
        }

        contentY += 48;

        if (activeHudTab === 0) {
            let r1 = getBlockReveal(1);
            let y1 = contentY + r1.offsetY;

            fill(148, 163, 184, 240 * r1.alpha);
            noStroke();
            textFont('sans-serif');
            textSize(11.5);
            textAlign(LEFT, CENTER);
            text("Orizzonte temporale", leftMargin, y1 + 6);

            fill(255, 255 * r1.alpha);
            textFont('Georgia');
            textSize(30);
            textAlign(LEFT, CENTER);
            text(currentTimelineYear, leftMargin, y1 + 34);

            let btnX = rightMargin - 90;
            let btnY = y1 + 19;
            let isPlayHover = mouseX > btnX && mouseX < btnX + 90 && mouseY > btnY && mouseY < btnY + 28;
            if (isPlayHover) cursor(HAND);

            stroke(isPlayingTimeline ? color(244, 63, 94, 255 * r1.alpha) : color(255, 255, 255, (isPlayHover ? 180 : 100) * r1.alpha));
            strokeWeight(1);
            fill(isPlayHover ? color(255, 255, 255, 14) : color(0, 0));
            rect(btnX, btnY, 90, 28);

            noStroke();
            fill(isPlayingTimeline ? color(244, 63, 94, 255 * r1.alpha) : color(255, 255 * r1.alpha));
            textFont('sans-serif');
            textSize(12);
            textAlign(CENTER, CENTER);
            text(isPlayingTimeline ? "❚❚ Pausa" : "▶ Simula", btnX + 45, btnY + 14);

            let sliderY = y1 + 68;
            stroke(255, 255, 255, 40 * r1.alpha);
            strokeWeight(1.5);
            line(leftMargin, sliderY, rightMargin, sliderY);

            let x2030 = map(2030, 1900, 2050, leftMargin, rightMargin);
            stroke(244, 63, 94, 200 * r1.alpha);
            line(x2030, sliderY - 6, x2030, sliderY + 6);
            noStroke();
            fill(244, 63, 94, 220 * r1.alpha);
            textFont('monospace');
            textSize(10.5);
            text("2030", x2030, sliderY - 14);

            let handleX = map(currentTimelineYear, 1900, 2050, leftMargin, rightMargin);
            fill(255, 255 * r1.alpha);
            ellipse(handleX, sliderY, 9, 9);

            let r2 = getBlockReveal(2);
            let y2 = contentY + 104 + r2.offsetY;

            let tempColor = displayedAnomaly < 1.5 ? color(56, 189, 248) : (displayedAnomaly < 2.5 ? color(250, 204, 21) : color(244, 63, 94));

            if (anomalyHighlight > 0.02) {
                noStroke();
                fill(red(tempColor), green(tempColor), blue(tempColor), 36 * anomalyHighlight * r2.alpha);
                rect(leftMargin - 6, y2 - 14, (rightMargin - leftMargin) + 12, 36, 2);
            }

            fill(148, 163, 184, 240 * r2.alpha);
            noStroke();
            textFont('sans-serif');
            textSize(11.5);
            textAlign(LEFT, CENTER);
            text("Anomalia termica", leftMargin, y2 - 2);

            if (previousAnomaly !== null && abs(anomalyDelta) >= 0.01) {
                let isWarmer = anomalyDelta > 0;
                let deltaColor = isWarmer ? color(244, 63, 94) : color(56, 189, 248);
                let sign = isWarmer ? "▲ +" : "▼ ";
                let deltaAlpha = lerp(190, 255, anomalyHighlight) * r2.alpha;

                fill(red(deltaColor), green(deltaColor), blue(deltaColor), deltaAlpha);
                textFont('sans-serif');
                textSize(11);
                textAlign(LEFT, CENTER);
                text(`${sign}${anomalyDelta.toFixed(2)}°C vs prec.`, leftMargin, y2 + 15);
            }

            let activeTextCol = lerpColor(tempColor, color(255, 255, 255), anomalyHighlight * 0.65);
            fill(red(activeTextCol), green(activeTextCol), blue(activeTextCol), 255 * r2.alpha);
            textFont('Georgia');
            textSize(21 + anomalyHighlight * 5);
            textAlign(RIGHT, CENTER);
            text(`+${displayedAnomaly.toFixed(2)}°C`, rightMargin, y2 + 4);

            let barY = y2 + 28;
            let barW = rightMargin - leftMargin;
            stroke(255, 255, 255, 25 * r2.alpha);
            strokeWeight(2);
            line(leftMargin, barY, rightMargin, barY);

            let fillBarW = constrain(map(displayedAnomaly, 0, 4.5, 0, barW), 0, barW);
            stroke(red(activeTextCol), green(activeTextCol), blue(activeTextCol), 255 * r2.alpha);
            strokeWeight(2.5 + anomalyHighlight * 1.5);
            line(leftMargin, barY, leftMargin + fillBarW, barY);

            noStroke();
            fill(255, 255 * r2.alpha);
            ellipse(leftMargin + fillBarW, barY, 5 + anomalyHighlight * 3);

            noFill();
            stroke(red(tempColor), green(tempColor), blue(tempColor), 220 * r2.alpha);
            strokeWeight(1.3 + anomalyHighlight * 0.8);
            beginShape();
            for (let x = leftMargin; x <= rightMargin; x += 3) {
                let normX = map(x, leftMargin, rightMargin, 0, PI);
                let envelope = sin(normX);
                let freq = 0.08 + displayedAnomaly * 0.04;
                let amp = (map(min(displayedAnomaly, 5), 0, 5, 1.5, 14) + anomalyHighlight * 6) * envelope;
                let wave = sin(x * freq + frameCount * 0.15) * cos(x * 0.05 - frameCount * 0.1) * amp;
                vertex(x, y2 + 52 + wave);
            }
            endShape();

            let r3 = getBlockReveal(3);
            let y3 = contentY + 184 + r3.offsetY;
            noStroke();
            fill(red(tempColor), green(tempColor), blue(tempColor), 240 * r3.alpha);
            textFont('sans-serif');
            textSize(12);
            textAlign(LEFT, TOP);
            text(climateStatusLabel, leftMargin, y3, hudW - 40, 42);

        } else {
            let r1 = getBlockReveal(1);
            let y1 = contentY + r1.offsetY;
            let col2X = leftMargin + (hudW - 40) / 2;

            noStroke();
            fill(148, 163, 184, 240 * r1.alpha);
            textFont('sans-serif');
            textSize(11.5);
            textAlign(LEFT, TOP);
            text("Livello marino", leftMargin, y1);
            text("Massa glaciale", col2X, y1);

            fill(56, 189, 248, 255 * r1.alpha);
            textFont('Georgia');
            textSize(19);
            text(`+${seaLevelRiseCm.toFixed(1)} cm`, leftMargin, y1 + 18);

            fill(250, 204, 21, 255 * r1.alpha);
            text(`-${iceLossPercent.toFixed(1)}%`, col2X, y1 + 18);

            stroke(255, 255, 255, 22 * r1.alpha);
            strokeWeight(1);
            line(leftMargin, y1 + 52, rightMargin, y1 + 52);

            let r2 = getBlockReveal(2);
            let y2 = contentY + 66 + r2.offsetY;

            noStroke();
            fill(148, 163, 184, 240 * r2.alpha);
            textFont('sans-serif');
            textSize(11.5);
            textAlign(LEFT, CENTER);
            text("Specie a rischio", leftMargin, y2 + 6);

            fill(244, 63, 94, 255 * r2.alpha);
            textFont('Georgia');
            textSize(19);
            textAlign(RIGHT, CENTER);
            text(`~${endangeredSpecies.toLocaleString('it-IT')}`, rightMargin, y2 + 6);

            fill(148, 163, 184, 240 * r2.alpha);
            textFont('sans-serif');
            textSize(11.5);
            textAlign(LEFT, CENTER);
            text("Foresta dissolta", leftMargin, y2 + 38);

            fill(56, 189, 248, 255 * r2.alpha);
            textFont('Georgia');
            textSize(19);
            textAlign(RIGHT, CENTER);
            text(`~${lostTrees.toLocaleString('it-IT')} ha`, rightMargin, y2 + 38);

            stroke(255, 255, 255, 22 * r2.alpha);
            strokeWeight(1);
            line(leftMargin, y2 + 62, rightMargin, y2 + 62);

            let r3 = getBlockReveal(3);
            let y3 = contentY + 142 + r3.offsetY;

            if (keystoneSpecies !== "") {
                noStroke();
                fill(148, 163, 184, 240 * r3.alpha);
                textFont('sans-serif');
                textSize(11.5);
                textAlign(LEFT, TOP);
                text("Bio-indicatori locali", leftMargin, y3);

                fill(255, 255, 255, 225 * r3.alpha);
                textFont('Georgia');
                textStyle(ITALIC);
                textSize(13.5);
                text(keystoneSpecies, leftMargin, y3 + 18, hudW - 40, 36);
                textStyle(NORMAL);
            }

            if (currentTimelineYear >= 2030 && selectedFeatureIndex !== -1) {
                fill(244, 63, 94, 245 * r3.alpha);
                textFont('sans-serif');
                textSize(11.5);
                textAlign(LEFT, CENTER);
                text("⚠ Erosione territoriale attiva (oltre 2030)", leftMargin, y3 + 64);
            }
        }

        let footerY = hudY + panelH - 18;
        noStroke();
        fill(148, 163, 184, 170);
        textFont('sans-serif');
        textSize(11);
        textAlign(RIGHT, CENTER);
        let switchLabel = activeHudTab === 0 ? "Vedi impatti ecosistemici →" : "← Torna ai dati termici";
        let isFooterHover = mouseX > leftMargin && mouseX < rightMargin && mouseY > footerY - 12 && mouseY < footerY + 12;
        if (isFooterHover) {
            fill(255);
            cursor(HAND);
        }
        text(switchLabel, rightMargin, footerY);

    } else {
        fill(148, 163, 184);
        noStroke();
        textFont('Georgia');
        textStyle(ITALIC);
        textAlign(LEFT, TOP);
        textSize(14);
        text("Esplora gli hotspot pulsanti o tocca un punto del planisfero per interrogare i dati termici ed ecosistemici.", leftMargin, contentY + 8, hudW - 40, 90);
        textStyle(NORMAL);
    }
}

function drawMapControls() {
    let btnSize = 36;
    let gap = 6;
    let ctrlX = width - btnSize - 28;
    let ctrlY = height - (btnSize * 5 + gap * 4) - 28;

    const buttons = [
        { id: 'zoomIn',  label: "Zoom avanti (+)" },
        { id: 'zoomOut', label: "Zoom indietro (-)" },
        { id: 'reset',   label: "Centra planisfero" },
        { id: 'hideUi',  label: "Nascondi interfaccia [H]" },
        { id: 'info',    label: "Relazione di progetto" }
    ];

    for (let i = 0; i < buttons.length; i++) {
        let bx = ctrlX;
        let by = ctrlY + i * (btnSize + gap);
        let cx = bx + btnSize / 2;
        let cy = by + btnSize / 2;

        let isHover = mouseX > bx && mouseX < bx + btnSize && mouseY > by && mouseY < by + btnSize;
        let isActive = (buttons[i].id === 'info' && showInfoModal);

        if (isHover) cursor(HAND);

        strokeWeight(1);
        if (isActive) {
            stroke(244, 63, 94);
            fill(244, 63, 94, 40);
        } else if (isHover) {
            stroke(255, 255, 255, 160);
            fill(20, 34, 56, 235);
        } else {
            stroke(255, 255, 255, 55);
            fill(6, 12, 22, 210);
        }
        rect(bx, by, btnSize, btnSize);

        stroke(255);
        strokeWeight(1.6);
        noFill();

        if (buttons[i].id === 'zoomIn') {
            line(cx - 6, cy, cx + 6, cy);
            line(cx, cy - 6, cx, cy + 6);
        } else if (buttons[i].id === 'zoomOut') {
            line(cx - 6, cy, cx + 6, cy);
        } else if (buttons[i].id === 'reset') {
            let s = 6.5;
            let c = 3;
            line(cx - s, cy - s, cx - s + c, cy - s);
            line(cx - s, cy - s, cx - s, cy - s + c);

            line(cx + s, cy - s, cx + s - c, cy - s);
            line(cx + s, cy - s, cx + s, cy - s + c);

            line(cx - s, cy + s, cx - s + c, cy + s);
            line(cx - s, cy + s, cx - s, cy + s - c);

            line(cx + s, cy + s, cx + s - c, cy + s);
            line(cx + s, cy + s, cx + s, cy + s - c);

            fill(255);
            noStroke();
            ellipse(cx, cy, 3, 3);
        } else if (buttons[i].id === 'hideUi') {
            arc(cx, cy, 17, 11, PI, TWO_PI);
            arc(cx, cy, 17, 11, 0, PI);
            fill(255);
            noStroke();
            ellipse(cx, cy, 4.5, 4.5);
        } else if (buttons[i].id === 'info') {
            noStroke();
            fill(255);
            textFont('Georgia');
            textStyle(ITALIC);
            textSize(18);
            textAlign(CENTER, CENTER);
            text("i", cx, cy - 1);
            textStyle(NORMAL);
        }

        if (isHover) {
            let tipText = buttons[i].label;
            textFont('sans-serif');
            textSize(11.5);
            let tipW = textWidth(tipText) + 20;
            let tipH = 26;
            let tipX = bx - tipW - 10;
            let tipY = cy - tipH / 2;

            fill(6, 12, 22, 240);
            stroke(255, 255, 255, 70);
            strokeWeight(1);
            rect(tipX, tipY, tipW, tipH);

            noStroke();
            fill(255);
            textAlign(CENTER, CENTER);
            text(tipText, tipX + tipW / 2, cy);
        }
    }
}

function drawPinModal() {
    fill(6, 12, 22, 245);
    stroke(244, 63, 94, 140);
    strokeWeight(1);
    let mX = width / 2 - 175;
    let mY = height / 2 - 105;
    rect(mX, mY, 350, 200);
    
    fill(244, 63, 94);
    noStroke();
    textAlign(LEFT, TOP);
    textFont('sans-serif');
    textSize(11.5);
    text(`Osservatorio critico · #${activeSelectedMarker.id}`, mX + 20, mY + 18);

    fill(255);
    textFont('Georgia');
    textSize(17);
    text(activeSelectedMarker.name, mX + 20, mY + 38);
    
    fill(148, 163, 184);
    textFont('sans-serif');
    textSize(12.5);
    text(activeSelectedMarker.desc, mX + 20, mY + 66, 310, 75);
    
    noFill();
    stroke(255, 255, 255, 100);
    rect(mX + 210, mY + 152, 120, 30);
    fill(255);
    noStroke();
    textFont('sans-serif');
    textSize(11.5);
    textAlign(CENTER, CENTER);
    text("Chiudi scheda", mX + 270, mY + 167);
}

function getRelazioneModalBounds() {
    let mW = min(640, width - 60);
    let mH = min(490, height - 60);
    return {
        x: width / 2 - mW / 2,
        y: height / 2 - mH / 2,
        w: mW,
        h: mH
    };
}

function drawInfoModal() {
    noStroke();
    fill(6, 12, 22, 195);
    rect(0, 0, width, height);

    let b = getRelazioneModalBounds();
    let pad = 28;
    let innerW = b.w - pad * 2;
    let sec = relazioneSections[activeRelazioneTab];

    fill(6, 12, 22, 252);
    stroke(56, 189, 248, 130);
    strokeWeight(1);
    rect(b.x, b.y, b.w, b.h);

    fill(56, 189, 248);
    noStroke();
    textAlign(LEFT, TOP);
    textFont('sans-serif');
    textSize(11.5);
    text("Relazione di progetto · MELT . 0°C", b.x + pad, b.y + 22);

    let closeTopX = b.x + b.w - pad - 24;
    let closeTopY = b.y + 18;
    let isCloseTopHover = mouseX > closeTopX && mouseX < closeTopX + 24 && mouseY > closeTopY && mouseY < closeTopY + 24;
    if (isCloseTopHover) cursor(HAND);
    stroke(isCloseTopHover ? color(244, 63, 94) : color(255, 255, 255, 100));
    strokeWeight(1.4);
    line(closeTopX + 6, closeTopY + 6, closeTopX + 18, closeTopY + 18);
    line(closeTopX + 18, closeTopY + 6, closeTopX + 6, closeTopY + 18);

    noStroke();
    fill(255);
    textFont('Georgia');
    textStyle(ITALIC);
    textSize(21);
    text(sec.subtitle, b.x + pad, b.y + 42);
    textStyle(NORMAL);

    let tabY = b.y + 82;
    let tabH = 32;
    let tabW = innerW / relazioneSections.length;

    for (let i = 0; i < relazioneSections.length; i++) {
        let tx = b.x + pad + i * tabW;
        let isActive = activeRelazioneTab === i;
        let isHover = mouseX > tx && mouseX < tx + tabW && mouseY > tabY && mouseY < tabY + tabH;
        if (isHover) cursor(HAND);

        noStroke();
        fill(isActive ? color(255, 255, 255, 20) : (isHover ? color(255, 255, 255, 8) : color(0, 0)));
        rect(tx, tabY, tabW, tabH);

        stroke(isActive ? color(244, 63, 94) : color(255, 255, 255, 30));
        strokeWeight(isActive ? 1.8 : 1);
        line(tx, tabY + tabH, tx + tabW, tabY + tabH);

        noStroke();
        fill(isActive ? 255 : color(148, 163, 184));
        textFont('sans-serif');
        textSize(11.5);
        textAlign(CENTER, CENTER);
        text(relazioneSections[i].tab, tx + tabW / 2, tabY + tabH / 2);
    }

    let textY = tabY + tabH + 24;
    noStroke();
    textFont('sans-serif');
    textSize(13.2);
    textLeading(20.5);
    textAlign(LEFT, TOP);

    for (let pIdx = 0; pIdx < sec.paragraphs.length; pIdx++) {
        fill(pIdx === 0 ? color(226, 232, 240) : color(148, 163, 184));
        let para = sec.paragraphs[pIdx];
        text(para, b.x + pad, textY, innerW, 110);
        let estLines = max(2, ceil(textWidth(para) / (innerW - 12)));
        textY += estLines * 20.5 + 14;
    }

    let footerLineY = b.y + b.h - 56;
    stroke(255, 255, 255, 25);
    strokeWeight(1);
    line(b.x + pad, footerLineY, b.x + b.w - pad, footerLineY);

    let btnY = b.y + b.h - 44;
    let btnH = 30;

    if (activeRelazioneTab > 0) {
        let prevX = b.x + pad;
        let prevW = 110;
        let isPrevHover = mouseX > prevX && mouseX < prevX + prevW && mouseY > btnY && mouseY < btnY + btnH;
        if (isPrevHover) cursor(HAND);
        noStroke();
        fill(isPrevHover ? 255 : color(148, 163, 184));
        textFont('sans-serif');
        textSize(12);
        textAlign(LEFT, CENTER);
        text("← Precedente", prevX, btnY + btnH / 2);
    }

    let nextW = 145;
    let nextX = b.x + b.w - pad - nextW;
    let isNextHover = mouseX > nextX && mouseX < nextX + nextW && mouseY > btnY && mouseY < btnY + btnH;
    if (isNextHover) cursor(HAND);

    let isLast = activeRelazioneTab === relazioneSections.length - 1;
    noFill();
    stroke(isNextHover ? color(244, 63, 94) : color(255, 255, 255, 110));
    if (isNextHover) fill(244, 63, 94, 25);
    rect(nextX, btnY, nextW, btnH);

    fill(255);
    noStroke();
    textFont('sans-serif');
    textSize(12);
    textAlign(CENTER, CENTER);
    text(isLast ? "Torna all'atlante" : "Successivo →", nextX + nextW / 2, btnY + btnH / 2);
}

function advanceBriefing() {
    if (briefingStep < briefingSteps.length - 1) {
        briefingStep++;
        briefingStepAlpha = 0;
    } else {
        countdownStartMillis = millis();
        gameState = 'loading';
    }
}

function stepBackBriefing() {
    if (briefingStep > 0) {
        briefingStep--;
        briefingStepAlpha = 0;
    } else {
        gameState = 'intro';
    }
}

function skipToMap() {
    transitionProgress = 0.25;
    gameState = 'transition';
}

function keyPressed() {
    if (gameState === 'briefing') {
        if (keyCode === ENTER || key === ' ' || keyCode === RIGHT_ARROW) {
            advanceBriefing();
        } else if (keyCode === LEFT_ARROW || keyCode === BACKSPACE) {
            stepBackBriefing();
        } else if (keyCode === ESCAPE) {
            skipToMap();
        }
        return;
    }

    if (gameState === 'loading') {
        if (keyCode === ENTER || key === ' ') {
            transitionProgress = 0;
            gameState = 'transition';
        } else if (keyCode === LEFT_ARROW || keyCode === BACKSPACE) {
            briefingStep = briefingSteps.length - 1;
            briefingStepAlpha = 0;
            gameState = 'briefing';
        } else if (keyCode === ESCAPE) {
            skipToMap();
        }
        return;
    }

    if (gameState !== 'map') return;

    if (showInfoModal) {
        if (keyCode === ESCAPE) {
            showInfoModal = false;
        } else if (keyCode === RIGHT_ARROW) {
            activeRelazioneTab = (activeRelazioneTab + 1) % relazioneSections.length;
        } else if (keyCode === LEFT_ARROW) {
            activeRelazioneTab = (activeRelazioneTab - 1 + relazioneSections.length) % relazioneSections.length;
        }
        return;
    }

    if (keyCode === ESCAPE) {
        if (exhibitionMode) {
            exhibitionMode = false;
            return;
        }
        activeSelectedMarker = null;
        return;
    }

    if (key === 'h' || key === 'H') {
        exhibitionMode = !exhibitionMode;
    } else if (key === 's' || key === 'S') {
        saveCanvas(`MELT_0C_${currentTimelineYear}`, 'png');
        captureFlashAlpha = 180;
    } else if (key === ' ') {
        if (selectedClimatePoint) toggleTimelinePlay();
    } else if (key === 'Tab' || keyCode === TAB) {
        if (selectedClimatePoint) {
            activeHudTab = 1 - activeHudTab;
            hudRevealTimer = 0.15;
            return false;
        }
    }
}

function mousePressed() {
    if (gameState === 'intro') {
        let btnW = 220;
        let btnH = 44;
        let btnX = width / 2 - btnW / 2;
        let btnY = height / 2 + 105;

        if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
            briefingStep = 0;
            briefingStepAlpha = 0;
            gameState = 'briefing';
        }
        return;
    }

    if (gameState === 'briefing') {
        let backW = 104;
        let backH = 30;
        let backX = 30 + 18;
        let backY = 30 + 16;
        if (mouseX > backX && mouseX < backX + backW && mouseY > backY && mouseY < backY + backH) {
            stepBackBriefing();
            return;
        }

       
        let skipW = 84;
        let skipH = 30;
        let skipX = width - 30 - skipW - 18;
        let skipY = 30 + 16;
        if (mouseX > skipX && mouseX < skipX + skipW && mouseY > skipY && mouseY < skipY + skipH) {
            skipToMap();
            return;
        }

        let btnW = 210;
        let btnH = 44;
        let btnX = width / 2 - btnW / 2;
        let btnY = height / 2 + 105;

        if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
            advanceBriefing();
        }
        return;
    }

    if (gameState === 'loading') {
        let backW = 104;
        let backH = 30;
        let backX = 30 + 18;
        let backY = 30 + 16;
        if (mouseX > backX && mouseX < backX + backW && mouseY > backY && mouseY < backY + backH) {
            briefingStep = briefingSteps.length - 1;
            briefingStepAlpha = 0;
            gameState = 'briefing';
            return;
        }

    
        let btnW = 225;
        let btnH = 46;
        let btnX = width / 2 - btnW / 2;
        let btnY = height / 2 + 114;

        if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
            transitionProgress = 0;
            gameState = 'transition';
        }
        return;
    }

    if (gameState === 'transition') return;

    if (exhibitionMode) {
        let btnW = 175;
        let btnH = 38;
        let btnX = width - btnW - 28;
        let btnY = height - btnH - 28;
        if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
            exhibitionMode = false;
            return;
        }
    }

    if (activeSelectedMarker && !exhibitionMode) {
        let mX = width / 2 - 175;
        let mY = height / 2 - 105;
        if (mouseX > mX + 210 && mouseX < mX + 330 && mouseY > mY + 152 && mouseY < mY + 182) {
            activeSelectedMarker = null; 
        }
        return;
    }

    if (showInfoModal && !exhibitionMode) {
        let b = getRelazioneModalBounds();
        let pad = 28;
        let innerW = b.w - pad * 2;

        let closeTopX = b.x + b.w - pad - 24;
        let closeTopY = b.y + 18;
        if (mouseX < b.x || mouseX > b.x + b.w || mouseY < b.y || mouseY > b.y + b.h ||
            (mouseX > closeTopX && mouseX < closeTopX + 24 && mouseY > closeTopY && mouseY < closeTopY + 24)) {
            showInfoModal = false;
            return;
        }

        let tabY = b.y + 82;
        let tabH = 32;
        let tabW = innerW / relazioneSections.length;
        if (mouseY > tabY && mouseY < tabY + tabH) {
            for (let i = 0; i < relazioneSections.length; i++) {
                let tx = b.x + pad + i * tabW;
                if (mouseX > tx && mouseX < tx + tabW) {
                    activeRelazioneTab = i;
                    return;
                }
            }
        }

        let btnY = b.y + b.h - 44;
        let btnH = 30;
        if (mouseY > btnY && mouseY < btnY + btnH) {
            if (activeRelazioneTab > 0 && mouseX > b.x + pad && mouseX < b.x + pad + 110) {
                activeRelazioneTab--;
                return;
            }
            let nextW = 145;
            let nextX = b.x + b.w - pad - nextW;
            if (mouseX > nextX && mouseX < nextX + nextW) {
                if (activeRelazioneTab < relazioneSections.length - 1) {
                    activeRelazioneTab++;
                } else {
                    showInfoModal = false;
                }
                return;
            }
        }
        return;
    }

    let currentPanelH = selectedClimatePoint ? hudH : 225;
    if (!exhibitionMode && mouseX > hudX && mouseX < hudX + hudW && mouseY > hudY && mouseY < hudY + currentPanelH) {
        if (selectedClimatePoint) {
            let leftMargin = hudX + 20;
            let rightMargin = hudX + hudW - 20;

            let tabW = (hudW - 40) / 2;
            let tabY = hudY + 120;
            if (mouseY > tabY && mouseY < tabY + 30) {
                if (mouseX > leftMargin && mouseX < leftMargin + tabW && activeHudTab !== 0) {
                    activeHudTab = 0;
                    hudRevealTimer = 0.15;
                } else if (mouseX >= leftMargin + tabW && mouseX < rightMargin && activeHudTab !== 1) {
                    activeHudTab = 1;
                    hudRevealTimer = 0.15;
                }
                return;
            }

            let footerY = hudY + currentPanelH - 18;
            if (mouseY > footerY - 12 && mouseY < footerY + 12) {
                activeHudTab = 1 - activeHudTab;
                hudRevealTimer = 0.15;
                return;
            }

            if (activeHudTab === 0) {
                let btnX = rightMargin - 90;
                let btnY = hudY + 187;
                if (mouseX > btnX && mouseX < btnX + 90 && mouseY > btnY && mouseY < btnY + 28) {
                    toggleTimelinePlay();
                    return;
                }
                let sliderY = hudY + 236;
                if (mouseY > sliderY - 16 && mouseY < sliderY + 16) {
                    isDraggingSlider = true;
                    updateSliderFromMouse();
                    updateClimateCalculations(null, false);
                    return;
                }
            }
        }
        return; 
    }

    if (!exhibitionMode) {
        let btnSize = 36;
        let gap = 6;
        let ctrlX = width - btnSize - 28;
        let ctrlY = height - (btnSize * 5 + gap * 4) - 28;

        if (mouseX > ctrlX && mouseX < ctrlX + btnSize) {
            for (let i = 0; i < 5; i++) {
                let by = ctrlY + i * (btnSize + gap);
                if (mouseY > by && mouseY < by + btnSize) {
                    if (i === 0) adjustZoom(1.3);
                    else if (i === 1) adjustZoom(0.7);
                    else if (i === 2) resetView();
                    else if (i === 3) exhibitionMode = true;
                    else if (i === 4) {
                        showInfoModal = !showInfoModal;
                        if (showInfoModal) activeRelazioneTab = 0;
                    }
                    return;
                }
            }
        }
        if (mouseY < 55 || mouseY > height - 22) return;
    }
    
    clickStartTime = millis();
    isDragging = true;
    startDragX = mouseX - targetOffsetX;
    startDragY = mouseY - targetOffsetY;
}

function mouseDragged() {
    if (gameState !== 'map') return;

    if (isDraggingSlider) {
        updateSliderFromMouse();
        updateClimateCalculations(null, false);
        return;
    }
    if (isDragging) {
        targetOffsetX = mouseX - startDragX;
        targetOffsetY = mouseY - startDragY;
        clampPan();
    }
}

function mouseReleased() {
    if (gameState !== 'map') return;

    if (isDraggingSlider) {
        isDraggingSlider = false;
        return;
    }
    isDragging = false;
    
    let currentPanelH = selectedClimatePoint ? hudH : 225;
    if (!exhibitionMode) {
        if (mouseX > hudX && mouseX < hudX + hudW && mouseY > hudY && mouseY < hudY + currentPanelH) return;
        
        let btnSize = 36;
        let gap = 6;
        let ctrlX = width - btnSize - 28;
        let ctrlY = height - (btnSize * 5 + gap * 4) - 28;
        if (mouseX > ctrlX && mouseX < ctrlX + btnSize && mouseY > ctrlY && mouseY < ctrlY + (btnSize * 5 + gap * 4)) return;
        
        if (mouseY < 55 || mouseY > height - 22) return;
        if (activeSelectedMarker || showInfoModal) return;
    } else {
        let btnW = 175;
        let btnH = 38;
        let btnX = width - btnW - 28;
        let btnY = height - btnH - 28;
        if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) return;
    }

    if (millis() - clickStartTime < 250) {
        const mouseMapX = (mouseX - targetOffsetX) / targetZoom;
        const mouseMapY = (mouseY - targetOffsetY) / targetZoom;

        let clickedMarker = null;
        markers.forEach((m) => {
            const pos = geoToMap(m.lon, m.lat);
            const pinScale = constrain(1 / (targetZoom * 0.8), 0.7, 1.25);
            if (dist(mouseMapX, mouseMapY, pos.x, pos.y) < 22 * pinScale) {
                clickedMarker = m;
            }
        });

        if (clickedMarker) {
            activeSelectedMarker = clickedMarker;
            selectedClimatePoint = { lat: clickedMarker.lat, lon: clickedMarker.lon };
            climateParticles = [];
            hudRevealTimer = 0;
            
            let oldIndex = selectedFeatureIndex;
            selectedFeatureIndex = findFeatureIndexAt(clickedMarker.lon, clickedMarker.lat);
            if (selectedFeatureIndex !== oldIndex) {
                fadeProgress = 0;
            }
            
            updateClimateCalculations(clickedMarker, true);
        } else {
            const geo = mapToGeo(mouseMapX, mouseMapY);
            if (Math.abs(geo.lat) <= 85) {
                selectedClimatePoint = { lat: geo.lat, lon: geo.lon };
                climateParticles = [];
                hudRevealTimer = 0;
                
                let oldIndex = selectedFeatureIndex;
                selectedFeatureIndex = findFeatureIndexAt(geo.lon, geo.lat);
                if (selectedFeatureIndex !== oldIndex) {
                    fadeProgress = 0; 
                }

                updateClimateCalculations(null, true);
            }
        }
    }
}

function mouseWheel(event) {
    if (gameState !== 'map') return;
    if (showInfoModal || activeSelectedMarker) return;

    if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
        const zoomFactor = event.delta > 0 ? 0.88 : 1.14;
        adjustZoom(zoomFactor, mouseX, mouseY);
        return false;
    }
}

function updateSliderFromMouse() {
    let leftMargin = hudX + 20;
    let rightMargin = hudX + hudW - 20;
    let val = map(mouseX, leftMargin, rightMargin, 1900, 2050);
    currentTimelineYear = constrain(Math.round(val), 1900, 2050);
}

function updateClimateCalculations(hotspotOverride = null, isNewLocation = false) {
    if (!selectedClimatePoint) return;

    let oldVal = localAnomaly;
    let hadPrevious = (previousAnomaly !== null || isNewLocation && displayedAnomaly > 0);

    const lat = selectedClimatePoint.lat;
    const lon = selectedClimatePoint.lon;
    const absLat = Math.abs(lat);

    if (selectedFeatureIndex !== -1 && worldGeoJSON && worldGeoJSON.features[selectedFeatureIndex]) {
        let props = worldGeoJSON.features[selectedFeatureIndex].properties;
        countryName = (props && props.name) ? props.name : "Territorio emerso";
    } else {
        countryName = "Bacino oceanico";
    }

    let amplFactor = map(absLat, 0, 90, 1.05, 2.5);

    if (absLat > 60) {
        regionName = "Regione Polare";
        poeticLoss = "Permafrost · Ghiaccio perenne";
        keystoneSpecies = "Ursus maritimus · Odobenus rosmarus";
    } else if (absLat < 23.5) {
        regionName = "Fascia Tropicale";
        poeticLoss = "Foresta primaria · Barriere coralline";
        keystoneSpecies = "Panthera onca · Acropora cervicornis";
    } else {
        regionName = "Fascia Temperata";
        poeticLoss = "Ecosistemi boschivi · Riserve idriche";
        keystoneSpecies = "Posidonia oceanica · Apis mellifera";
    }

    if (hotspotOverride) {
        countryName = hotspotOverride.name;
        poeticLoss = hotspotOverride.loss;
        keystoneSpecies = hotspotOverride.species;
    }

    const progressRatio = Math.max(0, (currentTimelineYear - 1900) / 150);
    const baseAnomaly = Math.pow(progressRatio, 2.2) * 1.8;

    let spatialVariation = sin(lat * 0.08) * cos(lon * 0.08) * 0.5 + sin((lat + lon) * 0.03) * 0.3;
    
    localAnomaly = (baseAnomaly * amplFactor) + (spatialVariation * progressRatio * 1.2);
    localAnomaly = Math.max(0, localAnomaly);

    if (isNewLocation) {
        if (hadPrevious) {
            previousAnomaly = oldVal;
            anomalyDelta = localAnomaly - oldVal;
        } else {
            previousAnomaly = 0;
            anomalyDelta = localAnomaly;
        }
        anomalyHighlight = 1.0; 
    }

    if (localAnomaly < 1.5) {
        climateStatusLabel = "Entro la soglia di sicurezza";
    } else if (localAnomaly < 2.5) {
        climateStatusLabel = "Soglia Accordo di Parigi (+1.5°C) superata";
    } else {
        climateStatusLabel = "Point of no return · Collasso sistemico";
    }

    seaLevelRiseCm = Math.pow(progressRatio, 1.85) * 68 * (1 + spatialVariation * 0.15);
    seaLevelRiseCm = Math.max(0, seaLevelRiseCm);

    iceLossPercent = constrain(Math.pow(progressRatio, 1.6) * (absLat > 55 ? 88 : 54), 0, 99.9);
    
    let baseBiodiversity = 0;
    if (absLat < 23.5) {
        baseBiodiversity = map(absLat, 0, 23.5, 12000, 4000); 
    } else if (absLat <= 60) {
        baseBiodiversity = map(absLat, 23.5, 60, 4000, 800); 
    } else {
        baseBiodiversity = map(absLat, 60, 90, 800, 150); 
    }
    
    let riskPercentage = Math.pow(localAnomaly / 5.0, 1.8); 
    riskPercentage *= (1 + spatialVariation * 0.2); 
    
    currentRiskPercentage = constrain(riskPercentage, 0, 1);
    endangeredSpecies = Math.round(baseBiodiversity * currentRiskPercentage);
    
    let baseForestArea = (absLat < 25 || (absLat > 50 && absLat < 70)) ? 85000 : 25000;
    let deforestPercentage = Math.pow(progressRatio, 1.9) * 0.75;
    deforestPercentage *= (1 + spatialVariation * 0.3);

    currentDeforestPercentage = constrain(deforestPercentage, 0, 1);
    lostTrees = Math.round(baseForestArea * currentDeforestPercentage);
}

function toggleTimelinePlay() {
    isPlayingTimeline = !isPlayingTimeline;
    if (isPlayingTimeline) {
        if (currentTimelineYear >= 2050) currentTimelineYear = 1900;
        timelineTimer = setInterval(() => {
            currentTimelineYear += 1;
            if (currentTimelineYear > 2050) {
                currentTimelineYear = 2050;
                toggleTimelinePlay();
            } else {
                updateClimateCalculations(null, false);
            }
        }, 120);
    } else {
        if (timelineTimer) clearInterval(timelineTimer);
    }
}

function updateCursorCoords() {
    const mapX = (mouseX - offsetX) / zoom;
    const mapY = (mouseY - offsetY) / zoom;
    const geo = mapToGeo(mapX, mapY);
    currentLatDisplay = Math.abs(geo.lat).toFixed(2) + "° " + (geo.lat >= 0 ? "N" : "S");
    currentLonDisplay = Math.abs(geo.lon).toFixed(2) + "° " + (geo.lon >= 0 ? "E" : "W");
}

function adjustZoom(factor, zoomCenterX = width / 2, zoomCenterY = height / 2) {
    const newZoom = constrain(targetZoom * factor, 0.55, 5.0);
    targetOffsetX = zoomCenterX - (zoomCenterX - targetOffsetX) * (newZoom / targetZoom);
    targetOffsetY = zoomCenterY - (zoomCenterY - targetOffsetY) * (newZoom / targetZoom);
    targetZoom = newZoom;
    clampPan();
}

function clampPan() {
    const maxPan = 1800 * targetZoom;
    targetOffsetX = constrain(targetOffsetX, width / 2 - maxPan, width / 2 + maxPan);
    targetOffsetY = constrain(targetOffsetY, height / 2 - maxPan, height / 2 + maxPan);
}

function resetView() {
    let availableW = width - 420;
    let fitZoom = constrain(availableW / 1500, 0.65, 1.15);
    targetZoom = fitZoom;
    targetOffsetX = width / 2 + 150;
    targetOffsetY = height / 2 + 15;
}