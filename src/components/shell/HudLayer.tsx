import type { CSSProperties } from "react";

export default function HudLayer() {
  return (
    <div id="hud">
      {" "}
      <div className="top">
        {" "}
        <div className="chip hp ci gp">
          {" "}
          <div className="hw">
            {" "}
            <div className="dia" />
            {" "}
            <div className="pop">
              <i className="hp-av-img" />
            </div>
            {" "}
            <div className="cbadge">
              <svg viewBox="0 0 36 36" className="cb-i">
                <polygon points="18,2 21.5,14.5 34,18 21.5,21.5 18,34 14.5,21.5 2,18 14.5,14.5" fill="#99c7ff" stroke="#08152e" strokeWidth="1.2" />
                <polygon points="18,7 20,16 29,18 20,20 18,29 16,20 7,18 16,16" fill="#fff" />
                <circle cx="18" cy="18" r="2.5" fill="#1b4388" stroke="#fff" strokeWidth="1.2" />
              </svg>
            </div>
            {" "}
            <div className="hpb">
              {" "}
              <span className="hpl">
                {"HP"}
              </span>
              {" "}
              <div className="hpt">
                {" "}
                <div className="hpr" id="hpq" />
                {" "}
                <div className="hpfl" id="hpf" />
                {" "}
              </div>
              {" "}
              <span className="hpn" id="hpt" />
              {" "}
            </div>
            {" "}
            <div className="nmb">
              <span id="gpn" />
            </div>
            {" "}
            <div className="gcoin">
              <svg viewBox="0 0 40 40" className="gc-i">
                <defs>
                  <linearGradient id="kcg" x1="0" y1="0" x2="0" y2="1">
                    {" "}
                    <stop offset="0" stopColor="#fff6b8" />
                    {" "}
                    <stop offset=".45" stopColor="#ffc42e" />
                    {" "}
                    <stop offset="1" stopColor="#d06a08" />
                    {" "}
                  </linearGradient>
                  <linearGradient id="kcr" x1="0" y1="0" x2="0" y2="1">
                    {" "}
                    <stop offset="0" stopColor="#e89a14" />
                    {" "}
                    <stop offset="1" stopColor="#fff0a0" />
                    {" "}
                  </linearGradient>
                </defs>
                <circle cx="20" cy="22" r="17" fill="#7a3a00" />
                <circle cx="20" cy="20" r="17" fill="url(#kcg)" stroke="#1a0c47" strokeWidth="3.5" />
                <circle cx="20" cy="20" r="12" fill="url(#kcr)" stroke="#a85a07" strokeWidth="2" />
                <path d="M20 11.5l2.6 5.6 6 .7-4.5 4.1 1.3 6L20 25l-5.4 2.9 1.3-6-4.5-4.1 6-.7z" fill="#fff" stroke="#a85a07" strokeWidth="1.2" strokeLinejoin="round" />
                <path d="M8.5 14a13 13 0 0 1 8-6.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity=".85" />
              </svg>
              <span id="co">
                {"0"}
              </span>
            </div>
            {" "}
          </div>
          {" "}
        </div>
        {" "}
        <div className="chip mid">
          <span id="fl" />
          <small id="en" />
        </div>
        {" "}
        <button id="bm" data-sh="bun" data-i="pause" aria-label="Jeda" />
        {" "}
      </div>
      {" "}
      <div id="boss" className="hide">
        {" Ratu Baja "}
        <div className="bar">
          <b id="bf" />
        </div>
        {" "}
      </div>
      {" "}
      <div id="bn" />
      {" "}
      <div id="cz" />
      {" "}
      <div id="jz" />
      {" "}
      <div id="jb">
        {" "}
        <div id="jk" data-sh="cookie" />
        {" "}
      </div>
      {" "}
      <div className="btns">
        {" "}
        <div id="ring" />
        {" "}
        <button id="bS" className="shc" aria-label="Tameng atas (tahan)">
          {" "}
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <defs>
              <linearGradient id="gs1" x1="0" y1="0" x2="0" y2="1">
                {" "}
                <stop offset="0" stopColor="#5fd0ff" />
                {" "}
                <stop offset="1" stopColor="#14406e" />
                {" "}
              </linearGradient>
            </defs>
            <path className="cp" d="M7.56 25.50L11.69 19.45L16.67 14.08L22.40 9.51L28.74 5.85L35.56 3.18L42.70 1.55L50.00 1.00L57.30 1.55L64.44 3.18L71.26 5.85L77.60 9.51L83.33 14.08L88.31 19.45L92.44 25.50L80.74 32.25L77.76 27.87L74.15 23.98L70.00 20.67L65.40 18.02L60.46 16.08L55.29 14.90L50.00 14.50L44.71 14.90L39.54 16.08L34.60 18.02L30.00 20.67L25.85 23.98L22.24 27.87L19.26 32.25Z" fill="url(#gs1)" />
            <g transform="translate(50.00 7.80) scale(.46)">
              <path d="M0-15L13-10V1C13 9 7 14 0 17C-7 14-13 9-13 1V-10Z" fill="#fff" stroke="#0b2a4a" strokeWidth="3" />
              <path d="M0-9V10M-7-1H7" stroke="#2a8ad8" strokeWidth="3.500" strokeLinecap="round" />
            </g>
          </svg>
          {" "}
        </button>
        {" "}
        <button id="bS2" className="shc" aria-label="Tameng bawah (tahan)">
          {" "}
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <defs>
              <linearGradient id="gs2" x1="0" y1="0" x2="0" y2="1">
                {" "}
                <stop offset="0" stopColor="#5fd0ff" />
                {" "}
                <stop offset="1" stopColor="#14406e" />
                {" "}
              </linearGradient>
            </defs>
            <path className="cp" d="M92.44 74.50L88.31 80.55L83.33 85.92L77.60 90.49L71.26 94.15L64.44 96.82L57.30 98.45L50.00 99.00L42.70 98.45L35.56 96.82L28.74 94.15L22.40 90.49L16.67 85.92L11.69 80.55L7.56 74.50L19.26 67.75L22.24 72.13L25.85 76.02L30.00 79.33L34.60 81.98L39.54 83.92L44.71 85.10L50.00 85.50L55.29 85.10L60.46 83.92L65.40 81.98L70.00 79.33L74.15 76.02L77.76 72.13L80.74 67.75Z" fill="url(#gs2)" />
            <g transform="translate(50.00 92.20) scale(.46)">
              <path d="M0-15L13-10V1C13 9 7 14 0 17C-7 14-13 9-13 1V-10Z" fill="#fff" stroke="#0b2a4a" strokeWidth="3" />
              <path d="M0-9V10M-7-1H7" stroke="#2a8ad8" strokeWidth="3.500" strokeLinecap="round" />
            </g>
          </svg>
          {" "}
        </button>
        {" "}
        <button id="bA" aria-label="Serang">
          {" "}
          <svg viewBox="-50 -50 100 100" aria-hidden="true">
            <defs>
              <linearGradient id="gbl" x1="0" y1="0" x2="1" y2="1">
                {" "}
                <stop offset="0" stopColor="#fff" />
                {" "}
                <stop offset=".55" stopColor="#9fdcff" />
                {" "}
                <stop offset="1" stopColor="#3a7ab8" />
                {" "}
              </linearGradient>
            </defs>
            <g transform="rotate(42)">
              <path d="M-3-34L3-34L6-27L5 12L-5 12L-6-27Z" fill="url(#gbl)" stroke="#0c2c4e" strokeWidth="2.400" strokeLinejoin="round" />
              <path d="M-12 12H12L9 19H-9Z" fill="#ffd877" stroke="#5a3a08" strokeWidth="2" />
              <path d="M-3 19H3V30H-3Z" fill="#6a4a2a" />
              <circle cy="33" r="4.500" fill="#ffd877" stroke="#5a3a08" strokeWidth="2" />
              <path d="M0-30V8" stroke="#2a6aa8" strokeWidth="1.600" />
            </g>
            <g transform="rotate(-42)">
              <path d="M-3-34L3-34L6-27L5 12L-5 12L-6-27Z" fill="url(#gbl)" stroke="#0c2c4e" strokeWidth="2.400" strokeLinejoin="round" />
              <path d="M-12 12H12L9 19H-9Z" fill="#ffd877" stroke="#5a3a08" strokeWidth="2" />
              <path d="M-3 19H3V30H-3Z" fill="#6a4a2a" />
              <circle cy="33" r="4.500" fill="#ffd877" stroke="#5a3a08" strokeWidth="2" />
              <path d="M0-30V8" stroke="#2a6aa8" strokeWidth="1.600" />
            </g>
          </svg>
          {" "}
        </button>
        {" "}
        <svg width="0" height="0" style={{ position: "absolute" } as CSSProperties}>
          <defs>
            <linearGradient id="gfr" x1="0" y1="0" x2="0" y2="1">
              {" "}
              <stop offset="0" stopColor="#ffb445" />
              {" "}
              <stop offset="1" stopColor="#b8430c" />
              {" "}
            </linearGradient>
          </defs>
        </svg>
        {" "}
        <button id="bF1" className="shc frc" aria-label="Tembak (kiri)">
          <svg viewBox="0 0 100 100">
            <polygon points="5.45,72.70 3.51,68.41 1.99,63.95 0.89,59.37 0.22,54.71 0.00,50.00 0.22,45.29 0.89,40.63 1.99,36.05 3.51,31.59 5.45,27.30 19.71,34.56 18.39,37.48 17.35,40.51 16.60,43.63 16.15,46.80 16.00,50.00 16.15,53.20 16.60,56.37 17.35,59.49 18.39,62.52 19.71,65.44" fill="url(#gfr)" stroke="#ffe1a8" strokeWidth="1.2" />
            <g transform="translate(8 50) scale(-1 1)">
              <path d="M-1-4.600L5.600 0L-1 4.600L.8 0Z" fill="#fff" stroke="#5a2a00" strokeWidth=".7" />
              <path d="M-6-2.600H-2M-6.500 0H-1.500M-6 2.600H-2" stroke="#ffe9a8" strokeWidth="1.100" strokeLinecap="round" fill="none" />
            </g>
          </svg>
        </button>
        {" "}
        <button id="bF2" className="shc frc" aria-label="Tembak (kanan)">
          <svg viewBox="0 0 100 100">
            <polygon points="94.55,27.30 96.49,31.59 98.01,36.05 99.11,40.63 99.78,45.29 100.00,50.00 99.78,54.71 99.11,59.37 98.01,63.95 96.49,68.41 94.55,72.70 80.29,65.44 81.61,62.52 82.65,59.49 83.40,56.37 83.85,53.20 84.00,50.00 83.85,46.80 83.40,43.63 82.65,40.51 81.61,37.48 80.29,34.56" fill="url(#gfr)" stroke="#ffe1a8" strokeWidth="1.2" />
            <g transform="translate(92 50) scale(1 1)">
              <path d="M-1-4.600L5.600 0L-1 4.600L.8 0Z" fill="#fff" stroke="#5a2a00" strokeWidth=".7" />
              <path d="M-6-2.600H-2M-6.500 0H-1.500M-6 2.600H-2" stroke="#ffe9a8" strokeWidth="1.100" strokeLinecap="round" fill="none" />
            </g>
          </svg>
        </button>
        {" "}
        <button className="fab sk" id="b1" aria-label="Skill 1">
          <i />
          <em />
          <u />
        </button>
        {" "}
        <button className="fab sk" id="b2" aria-label="Skill 2">
          <i />
          <em />
          <u />
        </button>
        {" "}
        <button className="fab sk" id="b3" aria-label="Ultimate">
          <i />
          <em />
          <u />
        </button>
        {" "}
      </div>
      {" "}
      <div id="aj" className="hide">
        <i />
      </div>
      {" "}
      <div id="acx" className="hide">
        {"Batal"}
      </div>
      {" "}
    </div>
  );
}
