import { useEffect, useState } from "react";
import "./sprite-lab.css";

const DIRECTIONS = [
  { label: "Fronte", row: 0 },
  { label: "Sinistra", row: 1 },
  { label: "Destra", row: 2 },
  { label: "Retro", row: 3 }
];

export default function SpriteLab() {
  const [direction, setDirection] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(720);
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setFrame((value) => (value + 1) % 4), speed / 4);
    return () => window.clearInterval(timer);
  }, [playing, speed]);

  return (
    <main className="sprite-lab">
      <header className="sprite-lab-header">
        <div><span className="sprite-lab-kicker">GDR SCI-FI · LABORATORIO GRAFICO</span><h1>Sprite <em>Viewer</em></h1></div>
        <a href="./" className="sprite-lab-exit">← Torna all'app</a>
      </header>
      <section className="sprite-lab-stage">
        <div className="sprite-lab-character" style={{ backgroundPosition: `${frame * 100 / 3}% ${direction * 100 / 3}%` }} role="img" aria-label={`Protagonista, direzione ${DIRECTIONS[direction].label}, fotogramma ${frame + 1}`} />
        <div className="sprite-lab-info"><span>PROTAGONISTA · FANTASY</span><strong>{DIRECTIONS[direction].label}</strong><small>Fotogramma {frame + 1} / 4</small></div>
      </section>
      <section className="sprite-lab-controls">
        <div className="sprite-lab-directions" aria-label="Direzione">
          {DIRECTIONS.map((item, index) => <button key={item.row} className={direction === index ? "selected" : ""} onClick={() => { setDirection(index); setFrame(0); }}>{item.label}</button>)}
        </div>
        <div className="sprite-lab-playback">
          <button className="sprite-lab-play" onClick={() => setPlaying((value) => !value)}>{playing ? "Pausa" : "Riproduci"}</button>
          <label>Velocità <strong>{(1000 / speed).toFixed(1)} fps</strong><input type="range" min="400" max="1600" step="100" value={speed} onChange={(event) => setSpeed(Number(event.target.value))} /></label>
          <button onClick={() => { setPlaying(false); setFrame((value) => (value + 1) % 4); }}>Fotogramma successivo</button>
        </div>
      </section>
      <section className="sprite-lab-strip">
        <h2>Sequenza · {DIRECTIONS[direction].label}</h2>
        <div className="sprite-lab-frames">{[0,1,2,3].map((item) => <button key={item} className={frame === item ? "active" : ""} onClick={() => { setPlaying(false); setFrame(item); }}><span style={{ backgroundPosition: `${item * 100 / 3}% ${direction * 100 / 3}%` }} /><small>{String(item + 1).padStart(2,"0")}</small></button>)}</div>
      </section>
      <footer className="sprite-lab-foot">ATLANTE 4 × 4 · PNG RGBA · ANIMAZIONE DIMOSTRATIVA · NON COLLEGATO ALLA PARTITA</footer>
    </main>
  );
}
