const AmauryImg = document.getElementById("AmauryImage");
const PoutineImg = document.getElementById("poutineImage");
const TrudeauImg1 = document.getElementById("TrudeauImage");
const TrudeauImg2 = document.getElementById("TrudeauImage2");
const TrudeauImg3 = document.getElementById("TrudeauImage3");
const scoreValue = document.getElementById("scoreValue");
const startButton = document.getElementById("startButton");
const playerCreation = document.getElementById("playerCreation");
const playerNameInput = document.getElementById("playerName");
const createPlayerButton = document.getElementById("createPlayerButton");
const playerMessage = document.getElementById("playerMessage");
const leaderboardEntries = document.getElementById("leaderboardEntries");
const leaderboardMessage = document.getElementById("leaderboardMessage");
const gameOverScreen = document.getElementById("gameOverScreen");
const scoreSaveMessage = document.getElementById("scoreSaveMessage");
const homeButton = document.getElementById("homeButton");
const replayButton = document.getElementById("replayButton");
const backgroundMusic = document.getElementById("backgroundMusic");
const bruit_croquer = document.getElementById("croc");

let currentMouse = { x: 0, y: 0 };
let score = 0;
let gameOver = false;
let activePageIsGame = false;

async function refreshLeaderboard() {
    try {
        const players = await window.getLeaderboard();
        leaderboardEntries.replaceChildren();

        if (players.length === 0) {
            leaderboardMessage.textContent = "Aucun joueur pour l'instant.";
            return;
        }

        leaderboardMessage.textContent = "";
        players.forEach((player) => {
            const entry = document.createElement("li");
            entry.textContent = `${player.name} — ${player.highest_score}`;
            leaderboardEntries.appendChild(entry);
        });
    } catch (error) {
        console.error("Unable to load leaderboard:", error);
        leaderboardMessage.textContent = "Classement temporairement indisponible.";
    }
}

function createTrudeauInstance(image, linearVelocity, angularVelocity, mass, inertia) {
    return {
        Image: image,
        ellipse: null,
        linearVelocity: { x: linearVelocity.x, y: linearVelocity.y },
        angularVelocity,
        omega: 0.0,
        mass,
        inertia,
        collisionMarkerOwners: new Map()
    };
}

// 5,5
const Trudeau1 = createTrudeauInstance(
    TrudeauImg1,
    { x: 5, y: 5 },
    0.01,
    10,
    100
);

// -4,6
const Trudeau2 = createTrudeauInstance(
    TrudeauImg2,
    { x: -4, y: 6},
    -0.01,
    10,
    100
);

// 3, -7
const Trudeau3 = createTrudeauInstance(
    TrudeauImg3,
    { x: 3, y: -7},
    0.01,
    10,
    100
);
const Trudeaux = [Trudeau1, Trudeau2, Trudeau3];

// element Amaury qui regroupe image, ellipse et propriétés intrinsèques meme si certaines prop inutiles pour le moment
const Amaury = {
    Image: AmauryImg,
    ellipse: null,
    mouth_circle: null,
    omega:0.0,
    mass: 1,
    inertia: 1
};

const Poutine = {
    Image: PoutineImg,
    circle: null
};

const amauryEllipseCharacteristics = {
    image: AmauryImg,
    localCenter: { x: 75, y: 95 },
    c: null,
    a: 70,
    b: 95,
    phase: -Math.PI / 8,
    options: { color: 'lime', lineWidth: 4, fill: true, fillColor: 'rgba(0,255,0,0.15)' }
};

function createTrudeauEllipseCharacteristics(image) {
    return {
        image,
        localCenter: { x: 73, y: 100 },
        c: null,
        a: 40,
        b: 67,
        phase: -Math.PI / 13,
        options: { color: 'lime', lineWidth: 4, fill: true, fillColor: 'rgba(0,255,0,0.15)' }
    };
}

const amauryMouthCircleCharacteristics = {
    image: AmauryImg,
    localCenter: { x: 76, y: 142 },
    c: null,
    radius: 14,
    options: { color: 'magenta', lineWidth: 3, fill: false }
};

const poutineCircleCharacteristics = {
    image: PoutineImg,
    localCenter: { x: 25, y: 45 },
    c: null,
    radius: 20,
    options: { color: 'orange', lineWidth: 3, fill: false }
};

