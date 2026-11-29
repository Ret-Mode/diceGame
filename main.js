const BLACK = 'black';
const GRAY = 'gray';
const RED = 'red';

const dices = [
    { value: 1, kept: false, old: false, color: BLACK },
    { value: 1, kept: false, old: false, color: BLACK },
    { value: 1, kept: false, old: false, color: BLACK },
    { value: 1, kept: false, old: false, color: BLACK },
    { value: 1, kept: false, old: false, color: BLACK }
];

const GAME_PLAYER_TURN = 0;
const GAME_AI_TURN = 0;

let pointGroups = [];

const pointVals = { last: 0, current: 0, currentMax: 0};

const config = {};

let pcPlayers = [
    { name: "Player1", points: 0, ai:"HUMAN"},
    { name: "Player2", points: 0, ai:"HUMAN"}
];

let aiPlayers = [
    { name: "Arnold 75%", points: 0, ai:"CPU"},
    { name: "Barney 25%", points: 0, ai:"CPU"},
    { name: "Clyde Random", points: 0, ai:"CPU"}
];

let players = {
    currentNum: 0,
    current: null,
    players : [],
}

function playerAddPoints() {
    pointVals.last = (pointVals.current > 0) ? pointVals.last + pointVals.currentMax: 0;
    players.current.points += pointVals.last;
    config.pointSliderArr[players.currentNum].value = players.current.points;
}

function nextPlayer() {
    players.currentNum++;
    if (players.currentNum >= players.players.length) {
        players.currentNum = 0;
    }
    players.current = players.players[players.currentNum];
}

function reset(dices) {
    dices.forEach(a => a.kept = a.old = false);
}

function rollRandomValue() {
    return Math.floor(Math.random() * 6 + 1);
}

function roll(dices) {
    dices.map(a => a.value = rollRandomValue());
}

function getPoints(diceVal, length) {
    if (diceVal == 1) diceVal = 10;
    if (length == 5) {
        return diceVal == 10 ? 1000 : diceVal * 10 * 4;
    } else if (length == 4) {
        return diceVal * 10 * 2;
    } else if (length == 3) {
        return diceVal * 10;
    }
    return (diceVal == 10 || diceVal == 5) ? diceVal * length : 0;
}

function splitToGroups(dices) {
    let groups = [];
    let sDices = dices.toSorted((a, b) => a.value - b.value);
    let len = sDices.length;
    let options = [
        [0, 5, []], [0, 4, [4]], [1, 5, [0]], [0, 3, [3, 4]], [1, 4, [0, 4]], [2, 5, [0, 1]]
    ];
    for (let [from, to, rest] of options) {
        if (len >= to && sDices[from].value == sDices[to - 1].value) {
            groups.push(sDices.slice(from, to));
            rest.map(a => { if (a < len) groups.push([sDices[a]]) });
            return groups;
        }
    }
    return sDices.map(a => [a]);
}

function updateAfterToggle(points, enableReroll) {
    config.ld.map((a, ind) => { a.innerHTML = dices[ind].value; a.className = dices[ind].color });
    config.resultText.innerHTML = `${players.current.name} Current Roll: ${pointVals.current} Total ${pointVals.last + pointVals.current} CurrentPts: ${players.current.points}`;
    config.roll.disabled = !enableReroll;
    config.pass.disabled = false;
}

function updateView(points, enableReroll) {
    config.d.map((a, ind) => {a.disabled = dices[ind].old; a.checked = dices[ind].kept;});
    updateAfterToggle(points, enableReroll);
}

function actualRoll(sDices) {
    roll(sDices);
    pointGroups = splitToGroups(sDices);
    pointVals.current = pointVals.currentMax = pointGroups.reduce((prev, a) => {
        a.forEach(b => b.color = BLACK);
        let p = getPoints(a[0].value, a.length);
        a.map(b => b.kept = p > 0);
        return prev + p;
    }, 0);
    updateView(pointVals, pointVals.current > 0);
}

function startPlayerTurn() {
    reset(dices);
    pointVals.last = 0;
    pointVals.current = 0;
    pointVals.currentMax = 0;
    reroll();
}

function step(timestamp) {

    requestAnimationFrame(step);
}

function createPlayerSlider() {
    let s = document.createElement("input");
    s.setAttribute("list","pointZones")
    s.setAttribute("type","range");
    s.setAttribute("min","0");
    s.setAttribute("max","1000");
    s.setAttribute("disabled","true");
    s.setAttribute("value","0");
    return s;
}

