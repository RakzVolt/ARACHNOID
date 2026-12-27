// @ts-nocheck

      /* jembatan kamera untuk cutscene (CY dst. adalah let global; modul cutscene punya CY sendiri) */
      window.arCam = {
        get() {
          return {
            y: CYt,
            d: CDt,
            p: CPt
          };
        },
        set(y, d, p) {
          CY = CYt = y;
          CD = CDt = d;
          CP = CPt = p;
        },
        end(b) {
          CYt = b.y;
          CDt = b.d;
          CPt = b.p;
        },
      };
    