function createEllipse(image, c, a, b, options = {}) {
    if (!image || !c) return null;
    const rect = image.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = rect.width;
    const h = rect.height;
    if (w === 0 || h === 0) return null;

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    canvas.style.position = 'absolute';
    canvas.style.left = rect.left + 'px';
    canvas.style.top = rect.top + 'px';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = options.zIndex || '1000';
    if (options.className) canvas.className = options.className;

    /*
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    if (dpr !== 1) ctx.scale(dpr, dpr);

    const phase = options.phase || 0;

    ctx.beginPath();
    ctx.lineWidth = options.lineWidth || 3;
    ctx.strokeStyle = options.color || 'red';
    if (options.fill) {
        ctx.fillStyle = options.fillColor || 'rgba(255,0,0,0.15)';
    }

    ctx.ellipse(c.x, c.y, a, b, phase, 0, Math.PI * 2);
    if (options.fill) ctx.fill();
    ctx.stroke();
    */

    if (image._ellipseCanvas) {
        image._ellipseCanvas.remove();
    }

    // Canvas conservé pour l'état géométrique, mais pas affiché.
    image._ellipseCanvas = canvas;
    return canvas;
}

function createMouthCircle(image, c, radius, options = {}) {
    if (!image || !c) return null;
    const rect = image.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = rect.width;
    const h = rect.height;
    if (w === 0 || h === 0) return null;

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    canvas.style.position = 'absolute';
    canvas.style.left = rect.left + 'px';
    canvas.style.top = rect.top + 'px';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = options.zIndex || '1000';
    if (options.className) canvas.className = options.className;

    /*
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    if (dpr !== 1) ctx.scale(dpr, dpr);

    ctx.beginPath();
    ctx.lineWidth = options.lineWidth || 3;
    ctx.strokeStyle = options.color || 'red';
    if (options.fill) {
        ctx.fillStyle = options.fillColor || 'rgba(255,0,0,0.15)';
    }

    ctx.arc(c.x, c.y, radius, 0, Math.PI * 2);
    if (options.fill) ctx.fill();
    ctx.stroke();
    */

    if (image._mouthCircleCanvas) {
        image._mouthCircleCanvas.remove();
    }

    // Canvas conservé pour la structure du jeu, mais pas affiché.
    image._mouthCircleCanvas = canvas;
    return canvas;
}

function createPoutineCircle(image, c, radius, options = {}) {
    if (!image || !c) return null;
    const rect = image.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = rect.width;
    const h = rect.height;
    if (w === 0 || h === 0) return null;

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    canvas.style.position = 'absolute';
    canvas.style.left = rect.left + 'px';
    canvas.style.top = rect.top + 'px';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = options.zIndex || '1000';
    if (options.className) canvas.className = options.className;

    /*
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    if (dpr !== 1) ctx.scale(dpr, dpr);

    ctx.beginPath();
    ctx.lineWidth = options.lineWidth || 3;
    ctx.strokeStyle = options.color || 'red';
    if (options.fill) {
        ctx.fillStyle = options.fillColor || 'rgba(255,0,0,0.15)';
    }

    ctx.arc(c.x, c.y, radius, 0, Math.PI * 2);
    if (options.fill) ctx.fill();
    ctx.stroke();
    */

    if (image._poutineCircleCanvas) {
        image._poutineCircleCanvas.remove();
    }

    // Canvas conservé pour la structure du jeu, mais pas affiché.
    image._poutineCircleCanvas = canvas;
    return canvas;
}

function randomizePoutineImgPosition() {
    if (!PoutineImg) return;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const rect = PoutineImg.getBoundingClientRect();
    const width = rect.width || PoutineImg.naturalWidth || 100;
    const height = rect.height || PoutineImg.naturalHeight || 100;
    const maxX = Math.max(0, viewportWidth - width - 20);
    const maxY = Math.max(0, viewportHeight - height - 20);
    const x = Math.floor(Math.random() * maxX) + 10;
    const y = Math.floor(Math.random() * maxY) + 10;
    PoutineImg.style.left = x + "px";
    PoutineImg.style.top = y + "px";
}

function InitializeAmauryPosition(x_mouse, y_mouse) {
    const rect = AmauryImg.getBoundingClientRect();
    const width = rect.width || AmauryImg.naturalWidth || 100;
    const height = rect.height || AmauryImg.naturalHeight || 100;
    AmauryImg.style.left = `${x_mouse - width / 2}px`;
    AmauryImg.style.top = `${y_mouse - 3 * height / 4}px`;
    updateEllipsePosition(Amaury);
    updateMouthCirclePosition(Amaury);
}

function randomizeTrudeauPosition(Trudeau, index) {
    if (!Trudeau || !Trudeau.Image) return;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const rect = Trudeau.Image.getBoundingClientRect();
    const width = rect.width || Trudeau.Image.naturalWidth || 100;
    const height = rect.height || Trudeau.Image.naturalHeight || 100;
    const allowed_width = viewportWidth - width - 20;
    const allowed_height = viewportHeight - height - 20;
    const maxX = Math.max(0, allowed_width);
    const maxY = Math.max(0, allowed_height/5); // au positionnement initial des Trudeaux, on les veut dans le cinquième superieur de l'écran
    const x = index*allowed_width/3 + Math.floor(Math.random() * maxX)/3 + 10;
    const y = Math.floor(Math.random() * maxY) + 10;
    Trudeau.Image.style.left = x + "px";
    Trudeau.Image.style.top = y + "px";
}

