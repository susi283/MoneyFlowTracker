import { useEffect, useRef, useState } from 'react';
import { formatCurrency, getMonthName } from '../utils/helpers';

const COLORS = ['#ff5d8f', '#ffb627', '#4cc9f0', '#8ce99a', '#b197fc', '#ff8a65', '#63e6be'];
const KNOWN = ['Food', 'Entertainment', 'Transport', 'Education', 'Shopping', 'Health', 'Bills'];
const colorFor = (name) => {
  const known = KNOWN.indexOf(name);
  return COLORS[(known >= 0 ? known : [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)) % COLORS.length];
};

export default function CityView({ data, month, balance, transactions }) {
  const canvasRef = useRef(null);
  const scene = useRef({ towers: new Map(), coins: [], angle: 0.6, hits: [], month: null, data: [], selected: null });
  const drag = useRef(null);
  const [selected, setSelected] = useState(null);
  const total = data.reduce((sum, item) => sum + item.amount, 0);

  useEffect(() => {
    const s = scene.current;
    const sameMonth = s.month === month;
    data.forEach(({ category, amount }) => {
      const tower = s.towers.get(category) || { height: 0 };
      // coins fall only when spending grows after the first load
      if (sameMonth && s.data.length && amount > (tower.amount || 0)) {
        for (let i = 0; i < 14; i++) s.coins.push({ category, y: 380 + i * 22, dx: Math.random() * 40 - 20 });
      }
      s.towers.set(category, { ...tower, amount });
    });
    s.month = month;
    s.data = data;
  }, [data, month]);

  useEffect(() => { scene.current.selected = selected; }, [selected]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame;

    const draw = () => {
      frame = requestAnimationFrame(draw);
      const s = scene.current;
      const { width, height } = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const columns = Math.max(1, Math.ceil(Math.sqrt(s.data.length)));
      const rows = Math.max(1, Math.ceil(s.data.length / columns));
      const spread = 150;
      const half = (Math.max(columns, 2) * spread) / 2 + 30;
      const scale = Math.min(width / (half * 2.7), height / (half + 420));
      const project = (x, y, z) => {
        const cos = Math.cos(s.angle);
        const sin = Math.sin(s.angle);
        const depth = x * sin + z * cos;
        return [width / 2 + (x * cos - z * sin) * scale, height * 0.72 + (depth * 0.5 - y) * scale, depth];
      };
      const face = (points, fill, shade = 0) => {
        ctx.beginPath();
        points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        if (shade) {
          ctx.fillStyle = `rgba(11,15,51,${shade})`;
          ctx.fill();
        }
      };

      face([[-half, -half], [half, -half], [half, half], [-half, half]].map(([x, z]) => project(x, 0, z)), '#1b1c4b');

      const max = Math.max(1, ...s.data.map((d) => d.amount));
      const towers = s.data.map(({ category, amount }, i) => ({
        category,
        amount,
        x: ((i % columns) - (columns - 1) / 2) * spread,
        z: (Math.floor(i / columns) - (rows - 1) / 2) * spread,
      }));
      towers.sort((a, b) => project(a.x, 0, a.z)[2] - project(b.x, 0, b.z)[2]);
      s.hits = [];

      towers.forEach(({ category, amount, x, z }) => {
        const tower = s.towers.get(category);
        const target = (amount / max) * 220 + 8;
        tower.height = still.matches ? target : tower.height + (target - tower.height) * 0.08;
        const h = tower.height;
        const color = colorFor(category);
        const base = [[-36, -36], [36, -36], [36, 36], [-36, 36]].map(([dx, dz]) => [x + dx, z + dz]);
        const sides = base
          .map((a, i) => {
            const b = base[(i + 1) % 4];
            return { a, b, depth: project((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2)[2] };
          })
          .sort((p, q) => p.depth - q.depth)
          .slice(2);
        sides.forEach(({ a, b }, i) => {
          const at = (u, y) => project(a[0] + (b[0] - a[0]) * u, y, a[1] + (b[1] - a[1]) * u);
          face([at(0, 0), at(1, 0), at(1, h), at(0, h)], color, i ? 0.2 : 0.45);
          for (let y = 14; y < h - 16; y += 24) {
            [0.18, 0.6].forEach((u) => face([at(u, y), at(u + 0.22, y), at(u + 0.22, y + 11), at(u, y + 11)], '#fff3b0', 0.1));
          }
        });
        const top = base.map(([px, pz]) => project(px, h, pz));
        face(top, color);
        if (s.selected === category) {
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        const [sx, sy] = project(x, h, z);
        s.hits.push({ category, x: sx, top: sy - 50, bottom: project(x, 0, z)[1] + 20 });
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff';
        ctx.font = '600 12px system-ui';
        ctx.fillText(category, sx, sy - 40);
        ctx.fillStyle = color;
        ctx.font = '700 15px system-ui';
        ctx.fillText(formatCurrency(amount), sx, sy - 22);
      });

      s.coins = s.coins.filter((coin) => {
        const tower = towers.find((t) => t.category === coin.category);
        coin.y -= 9;
        if (!tower || still.matches || coin.y < s.towers.get(coin.category).height) return false;
        const [cx, cy] = project(tower.x + coin.dx, coin.y, tower.z);
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffe066';
        ctx.fill();
        return true;
      });

      if (drag.current === null && !s.selected && !still.matches) s.angle += 0.002;
    };

    draw();
    return () => cancelAnimationFrame(frame);
  }, []);

  const onPointerDown = (event) => {
    drag.current = { x: event.clientX, moved: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event) => {
    if (!drag.current) return;
    const step = event.clientX - drag.current.x;
    scene.current.angle += step * 0.01;
    drag.current = { x: event.clientX, moved: drag.current.moved + Math.abs(step) };
  };
  const onPointerUp = (event) => {
    const moved = drag.current?.moved ?? 0;
    drag.current = null;
    if (moved > 5) return;
    const { offsetX, offsetY } = event.nativeEvent;
    const hit = [...scene.current.hits].reverse()
      .find((h) => Math.abs(offsetX - h.x) < 40 && offsetY > h.top && offsetY < h.bottom);
    setSelected(hit?.category ?? null);
  };

  const recent = transactions.filter((t) => t.type === 'expense' && t.category === selected && t.date?.startsWith(month));

  return (
    <section className={`rounded-3xl p-4 text-white ${balance < 0 ? 'bg-[#3d0f24]' : 'bg-[#0b0f33]'}`}>
      <div className="flex justify-between gap-3">
        <p className="text-sm">Current balance<b className="block text-3xl">{balance < 0 ? '−' : '+'}{formatCurrency(Math.abs(balance))}</b></p>
        <p className="text-sm text-right">Spent in {getMonthName(month)}<b className="block text-3xl">{formatCurrency(total)}</b></p>
      </div>
      <canvas
        ref={canvasRef}
        className="block w-full h-[360px] touch-pan-y cursor-grab"
        aria-hidden="true"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { drag.current = null; }}
      />
      <p className="text-sm text-center min-h-[40px]" aria-live="polite">
        {!data.length && 'No spending this month yet. Add an expense to build your first tower.'}
        {data.length > 0 && !selected && 'Drag to spin. Tap a tower to see its recent entries.'}
        {selected && (recent.length
          ? `${selected}: ${recent.slice(0, 3).map((t) => `${t.description || t.category} ${formatCurrency(t.amount)}`).join(', ')}`
          : `${selected}: nothing among your latest entries. Check your history.`)}
      </p>
      <ul className="sr-only">
        {data.map((d) => <li key={d.category}>{d.category}: {formatCurrency(d.amount)}</li>)}
      </ul>
      <button
        type="button"
        className="block mx-auto min-h-[44px] px-4 text-sm underline"
        onClick={() => { setSelected(null); scene.current.towers.forEach((t) => { t.height = 0; }); }}
      >
        Replay skyline
      </button>
    </section>
  );
}
