import React, { useEffect, useState } from 'react';

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) { const t = y; y = x % y; x = t; }
  return x || 1;
}

function primeFactors(n) {
  const res = [];
  let x = Math.max(2, Math.floor(n));
  let d = 2;
  while (d * d <= x) {
    while (x % d === 0) { res.push(d); x /= d; }
    d += 1;
  }
  if (x > 1) res.push(x);
  return res;
}

/* 1. BÖLÜKLER & BASAMAK DEĞERİ */
export function PlaceValueTable({ config = {}, onAlgebraChange }) {
  const [num, setNum] = useState(config.number || 4520300);
  const digits = String(num).padStart(7, '0').slice(-7).split('').map(Number);
  const [sel, setSel] = useState(config.selectedIdx ?? 1);
  const names = ['Milyonlar', 'Yüz Binler', 'On Binler', 'Binler', 'Yüzler', 'Onlar', 'Birler'];
  const places = [1000000, 100000, 10000, 1000, 100, 10, 1];

  useEffect(() => {
    onAlgebraChange?.({
      symbolic: 'Basamak Değeri = Rakam × Basamak Adı',
      substitution: `${digits[sel]} × ${places[sel].toLocaleString('tr-TR')} (${names[sel]})`,
      result: (digits[sel] * places[sel]).toLocaleString('tr-TR'),
    });
  }, [num, sel, onAlgebraChange]);

  return (
    <div className="space-y-2.5 text-xs">
      <div className="grid grid-cols-3 gap-1 text-[10px] font-black text-center">
        <div className="rounded-t-lg bg-indigo-500/30 text-indigo-200 py-1">MİLYONLAR</div>
        <div className="rounded-t-lg bg-sky-500/30 text-sky-200 py-1">BİNLER</div>
        <div className="rounded-t-lg bg-emerald-500/30 text-emerald-200 py-1">BİRLER</div>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {digits.map((d, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setSel(i)}
            className={`rounded-xl py-2.5 font-black text-base border transition ${
              sel === i ? 'bg-amber-400 border-amber-300 text-slate-950 scale-105' : 'bg-slate-900 border-white/15 text-white'
            }`}
          >
            {d}
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-slate-900/90 border border-amber-400/30 px-3 py-2 text-center font-bold text-amber-200">
        {names[sel]}: {digits[sel]} × {places[sel].toLocaleString('tr-TR')} = <span className="text-white">{(digits[sel] * places[sel]).toLocaleString('tr-TR')}</span>
      </div>
      <input
        type="number"
        value={num}
        onChange={(e) => setNum(Math.max(0, Math.min(9999999, Number(e.target.value) || 0)))}
        aria-label="Sayı Girin"
        className="w-full rounded-xl bg-slate-950 border border-white/20 px-3 py-1.5 text-xs text-white font-bold"
      />
    </div>
  );
}

/* 2. İŞLEM ÖNCELİĞİ AĞACI */
export function OrderOfOpsTree({ config = {}, onAlgebraChange }) {
  const [step, setStep] = useState(1);
  const a = config.a || 4;
  const b = config.b || 3;
  const c = config.c || 8;
  const d = config.d || 2;
  const sub = c - d;
  const mul = b * sub;
  const total = a + mul;

  useEffect(() => {
    onAlgebraChange?.({
      symbolic: 'Parantez → Üslü → ×/÷ → +/-',
      substitution: `${a} + ${b} × (${c} - ${d}) = ${a} + ${b} × ${sub} = ${a} + ${mul}`,
      result: `${total}`,
    });
  }, [a, b, c, d, sub, mul, total, onAlgebraChange]);

  return (
    <div className="space-y-2 text-xs text-white">
      <div className="rounded-xl bg-slate-950/70 border border-indigo-400/20 p-3 space-y-2 text-center font-black">
        <div className={`rounded-lg py-1.5 px-2 ${step === 1 ? 'bg-amber-400/25 border border-amber-400 text-amber-200' : 'bg-white/5 text-slate-300'}`}>
          1. Parantez: ({c} - {d}) = {sub}
        </div>
        <div className={`rounded-lg py-1.5 px-2 ${step === 2 ? 'bg-sky-400/25 border border-sky-400 text-sky-200' : 'bg-white/5 text-slate-300'}`}>
          2. Çarpma: {b} × {sub} = {mul}
        </div>
        <div className={`rounded-lg py-1.5 px-2 ${step === 3 ? 'bg-emerald-400/25 border border-emerald-400 text-emerald-200' : 'bg-white/5 text-slate-300'}`}>
          3. Toplama: {a} + {mul} = {total}
        </div>
      </div>
      <div className="flex gap-1.5">
        {[1, 2, 3].map((s) => (
          <button key={s} type="button" onClick={() => setStep(s)} className={`flex-1 rounded-xl py-1.5 font-extrabold border ${step === s ? 'bg-sky-400 border-sky-400 text-slate-950' : 'bg-white/10 border-white/15 text-slate-200'}`}>
            Adım {s}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 3. ZİHİNDEN ÇARPMA / BÖLME SAĞLAMASI / ONDALIK TAHTASI */
export function MentalMathBoard({ config = {}, onAlgebraChange }) {
  const mode = config.mode || 'mental_mul';
  const [a, setA] = useState(config.a || config.divisor || 24);
  const [b, setB] = useState(config.factor || config.quotient || 5);
  const [rem, setRem] = useState(config.remainder || 3);
  const [shift, setShift] = useState(config.shift || 2);

  useEffect(() => {
    if (mode === 'division_check') {
      const safeRem = Math.min(rem, Math.max(0, a - 1));
      onAlgebraChange?.({ symbolic: 'Bölünen = Bölen × Bölüm + Kalan', substitution: `${a} × ${b} + ${safeRem}`, result: `${a * b + safeRem}` });
    } else if (mode === 'mental_mul') {
      onAlgebraChange?.({ symbolic: 'a × 5 = (a × 10) ÷ 2', substitution: `(${a} × 10) ÷ 2 = ${a * 10} ÷ 2`, result: `${(a * 10) / 2}` });
    } else if (mode === 'decimal_shift') {
      const val = Number((3.45 * 10 ** shift).toFixed(4));
      onAlgebraChange?.({ symbolic: '3,45 × 10ⁿ', substitution: `Virgül ${Math.abs(shift)} basamak ${shift >= 0 ? 'sağa' : 'sola'}`, result: `${val}` });
    } else if (mode === 'decimal_align') {
      onAlgebraChange?.({ symbolic: 'Virgüller alt alta hizalanır', substitution: '4,50 - 1,25', result: '3,25' });
    } else {
      onAlgebraChange?.({ symbolic: 'a / b = (a·100) / (b·100)', substitution: '1,20 ÷ 0,04 = 120 ÷ 4', result: '30' });
    }
  }, [mode, a, b, rem, shift, onAlgebraChange]);

  if (mode === 'division_check') {
    const safeRem = Math.min(rem, Math.max(0, a - 1));
    return (
      <div className="space-y-2 text-xs text-white">
        <div className="rounded-xl bg-slate-950/70 border border-indigo-400/20 p-3 text-center space-y-1">
          <div className="text-lg font-black text-emerald-300">Bölünen = {a} × {b} + {safeRem} = {a * b + safeRem}</div>
          <div className="text-[11px] text-amber-200 font-bold">Kural: Kalan ({safeRem}) &lt; Bölen ({a}) ✓</div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-[10.5px] font-bold">
          <label><span>Bölen: {a}</span><input type="range" min={2} max={12} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-sky-400" /></label>
          <label><span>Bölüm: {b}</span><input type="range" min={1} max={12} value={b} onChange={(e) => setB(Number(e.target.value))} className="w-full accent-emerald-400" /></label>
          <label><span>Kalan: {safeRem}</span><input type="range" min={0} max={Math.max(0, a - 1)} value={safeRem} onChange={(e) => setRem(Number(e.target.value))} className="w-full accent-amber-400" /></label>
        </div>
      </div>
    );
  }

  if (mode === 'decimal_shift') {
    const val = (3.45 * 10 ** shift).toFixed(shift < 0 ? Math.abs(shift) + 2 : 0);
    return (
      <div className="space-y-2 text-xs text-white">
        <div className="rounded-xl bg-slate-950/70 border border-indigo-400/20 p-3 text-center space-y-1">
          <div className="text-slate-300 font-bold">3,45 × 10<sup>{shift}</sup></div>
          <div className="text-xl font-black text-sky-300">{val}</div>
          <div className="text-[11px] text-emerald-300 font-bold">Virgül {Math.abs(shift)} basamak {shift >= 0 ? 'SAĞA →' : '← SOLA'} kaydı</div>
        </div>
        <label className="block text-[11px] font-bold">
          <div className="flex justify-between"><span>10'un Kuvveti (n)</span><span className="text-sky-300">n = {shift}</span></div>
          <input type="range" min={-3} max={3} value={shift} onChange={(e) => setShift(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
      </div>
    );
  }

  if (mode === 'decimal_align') {
    return (
      <div className="rounded-xl bg-slate-950/70 border border-indigo-400/20 p-3 font-mono text-sm text-center text-white space-y-1">
        <div>  4,<span className="text-sky-300">5</span><span className="text-amber-300">0</span></div>
        <div>- 1,<span className="text-sky-300">25</span></div>
        <div className="border-t border-white/25 pt-1 text-emerald-300 font-black">= 3,25</div>
      </div>
    );
  }

  if (mode === 'decimal_div') {
    return (
      <div className="rounded-xl bg-slate-950/70 border border-indigo-400/20 p-3 text-center text-xs text-white space-y-1.5">
        <div className="text-slate-300 font-bold">1,2 ÷ 0,04 → Pay ve paydayı ×100 ile virgülden kurtar</div>
        <div className="text-lg font-black text-emerald-300">120 ÷ 4 = 30</div>
      </div>
    );
  }

  return (
    <div className="space-y-2 text-xs text-white">
      <div className="rounded-xl bg-slate-950/70 border border-indigo-400/20 p-3 text-center space-y-1">
        <div className="text-slate-300 font-bold">{a} × 5 = ({a} × 10) ÷ 2 = {a * 10} ÷ 2</div>
        <div className="text-xl font-black text-emerald-300">{(a * 10) / 2}</div>
      </div>
      <label className="block text-[11px] font-bold">
        <div className="flex justify-between"><span>Sayı (a)</span><span className="text-sky-300">{a}</span></div>
        <input type="range" min={4} max={80} step={2} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-sky-400" />
      </label>
    </div>
  );
}

/* 4. BÖLÜNEBİLME TEST ARACI */
export function DivisibilityLab({ config = {}, onAlgebraChange }) {
  const [num, setNum] = useState(config.number || 3470);
  const rules = config.rules || [2, 5, 10];
  const str = String(Math.abs(Math.floor(num)));
  const digitSum = str.split('').reduce((s, d) => s + Number(d), 0);

  useEffect(() => {
    const res = rules.map((r) => `${r}: ${num % r === 0 ? 'Evet ✓' : 'Hayır ✗'}`).join(' • ');
    onAlgebraChange?.({ symbolic: 'Bölünebilme Testi', substitution: `Sayı = ${num} (Rakamlar Toplamı = ${digitSum})`, result: res });
  }, [num, rules, digitSum, onAlgebraChange]);

  return (
    <div className="space-y-2.5 text-xs text-white">
      <div className="flex justify-center gap-1.5">
        {str.split('').map((ch, idx) => {
          const highlight =
            (rules.includes(2) || rules.includes(5) || rules.includes(10)) && idx === str.length - 1
            || (rules.includes(4) && idx >= str.length - 2)
            || rules.includes(3) || rules.includes(9);
          return (
            <span key={idx} className={`w-9 h-10 rounded-xl flex items-center justify-center text-lg font-black border ${highlight ? 'bg-amber-400/25 border-amber-400 text-amber-200' : 'bg-slate-900 border-white/15'}`}>
              {ch}
            </span>
          );
        })}
      </div>
      <div className="flex flex-wrap justify-center gap-1.5">
        {rules.map((r) => {
          const ok = num % r === 0;
          return (
            <span key={r} className={`rounded-full px-3 py-1 font-black border ${ok ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200' : 'bg-rose-500/20 border-rose-400/50 text-rose-200'}`}>
              {r} ile: {ok ? 'Tam Bölünür ✓' : 'Bölünmez ✗'}
            </span>
          );
        })}
      </div>
      <input type="number" value={num} onChange={(e) => setNum(Math.max(1, Number(e.target.value) || 1))} aria-label="Test Edilecek Sayı" className="w-full rounded-xl bg-slate-950 border border-white/20 px-3 py-1.5 text-xs font-bold text-white" />
    </div>
  );
}

/* 5. ASAL ÇARPAN AĞACI */
export function FactorTreeLab({ config = {}, onAlgebraChange }) {
  const [n, setN] = useState(config.number || 36);
  const factors = primeFactors(n);
  const counts = factors.reduce((acc, f) => ({ ...acc, [f]: (acc[f] || 0) + 1 }), {});
  const expr = Object.entries(counts).map(([p, e]) => (e > 1 ? `${p}^${e}` : p)).join(' × ');

  useEffect(() => {
    onAlgebraChange?.({ symbolic: 'Asal Çarpanlara Ayırma', substitution: `${n} = ${factors.join(' × ')}`, result: expr });
  }, [n, factors, expr, onAlgebraChange]);

  return (
    <div className="space-y-2 text-xs text-white">
      <div className="rounded-xl bg-slate-950/70 border border-indigo-400/20 p-3 text-center space-y-2">
        <div className="text-base font-black text-sky-300">{n}</div>
        <div className="flex flex-wrap justify-center gap-1.5">
          {factors.map((f, i) => (
            <span key={i} className="rounded-full bg-emerald-500/25 border border-emerald-400/50 px-2.5 py-0.5 font-black text-emerald-200">{f}</span>
          ))}
        </div>
        <div className="font-black text-amber-200">Üslü Yazım: {expr}</div>
      </div>
      <label className="block text-[11px] font-bold">
        <div className="flex justify-between"><span>Sayı (n)</span><span className="text-sky-300">{n}</span></div>
        <input type="range" min={6} max={120} value={n} onChange={(e) => setN(Number(e.target.value))} className="w-full accent-sky-400" />
      </label>
    </div>
  );
}

/* 6. EBOB & EKOK VENN DİYAGRAMI */
export function VennEbobEkok({ config = {}, onAlgebraChange }) {
  const mode = config.mode || 'product';
  const [a, setA] = useState(config.a || 12);
  const [b, setB] = useState(config.b || 20);
  const g = gcd(a, b);
  const l = (a * b) / g;

  useEffect(() => {
    onAlgebraChange?.({
      symbolic: 'EBOB(a,b) · EKOK(a,b) = a · b',
      substitution: `${g} · ${l} = ${a} · ${b}`,
      result: `EBOB = ${g}  •  EKOK = ${l}  •  Çarpım = ${a * b}`,
    });
  }, [a, b, g, l, onAlgebraChange]);

  return (
    <div className="space-y-2 text-xs text-white">
      {mode === 'decision' ? (
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded-xl bg-sky-500/20 border border-sky-400/40 p-2.5 space-y-1">
            <div className="font-black text-sky-300">BÜTÜN → PARÇA (EBOB)</div>
            <div className="text-slate-200">Eşit poşet, ağaç dikme, bölme: <strong>EBOB({a},{b}) = {g}</strong></div>
          </div>
          <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/40 p-2.5 space-y-1">
            <div className="font-black text-emerald-300">PARÇA → BÜTÜN (EKOK)</div>
            <div className="text-slate-200">Zil, nöbet, buluşma, fayans: <strong>EKOK({a},{b}) = {l}</strong></div>
          </div>
        </div>
      ) : (
        <svg viewBox="0 0 300 130" className="w-full h-36 rounded-xl bg-slate-950/70 border border-indigo-400/20">
          <circle cx="115" cy="68" r="48" fill="rgba(56,189,248,0.28)" stroke="#7dd3fc" strokeWidth="2" />
          <circle cx="185" cy="68" r="48" fill="rgba(52,211,153,0.28)" stroke="#6ee7b7" strokeWidth="2" />
          <text x="86" y="40" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="900">a={a}</text>
          <text x="214" y="40" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="900">b={b}</text>
          <text x="150" y="64" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="900">EBOB</text>
          <text x="150" y="80" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="900">{g}</text>
          <text x="150" y="124" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="800">
            {g === 1 ? 'Aralarında Asal! ✓' : `EKOK = ${l}`}
          </text>
        </svg>
      )}
      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
        <label><span>1. Sayı (a): {a}</span><input type="range" min={2} max={36} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-sky-400" /></label>
        <label><span>2. Sayı (b): {b}</span><input type="range" min={2} max={36} value={b} onChange={(e) => setB(Number(e.target.value))} className="w-full accent-emerald-400" /></label>
      </div>
    </div>
  );
}

/* 7. SIFIR MERKEZLİ SAYI DOĞRUSU (≤ Dolu Daire KESİNLİKLE YOK!) */
export function SignedNumberLine({ config = {}, onAlgebraChange }) {
  const mode = config.mode || 'order';
  const [a, setA] = useState(config.a ?? -4);
  const [b, setB] = useState(config.b ?? 3);
  const [exp, setExp] = useState(config.exp ?? 2);
  const [d, setD] = useState(config.d ?? 4);
  const [c, setC] = useState(config.c ?? 1);

  useEffect(() => {
    if (mode === 'abs') {
      onAlgebraChange?.({ symbolic: '|a| = 0\'a olan uzaklık', substitution: `|${a}|`, result: `${Math.abs(a)} birim` });
    } else if (mode === 'signs') {
      onAlgebraChange?.({ symbolic: 'İşaret Kuralı', substitution: `(${a}) × (${b})`, result: `${a * b}` });
    } else if (mode === 'neg_power') {
      const withParen = (-Math.abs(a)) ** exp;
      const withoutParen = -(Math.abs(a) ** exp);
      onAlgebraChange?.({ symbolic: '(-a)ⁿ vs -aⁿ', substitution: `(-${Math.abs(a)})^${exp} = ${withParen}  |  -${Math.abs(a)}^${exp} = ${withoutParen}`, result: exp % 2 === 0 ? 'Parantez sonucu değiştirir!' : 'Tek kuvvette ikisi de eksi' });
    } else if (mode === 'pattern') {
      const terms = [1, 2, 3, 4, 5].map((n) => d * n + c);
      onAlgebraChange?.({ symbolic: 'a_n = d·n + c', substitution: `${d}n + ${c}`, result: terms.join(', ') });
    } else {
      onAlgebraChange?.({ symbolic: 'Sağdaki sayı daima büyüktür', substitution: `${a} ile ${b}`, result: a > b ? `${a} > ${b}` : a < b ? `${a} < ${b}` : `${a} = ${b}` });
    }
  }, [mode, a, b, exp, d, c, onAlgebraChange]);

  if (mode === 'signs') {
    return (
      <div className="space-y-2 text-xs text-white">
        <div className="rounded-xl bg-slate-950/70 border border-indigo-400/20 p-3 text-center">
          <div className="text-lg font-black text-sky-300">({a >= 0 ? `+${a}` : a}) × ({b >= 0 ? `+${b}` : b}) = <span className={a * b >= 0 ? 'text-emerald-300' : 'text-rose-300'}>{a * b >= 0 ? `+${a * b}` : a * b}</span></div>
        </div>
        <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
          <label><span>1. Sayı: {a}</span><input type="range" min={-8} max={8} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-sky-400" /></label>
          <label><span>2. Sayı: {b}</span><input type="range" min={-8} max={8} value={b} onChange={(e) => setB(Number(e.target.value))} className="w-full accent-emerald-400" /></label>
        </div>
      </div>
    );
  }

  if (mode === 'neg_power') {
    const base = Math.max(2, Math.min(5, Math.abs(a) || 3));
    return (
      <div className="space-y-2 text-xs text-white">
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/40 p-2.5">
            <div className="text-slate-300">Parantezli</div>
            <div className="text-lg font-black text-emerald-300">(-{base})<sup>{exp}</sup> = {(-base) ** exp}</div>
          </div>
          <div className="rounded-xl bg-rose-500/20 border border-rose-400/40 p-2.5">
            <div className="text-slate-300">Parantezsiz</div>
            <div className="text-lg font-black text-rose-300">-{base}<sup>{exp}</sup> = {-(base ** exp)}</div>
          </div>
        </div>
        <label className="block text-[11px] font-bold">
          <div className="flex justify-between"><span>Kuvvet (n)</span><span className="text-amber-300">{exp}</span></div>
          <input type="range" min={1} max={4} value={exp} onChange={(e) => setExp(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
      </div>
    );
  }

  if (mode === 'pattern') {
    const terms = [1, 2, 3, 4, 5].map((n) => d * n + c);
    return (
      <div className="space-y-2 text-xs text-white">
        <div className="flex items-center justify-between gap-1 rounded-xl bg-slate-950/70 border border-indigo-400/20 p-3">
          {terms.map((t, i) => (
            <div key={i} className="text-center">
              <div className="text-[10px] text-slate-400">{i + 1}.</div>
              <div className="rounded-lg bg-sky-500/25 border border-sky-400/40 px-2.5 py-1 font-black text-sky-200">{t}</div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
          <label><span>Artış (d): {d}</span><input type="range" min={1} max={8} value={d} onChange={(e) => setD(Number(e.target.value))} className="w-full accent-sky-400" /></label>
          <label><span>Sabit (c): {c}</span><input type="range" min={-5} max={8} value={c} onChange={(e) => setC(Number(e.target.value))} className="w-full accent-emerald-400" /></label>
        </div>
      </div>
    );
  }

  // Sıfır merkezli sayı doğrusu (≤ işareti YOK)
  const mapX = (v) => 150 + v * 12;
  return (
    <div className="space-y-2 text-xs text-white">
      <svg viewBox="0 0 300 95" className="w-full h-24 rounded-xl bg-slate-950/70 border border-indigo-400/20">
        <line x1="20" y1="56" x2="280" y2="56" stroke="#94a3b8" strokeWidth="2" />
        <line x1="150" y1="44" x2="150" y2="68" stroke="#fbbf24" strokeWidth="2.2" />
        <text x="150" y="82" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="900">0</text>
        {mode === 'abs' && (
          <path d={`M 150 52 Q ${(150 + mapX(a)) / 2} 14 ${mapX(a)} 52`} fill="none" stroke="#34d399" strokeDasharray="4 2" strokeWidth="2" />
        )}
        <circle cx={mapX(a)} cy="56" r="6" fill="#38bdf8" stroke="#fff" strokeWidth="1.5" />
        <text x={mapX(a)} y="36" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="900">{a}</text>
        {mode === 'order' && (
          <>
            <circle cx={mapX(b)} cy="56" r="6" fill="#f472b6" stroke="#fff" strokeWidth="1.5" />
            <text x={mapX(b)} y="80" textAnchor="middle" fill="#f9a8d4" fontSize="11" fontWeight="900">{b}</text>
          </>
        )}
      </svg>
      <label className="block text-[11px] font-bold">
        <div className="flex justify-between"><span>Sayı (a)</span><span className="text-sky-300">{a} {mode === 'abs' ? `(|a| = ${Math.abs(a)})` : ''}</span></div>
        <input type="range" min={-10} max={10} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-sky-400" />
      </label>
    </div>
  );
}

/* 8. EŞİTSİZLİKLER (Yalnızca g8-23!) */
export function InequalityLine({ config = {}, onAlgebraChange }) {
  const [val, setVal] = useState(config.val ?? -5);
  const [op, setOp] = useState(config.op || 'gte'); // lt | lte | gt | gte
  const filled = op === 'lte' || op === 'gte';
  const toRight = op === 'gt' || op === 'gte';
  const sym = op === 'lt' ? '<' : op === 'lte' ? '≤' : op === 'gt' ? '>' : '≥';
  const xPos = 150 + val * 12;

  useEffect(() => {
    onAlgebraChange?.({
      symbolic: 'Negatif sayı ile çarpma/bölmede yön değişir',
      substitution: `x ${sym} ${val}`,
      result: filled ? 'Dolu Daire (Dahil)' : 'Boş Daire (Hariç)',
    });
  }, [val, op, sym, filled, onAlgebraChange]);

  return (
    <div className="space-y-2 text-xs text-white">
      <div className="flex gap-1.5 font-black">
        {[['lt', '< Boş'], ['lte', '≤ Dolu'], ['gt', '> Boş'], ['gte', '≥ Dolu']].map(([k, lbl]) => (
          <button key={k} type="button" onClick={() => setOp(k)} className={`flex-1 rounded-xl py-1 border ${op === k ? 'bg-amber-400 border-amber-400 text-slate-950' : 'bg-white/10 border-white/15 text-slate-200'}`}>
            {lbl}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 300 84" className="w-full h-20 rounded-xl bg-slate-950/70 border border-indigo-400/20">
        <line x1="20" y1="44" x2="280" y2="44" stroke="#64748b" strokeWidth="2" />
        <line x1={xPos} y1="44" x2={toRight ? 280 : 20} y2="44" stroke="#34d399" strokeWidth="5" />
        <circle cx={xPos} cy="44" r="7" fill={filled ? '#34d399' : '#0f172a'} stroke="#34d399" strokeWidth="2.5" />
        <text x={xPos} y="24" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="900">x {sym} {val}</text>
      </svg>
      <label className="block text-[11px] font-bold">
        <div className="flex justify-between"><span>Sınır Değeri</span><span className="text-emerald-300">{val}</span></div>
        <input type="range" min={-9} max={9} value={val} onChange={(e) => setVal(Number(e.target.value))} className="w-full accent-emerald-400" />
      </label>
    </div>
  );
}

/* 9. ÜSLÜ İFADELER & BİLİMSEL GÖSTERİM */
export function ExponentLab({ config = {}, onAlgebraChange }) {
  const mode = config.mode || 'negative';
  const [base, setBase] = useState(config.base || 2);
  const [m, setM] = useState(config.m ?? config.exp ?? -3);
  const [n, setN] = useState(config.n ?? 2);
  const [coeff, setCoeff] = useState(config.coeff || 4.5);

  useEffect(() => {
    if (mode === 'negative') {
      const absE = Math.abs(m) || 1;
      onAlgebraChange?.({ symbolic: 'a⁻ⁿ = 1 / aⁿ', substitution: `${base}^(-${absE}) = 1 / ${base}^${absE}`, result: `1 / ${base ** absE}` });
    } else if (mode === 'scientific') {
      onAlgebraChange?.({ symbolic: 'a · 10ⁿ (1 ≤ |a| < 10)', substitution: `${coeff} × 10^${m}`, result: (coeff * 10 ** m).toPrecision(3) });
    } else if (mode === 'power_of_power') {
      onAlgebraChange?.({ symbolic: '(aᵐ)ⁿ = aᵐ·ⁿ', substitution: `(${base}^${m})^${n}`, result: `${base}^${m * n}` });
    } else if (mode === 'div') {
      onAlgebraChange?.({ symbolic: 'aᵐ / aⁿ = aᵐ⁻ⁿ', substitution: `${base}^${m} / ${base}^(${n})`, result: `${base}^${m - n}` });
    } else {
      onAlgebraChange?.({ symbolic: 'aᵐ · aⁿ = aᵐ⁺ⁿ', substitution: `${base}^${m} · ${base}^(${n})`, result: `${base}^${m + n}` });
    }
  }, [mode, base, m, n, coeff, onAlgebraChange]);

  return (
    <div className="space-y-2 text-xs text-white">
      <div className="rounded-xl bg-slate-950/70 border border-indigo-400/20 p-3 text-center">
        {mode === 'negative' && (
          <div className="text-lg font-black text-sky-300">{base}<sup>-{Math.abs(m) || 1}</sup> = <span className="text-emerald-300">1 / {base}<sup>{Math.abs(m) || 1}</sup> = 1 / {base ** (Math.abs(m) || 1)}</span></div>
        )}
        {mode === 'scientific' && (
          <div className="text-lg font-black text-emerald-300">{coeff} × 10<sup>{m}</sup></div>
        )}
        {mode === 'power_of_power' && (
          <div className="text-lg font-black text-sky-300">({base}<sup>{m}</sup>)<sup>{n}</sup> = <span className="text-amber-300">{base}<sup>{m * n}</sup></span></div>
        )}
        {mode === 'mul' && (
          <div className="text-lg font-black text-sky-300">{base}<sup>{m}</sup> · {base}<sup>{n}</sup> = <span className="text-emerald-300">{base}<sup>{m + n}</sup></span></div>
        )}
        {mode === 'div' && (
          <div className="text-lg font-black text-sky-300">{base}<sup>{m}</sup> ÷ {base}<sup>{n}</sup> = <span className="text-amber-300">{base}<sup>{m - n}</sup></span></div>
        )}
        {mode === 'basics' && (
          <div className="text-base font-black text-emerald-300">{base}<sup>0</sup> = 1  •  {base}<sup>1</sup> = {base}  •  {base}<sup>{Math.max(2, Math.abs(m))}</sup> = {base ** Math.max(2, Math.abs(m))}</div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
        {mode === 'scientific' ? (
          <label><span>Katsayı (a): {coeff}</span><input type="range" min={1} max={9.5} step={0.5} value={coeff} onChange={(e) => setCoeff(Number(e.target.value))} className="w-full accent-sky-400" /></label>
        ) : (
          <label><span>Taban (a): {base}</span><input type="range" min={2} max={6} value={base} onChange={(e) => setBase(Number(e.target.value))} className="w-full accent-sky-400" /></label>
        )}
        <label><span>Üs: {m}</span><input type="range" min={-5} max={6} value={m} onChange={(e) => setM(Number(e.target.value))} className="w-full accent-amber-400" /></label>
      </div>
    </div>
  );
}

/* 10. KAREKÖK LABORATUVARI */
export function SqrtLab({ config = {}, onAlgebraChange }) {
  const mode = config.mode || 'approx';
  const [val, setVal] = useState(config.val || config.n || 50);

  const floorRoot = Math.floor(Math.sqrt(val));
  const ceilRoot = floorRoot + 1;
  // a√b ayrıştırma
  let out = 1;
  let rem = val;
  for (let i = 2; i * i <= rem; i++) {
    while (rem % (i * i) === 0) { out *= i; rem /= i * i; }
  }

  useEffect(() => {
    if (mode === 'simplify') {
      onAlgebraChange?.({ symbolic: '√(a²·b) = a√b', substitution: `√${val} = √(${out * out}·${rem})`, result: rem === 1 ? `${out}` : `${out}√${rem}` });
    } else if (mode === 'approx') {
      onAlgebraChange?.({ symbolic: 'a² < x < b² ⇒ a < √x < b', substitution: `${floorRoot ** 2} < ${val} < ${ceilRoot ** 2}`, result: `${floorRoot} < √${val} ≈ ${Math.sqrt(val).toFixed(2)} < ${ceilRoot}` });
    } else {
      onAlgebraChange?.({ symbolic: '√(a²) = |a|', substitution: `√${val}`, result: `≈ ${Math.sqrt(val).toFixed(2)}` });
    }
  }, [mode, val, out, rem, floorRoot, ceilRoot, onAlgebraChange]);

  const ratio = Math.min(1, Math.max(0, (Math.sqrt(val) - floorRoot) / 1));

  return (
    <div className="space-y-2 text-xs text-white">
      <div className="rounded-xl bg-slate-950/70 border border-indigo-400/20 p-3 text-center space-y-2">
        <div className="text-lg font-black text-sky-300">
          √{val} = {mode === 'simplify' ? (rem === 1 ? out : `${out}√${rem}`) : `≈ ${Math.sqrt(val).toFixed(2)}`}
        </div>
        <div className="relative h-6 bg-slate-800 rounded-full flex items-center px-3">
          <span className="text-[10px] font-black text-emerald-300">{floorRoot} (√{floorRoot ** 2})</span>
          <div className="flex-1 mx-2 h-1.5 bg-slate-700 rounded-full relative">
            <div className="w-3 h-3 rounded-full bg-amber-400 absolute top-1/2 -translate-y-1/2" style={{ left: `${ratio * 100}%` }} />
          </div>
          <span className="text-[10px] font-black text-emerald-300">{ceilRoot} (√{ceilRoot ** 2})</span>
        </div>
      </div>
      <label className="block text-[11px] font-bold">
        <div className="flex justify-between"><span>Kök İçi Değer (x)</span><span className="text-sky-300">{val}</span></div>
        <input type="range" min={2} max={144} value={val} onChange={(e) => setVal(Number(e.target.value))} className="w-full accent-sky-400" />
      </label>
    </div>
  );
}

/* 11. 1. DERECEDEN DENKLEM DENGE TERAZİSİ */
export function BalanceScale({ config = {}, onAlgebraChange }) {
  const [a, setA] = useState(config.a || 3);
  const [b, setB] = useState(config.b ?? -7);
  const [c, setC] = useState(config.c || 14);
  const x = (c - b) / a;

  useEffect(() => {
    onAlgebraChange?.({
      symbolic: 'ax + b = c  ⇒  x = (c - b) / a',
      substitution: `${a}x ${b >= 0 ? '+' : '-'} ${Math.abs(b)} = ${c}  ⇒  ${a}x = ${c - b}`,
      result: `x = ${Number.isInteger(x) ? x : x.toFixed(2)}`,
    });
  }, [a, b, c, x, onAlgebraChange]);

  return (
    <div className="space-y-2 text-xs text-white">
      <svg viewBox="0 0 300 120" className="w-full h-32 rounded-xl bg-slate-950/70 border border-indigo-400/20">
        <polygon points="150,70 135,112 165,112" fill="#475569" />
        <line x1="45" y1="70" x2="255" y2="70" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
        <rect x="35" y="42" width="90" height="26" rx="8" fill="rgba(56,189,248,0.35)" stroke="#7dd3fc" strokeWidth="1.8" />
        <text x="80" y="59" textAnchor="middle" fill="#e0f2fe" fontSize="11" fontWeight="900">{a}x {b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`}</text>
        <rect x="175" y="42" width="90" height="26" rx="8" fill="rgba(52,211,153,0.35)" stroke="#6ee7b7" strokeWidth="1.8" />
        <text x="220" y="59" textAnchor="middle" fill="#d1fae5" fontSize="11" fontWeight="900">{c}</text>
        <text x="150" y="22" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="900">Denge Çözümü: x = {Number.isInteger(x) ? x : x.toFixed(2)}</text>
      </svg>
      <div className="grid grid-cols-3 gap-2 text-[10.5px] font-bold">
        <label><span>a: {a}</span><input type="range" min={1} max={6} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-sky-400" /></label>
        <label><span>b: {b}</span><input type="range" min={-10} max={10} value={b} onChange={(e) => setB(Number(e.target.value))} className="w-full accent-amber-400" /></label>
        <label><span>c: {c}</span><input type="range" min={-10} max={25} value={c} onChange={(e) => setC(Number(e.target.value))} className="w-full accent-emerald-400" /></label>
      </div>
    </div>
  );
}

/* 12. CEBİRSEL İFADE & DAĞILMA MODELİ */
export function AlgebraExprLab({ config = {}, onAlgebraChange }) {
  const mode = config.mode || 'distributive';
  const [a, setA] = useState(config.a || 8);
  const [b, setB] = useState(config.b || 17);
  const [c, setC] = useState(config.c || 3);

  useEffect(() => {
    if (mode === 'distributive') {
      onAlgebraChange?.({ symbolic: 'a · (b + c) = a·b + a·c', substitution: `${a}·(${b} + ${c}) = ${a * b} + ${a * c}`, result: `${a * (b + c)}` });
    } else if (mode === 'terms') {
      onAlgebraChange?.({ symbolic: '3x - 5y + 7', substitution: 'Katsayılar: 3, -5, +7', result: 'Katsayılar Toplamı = 5' });
    } else {
      onAlgebraChange?.({ symbolic: '-(a - b) = -a + b', substitution: '(5x - 3) - (2x - 7) = 5x - 3 - 2x + 7', result: '3x + 4' });
    }
  }, [mode, a, b, c, onAlgebraChange]);

  if (mode === 'terms') {
    return (
      <div className="grid grid-cols-3 gap-2 text-center text-xs text-white">
        <div className="rounded-xl bg-sky-500/25 border border-sky-400/50 p-2.5"><div className="text-lg font-black">+3x</div><div className="text-[10px] text-sky-200">Katsayı: +3</div></div>
        <div className="rounded-xl bg-rose-500/25 border border-rose-400/50 p-2.5"><div className="text-lg font-black">-5y</div><div className="text-[10px] text-rose-200">Katsayı: -5</div></div>
        <div className="rounded-xl bg-amber-500/25 border border-amber-400/50 p-2.5"><div className="text-lg font-black">+7</div><div className="text-[10px] text-amber-200">Sabit Terim</div></div>
      </div>
    );
  }

  return (
    <div className="space-y-2 text-xs text-white">
      <div className="rounded-xl bg-slate-950/70 border border-indigo-400/20 p-3 text-center font-black">
        {mode === 'neg_distribute' ? (
          <div className="space-y-1">
            <div className="text-slate-300">(5x - 3) <span className="text-rose-400">-</span> (2x - 7)</div>
            <div className="text-emerald-300 text-base">= 5x - 3 - 2x + 7 = 3x + 4</div>
          </div>
        ) : (
          <div className="text-sky-300 text-base">{a} · ({b} + {c}) = {a * b} + {a * c} = <span className="text-emerald-300">{a * (b + c)}</span></div>
        )}
      </div>
      {mode === 'distributive' && (
        <div className="grid grid-cols-3 gap-2 text-[10.5px] font-bold">
          <label><span>a: {a}</span><input type="range" min={2} max={12} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-sky-400" /></label>
          <label><span>b: {b}</span><input type="range" min={2} max={20} value={b} onChange={(e) => setB(Number(e.target.value))} className="w-full accent-emerald-400" /></label>
          <label><span>c: {c}</span><input type="range" min={1} max={15} value={c} onChange={(e) => setC(Number(e.target.value))} className="w-full accent-amber-400" /></label>
        </div>
      )}
    </div>
  );
}

/* 13. ÖZDEŞLİK CEBİR KAROLARI (Sadece 8. sınıf Özdeşlikler!) */
export function AlgebraTiles2D({ config = {}, onAlgebraChange }) {
  const mode = config.mode || 'sum_sq';
  const [a, setA] = useState(config.a || 5);
  const [b, setB] = useState(config.b || 2);

  useEffect(() => {
    if (mode === 'sum_sq') {
      onAlgebraChange?.({ symbolic: '(a + b)² = a² + 2ab + b²', substitution: `(${a} + ${b})² = ${a * a} + ${2 * a * b} + ${b * b}`, result: `${(a + b) ** 2}` });
    } else if (mode === 'diff_sq_full') {
      onAlgebraChange?.({ symbolic: '(a - b)² = a² - 2ab + b²', substitution: `(${a} - ${b})² = ${a * a} - ${2 * a * b} + ${b * b}`, result: `${(a - b) ** 2}` });
    } else {
      onAlgebraChange?.({ symbolic: 'a² - b² = (a - b)(a + b)', substitution: `${a}² - ${b}² = (${a - b})(${a + b})`, result: `${a * a - b * b}` });
    }
  }, [mode, a, b, onAlgebraChange]);

  const sA = 55 + a * 7;
  const sB = 22 + b * 7;

  return (
    <div className="space-y-2 text-xs text-white">
      <svg viewBox="0 0 260 165" className="w-full h-40 rounded-xl bg-slate-950/70 border border-indigo-400/20">
        <g transform="translate(55, 16)">
          <rect x="0" y="0" width={sA} height={sA} fill="rgba(56,189,248,0.38)" stroke="#7dd3fc" strokeWidth="1.8" />
          <text x={sA / 2} y={sA / 2 + 4} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="900">a²={a * a}</text>
          {mode === 'sum_sq' && (
            <>
              <rect x={sA} y="0" width={sB} height={sA} fill="rgba(52,211,153,0.38)" stroke="#6ee7b7" strokeWidth="1.6" />
              <rect x="0" y={sA} width={sA} height={sB} fill="rgba(52,211,153,0.38)" stroke="#6ee7b7" strokeWidth="1.6" />
              <rect x={sA} y={sA} width={sB} height={sB} fill="rgba(251,191,36,0.45)" stroke="#fde68a" strokeWidth="1.6" />
              <text x={sA + sB / 2} y={sA / 2 + 4} textAnchor="middle" fill="#d1fae5" fontSize="9.5" fontWeight="800">ab</text>
              <text x={sA / 2} y={sA + sB / 2 + 4} textAnchor="middle" fill="#d1fae5" fontSize="9.5" fontWeight="800">ab</text>
              <text x={sA + sB / 2} y={sA + sB / 2 + 4} textAnchor="middle" fill="#fef3c7" fontSize="9.5" fontWeight="800">b²</text>
            </>
          )}
          {mode !== 'sum_sq' && (
            <rect x={sA - sB} y={sA - sB} width={sB} height={sB} fill="rgba(244,63,94,0.48)" stroke="#fda4af" strokeDasharray="3 2" strokeWidth="1.8" />
          )}
        </g>
      </svg>
      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
        <label><span>a: {a}</span><input type="range" min={3} max={8} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-sky-400" /></label>
        <label><span>b: {b}</span><input type="range" min={1} max={Math.max(1, a - 1)} value={Math.min(b, a - 1)} onChange={(e) => setB(Number(e.target.value))} className="w-full accent-amber-400" /></label>
      </div>
    </div>
  );
}

/* 14. KESİR / YÜZDE / ORAN ÇUBUĞU */
export function FractionBar2D({ config = {}, onAlgebraChange }) {
  const [num, setNum] = useState(Math.min(config.num || 3, config.den || 4));
  const [den, setDen] = useState(Math.min(12, Math.max(2, config.den || 4)));
  const pct = Math.round((num / den) * 100);

  useEffect(() => {
    onAlgebraChange?.({
      symbolic: 'Kesir = Pay / Payda',
      substitution: `${num} / ${den} = ${(num / den).toFixed(2)}`,
      result: `%${pct}`,
    });
  }, [num, den, pct, onAlgebraChange]);

  return (
    <div className="space-y-2 text-xs text-white">
      <div className="flex gap-1 h-10 rounded-xl bg-slate-950/70 p-1.5 border border-indigo-400/20">
        {Array.from({ length: den }, (_, i) => (
          <div key={i} className={`flex-1 rounded-md border ${i < num ? 'bg-sky-400/75 border-sky-200' : 'bg-slate-800/70 border-slate-700'}`} />
        ))}
      </div>
      <div className="text-center font-black text-emerald-300">{num}/{den} = {(num / den).toFixed(2)} = %{pct}</div>
      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
        <label><span>Pay: {num}</span><input type="range" min={1} max={den} value={Math.min(num, den)} onChange={(e) => setNum(Number(e.target.value))} className="w-full accent-sky-400" /></label>
        <label><span>Payda: {den}</span><input type="range" min={2} max={12} value={den} onChange={(e) => { const nd = Number(e.target.value); setDen(nd); if (num > nd) setNum(nd); }} className="w-full accent-emerald-400" /></label>
      </div>
    </div>
  );
}

/* 15. GERÇEK SÜTUN GRAFİĞİ (Sıklık / Ortalama-Açıklık / Medyan-Mod) */
export function BarChart2D({ config = {}, onAlgebraChange }) {
  const mode = config.mode || 'freq';
  const [vals, setVals] = useState(config.values || [12, 18, 10, 14]);
  const labels = config.labels || vals.map((_, i) => `V${i + 1}`);
  const maxV = Math.max(20, ...vals);
  const sum = vals.reduce((s, v) => s + v, 0);
  const mean = sum / vals.length;
  const sorted = [...vals].sort((a, b) => a - b);
  const range = sorted[sorted.length - 1] - sorted[0];
  const median = sorted.length % 2 === 1 ? sorted[Math.floor(sorted.length / 2)] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;

  useEffect(() => {
    onAlgebraChange?.({
      symbolic: mode === 'mean_range' ? 'Ortalama = Toplam/n  |  Açıklık = Maks - Min' : mode === 'median_mod' ? 'Medyan = Sıralı Ortadaki' : 'Toplam Veri = ∑ Sıklıklar',
      substitution: `Veriler: ${vals.join(', ')}`,
      result: mode === 'mean_range' ? `Ortalama = ${mean.toFixed(1)} • Açıklık = ${range}` : mode === 'median_mod' ? `Medyan = ${median}` : `Toplam = ${sum}`,
    });
  }, [vals, mode, mean, range, median, sum, onAlgebraChange]);

  return (
    <div className="space-y-2 text-xs text-white">
      <div className="relative h-36 rounded-xl bg-slate-950/70 border border-indigo-400/20 p-3 flex items-end justify-around gap-2">
        {mode === 'mean_range' && (
          <div className="pointer-events-none absolute left-2 right-2 border-t-2 border-dashed border-amber-400" style={{ bottom: `${16 + (mean / maxV) * 90}px` }}>
            <span className="text-[10px] font-black text-amber-300 bg-slate-950/80 px-1 rounded">x̄ = {mean.toFixed(1)}</span>
          </div>
        )}
        {vals.map((v, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <span className="text-[10px] font-black text-sky-300">{v}</span>
            <div className="w-full max-w-[38px] rounded-t-lg bg-gradient-to-t from-indigo-500 to-sky-400 transition-all" style={{ height: `${Math.max(12, (v / maxV) * 90)}px` }} />
            <span className="text-[10px] font-bold text-slate-300">{labels[i]}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-1.5 text-[10.5px] font-bold">
        {vals.map((v, i) => (
          <label key={i}>
            <span>{labels[i]}: {v}</span>
            <input type="range" min={1} max={25} value={v} onChange={(e) => { const next = [...vals]; next[i] = Number(e.target.value); setVals(next); }} className="w-full accent-sky-400" />
          </label>
        ))}
      </div>
    </div>
  );
}

/* 16. GERÇEK DİLİMLİ DAİRE GRAFİĞİ */
export function PieChart2D({ config = {}, onAlgebraChange }) {
  const [slices, setSlices] = useState(config.slices || [15, 25, 20]);
  const colors = ['#38bdf8', '#34d399', '#fbbf24'];
  const total = slices.reduce((s, v) => s + v, 0) || 1;
  const angles = slices.map((v) => (v / total) * 360);

  useEffect(() => {
    onAlgebraChange?.({
      symbolic: 'α = (Parça / Bütün) × 360°',
      substitution: `Toplam = ${total} → Açılar: ${angles.map((a) => `${Math.round(a)}°`).join(', ')}`,
      result: `Yüzdeler: ${slices.map((s) => `%${Math.round((s / total) * 100)}`).join(', ')}`,
    });
  }, [slices, total, onAlgebraChange]);

  let start = 0;
  return (
    <div className="space-y-2 text-xs text-white">
      <div className="flex items-center justify-center gap-4 rounded-xl bg-slate-950/70 border border-indigo-400/20 p-3">
        <svg viewBox="0 0 120 120" className="w-28 h-28 shrink-0">
          {angles.map((ang, i) => {
            const a1 = (start * Math.PI) / 180;
            const a2 = ((start + ang) * Math.PI) / 180;
            start += ang;
            const x1 = 60 + 50 * Math.cos(a1);
            const y1 = 60 + 50 * Math.sin(a1);
            const x2 = 60 + 50 * Math.cos(a2);
            const y2 = 60 + 50 * Math.sin(a2);
            return (
              <path key={i} d={`M 60 60 L ${x1} ${y1} A 50 50 0 ${ang > 180 ? 1 : 0} 1 ${x2} ${y2} Z`} fill={colors[i]} stroke="#0f172a" strokeWidth="1.5" />
            );
          })}
        </svg>
        <div className="space-y-1 text-[11px] font-bold">
          {slices.map((s, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: colors[i] }} />
              <span>Dilim {i + 1}: {Math.round(angles[i])}° (%{Math.round((s / total) * 100)})</span>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 text-[10.5px] font-bold">
        {slices.map((s, i) => (
          <label key={i}>
            <span>Dilim {i + 1}: {s}</span>
            <input type="range" min={5} max={50} value={s} onChange={(e) => { const n = [...slices]; n[i] = Number(e.target.value); setSlices(n); }} className="w-full accent-sky-400" />
          </label>
        ))}
      </div>
    </div>
  );
}

/* 17. OLASILIK LABORATUVARI (Sadece g8-16!) */
export function ProbabilityLab({ config = {}, onAlgebraChange }) {
  const [red, setRed] = useState(config.red || 5);
  const [blue, setBlue] = useState(config.blue || 3);
  const total = red + blue;

  useEffect(() => {
    onAlgebraChange?.({
      symbolic: 'P(Mavi) = İstenen / Tüm Durumlar',
      substitution: `P(Mavi) = ${blue} / (${red} + ${blue})`,
      result: `${blue}/${total} = %${Math.round((blue / total) * 100)}`,
    });
  }, [red, blue, total, onAlgebraChange]);

  return (
    <div className="space-y-2 text-xs text-white">
      <div className="rounded-xl bg-slate-950/70 border border-indigo-400/20 p-3 space-y-2">
        <div className="flex flex-wrap justify-center gap-1.5">
          {Array.from({ length: red }, (_, i) => <span key={`r-${i}`} className="w-5 h-5 rounded-full bg-rose-500 border border-rose-200 inline-block" />)}
          {Array.from({ length: blue }, (_, i) => <span key={`b-${i}`} className="w-5 h-5 rounded-full bg-sky-400 border border-sky-100 inline-block" />)}
        </div>
        <div className="text-center font-black text-sky-300">P(Mavi) = {blue}/{total} (%{Math.round((blue / total) * 100)})</div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
        <label><span>Kırmızı Top: {red}</span><input type="range" min={1} max={10} value={red} onChange={(e) => setRed(Number(e.target.value))} className="w-full accent-rose-400" /></label>
        <label><span>Mavi Top: {blue}</span><input type="range" min={1} max={10} value={blue} onChange={(e) => setBlue(Number(e.target.value))} className="w-full accent-sky-400" /></label>
      </div>
    </div>
  );
}

/* 18. BİRİM MERDİVENİ (Uzunluk / Alan / Arazi) */
export function UnitStairs2D({ config = {}, onAlgebraChange }) {
  const mode = config.mode || 'length';
  const units = mode === 'length' ? ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'] : mode === 'area' ? ['km²', 'hm²', 'dam²', 'm²', 'dm²', 'cm²', 'mm²'] : ['ha', 'daa', 'a', 'm²'];
  const factor = mode === 'area' ? 100 : 10;
  const [fromIdx, setFromIdx] = useState(0);

  useEffect(() => {
    onAlgebraChange?.({
      symbolic: mode === 'area' ? 'Her basamak ×100 / ÷100' : 'Her basamak ×10 / ÷10',
      substitution: `1 ${units[fromIdx]} → ${units[units.length - 1]}`,
      result: mode === 'land' ? '1 ha = 10 daa = 100 a = 10.000 m²' : `× ${factor ** (units.length - 1 - fromIdx)}`,
    });
  }, [mode, fromIdx, units, factor, onAlgebraChange]);

  return (
    <div className="flex flex-wrap gap-1 justify-center rounded-xl bg-slate-950/70 border border-indigo-400/20 p-3 text-xs text-white">
      {units.map((u, i) => (
        <button key={u} type="button" onClick={() => setFromIdx(i)} className={`rounded-lg px-2.5 py-1.5 font-black border ${fromIdx === i ? 'bg-amber-400 border-amber-300 text-slate-950' : 'bg-white/10 border-white/15 text-slate-200'}`}>
          {u}
        </button>
      ))}
    </div>
  );
}

/* 19. ZAMAN ÖLÇÜ BİRİMLERİ (60'lık Sistem Saat & Dönüştürücü) */
export function ClockTime2D({ config = {}, onAlgebraChange }) {
  const [hours, setHours] = useState(config.hours || 2);
  const [minutes, setMinutes] = useState(config.minutes || 25);
  const totalMin = hours * 60 + minutes;

  useEffect(() => {
    onAlgebraChange?.({
      symbolic: '1 saat = 60 dk  |  1 dk = 60 sn',
      substitution: `${hours} × 60 + ${minutes}`,
      result: `${totalMin} dakika (${totalMin * 60} sn)`,
    });
  }, [hours, minutes, totalMin, onAlgebraChange]);

  return (
    <div className="space-y-2 text-xs text-white">
      <div className="rounded-xl bg-slate-950/70 border border-indigo-400/20 p-3 text-center space-y-1">
        <div className="text-lg font-black text-amber-300">{hours} sa {minutes} dk = <span className="text-emerald-300">{totalMin} dk</span></div>
        <div className="text-[11px] text-slate-300 font-bold">60'lık sistem • {totalMin * 60} saniye</div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
        <label><span>Saat: {hours}</span><input type="range" min={0} max={12} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="w-full accent-amber-400" /></label>
        <label><span>Dakika: {minutes}</span><input type="range" min={0} max={59} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} className="w-full accent-emerald-400" /></label>
      </div>
    </div>
  );
}