function getGlobalCenter(image, localCenter) {
    if (!image) return null;
    const rect = image.getBoundingClientRect();
    return {
        x: rect.left + localCenter.x,
        y: rect.top + localCenter.y
    };
}

function getEllipseAngle(ellipse) {
    return ellipse.phase + (ellipse.omega || 0);
}

function updateEllipsePosition(Person) {
    if (!Person) return;

    const image = Person.Image;
    const ellipse = Person.ellipse;
    if (!image || !Person.ellipse || !Person.ellipse.c) return;

    const left = image.offsetLeft;
    const top = image.offsetTop;
    ellipse.c.x = left + ellipse.localCenter.x;
    ellipse.c.y = top + ellipse.localCenter.y;

    if (ellipse.canvas) {
        ellipse.canvas.style.left = left + "px";
        ellipse.canvas.style.top = top + "px";
    }
}

function updateMouthCirclePosition(Person) {
    if (!Person || !Person.Image || !Person.mouth_circle || !Person.mouth_circle.c) return;

    const image = Person.Image;
    const mouthCircle = Person.mouth_circle;
    const left = image.offsetLeft;
    const top = image.offsetTop;
    mouthCircle.c.x = left + mouthCircle.localCenter.x;
    mouthCircle.c.y = top + mouthCircle.localCenter.y;

    if (mouthCircle.canvas) {
        mouthCircle.canvas.style.left = left + "px";
        mouthCircle.canvas.style.top = top + "px";
    }
}

// Fonction pour calculer un point sur une ellipse
function getEllipsePoint(c, a, b, phi, theta) {
    const cosTheta = Math.cos(theta);
    const sinTheta = Math.sin(theta);
    const cosPhi = Math.cos(phi);
    const sinPhi = Math.sin(phi);

    return {
        x: c.x + a * cosTheta * cosPhi - b * sinTheta * sinPhi,
        y: c.y + a * cosTheta * sinPhi + b * sinTheta * cosPhi
    };
}

function getMaximaXPoints(ellipse) {
    const phi = getEllipseAngle(ellipse);
    const theta = Math.atan2(
        -ellipse.b * Math.sin(phi),
        ellipse.a * Math.cos(phi)
    );


    return {point1 : getEllipsePoint(ellipse.c, ellipse.a, ellipse.b, phi, theta),point2 : getEllipsePoint(ellipse.c, ellipse.a, ellipse.b, phi, Math.PI+theta)};
}

function getMaximaYPoints(ellipse) {
    const phi = getEllipseAngle(ellipse);
    const theta = Math.atan2(
        ellipse.b * Math.cos(phi),
        ellipse.a * Math.sin(phi)
    );
    
    return {point1 : getEllipsePoint(ellipse.c, ellipse.a, ellipse.b, phi, theta),point2 : getEllipsePoint(ellipse.c, ellipse.a, ellipse.b, phi, Math.PI+theta)};
}

function getEllipsePointDerivative(a, b, phi, theta) {
    const cosTheta = Math.cos(theta);
    const sinTheta = Math.sin(theta);
    const cosPhi = Math.cos(phi);
    const sinPhi = Math.sin(phi);

    return {
        x: -a * sinTheta * cosPhi - b * cosTheta * sinPhi,
        y: -a * sinTheta * sinPhi + b * cosTheta * cosPhi
    };
}

function displayEllipsePoint(image, ellipse, theta, color = 'red', radius = 6, markerOwner = ellipse) {
    if (!image || !ellipse || !ellipse.c) return;

    const point = getEllipsePoint(ellipse.c, ellipse.a, ellipse.b, getEllipseAngle(ellipse), theta);
    let marker = markerOwner.closestPointMarker;
    if (!marker) {
        marker = document.createElement("div");
        marker.style.position = "fixed";
        marker.style.boxSizing = "border-box";
        marker.style.border = "2px solid black";
        marker.style.borderRadius = "50%";
        marker.style.pointerEvents = "none";
        marker.style.zIndex = "2001";
        marker.style.transform = "translate(-50%, -50%)";
        document.body.appendChild(marker);
        markerOwner.closestPointMarker = marker;
    }

    marker.style.width = `${radius * 2}px`;
    marker.style.height = `${radius * 2}px`;
    marker.style.backgroundColor = color;
    marker.style.left = `${point.x}px`;
    marker.style.top = `${point.y}px`;
}

