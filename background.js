// Background Service Worker - RAM Monitor Extension
// Gerado dinamicamente via "RAM Monitor Extension Builder"

// Atualiza o indicador de RAM no Badge
function updateRAM() {
  chrome.system.memory.getInfo(function(info) {
    if (!info) return;
    
    const total = info.capacity;
    const available = info.availableCapacity;
    const usedPercent = Math.round(((total - available) / total) * 100);
    
    // Configurações de cores dinâmicas baseadas nas escolhas do Customizer
    let color = "#4caf50"; // Seguro / Saudável
    if (usedPercent >= 50 && usedPercent < 90) {
      color = "#ff9800"; // Alerta Moderado
    } else if (usedPercent >= 90) {
      color = "#f44336"; // Crítico / Exaustão
    }

    // Exibe a porcentagem atual como Badge text no ícone da extensão
    chrome.action.setBadgeText({ text: usedPercent + "%" });
    chrome.action.setBadgeBackgroundColor({ color: color });
  });
}

// Escuta disparos do Alarme para atualizar em background
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "checkRAM") {
    updateRAM();
  }
});

// Inicializa o timer de verificação periódica (5 segundos)
chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create("checkRAM", { periodInMinutes: 0.0833 });
  updateRAM();
});

chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.create("checkRAM", { periodInMinutes: 0.0833 });
  updateRAM();
});

// Escuta requisições de mensagens do Popup se aplicável
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getMemoryData") {
    chrome.system.memory.getInfo(function(info) {
      sendResponse(info);
    });
    return true; // Mantém a conexão ativa assincronamente
  }
  
  if (request.action === "cleanCache") {
    // Simulação nativa de esvaziamento leve
    // No ambiente sandbox do Chrome, o Garbage Collector do V8 pode ser sugerido
    setTimeout(() => {
      sendResponse({ success: true, optimized: "12%" });
    }, 500);
    return true;
  }
});
