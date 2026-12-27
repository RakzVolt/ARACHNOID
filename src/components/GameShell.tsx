import RotLayer from "./shell/RotLayer";
import HudLayer from "./shell/HudLayer";
import VgLayer from "./shell/VgLayer";
import MenuLayer from "./shell/MenuLayer";
import EmLayer from "./shell/EmLayer";
import EwLayer from "./shell/EwLayer";
import WipeLayer from "./shell/WipeLayer";
import PfLayer from "./shell/PfLayer";
import PzLayer from "./shell/PzLayer";
import PzkLayer from "./shell/PzkLayer";
import ToastLayer from "./shell/ToastLayer";
import ErLayer from "./shell/ErLayer";
import KhsLayer from "./shell/KhsLayer";

/** Markup game. Dirender sekali; setelah itu DOM dikelola engine. */
export default function GameShell() {
  return (
    <>
      <RotLayer />
      <HudLayer />
      <VgLayer />
      <MenuLayer />
      <EmLayer />
      <EwLayer />
      <WipeLayer />
      <PfLayer />
      <PzLayer />
      <PzkLayer />
      <ToastLayer />
      <ErLayer />
      <KhsLayer />
    </>
  );
}
