// @ts-nocheck

      /* petunjuk tombol untuk laptop: kotak kecil di ujung tiap tombol layar */
      (function() {
        if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return;
        document.body.classList.add("kbd");
        var box = document.getElementById("khs"),
          L = [
            ["bA", "J / Spasi"],
            ["bS", "K / Shift"],
            ["bS2", "K / Shift"],
            ["bF1", "L"],
            ["bF2", "L"],
            ["b1", "1"],
            ["b2", "2"],
            ["b3", "3"],
            ["jb", "WASD"],
            ["bm", "P / Esc"],
            ["eb", "E"]
          ].map(function(a) {
            var b = document.createElement("b");
            b.textContent = a[1];
            box.appendChild(b);
            return [document.getElementById(a[0]), b];
          });
        var A = {
          bA: [0.5, 0.5],
          bS: [0.5, 0.09],
          bS2: [0.5, 0.91],
          bF1: [0.07, 0.5],
          bF2: [0.93, 0.5],
          jb: [0.5, 0]
        };

        function upd() {
          var hb = document.querySelector(".hub-box"),
            am = document.querySelector(".acc-modal"),
            hid = (hb && hb.offsetParent !== null) || (am && !am.classList.contains("hide"));
          L.forEach(function(p) {
            var e = p[0],
              b = p[1];
            if (!e) return (b.style.display = "none");
            var r = e.getBoundingClientRect(),
              cs = getComputedStyle(e);
            var on = r.width > 0 && cs.visibility != "hidden" && cs.display != "none" && e.offsetParent !== null || cs.position == "fixed" && r.width > 0;
            b.style.display = on ? "block" : "none";
            if (!on) return;
            if (hid) return (b.style.display = "none");
            var f = A[e.id] || [0.85, 0],
              left = r.left + r.width * f[0] - b.offsetWidth / 2,
              top = r.top + r.height * f[1] - b.offsetHeight / 2;
            if (e.id == "jb") top = r.top - b.offsetHeight - 2;
            b.style.left = Math.min(innerWidth - b.offsetWidth - 2, Math.max(2, left)) + "px";
            b.style.top = Math.min(innerHeight - b.offsetHeight - 2, Math.max(2, top)) + "px";
          });
        }
        setInterval(upd, 250);
        addEventListener("resize", upd);
        upd();
      })();
    