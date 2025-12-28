/* =========================
   EMOJI MAP
========================= */
const emojis = {
  bau:"🍐", cua:"🦀", tom:"🦐",
  ca:"🐟", ga:"🐓", nai:"🦌"
};
const animals = Object.keys(emojis);

/* =========================
   🎵 BACKGROUND MUSIC
========================= */
const bgMusic = new Audio("/static/sound/tet.mp3");
bgMusic.loop = true;

// LOAD SAVED STATE
let musicOn = localStorage.getItem("musicOn");
musicOn = musicOn === null ? true : musicOn === "true";

let volume = localStorage.getItem("musicVolume");
volume = volume ? parseFloat(volume) : 0.5;

bgMusic.volume = volume;

window.addEventListener("load", () => {
  const toggle = document.getElementById("musicToggle");
  const slider = document.getElementById("musicVolume");

  if (toggle) toggle.checked = musicOn;
  if (slider) slider.value = volume;

  if (musicOn) {
    bgMusic.play().catch(()=>{});
  }

  if (toggle) {
    toggle.addEventListener("change", ()=>{
      musicOn = toggle.checked;
      localStorage.setItem("musicOn", musicOn);
      musicOn ? bgMusic.play() : bgMusic.pause();
    });
  }

  if (slider) {
    slider.addEventListener("input", ()=>{
      bgMusic.volume = slider.value;
      localStorage.setItem("musicVolume", slider.value);
    });
  }
});

/* =========================
   USER
========================= */
function setUser(){
  const input  = document.getElementById("playerName").value.trim();
  const select = document.getElementById("playerSelect").value;

  let name = "";
  if (select) name = select;
  else if (input) name = input;
  else { alert("⚠️ Nhập hoặc chọn người chơi"); return; }

  fetch("/set-user",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({name})
  })
  .then(r=>r.json())
  .then(d=>{
    if(d.error){ alert(d.error); return; }

    document.getElementById("money").innerText = d.money;
    document.getElementById("lixiLeft").innerText = d.lixi_left;
    document.getElementById("currentUser").innerText = d.name;

    document.getElementById("userBox").classList.add("hidden");
    document.getElementById("logoutBox").classList.remove("hidden");
  });
}

function logout(){
  fetch("/logout",{method:"POST"}).then(()=>{
    document.getElementById("userBox").classList.remove("hidden");
    document.getElementById("logoutBox").classList.add("hidden");
  });
}

/* =========================
   PLAY GAME
========================= */
function play(){
  const bets = {};
  animals.forEach(a=>{
    bets[a] = parseInt(document.getElementById(a).value || 0);
  });

  fetch("/play",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify(bets)
  })
  .then(r=>r.json())
  .then(d=>{
    if(d.error){ alert(d.error); return; }

    document.getElementById("money").innerText = d.money;

    const diceEls = document.querySelectorAll("#dice .dice");
    diceEls.forEach(el => el.innerHTML="❓");

    let spin = setInterval(()=>{
      diceEls.forEach(el=>{
        const rand = animals[Math.floor(Math.random()*animals.length)];
        el.innerHTML = emojis[rand];
      });
    },80);

    setTimeout(()=>{
      clearInterval(spin);
      d.result.forEach((r,i)=>{
        setTimeout(()=>{
          diceEls[i].innerHTML = emojis[r];
        }, i*300);
      });
    },1000);

    setTimeout(()=>{
      alert(d.win>0 ? `🎉 Thắng ${d.win}$` : `😢 Mất ${d.total}$`);
      updateLeaderboard(d.leaderboard);
    },2000);
  });
}

/* =========================
   LÌ XÌ
========================= */
function lixi(){
  fetch("/lixi",{method:"POST"})
  .then(r=>r.json())
  .then(d=>{
    if(d.error){ alert(d.error); return; }

    document.getElementById("money").innerText = d.money;
    document.getElementById("lixiLeft").innerText = d.left;

    const msg=document.getElementById("lixiMsg");
    msg.innerText=`🧧 Nhận ${d.lixi}$`;
    msg.style.animation="none";
    msg.offsetHeight;
    msg.style.animation="pop 0.6s ease";

    updateLeaderboard(d.leaderboard);
  });
}

/* =========================
   LEADERBOARD
========================= */
function updateLeaderboard(lb){
  const div=document.getElementById("leaderboard");
  div.innerHTML="";
  Object.entries(lb)
    .sort((a,b)=>b[1]-a[1])
    .forEach(([p,m],i)=>{
      const row=document.createElement("div");
      row.className="leader-row"+(i===0?" leader-top1":"");
      row.innerHTML=`<span>${p}</span><span>${m}</span>`;
      div.appendChild(row);
    });
}