function displayEllipsePoints(ellipse1, Trudeau, theta1, theta2) {
    displayEllipsePoint(AmauryImg, ellipse1, theta1, 'red', 6, Trudeau);
    displayEllipsePoint(Trudeau.Image, Trudeau.ellipse, theta2, 'blue');
}

function displayTrudeauCollisionPoints(Trudeau1, Trudeau2, theta1, theta2) {
    let markerOwner1 = Trudeau1.collisionMarkerOwners.get(Trudeau2);
    if (!markerOwner1) {
        markerOwner1 = {};
        Trudeau1.collisionMarkerOwners.set(Trudeau2, markerOwner1);
    }

    let markerOwner2 = Trudeau2.collisionMarkerOwners.get(Trudeau1);
    if (!markerOwner2) {
        markerOwner2 = {};
        Trudeau2.collisionMarkerOwners.set(Trudeau1, markerOwner2);
    }

    displayEllipsePoint(Trudeau1.Image, Trudeau1.ellipse, theta1, 'yellow', 6, markerOwner1);
    displayEllipsePoint(Trudeau2.Image, Trudeau2.ellipse, theta2, 'yellow', 6, markerOwner2);
}

function rotateAroundEllipseCenter(image, ellipseCenter, omega) {
    if (!image) return;

    // ellipseCenter est exprimé en pixels dans l'image
    const transformOrigin = `${ellipseCenter.x}px ${ellipseCenter.y}px`;
    image.style.transformOrigin = transformOrigin;

    // omega est exprimé en radians
    const transform = `rotate(${omega}rad)`;
    image.style.transform = transform;

    if (image._ellipseCanvas) {
        image._ellipseCanvas.style.transformOrigin = transformOrigin;
        image._ellipseCanvas.style.transform = transform;
    }
}

function applyHorizontalCollision(Trudeau, collisionPoint) {
    const r = (Trudeau.ellipse.c.y - collisionPoint.y) / 500;
    const mass = Trudeau.mass;
    const inertia = Trudeau.inertia;
    const denominator = mass * r * r + inertia;
    const velocityX = Trudeau.linearVelocity.x;
    const angularVelocity = Trudeau.angularVelocity;

    Trudeau.linearVelocity.x =
        ((mass * r * r - inertia) / denominator) * velocityX +
        ((2 * mass * r * inertia) / denominator) * angularVelocity;
    Trudeau.angularVelocity =
        ((inertia - mass * r * r) / denominator) * angularVelocity +
        ((2 * mass * r) / denominator) * velocityX;
}

function applyVerticalCollision(Trudeau, collisionPoint) {
    const r = (Trudeau.ellipse.c.x - collisionPoint.x) / 500;
    const mass = Trudeau.mass;
    const inertia = Trudeau.inertia;
    const denominator = mass * r * r + inertia;
    const velocityY = Trudeau.linearVelocity.y;
    const angularVelocity = Trudeau.angularVelocity;

    Trudeau.linearVelocity.y =
        ((mass * r * r - inertia) / denominator) * velocityY +
        ((2 * mass * r * inertia) / denominator) * angularVelocity;
    Trudeau.angularVelocity =
        ((inertia - mass * r * r) / denominator) * angularVelocity +
        ((2 * mass * r) / denominator) * velocityY;
}

