
// HandBiLat - Precisión
let video, canvas, ctx;
let running = false;
let precisionMode = false;
let leftHand = {x:100,y:300,color:'green'};
let rightHand = {x:700,y:300,color:'green'};
let target = {x:400,y:300,r:50};
let score = 0;
let cooldown = false;
let dataLog = [];

function startGame(){
  document.getElementById('overlay').style.display = 'none';
  video = document.getElementById('video');
  canvas = document.getElementById('canvas');
  ctx = canvas.getContext('2d');
  navigator.mediaDevices.getUserMedia({ video:true }).then(stream => {
    video.srcObject = stream;
    running = true;
    update();
  });
}

function stopGame(){ running = false; }
function resetGame(){ score=0; dataLog=[]; }
function toggleVideo(){
  const v = document.getElementById('video');
  v.style.display = v.style.display==='none'?'block':'none';
}
function togglePrecision(){ precisionMode = !precisionMode; }

function update(){
  if(!running) return;
  ctx.clearRect(0,0,canvas.width,canvas.height);

  // Dibujar target si está en precisionMode
  if(precisionMode){
    ctx.strokeStyle='black';
    for(let i=1;i<=3;i++){
      ctx.beginPath();
      ctx.arc(target.x,target.y,target.r*i,0,Math.PI*2);
      ctx.stroke();
    }
  }

  // Dibujar manos
  drawCircle(leftHand);
  drawCircle(rightHand);

  // Calcular punto medio
  let midx = (leftHand.x + rightHand.x)/2;
  let midy = (leftHand.y + rightHand.y)/2;

  // Check encuentro
  let dx = leftHand.x - rightHand.x;
  let dy = leftHand.y - rightHand.y;
  let dist = Math.sqrt(dx*dx+dy*dy);
  if(dist<50 && !cooldown){
    let pts=10;
    if(precisionMode){
      let td = Math.sqrt((midx-target.x)**2+(midy-target.y)**2);
      if(td<target.r) pts=100;
      else if(td<target.r*2) pts=70;
      else if(td<target.r*3) pts=40;
    }
    score+=pts;
    dataLog.push({time:Date.now(),mid_x:midx,mid_y:midy,points:pts,total:score});
    cooldown=true;
    setTimeout(()=>{
      cooldown=false;
      if(precisionMode){
        target.x=Math.random()*canvas.width;
        target.y=Math.random()*canvas.height;
      }
    },3000);
  }

  ctx.fillStyle='black';
  ctx.fillText("Puntaje: "+score,10,20);

  requestAnimationFrame(update);
}

function drawCircle(hand){
  ctx.beginPath();
  ctx.arc(hand.x, hand.y, 20, 0, Math.PI*2);
  ctx.fillStyle = hand.color;
  ctx.fill();
}

// Dummy para CSV
function downloadCSV(){
  let csv="time,mid_x,mid_y,points,total\n";
  dataLog.forEach(r=>{
    csv+=r.time+","+r.mid_x+","+r.mid_y+","+r.points+","+r.total+"\n";
  });
  const blob = new Blob([csv],{type:"text/csv"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href=url; a.download="handbilat.csv";
  a.click();
}
