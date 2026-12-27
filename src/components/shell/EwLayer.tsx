import type { CSSProperties } from "react";

export default function EwLayer() {
  return (
    <div id="ew" className="hide">
      {" "}
      <div className="ewh">
        {" "}
        <button className="ewb" data-e="1" data-i="sd" aria-label="Berdiri" style={{ left: "calc(50% - 14.5%)", top: "calc(19% - 16.7%)" } as CSSProperties} />
        <button className="ewb" data-e="2" data-i="pu" aria-label="Push-up" style={{ left: "calc(76.8% - 14.5%)", top: "calc(34.5% - 16.7%)" } as CSSProperties} />
        <button className="ewb" data-e="3" data-i="wv" aria-label="Sapa" style={{ left: "calc(76.8% - 14.5%)", top: "calc(65.5% - 16.7%)" } as CSSProperties} />
        <button className="ewb" data-e="4" data-i="rt" aria-label="Putar" style={{ left: "calc(50% - 14.5%)", top: "calc(81% - 16.7%)" } as CSSProperties} />
        <button className="ewb" data-e="5" data-i="spin" aria-label="Joget" style={{ left: "calc(23.2% - 14.5%)", top: "calc(65.5% - 16.7%)" } as CSSProperties} />
        <button className="ewb" data-e="6" data-i="claw" aria-label="Cakar" style={{ left: "calc(23.2% - 14.5%)", top: "calc(34.5% - 16.7%)" } as CSSProperties} />
        <button className="ewb ewx" data-x="1" data-i="cross" aria-label="Tutup" style={{ left: "calc(50% - 10%)", top: "calc(50% - 11.5%)" } as CSSProperties} />
        {" "}
      </div>
      {" "}
    </div>
  );
}