function moveTrudeau(Trudeau) {
    if (!Trudeau || !Trudeau.Image || !Trudeau.ellipse || !Trudeau.ellipse.canvas) return;

    const image = Trudeau.Image;
    const maxX = window.innerWidth;
    const maxY = window.innerHeight;
    const minX = 0;
    const minY = 0;
    
    const maximaXPoints = getMaximaXPoints(Trudeau.ellipse);
    const maximaYPoints = getMaximaYPoints(Trudeau.ellipse);
    const maxXPoint = maximaXPoints.point1.x > maximaXPoints.point2.x ? maximaXPoints.point1 : maximaXPoints.point2;
    const minXPoint = maximaXPoints.point1.x < maximaXPoints.point2.x ? maximaXPoints.point1 : maximaXPoints.point2;
    const maxYPoint = maximaYPoints.point1.y > maximaYPoints.point2.y ? maximaYPoints.point1 : maximaYPoints.point2;
    const minYPoint = maximaYPoints.point1.y < maximaYPoints.point2.y ? maximaYPoints.point1 : maximaYPoints.point2;

    /*
    const pointsToDisplay = [
        { name: "maxXPoint", point: maxXPoint, color: "green" },
        { name: "minXPoint", point: minXPoint, color: "green" },
        { name: "maxYPoint", point: maxYPoint, color: "green" },
        { name: "minYPoint", point: minYPoint, color: "green" }
    ];
    Trudeau.pointMarkers = Trudeau.pointMarkers || [];

    pointsToDisplay.forEach(({ name, point, color }, index) => {
        let marker = Trudeau.pointMarkers[index];
        if (!marker) {
            marker = document.createElement("div");
            marker.style.position = "fixed";
            marker.style.width = "12px";
            marker.style.height = "12px";
            marker.style.boxSizing = "border-box";
            marker.style.border = "2px solid white";
            marker.style.borderRadius = "50%";
            marker.style.transform = "translate(-50%, -50%)";
            marker.style.pointerEvents = "none";
            marker.style.zIndex = "2000";
            marker.title = name;
            marker.setAttribute("aria-label", name);
            document.body.appendChild(marker);
            Trudeau.pointMarkers[index] = marker;
        }

        marker.style.backgroundColor = color;
        marker.style.left = `${point.x}px`;
        marker.style.top = `${point.y}px`;
    });
    */

    const leftCollision = minXPoint.x <= minX && Trudeau.linearVelocity.x < 0;
    const rightCollision = maxXPoint.x >= maxX && Trudeau.linearVelocity.x > 0;
    const topCollision = minYPoint.y <= minY && Trudeau.linearVelocity.y < 0;
    const bottomCollision = maxYPoint.y >= maxY && Trudeau.linearVelocity.y > 0;

    if (leftCollision) {
        applyHorizontalCollision(Trudeau, minXPoint);
    } else if (rightCollision) {
        applyHorizontalCollision(Trudeau, maxXPoint);
    }

    if (topCollision) {
        applyVerticalCollision(Trudeau, minYPoint);
    } else if (bottomCollision) {
        applyVerticalCollision(Trudeau, maxYPoint);
    }

    image.style.left = image.offsetLeft + Trudeau.linearVelocity.x + "px";
    image.style.top = image.offsetTop + Trudeau.linearVelocity.y + "px";
    updateEllipsePosition(Trudeau);

    Trudeau.omega += Trudeau.angularVelocity; // ambiguite avec omega = vitesse traditionnellement
    Trudeau.ellipse.omega = Trudeau.omega; 
    rotateAroundEllipseCenter(image, Trudeau.ellipse.localCenter, Trudeau.omega);
}

// Fonction de distance au carré
function distanceSquared(theta1, theta2, e1, e2) {
    const p1 = getEllipsePoint(e1.c, e1.a, e1.b, getEllipseAngle(e1), theta1);
    const p2 = getEllipsePoint(e2.c, e2.a, e2.b, getEllipseAngle(e2), theta2);
    return Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2);
}

// Descente de gradient avec recherche de pas pour éviter les divergences.
function gradientDescent(e1, e2, startTheta1, startTheta2, learningRate = 0.0001, iterations = 150, threshold = e1.a / 100) {
    let theta1 = startTheta1;
    let theta2 = startTheta2;
    let currentDistance = distanceSquared(theta1, theta2, e1, e2);

    const phi1 = getEllipseAngle(e1);
    const phi2 = getEllipseAngle(e2);

    for (let i = 0; i < iterations; i++) {
        const p1 = getEllipsePoint(e1.c, e1.a, e1.b, phi1, theta1);
        const p2 = getEllipsePoint(e2.c, e2.a, e2.b, phi2, theta2);
        const dp1 = getEllipsePointDerivative(e1.a, e1.b, phi1, theta1);
        const dp2 = getEllipsePointDerivative(e2.a, e2.b, phi2, theta2);
        const delta = { x: p2.x - p1.x, y: p2.y - p1.y };
        const gradient1 = -2 * (delta.x * dp1.x + delta.y * dp1.y);
        const gradient2 = 2 * (delta.x * dp2.x + delta.y * dp2.y);

        let step = learningRate;
        let improved = false;
        while (step > 1e-8) {
            const nextTheta1 = theta1 - step * gradient1;
            const nextTheta2 = theta2 - step * gradient2;
            const nextDistance = distanceSquared(nextTheta1, nextTheta2, e1, e2);

            if (nextDistance < currentDistance) {
                theta1 = nextTheta1;
                theta2 = nextTheta2;
                currentDistance = nextDistance;
                improved = true;
                break;
            }
            step /= 2;
        }

        if (!improved) break;
    }

    return { coll: currentDistance < threshold, theta1, theta2, distance: currentDistance };
}

