// ペンギン島：よみこみの見はり（ふつうの script・main.js より先に うごく）
// ファイルが とれない・はじまる前に エラー・45秒たっても はじまらない → 「ひらきなおす」ボタンを出す
(function () {
  var done = false;
  function fail() {
    var el = document.getElementById('loading');
    if (done || !el || el.hidden) return;
    done = true;
    el.innerHTML = '<div>しまを ひらけませんでした<br><small>電波の よい所で、もう一度 ひらいてね</small><br>' +
      '<button type="button" id="reloadBtn">ひらきなおす</button></div>';
    document.getElementById('reloadBtn').addEventListener('click', function () { location.reload(); });
  }
  addEventListener('error', fail, true);   // script の よみこみ失敗は capture でしか とれない
  addEventListener('unhandledrejection', fail);
  setTimeout(fail, 45000);
})();
