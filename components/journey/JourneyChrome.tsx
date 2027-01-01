import { journey, navItems, resumeUrl } from "@/lib/data";

export default function JourneyChrome() {
  return (
    <>
<a className="skip" href="#main">Skip to content</a>
<canvas id="gl" aria-hidden="true"></canvas>
<div id="fade" aria-hidden="true"></div>
<div id="cur" aria-hidden="true">Scroll</div>
<div id="dbg" aria-hidden="true"></div>

<div id="loader" role="dialog" aria-modal="true" aria-label="Loading">
<canvas id="ldBg" aria-hidden="true"></canvas>
<div className="ld-aura" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div className="ld-grain" aria-hidden="true"></div><div className="ld-glow" aria-hidden="true"></div>
<div className="ld-sun" aria-hidden="true"></div>
<div className="count" id="count" aria-live="off"><span id="cnt">000</span></div>
<p className="hello" id="hello" aria-hidden="true"></p>
<span className="hl" id="hl" aria-hidden="true"></span>
<div className="ld-shadow" aria-hidden="true"></div>
<canvas id="headCv" aria-hidden="true"></canvas>
<div className="ld-scene" aria-hidden="true">
<svg className="ld-sky" viewBox="0 0 1600 140" preserveAspectRatio="none"><path fill="#1b1d21" d="M0 140V96h40V70h22v26h30V52h18v-8h8v8h18v88zM150 140V84h36V60h30v24h22V40h12V26h6v14h12v100zM300 140V90h28V66h24v-18h20v18h24v74zM430 140V74h18V58c0-14 22-26 40-26s40 12 40 26v16h18v66zM600 140V60h26V34h30v26h16v80zM700 140V92h40V78h30v62zM800 140V50h22V22h8V10h6v12h8v28h22v90zM900 140V96h34V72h28V58h30v82zM1020 140V64h46v76zM1090 140V88h30V44h12V30h10v14h12v96zM1180 140V78h40V60h26v80zM1270 140V92h26V54h34v86zM1350 140V70h18V56c0-10 16-18 30-18s30 8 30 18v14h18v70zM1480 140V86h40V66h22v20h58v54z"/></svg>
<div className="ld-road"></div>
<svg className="ld-auto" id="ldAuto" viewBox="0 0 300 100" aria-hidden="true"><defs>
<linearGradient id="lcBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a4150"/><stop offset=".45" stopColor="#1a1e27"/><stop offset="1" stopColor="#090a0e"/></linearGradient>
<linearGradient id="lcWin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1d2a44"/><stop offset=".5" stopColor="#0b111d"/><stop offset=".62" stopColor="#2b3c5e"/><stop offset="1" stopColor="#0a0f19"/></linearGradient>
<linearGradient id="lcRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9c0cc"/><stop offset="1" stopColor="#4b5260"/></linearGradient>
<linearGradient id="lcEdge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffb070" stopOpacity="0"/><stop offset=".5" stopColor="#ffd2a0" stopOpacity=".9"/><stop offset="1" stopColor="#fff" stopOpacity=".5"/></linearGradient>
<linearGradient id="lcBeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff4dc" stopOpacity=".75"/><stop offset="1" stopColor="#ffe2b0" stopOpacity="0"/></linearGradient>
<filter id="lcBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="lcBlur2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>
</defs>
<ellipse cx="150" cy="95" rx="140" ry="5" fill="#000" opacity=".7" filter="url(#lcBlur)"/>
<path className="beam" d="M282 60L470 34V100L282 68z" fill="url(#lcBeam)" filter="url(#lcBlur)"/>
<ellipse cx="380" cy="96" rx="80" ry="3" fill="#ffd8a8" opacity=".45" filter="url(#lcBlur2)"/>
<g className="bob">
<path d="M14 72c0-8 6-13 16-15l48-7c14-12 30-20 52-22h46c20 0 36 8 50 20l36 6c14 2 22 8 22 16v6c0 3-2 4-5 4H19c-3 0-5-2-5-5z" fill="url(#lcBody)"/>
<path d="M90 50c12-10 25-16 41-17h18v17zM155 33h19c16 0 28 7 38 17h-57z" fill="url(#lcWin)"/>
<path d="M78 50c14-12 30-20 52-21h46c20 0 35 8 48 19" fill="none" stroke="url(#lcEdge)" strokeWidth="1.6"/>
<path d="M30 58l48-7h146l36 6" fill="none" stroke="#ffd2a0" strokeOpacity=".35" strokeWidth="1"/>
<path d="M152 52v26M108 64h10M176 64h10" stroke="#05060a" strokeOpacity=".8" strokeWidth="1.4"/>
<path d="M30 80c0-12 10-22 22-22h40c12 0 20 10 20 22M190 80c0-12 10-22 22-22h40c12 0 20 10 20 22" fill="#06070a"/>
<ellipse cx="279" cy="63" rx="5" ry="3" fill="#fff7e8"/><circle cx="279" cy="63" r="9" fill="#ffe8c4" opacity=".7" filter="url(#lcBlur2)"/>
<rect x="13" y="60" width="6" height="7" rx="2" fill="#ff3b2e"/><circle cx="14" cy="63" r="12" fill="#ff2a1e" opacity=".55" filter="url(#lcBlur)"/>
</g><g className="wh"><circle cx="72" cy="80" r="16" fill="#06070a"/><circle cx="72" cy="80" r="10.5" fill="url(#lcRim)"/><path d="M72 70.5v19M62.5 80h19M65.3 73.3l13.4 13.4M78.7 73.3l-13.4 13.4" stroke="#0b0d12" strokeWidth="2.2"/><circle cx="72" cy="80" r="3" fill="#c9ced8"/></g><g className="wh"><circle cx="232" cy="80" r="16" fill="#06070a"/><circle cx="232" cy="80" r="10.5" fill="url(#lcRim)"/><path d="M232 70.5v19M222.5 80h19M225.3 73.3l13.4 13.4M238.7 73.3l-13.4 13.4" stroke="#0b0d12" strokeWidth="2.2"/><circle cx="232" cy="80" r="3" fill="#c9ced8"/></g></svg>
</div>
<div className="ld-start" id="ldStart">
<button className="start" id="startBtn" type="button">Start</button>
<p className="hint"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>{journey.loaderHint}</p>
</div>
</div>
<header className="ui">
<a className="logo" href="#hero" data-go="hero" aria-label="Home"><span className="ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/></svg></span><span className="lt" aria-hidden="true">AA</span></a>
<div className="ctrls">
<a className="chip" href={resumeUrl} target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg><span className="lbl">Resume</span><span className="sr">Resume</span></a>
<button className="chip snd" id="snd" type="button" aria-pressed="false" aria-label="Turn sound on"><span className="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button>
<button className="chip" id="menuBtn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Open menu"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 8h16M4 16h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg></button>
</div>
</header>
<nav className="menu" id="menu" aria-label="Main navigation">
        {navItems.map((item) => (
          <a key={item.id} href={item.href} data-go={item.href.slice(1)}>
            {item.label}
          </a>
        ))}
      </nav>

    </>
  );
}