function findClosestPoints(e1, e2, threshold = e1.a/100) {
    let bestResult = null;
    const startCount = 4;

    for (let i = 0; i < startCount; i++) {
        for (let j = 0; j < startCount; j++) {
            const result = gradientDescent(
                e1,
                e2,
                (2 * Math.PI * i) / startCount,
                (2 * Math.PI * j) / startCount,
                0.0001,
                150,
                threshold
            );

            if (!bestResult || result.distance < bestResult.distance) {
                bestResult = result;
            }
        }
    }

    return bestResult;
}

function collisionBetweenTrudeaux(Trudeau, otherTrudeau, trudeauTheta1, trudeauTheta2) {
    if (!Trudeau || !Trudeau.ellipse || !otherTrudeau || !otherTrudeau.ellipse) return false;

    const ellipse1 = Trudeau.ellipse;
    const ellipse2 = otherTrudeau.ellipse;
    const phi1 = getEllipseAngle(ellipse1);
    const phi2 = getEllipseAngle(ellipse2);
    const contact1 = getEllipsePoint(ellipse1.c, ellipse1.a, ellipse1.b, phi1, trudeauTheta1);
    const contact2 = getEllipsePoint(ellipse2.c, ellipse2.a, ellipse2.b, phi2, trudeauTheta2);
    const r1 = { x: (contact1.x - ellipse1.c.x)/500, y: (contact1.y - ellipse1.c.y)/500 };
    const r2 = { x: (contact2.x - ellipse2.c.x)/500, y: (contact2.y - ellipse2.c.y)/500 };

    const localNormal = {
        x: Math.cos(trudeauTheta1) / ellipse1.a,
        y: Math.sin(trudeauTheta1) / ellipse1.b
    };
    let normal = {
        x: localNormal.x * Math.cos(phi1) - localNormal.y * Math.sin(phi1),
        y: localNormal.x * Math.sin(phi1) + localNormal.y * Math.cos(phi1)
    };
    const normalLength = Math.hypot(normal.x, normal.y);
    normal.x /= normalLength;
    normal.y /= normalLength;

    const centerDirection = {
        x: ellipse2.c.x - ellipse1.c.x,
        y: ellipse2.c.y - ellipse1.c.y
    };
    let orientation = normal.x * centerDirection.x + normal.y * centerDirection.y;
    if (Math.abs(orientation) < 1e-8) {
        orientation =
            normal.x * (contact2.x - contact1.x) +
            normal.y * (contact2.y - contact1.y);
    }
    if (orientation < 0) {
        normal.x *= -1;
        normal.y *= -1;
    }

    const alpha1 = r1.x * normal.y - r1.y * normal.x;
    const alpha2 = r2.x * normal.y - r2.y * normal.x;
    const relativeNormalVelocity =
        normal.x * (otherTrudeau.linearVelocity.x - Trudeau.linearVelocity.x) +
        normal.y * (otherTrudeau.linearVelocity.y - Trudeau.linearVelocity.y) +
        otherTrudeau.angularVelocity * alpha2 -
        Trudeau.angularVelocity * alpha1;
    const denominator =
        1 / Trudeau.mass +
        1 / otherTrudeau.mass +
        alpha1 ** 2 / Trudeau.inertia +
        alpha2 ** 2 / otherTrudeau.inertia;

    if (
        !Number.isFinite(relativeNormalVelocity) ||
        relativeNormalVelocity >= 0 ||
        !Number.isFinite(denominator) ||
        denominator <= 0
    ) {
        return false;
    }

    const impulse = -2 * relativeNormalVelocity / denominator;
    Trudeau.linearVelocity.x -= impulse * normal.x / Trudeau.mass;
    Trudeau.linearVelocity.y -= impulse * normal.y / Trudeau.mass;
    otherTrudeau.linearVelocity.x += impulse * normal.x / otherTrudeau.mass;
    otherTrudeau.linearVelocity.y += impulse * normal.y / otherTrudeau.mass;
    Trudeau.angularVelocity -= impulse * alpha1 / Trudeau.inertia;
    otherTrudeau.angularVelocity += impulse * alpha2 / otherTrudeau.inertia;

    return true;
}

function AmauryIsEatingPoutine()
{
    const dist_squared = (Amaury.mouth_circle.c.x - Poutine.circle.c.x) ** 2 + (Amaury.mouth_circle.c.y - Poutine.circle.c.y) ** 2;
    if(dist_squared < (Amaury.mouth_circle.radius/3 + Poutine.circle.radius/3) ** 2)
    {
        return true;
    }
    return false;
}

function initializeEllipse(Person, characteristics) {
    const { image, localCenter, a, b, phase, options } = characteristics;
    characteristics.c = getGlobalCenter(image, localCenter);
    Person.ellipse = {
        canvas: createEllipse(image, localCenter, a, b, { ...options, phase }),
        c: characteristics.c,
        localCenter,
        a,
        b,
        phase
    };
    if (Person.angularVelocity !== undefined) {
        Person.ellipse.omega = Person.omega;
    }
}

