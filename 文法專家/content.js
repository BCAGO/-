// 文法專家 - Content Script
// 偵測使用者在網頁上的文字選取，發送給 background

(function() {
  'use strict';

  let popup = null;

  // 監聽滑鼠放開事件（文字選取完成）
  document.addEventListener('mouseup', (e) => {
    // 忽略點擊在我們自己的彈窗上
    if (e.target.closest('.gfzj-popup')) return;

    setTimeout(() => {
      const selection = window.getSelection();
      const text = selection.toString().trim();

      // 移除舊的彈窗
      removePopup();

      // 至少要有 2 個字元才觸發
      if (text.length < 2) return;

      // 只處理包含英文字母的文字
      if (!/[a-zA-Z]/.test(text)) return;

      // 取得選取範圍的位置
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();

      // 顯示浮動彈窗
      showPopup(text, rect);
    }, 10);
  });

  // 點擊其他地方時移除彈窗
  document.addEventListener('mousedown', (e) => {
    if (popup && !e.target.closest('.gfzj-popup')) {
      removePopup();
    }
  });

  function showPopup(text, rect) {
    popup = document.createElement('div');
    popup.className = 'gfzj-popup';

    // 截斷過長的文字用於顯示
    const displayText = text.length > 50 ? text.substring(0, 50) + '...' : text;

    popup.innerHTML = `
      <div class="gfzj-popup-header">
        <span class="gfzj-popup-title">📖 文法專家</span>
        <button class="gfzj-popup-close">&times;</button>
      </div>
      <div class="gfzj-popup-text">${escapeHtml(displayText)}</div>
      <button class="gfzj-popup-btn">查看完整分析 →</button>
    `;

    // 定位在選取文字的下方
    popup.style.position = 'fixed';
    popup.style.left = Math.min(rect.left, window.innerWidth - 280) + 'px';
    popup.style.top = (rect.bottom + 8) + 'px';
    popup.style.zIndex = '2147483647';

    document.body.appendChild(popup);

    // 關閉按鈕
    popup.querySelector('.gfzj-popup-close').addEventListener('click', (e) => {
      e.stopPropagation();
      removePopup();
    });

    // 查看完整分析按鈕
    popup.querySelector('.gfzj-popup-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      chrome.runtime.sendMessage({
        type: 'TEXT_SELECTED',
        text: text
      });
      removePopup();
    });
  }

  function removePopup() {
    if (popup) {
      popup.remove();
      popup = null;
    }
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
})();