//===== APIS
function initWindow() {
    config.resultText = document.getElementById("result");
    config.d = ["d0", "d1", "d2", "d3", "d4"].map(a => document.getElementById(a));
    config.ld = ["ld0", "ld1", "ld2", "ld3", "ld4"].map(a => document.getElementById(a));
    config.p = ["p0", "p1","p2"].map(a => document.getElementById(a));
    config.ai = ["ai0", "ai1","ai2"].map(a => document.getElementById(a));

    for (let i = 0; i < 5; ++i) {
        config.d[i].checked = false;
    }
    config.roll = document.getElementById("rollButton");
    config.pass = document.getElementById("passButton");
    config.pointSliders = document.getElementById("pointSliders");
    config.pointSliderArr = [];
    getChart(5, document.getElementById("5k6"));
    getChart(4, document.getElementById("4k6"));
    getChart(3, document.getElementById("3k6"));
    getChart(2, document.getElementById("2k6"));
    getChart(1, document.getElementById("1k6"));

    newGame();
    requestAnimationFrame(step);
}

function newGame() {
    pcPlayers.map(a=>a.points=0);
    aiPlayers.map(a=>a.points=0);
    let pl = []
    for (let i = 0; i < 3; ++i){
        if (config.p[i].checked) {
            if (i == 1) {
                pl.push(pcPlayers[0]);
            } else if (i == 2) {
                pl.push(pcPlayers[0]);
                pl.push(pcPlayers[1]);
            }
        }
    }
    config.ai.forEach((a, ind) => a.checked ? pl.push(aiPlayers[ind]):null);
    players.currentNum = 0;
    players.players = pl;
    players.current = players.players[players.currentNum];
    config.pointSliders.innerHTML = '';
    config.pointSliderArr = [];
    players.players.map(a => {
        let row = document.createElement("tr");
        let nameCol = document.createElement("td");
        nameCol.innerHTML = a.name;
        let ptSlider = document.createElement('td');
        let slider = createPlayerSlider(); 
        ptSlider.appendChild(slider);
        row.appendChild(nameCol);
        row.appendChild(ptSlider);
        config.pointSliders.appendChild(row);
        config.pointSliderArr.push(slider);
    });
    startPlayerTurn();
}

function reroll() {
    pointVals.last += pointVals.current;
    dices.map(a => a.old ||= a.kept);
    let sDices = dices.filter(a => !a.old);
    if (sDices.length == 0) {
        sDices = dices;
    } else {
        dices.forEach(a => a.color = (a.old ? GRAY : a.color));
    }
    reset(sDices);
    actualRoll(sDices);
}

function passTurn() {
    playerAddPoints();
    nextPlayer();
    startPlayerTurn();
}

function toggleDice(ind) {
    dices[ind].kept = config.d[ind].checked;
    let enableReroll = true;
    pointVals.current = pointGroups.reduce((prev, a) => {
        a.forEach(b => b.color = BLACK);
        let newA = a.filter(b => b.kept);
        let p = 0;
        if (newA?.length > 0) {
            p = getPoints(newA[0].value, newA.length);
            if (p == 0) {
                enableReroll = false;
                newA.forEach(b => b.color = RED);
            } 
        }
        return prev + p;
    }, 0);
    updateAfterToggle(pointVals, enableReroll && pointVals.current > 0);
}

//===== Probabilities and plots
function createDistribution(dicesNum) {
    let dist = {};
    let total = Math.pow(6, dicesNum);
    let vals = [];
    for (let i = 0; i < dicesNum; ++i) vals.push(1);
    let dices = vals.map(a => { return { value: a }; });
    do {
        dices.forEach((a, b) => a.value = vals[b]);

        let pts = splitToGroups(dices).reduce((a, b) => a + getPoints(b[0].value, b.length), 0);
        dist[String(pts)] = (dist[String(pts)] ??= 0) + 100 / total;
        vals[0]++;
        for (let i = 0; i < dicesNum - 1; ++i) {
            if (vals[i] > 6) {
                vals[i] = 1;
                vals[i + 1]++;
            } else {
                break;
            }
        }
    } while (vals[dicesNum - 1] <= 6);
    let sortedLabels = Object.keys(dist).sort((a, b) => Number(a) - Number(b));
    return {
        labels: sortedLabels,
        values: sortedLabels.map(a => dist[a]),
        incremental: sortedLabels.map((sum => a => sum += dist[a])(0)),
        decremental: sortedLabels.toReversed().map((sum => a => sum += dist[a])(0)).reverse()
    }
}

function getChart(diceNum, element) {
    let d = createDistribution(diceNum);
    return new Chart(
        element,
        {
            type: 'line',
            data: {
                labels: d.labels,
                datasets: [
                    { label: 'Equal', data: d.values },
                    { label: 'Less or Equal', data: d.incremental },
                    { label: 'Greater or Equal', data: d.decremental }
                ]
            },
            options: {
                interaction: { intersect: false, mode: 'nearest', axis: 'x' },
                scales: { x: { ticks: { display: true, autoSkip: false } } }
            }
        }
    );
}