function InitializeMouthCircle() {
    const { image, localCenter, radius, options } = amauryMouthCircleCharacteristics;
    amauryMouthCircleCharacteristics.c = getGlobalCenter(image, localCenter);
    Amaury.mouth_circle = {
        canvas: createMouthCircle(image, localCenter, radius, options),
        c: amauryMouthCircleCharacteristics.c,
        localCenter,
        radius
    };
}

function initializePoutineCircle() {
    const { image, localCenter, radius, options } = poutineCircleCharacteristics;
    poutineCircleCharacteristics.c = getGlobalCenter(image, localCenter);
    Poutine.circle = {
        canvas: createPoutineCircle(image, localCenter, radius, options),
        c: poutineCircleCharacteristics.c,
        localCenter,
        radius
    };
}


function moveAmauryPicture(x_mouse,y_mouse) {
    if (!AmauryImg) return;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const rect = AmauryImg.getBoundingClientRect();
    const width = rect.width || AmauryImg.naturalWidth || 100;
    const height = rect.height || AmauryImg.naturalHeight || 100;
    const maxX = Math.max(0, viewportWidth - width - 20);
    const maxY = Math.max(0, viewportHeight - height - 20);
    const x = rect.left;
    const y = rect.top;
    const mouth_x = x + width/2;
    const mouth_y = y + 3*height/4;
    const dx = 0.5*Math.abs(x_mouse-mouth_x)**(2/3) / viewportWidth * maxX * Math.sign(x_mouse-mouth_x);
    const dy = 0.5*Math.abs(y_mouse-mouth_y)**(2/3) / viewportHeight * maxY * Math.sign(y_mouse-mouth_y);
    AmauryImg.style.left = x + dx + "px";
    AmauryImg.style.top = y + dy + "px";

    updateEllipsePosition(Amaury);
    updateMouthCirclePosition(Amaury);
    // cette ligne sert a quoi ????
    // TODO : suprimer Amaury.omega
    //rotateAroundEllipseCenter(AmauryImg, amauryEllipseCharacteristics.localCenter, Amaury.omega);

    if (AmauryIsEatingPoutine()) {
        score += 1;
        bruit_croquer.volume = 0.15;
        bruit_croquer.play().catch((error) => {
            console.error("Pas possible de jouer le bruit de croc:", error);
        });
        scoreValue.textContent = String(score);
        randomizePoutineImgPosition();
        initializePoutineCircle();
    }
}

function movePicture(Trudeau) {
    if (!Trudeau || !Trudeau.ellipse) return;
    updateEllipsePosition(Trudeau);
    const { coll: res_coll, theta1: res_theta1, theta2: res_theta2 } = findClosestPoints(
        Amaury.ellipse,
        Trudeau.ellipse
    );

    console.log("coll = ", res_coll);

    // Affichage des points de contact de construction désactivé.
    // displayEllipsePoints(Amaury.ellipse, Trudeau, res_theta1, res_theta2);

    if (res_coll) {
        gameOver = true;
        gameOverScreen.style.display = "flex";
        scoreSaveMessage.textContent = "Enregistrement du score...";
        window.updatePlayerScore(score).then((isNewRecord) => {
            scoreSaveMessage.textContent = isNewRecord
                ? "Nouveau record !"
                : "Amaury a faim, donne-lui de la poutine tabarnak";
            refreshLeaderboard();
        }).catch((error) => {
            console.error("Unable to save player score:", error);
            scoreSaveMessage.textContent = "Impossible d'enregistrer le score.";
        });
        return;
    }

    for (const otherTrudeau of Trudeaux) {
        if (otherTrudeau === Trudeau || !otherTrudeau.ellipse) continue;

        updateEllipsePosition(otherTrudeau);
        const {
            coll: trudeauCollision,
            theta1: trudeauTheta1,
            theta2: trudeauTheta2
        } = findClosestPoints(Trudeau.ellipse, otherTrudeau.ellipse);

        console.log("coll Trudeau-Trudeau = ", trudeauCollision);

        if (trudeauCollision) {
            collisionBetweenTrudeaux(
                Trudeau,
                otherTrudeau,
                trudeauTheta1,
                trudeauTheta2
            );
        }

        // Affichage des points de collision désactivé.
        // displayTrudeauCollisionPoints(Trudeau, otherTrudeau, trudeauTheta1, trudeauTheta2);
    }
}

function isInitialCheckOk()
{
    if (!AmauryImg) return false;
    if (!PoutineImg) return false;
    if(!TrudeauImg1 || !TrudeauImg2 || !TrudeauImg3) return false;
    return true;
}

