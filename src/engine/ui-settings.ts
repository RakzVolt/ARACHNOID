// @ts-nocheck

      /* tidak ada tombol roda di menu Lainnya dan akun */
      (function() {
        var rx = /roda|undian|keberuntungan/i;

        function sweep() {
          document.querySelectorAll("#hub button,.acc-box button,.hub-set button,.acc-card button").forEach(function(b) {
            if (rx.test(b.textContent || "") || rx.test(b.getAttribute("aria-label") || "")) b.remove()
          })
        }
        new MutationObserver(sweep).observe(document.body, {
          childList: true,
          subtree: true
        });
        sweep()
      })();
      /* ===== v8: tombol pengaturan bergaya game (label + pil status) ===== */
      (() => {
        const ON = /^(Hidup|Pas|Nyala|Aktif|Ya|Mulus|Tinggi)/i,
          OFF = /^(Mati|Tidak|Rendah|Off)/i;

        function deco(root) {
          root.querySelectorAll("button").forEach((b) => {
            if (b.classList.contains("acc-go") || b.closest(".acc-box") || b.dataset.dv == b.textContent) return;
            const m = /^(.+?):\s*(.+)$/.exec(b.textContent.trim());
            if (!m) return;
            const st = ON.test(m[2]) ? "on" : OFF.test(m[2]) ? "off" : "mid";
            b.className = (b.className.replace(/\bsgt\b|\bst-\w+\b/g, "") + " sgt st-" + st).trim();
            b.innerHTML = '<i class="sgi"></i><span>' + m[1] + '</span><b class="sgp">' + m[2] + "</b>";
            b.dataset.dv = b.textContent;
          });
        }

        function boot() {
          const sets = document.querySelectorAll("#hub .hub-set");
          if (!sets.length) return setTimeout(boot, 500);
          sets.forEach((r) => {
            let busy = 0;
            new MutationObserver(() => {
              if (busy) return;
              busy = 1;
              try {
                deco(r);
              } finally {
                setTimeout(() => (busy = 0), 0);
              }
            }).observe(r, {
              childList: true,
              subtree: true,
              characterData: true
            });
            deco(r);
          });
        }
        boot();
      })();
    