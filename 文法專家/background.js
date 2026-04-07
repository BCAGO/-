// 文法專家 - Background Service Worker
// 負責訊息路由和側邊欄控制

// 點擊工具列圖示時開啟側邊欄
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

// 監聽來自 content script 的訊息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'TEXT_SELECTED') {
    // 開啟側邊欄
    chrome.sidePanel.open({ tabId: sender.tab.id }).then(() => {
      // 短暫延遲確保側邊欄已載入，再轉發文字
      setTimeout(() => {
        chrome.runtime.sendMessage({
          type: 'ANALYZE_TEXT',
          text: message.text
        });
      }, 300);
    });
  }
});