function displayElements()
{
    if (AmauryImg.style.display === "none" || AmauryImg.style.display === "") {
        AmauryImg.style.display = "block";
    }
    if (PoutineImg.style.display === "none" || PoutineImg.style.display === "") {
        PoutineImg.style.display = "block";
    }
    for (const Trudeau of Trudeaux) {
        if (Trudeau.Image.style.display === "none" || Trudeau.Image.style.display === "") {
            Trudeau.Image.style.display = "block";
        }
    }
}

function initGame(x, y) {
    if (activePageIsGame) return;
    if(!isInitialCheckOk()) return;

    backgroundMusic.volume = 0.04;
    backgroundMusic.play().catch((error) => {
        console.error("Unable to play background music:", error);
    });

    const mouseX = Number.isFinite(currentMouse?.x) ? currentMouse.x : window.innerWidth / 2;
    const mouseY = Number.isFinite(currentMouse?.y) ? currentMouse.y : window.innerHeight / 2;
    currentMouse = {
        x: Number.isFinite(x) ? x : mouseX,
        y: Number.isFinite(y) ? y : mouseY
    };
    activePageIsGame = true;
    document.body.classList.add("game-active");
    startButton.style.display = "none";
    displayElements();

    randomizePoutineImgPosition();

    Trudeaux.forEach((Trudeau,i) => {
        randomizeTrudeauPosition(Trudeau,i);
        initializeEllipse(Trudeau, createTrudeauEllipseCharacteristics(Trudeau.Image));
    });

    initializeEllipse(Amaury, amauryEllipseCharacteristics);
    InitializeMouthCircle();
    initializePoutineCircle();
    InitializeAmauryPosition(currentMouse.x, currentMouse.y);

    requestAnimationFrame(animate);
}

function replayGame() {
    gameOver = false;
    score = 0;
    scoreValue.textContent = String(score);
    gameOverScreen.style.display = "none";
    scoreSaveMessage.textContent = "";

    activePageIsGame = false;
    initGame();
}

function animate() {
    if (gameOver) return;

    moveAmauryPicture(currentMouse.x, currentMouse.y);
    for (const Trudeau of Trudeaux) {
        moveTrudeau(Trudeau);
        movePicture(Trudeau);
        if (gameOver) return;
    }
    requestAnimationFrame(animate);
}

/*
*------------------------------------------ ONLOAD ------------------------------------*
*/

window.onload = async function() {
    if (!startButton) {
        console.error("Start button not found.");
        return;
    }

    startButton.disabled = true;
    createPlayerButton.disabled = true;

    window.addEventListener("mousemove", function(event) {
        currentMouse.x = event.clientX;
        currentMouse.y = event.clientY;
    });

    startButton.addEventListener("click", (event) => {
        if (!window.currentPlayer) {
            playerMessage.textContent = "Crée un joueur avant de commencer.";
            return;
        }
        initGame(event.clientX, event.clientY);
    });
    homeButton.addEventListener("click", function() {
        window.location.reload();
    });
    replayButton.addEventListener("click", replayGame);

    playerCreation.addEventListener("submit", async (event) => {
        event.preventDefault();
        const name = playerNameInput.value.trim();

        if (!name) {
            playerMessage.textContent = "Saisis un nom de joueur.";
            playerNameInput.focus();
            return;
        }

        createPlayerButton.disabled = true;
        playerMessage.textContent = "";
        try {
            await window.createPlayer(name);
            playerMessage.textContent = `Le joueur « ${name} » a été créé.`;
            playerNameInput.value = "";
            playerNameInput.disabled = true;
            createPlayerButton.disabled = true;
            startButton.disabled = false;
            refreshLeaderboard();
        } catch (error) {
            if (error.code === "23505") {
                playerMessage.textContent = "Un joueur porte déjà ce nom.";
            } else {
                console.error("Unable to create player:", error);
                playerMessage.textContent = "Impossible de créer le joueur. Réessaie.";
            }
        } finally {
            createPlayerButton.disabled = Boolean(window.currentPlayer);
        }
    });

    try {
        const player = await window.playersDatabaseReady;
        if (player) {
            playerNameInput.value = player.name;
            playerNameInput.disabled = true;
            createPlayerButton.disabled = true;
            playerMessage.textContent = `Joueur connecté : ${player.name}.`;
            startButton.disabled = false;
        } else {
            createPlayerButton.disabled = false;
        }
        refreshLeaderboard();
    } catch (error) {
        console.error("Unable to connect to the shared players database:", error);
        playerMessage.textContent = "Base distante indisponible. Vérifie la configuration Supabase et réessaie.";
        leaderboardMessage.textContent = "Classement temporairement indisponible.";
    }
};