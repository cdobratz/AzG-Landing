(function () {
  var status = document.querySelector(".copy-status");
  var resetTimer = 0;
  var activeButton = null;

  function fallbackCopy(text) {
    var previous = document.activeElement;
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.setAttribute("aria-hidden", "true");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "0";
    area.style.width = "1px";
    area.style.height = "1px";
    area.style.padding = "0";
    area.style.border = "0";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.focus();
    area.select();
    area.setSelectionRange(0, area.value.length);
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(area);
    if (previous && typeof previous.focus === "function") {
      previous.focus();
    }
    return ok;
  }

  function copyText(text) {
    var clipboard = navigator.clipboard;
    if (clipboard && typeof clipboard.writeText === "function") {
      try {
        return clipboard.writeText(text).then(function () {
          return true;
        }).catch(function () {
          return fallbackCopy(text);
        });
      } catch (err) {
        return Promise.resolve(fallbackCopy(text));
      }
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function restore(button, clearStatus) {
    button.textContent = "Copy";
    button.setAttribute("aria-label", button.getAttribute("data-label"));
    button.classList.remove("is-copied");
    if (clearStatus && status) {
      status.textContent = "";
    }
    if (activeButton === button) {
      activeButton = null;
    }
  }

  function showCopied(button) {
    if (activeButton && activeButton !== button) {
      restore(activeButton, false);
    }
    if (resetTimer) {
      window.clearTimeout(resetTimer);
    }
    activeButton = button;
    button.textContent = "Copied";
    button.setAttribute("aria-label", button.getAttribute("data-copied-label"));
    button.classList.add("is-copied");
    if (status) {
      status.textContent = button.getAttribute("data-copied-label");
    }
    resetTimer = window.setTimeout(function () {
      restore(button, true);
      resetTimer = 0;
    }, 2000);
  }

  var buttons = document.querySelectorAll(".copy-btn");
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].setAttribute("data-label", buttons[i].getAttribute("aria-label"));
    buttons[i].addEventListener("click", function (event) {
      var button = event.currentTarget;
      var block = button.closest(".command-block");
      var code = block ? block.querySelector("code") : null;
      if (!code) {
        return;
      }
      var text = code.textContent.replace(/^\s+|\s+$/g, "");
      copyText(text).then(function (ok) {
        if (ok) {
          showCopied(button);
        }
      });
    });
  }
})();
