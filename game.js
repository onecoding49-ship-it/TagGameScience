console.log("Game is on");
alert("Hello");
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const TILE = 32;
const ROWS = 20;
const COLS = 20;

// Map
const map = [
  "TTTTTTTTTTTTTTTTTTTT",
  "TGGGGGGGGGGGGGGGGGGT",
  "TGGGGGGGGGGGGGGGGGGT",
  "TGGGGGGGGTTTTGGGGGGT",
  "TGGGGGGGGTHHHTGGGGGT",
  "TGGGGGGGGTHDHTGGGGGT",
  "TGGGGGGGGTHHHTGGGGGT",
  "TGGGGGGGGTTTTGGGGGGT",
  "TGGGGGGGGGGGGGGGGGGT",
  "TGGGGGGGGGGGGGGGGGGT",
  "TGGGGGGGGGGGGGGGGGGT",
  "TGGGGGGGGGGGGGGGGGGT",
  "TGGGGGGGGGGGGGGGGGGT",
  "TGGGGGGGGGGGGGGGGGGT",
  "TGGGGGGGGGGGGGGGGGGT",
  "TGGGGGGGGGGGGGGGGGGT",
  "TGGGGGGGGGGGGGGGGGGT",
  "TGGGGGGGGGGGGGGGGGGT",
  "TGGGGGGGGGGGGGGGGGGT",
  "TTTTTTTTTTTTTTTTTTTT"
];

// Players
const p1 = { x: 64, y: 64, color: "#ff4757", speed: 3, it: true, points: 100, lastPointTime: Date.now() };
const p2 = { x: 544, y: 544, color: "#1e90ff", speed: 3, it: false, points: 100, lastPointTime: Date.now() };

const keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// Questions (multiple choice)
const questions = [
  {
    question: "Medical Device/Technology: Total Parenteral Nutrition (TPN). How does TPN help when the digestive system fails?",
    options: ["Delivers nutrients into the bloodstream", "Heals the digestive system", "Removes waste from the body", "Increases blood pressure"],
    answer: 0
  },
  {
    question: "Digestive system role: How does it break down food and deliver nutrients?",
    options: ["Through small molecules absorbed into blood vessels", "By pumping blood", "By storing fat only", "By making insulin"],
    answer: 0
  },
  {
    question: "Circulatory system role: How does it transport nutrients?",
    options: ["Through blood to all body cells", "Through the digestive tract", "Through lungs", "Through bones"],
    answer: 0
  },
  {
    question: "Interdependence: Why can't digestive system work without circulatory system?",
    options: ["Nutrients won't reach cells", "The stomach stops moving", "Blood clots form", "The heart beats faster"],
    answer: 0
  },
  {
    question: "Failure: What happens if the digestive system fails?",
    options: ["Nutrients not absorbed, TPN needed", "Heart stops", "Lungs fail", "Muscles grow"],
    answer: 0
  }
];

// Modal elements
const modal = document.getElementById("questionModal");
const questionText = document.getElementById("questionText");
const optionsDiv = document.getElementById("options");

let gamePaused = false;
let lastTagTime = 0;
const TAG_COOLDOWN = 2000;

// Collision & movement functions
function getTile(col, row) {
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return "T";
  return map[row][col];
}
function isSolid(tile) { return tile === "T" || tile === "H"; }
function canMove(x, y) {
  const left = Math.floor(x / TILE);
  const right = Math.floor((x + TILE - 1) / TILE);
  const top = Math.floor(y / TILE);
  const bottom = Math.floor((y + TILE - 1) / TILE);
  return (!isSolid(getTile(left, top)) &&
          !isSolid(getTile(right, top)) &&
          !isSolid(getTile(left, bottom)) &&
          !isSolid(getTile(right, bottom)));
}
function movePlayer(p, up, down, left, right) {
  let nx = p.x;
  let ny = p.y;
  if (keys[up]) ny -= p.speed;
  if (keys[down]) ny += p.speed;
  if (keys[left]) nx -= p.speed;
  if (keys[right]) nx += p.speed;
  if (canMove(nx, p.y)) p.x = nx;
  if (canMove(p.x, ny)) p.y = ny;
}
function drawMap() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const tile = map[r][c];
      if (tile === "G") ctx.fillStyle = "#2ecc71";
      else if (tile === "T") ctx.fillStyle = "#27ae60";
      else if (tile === "H") ctx.fillStyle = "#a0522d";
      else if (tile === "D") ctx.fillStyle = "#d35400";
      ctx.fillRect(c*TILE, r*TILE, TILE, TILE);
      if(tile==="T") {
        ctx.fillStyle="#8e5a2b";
        ctx.fillRect(c*TILE+12, r*TILE+16, 8, 16);
      }
      if(tile==="H") {
        ctx.strokeStyle="#7a3e1d";
        ctx.strokeRect(c*TILE, r*TILE, TILE, TILE);
      }
    }
  }
}
function drawPlayer(p) {
  ctx.fillStyle = p.color;
  ctx.fillRect(p.x, p.y, TILE, TILE);
  if(p.it){
    ctx.strokeStyle="#f1c40f";
    ctx.lineWidth=3;
    ctx.strokeRect(p.x,p.y,TILE,TILE);
  }
  // draw points above player
  ctx.fillStyle="white";
  ctx.font="16px Arial";
  ctx.fillText(p.points, p.x, p.y-5);
}

// Teleport player to random safe location
function teleportPlayer(p){
  let safe = false;
  while(!safe){
    const col = Math.floor(Math.random()*COLS);
    const row = Math.floor(Math.random()*ROWS);
    if(!isSolid(getTile(col,row))){
      p.x = col*TILE;
      p.y = row*TILE;
      safe=true;
    }
  }
}

// Show question modal
function showQuestion(player){
  gamePaused = true;
  const q = questions[Math.floor(Math.random()*questions.length)];
  questionText.innerText = q.question;
  optionsDiv.innerHTML = "";
  q.options.forEach((opt,i)=>{
    const btn = document.createElement("button");
    btn.innerText = opt;
    btn.addEventListener("click", ()=>{
      modal.style.display="none";
      gamePaused=false;

      // Check answer
      if(i === q.answer){
        player.points += 300; // correct
      } else {
        player.points -= 100; // wrong
      }

      teleportPlayer(player); // teleport tagged player
    });
    optionsDiv.appendChild(btn);
  });
  modal.style.display="flex";
}

// Add points over time (every second not tagged)
function updatePoints(p){
  const now = Date.now();
  if(!p.it && now - p.lastPointTime >= 1000){
    p.points +=5;
    p.lastPointTime = now;
  }
}

// Check tag with cooldown
function checkTag(){
  const now = Date.now();
  if(now - lastTagTime < TAG_COOLDOWN) return;

  if(Math.abs(p1.x - p2.x)<TILE && Math.abs(p1.y - p2.y)<TILE){
    p1.it = !p1.it;
    p2.it = !p2.it;
    lastTagTime = now;
    const taggedPlayer = p1.it ? p2 : p1;
    showQuestion(taggedPlayer);
  }
}

// Game loop

function gameLoop(){
  if(!gamePaused){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    drawMap();
    movePlayer(p1,"w","s","a","d");
    movePlayer(p2,"ArrowUp","ArrowDown","ArrowLeft","ArrowRight");
    checkTag();
    updatePoints(p1);
    updatePoints(p2);
    drawPlayer(p1);
    drawPlayer(p2);
  }
  requestAnimationFrame(gameLoop);
}

gameLoop();
