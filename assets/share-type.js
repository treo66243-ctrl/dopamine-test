// 도파민 점집 결과 유형 페이지 공유 버튼.
// 유형명·공유 한줄은 화면(h1·lead)에서 읽어 화면과 공유 문구가 따로 놀지 않게 한다.
(function () {
  "use strict";

  function buildShareText(typeName, shareLine, url) {
    var lines = ["[도파민 점집] '" + typeName + "' 유형"];
    if (shareLine) lines.push(shareLine);
    lines.push("너는 뭐 나와?");
    if (typeof url === "string" && url.indexOf("https://") === 0) lines.push(url);
    return lines.join("\n");
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { buildShareText: buildShareText };
  }
  if (typeof document === "undefined") return;

  var btn = document.querySelector("[data-share-type]");
  if (!btn) return;
  var status = document.querySelector("[data-share-status]");

  function setStatus(msg) {
    if (status) status.textContent = msg;
  }

  function pageShareText() {
    var h1 = document.querySelector("h1");
    var lead = document.querySelector(".lead");
    var canonical = document.querySelector('link[rel="canonical"]');
    var typeName = h1 ? h1.textContent.trim() : "";
    var shareLine = "";
    if (lead) {
      var parts = lead.innerHTML.split(/<br\s*\/?>/i);
      if (parts.length > 1) {
        var tmp = document.createElement("div");
        tmp.innerHTML = parts[parts.length - 1];
        shareLine = tmp.textContent.trim();
      }
    }
    return buildShareText(typeName, shareLine, canonical ? canonical.href : "");
  }

  function showManualCopy(text) {
    var box = document.querySelector("[data-share-manual]");
    if (!box) {
      box = document.createElement("pre");
      box.setAttribute("data-share-manual", "");
      box.className = "share-manual";
      btn.parentNode.insertBefore(box, btn.nextSibling);
    }
    box.textContent = text;
    setStatus("자동 복사가 안 됐어요. 아래 문구를 길게 눌러 복사해 주세요.");
  }

  function copyText(text) {
    function legacy() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return legacy(); }
      );
    }
    return Promise.resolve(legacy());
  }

  btn.addEventListener("click", function () {
    var text = pageShareText();
    setStatus("");
    if (navigator.share) {
      navigator.share({ text: text }).then(
        function () { setStatus("공유했어요."); },
        function (err) {
          if (err && err.name === "AbortError") return; // 사용자가 닫음: 자동 복사 없이 조용히 종료
          copyText(text).then(function (ok) {
            if (ok) setStatus("✓ 공유 문구를 복사했어요.");
            else showManualCopy(text);
          });
        }
      );
      return;
    }
    copyText(text).then(function (ok) {
      if (ok) setStatus("✓ 공유 문구를 복사했어요.");
      else showManualCopy(text);
    });
  });
})();
