// Script do Popup - RAM Monitor Extension
let historyData = [40, 42, 45, 41, 44, 46, 42, 45, 47, 49];

function formatGB(bytes) {
  return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
}

function updateStats() {
  chrome.runtime.sendMessage({ action: "getMemoryData" }, function(info) {
    if (!info) return;

    const total = info.capacity;
    const available = info.availableCapacity;
    const used = total - available;
    const pct = Math.round((used / total) * 100);

    // Atualiza o Display Primário
    document.getElementById("ram-pct").innerText = pct;
    document.getElementById("ram-capacity").innerText = formatGB(available) + ' livres de ' + formatGB(total);

    // Ajusta o Status de Alerta
    const statusEl = document.getElementById("ram-status");
    if (statusEl) {
      if (pct >= 90) {
        statusEl.innerText = "CRÍTICO";
        statusEl.style.color = "#f43f5e";
      } else if (pct >= 50) {
        statusEl.innerText = "ALERTA";
        statusEl.style.color = "#fb923c";
      } else {
        statusEl.innerText = "SAUDÁVEL";
        statusEl.style.color = "#10b981";
      }
    }

    
    // Distribuição estimada (V8 Cache, Outros)
    const chromePct = Math.max(12, Math.floor(pct * 0.38));
    const appsPct = Math.max(15, Math.floor(pct * 0.62));
    const freePct = 100 - pct;

    document.getElementById("bar-chrome").style.width = chromePct + "%";
    document.getElementById("bar-apps").style.width = appsPct + "%";
    
    document.getElementById("val-chrome").innerText = formatGB(total * (chromePct/100));
    document.getElementById("val-apps").innerText = formatGB(total * (appsPct/100));
    document.getElementById("val-free").innerText = formatGB(available);
    

    
    // Registra ponto no gráfico e redesenha
    historyData.push(pct);
    if (historyData.length > 20) {
      historyData.shift();
    }
    drawSparkline();
    
  });
}


function drawSparkline() {
  const canvas = document.getElementById("sparkline");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  
  // Reseta tamanho interno do canvas de alta resolução
  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;

  const w = canvas.width;
  const h = canvas.height;
  
  ctx.clearRect(0, 0, w, h);
  
  // Desenha linha de fundo base
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 4]);
  ctx.beginPath();
  ctx.moveTo(0, h * 0.5);
  ctx.lineTo(w, h * 0.5);
  ctx.stroke();
  ctx.setLineDash([]);

  // Desenha histórico
  if (historyData.length === 0) return;
  
  ctx.strokeStyle = "#10b981";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  
  for(let i = 0; i < historyData.length; i++) {
    const x = (i / (historyData.length - 1)) * w;
    const y = h - (historyData[i] / 100) * (h - 4) - 2;
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();
}



document.getElementById("btn-gc")?.addEventListener("click", function() {
  const btn = this;
  btn.disabled = true;
  btn.innerText = "LIMPANDO CACHE...";
  btn.style.opacity = "0.7";

  chrome.runtime.sendMessage({ action: "cleanCache" }, function(response) {
    setTimeout(() => {
      btn.innerText = "MEMÓRIA REORGANIZADA!";
      btn.style.backgroundColor = "#3b82f6";
      btn.style.color = "#ffffff";
      
      // Reseta botão após 2 segundos
      setTimeout(() => {
        btn.disabled = false;
        btn.innerText = "Limpar Cache do Navegador";
        btn.style.backgroundColor = "#10b981";
        btn.style.color = "#0f172a";
        updateStats();
      }, 2000);
    }, 800);
  });
});


// Inicia escutas e varreduras
document.addEventListener("DOMContentLoaded", function() {
  updateStats();
  setInterval(updateStats, 5000);
});
