// Am thanh tong hop bang WebAudio: hieu ung (go, xu kim loai, giay) va hai ban nhac nen tu soan.
// Khong co tep am thanh. Gan vao app bang cach boc beep / celebrate / reveal / stopReveal / claim.
(() => {
  // ===== May phat: dung duoc cho ca AudioContext lan OfflineAudioContext =====
  function engine(ac, musicLevel = 1) {
    const stats = { live: 0, made: 0 };
    const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    // Chan dinh mem: duoi 0,6 giu nguyen, tren do ep dan, khong bao gio qua 0,86
    const clip = ac.createWaveShaper();
    clip.curve = Float32Array.from({ length: 2049 }, (_, i) => { const x = i / 1024 - 1, a = Math.abs(x); return a < .6 ? x : Math.sign(x) * (.6 + .28 * Math.tanh((a - .6) / .28)); });
    clip.connect(ac.destination);
    const master = gain(1, clip), fxBus = gain(1, master), musicBus = gain(musicLevel, master);

    const len = ac.sampleRate, noiseBuf = ac.createBuffer(1, len, ac.sampleRate), data = noiseBuf.getChannelData(0);
    for (let i = 0, s = 22222; i < len; i++) { s = s * 16807 % 2147483647; data[i] = s / 1073741824 - 1; }

    // Moi nguon tu thao ca chuoi nut khi het tieng, nen khong dong lai theo thoi gian
    function run(src, nodes, t, end, offset) {
      stats.live++; stats.made++;
      src.onended = () => { stats.live--; src.disconnect(); nodes.forEach(n => n.disconnect()); };
      offset === undefined ? src.start(t) : src.start(t, offset);
      src.stop(end);
    }
    function env(t, dur, vol, att, to) {
      const g = ac.createGain();
      g.gain.setValueAtTime(.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + att);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      g.connect(to);
      return g;
    }
    // Dao dong: f tan so, o.to tan so cuoi (truot), o.vib do rung (Hz)
    function tone(out, t, f, dur, vol, o = {}) {
      const s = ac.createOscillator(), g = env(t, dur, vol, o.att ?? .003, out), extra = [g];
      s.type = o.type || 'sine';
      s.frequency.setValueAtTime(o.from || f, t);
      if (o.from) s.frequency.exponentialRampToValueAtTime(f, t + (o.glide ?? .06));
      if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + dur);
      if (o.vib) {
        const l = ac.createOscillator(), d = gain(0);
        l.frequency.value = 5.5; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(o.vib, t + dur * .6);
        l.connect(d).connect(s.frequency);
        run(l, [d], t, t + dur + .02);
      }
      s.connect(g);
      run(s, extra, t, t + dur + .02);
    }
    // Tieng on qua loc: chat lieu cua giay, va cham, song nuoc
    function noise(out, t, dur, vol, o = {}) {
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = env(t, dur, vol, o.att ?? .001, out);
      s.buffer = noiseBuf; s.loop = true;
      f.type = o.type || 'bandpass'; f.Q.value = o.q ?? 1;
      f.frequency.setValueAtTime(o.f || 2000, t);
      if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
      s.connect(f).connect(g);
      run(s, [f, g], t, t + dur + .02, (t * 7.31 + dur) % .9);
    }

    // ===== Chat lieu =====
    const wood = (o, t, f, v = .3, d = .09) => {
      tone(o, t, f, d, v, { att: .001 }); tone(o, t, f * 2.76, d * .45, v * .35, { att: .001 });
      noise(o, t, .014, v * .8, { f: f * 4, q: 1.4 });
    };
    const metal = (o, t, f, v = .14, d = .3) => {
      [1, 1.483, 2.09, 2.71].forEach((r, i) => tone(o, t, f * r, d / (1 + i * .5), v / (1 + i * .6), { att: .001 }));
      noise(o, t, .012, v, { type: 'highpass', f: 6000 });
    };
    const paper = (o, t, v = .35, d = .11, f = 2600) => {
      noise(o, t, d, v, { f, to: f * 1.9, q: .8, att: d * .35 });
      noise(o, t + d * .75, .03, v * .7, { type: 'lowpass', f: 1400 });
    };
    const chip = (o, t, v = .3) => {
      [0, .045].forEach((d, i) => { noise(o, t + d, .02, v * (1 - i * .3), { f: 3400, q: 3 }); tone(o, t + d, i ? 2350 : 1900, .05, v * .45, { att: .001 }); });
    };
    const pluck = (o, t, f, v = .2, d = .5, vib = 0) => {
      tone(o, t, f, d, v, { type: 'triangle', from: f * 1.025, glide: .05, vib });
      tone(o, t, f * 2, d * .5, v * .3); tone(o, t, f * 3, d * .22, v * .18);
      noise(o, t, .012, v * .35, { f: 3200, q: 2 });
    };
    const drum = (o, t, v = .35, f = 130) => {
      tone(o, t, f * .55, .28, v, { from: f, glide: .09, att: .002 });
      noise(o, t, .05, v * .4, { type: 'lowpass', f: 700 });
    };
    // So gia ngau nhien co dinh: moi lan dung nghe giong nhau, do duoc
    const jit = i => (Math.sin(i * 91.7 + 3.1) * 43758.5453 % 1 + 1) % 1;

    // ===== Hieu ung. Moi ham tra ve do dai (giay) =====
    const SFX = {
      tap: (o, t) => { wood(o, t, 620, .22, .06); return .07; },
      chip: (o, t) => { chip(o, t); return .12; },
      peg: (o, t, x = .5) => { wood(o, t, 900 + x * 500, .16, .04); tone(o, t, 3100 + x * 900, .05, .05); return .06; },
      card: (o, t) => { paper(o, t); return .15; },
      flip: (o, t) => { paper(o, t, .25, .06, 3600); wood(o, t + .06, 300, .12, .04); return .12; },
      // Chia bai: cac la luot cach deu
      deal: (o, t, sec = .7) => { const n = Math.max(1, Math.min(6, Math.round(sec / .15))); for (let i = 0; i < n; i++) paper(o, t + i * .13, .32, .11, 2300 + jit(i) * 900); return n * .13 + .05; },
      // Lac xuc xac: go lach cach day roi ba vien cham ban
      dice: (o, t, sec = 1.2) => {
        const stop = Math.max(.25, sec - .3);
        for (let i = 0, x = 0; x < stop; i++, x += .045 + jit(i) * .05) wood(o, t + x, 700 + jit(i + 7) * 900, .12 + jit(i + 3) * .14, .045);
        [0, .09, .2].forEach((d, i) => wood(o, t + stop + d, 420 - i * 45, .34 - i * .07, .08));
        return stop + .3;
      },
      // Xoc dia: dong xu va trong bat su, cuoi cung mo bat
      shake: (o, t, sec = 1.7) => {
        const stop = Math.max(.3, sec - .45);
        for (let i = 0, x = 0; x < stop; i++, x += .12) {
          metal(o, t + x + jit(i) * .03, 2300 + jit(i + 1) * 900, .07, .09);
          tone(o, t + x + .05, 1150 + (i % 2) * 140, .09, .09); noise(o, t + x, .06, .14, { f: 900, q: 2 });
        }
        tone(o, t + stop + .05, 980, .35, .14); wood(o, t + stop, 260, .3, .12);
        return stop + .42;
      },
      // Cot quay: tach tach deu roi ba cot dung lan luot (khop .reel trong style.css)
      spin: (o, t, sec = 1.6) => {
        const stops = sec >= 1.5 ? [.7, 1.05, 1.4] : [sec * .55, sec * .7, sec * .85];
        for (let x = 0, i = 0; x < stops[2]; x += .07, i++) { noise(o, t + x, .018, .16, { f: 1700 + (i % 3) * 250, q: 5 }); tone(o, t + x, 330 + (i % 3) * 30, .03, .06); }
        stops.forEach((s, i) => SFX.stop(o, t + s, i));
        return stops[2] + .15;
      },
      stop: (o, t, i = 0) => { drum(o, t, .26, 200 + i * 30); wood(o, t, 300 + i * 50, .24, .08); metal(o, t + .01, 1500 + i * 260, .05, .12); return .3; },
      // Vong quay: tach cham dan
      wheel: (o, t, sec = 3) => { for (let x = 0, i = 0; x < sec - .1; i++) { wood(o, t + x, 1150 + (i % 2) * 120, .2, .035); x += .05 + .28 * (x / sec) ** 2; } return sec; },
      win: (o, t) => {
        [523.25, 659.25, 783.99].forEach((f, i) => pluck(o, t + i * .09, f, .2, .45));
        [0, .13, .22, .34].forEach((d, i) => metal(o, t + .05 + d, 2100 + jit(i) * 700, .09, .25));
        return .7;
      },
      bigwin: (o, t) => {
        for (let i = 0; i < 9; i++) drum(o, t + i * .06, .1 + i * .02, 150);
        drum(o, t + .56, .42, 120);
        [392, 523.25, 587.33, 698.46, 783.99, 880, 1046.5].forEach((f, i) => pluck(o, t + .56 + i * .1, f, .17, .5));
        [523.25, 783.99, 1046.5].forEach(f => pluck(o, t + 1.32, f, .11, .9, 6));
        for (let i = 0; i < 26; i++) metal(o, t + .6 + i * .055 + jit(i) * .03, 1900 + jit(i + 5) * 1900, .055, .2);
        return 2.3;
      },
      // Thua: hai tieng go tram, em, khong co tieng che
      lose: (o, t) => { [[329.63, 0], [261.63, .17]].forEach(([f, d]) => { tone(o, t + d, f, .34, .14, { att: .012 }); wood(o, t + d, f / 2, .09, .1); }); return .55; },
      push: (o, t) => { wood(o, t, 420, .22); chip(o, t + .08, .18); return .22; },
      gift: (o, t) => {
        noise(o, t, .12, .16, { f: 1800, to: 4500, att: .05 });
        [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => { tone(o, t + .08 + i * .085, f, .6, .13); tone(o, t + .08 + i * .085, f * 2.76, .18, .04); });
        metal(o, t + .45, 2600, .08, .45);
        return .9;
      },
      wave: (o, t, sec = .6) => {
        const d = Math.max(.4, sec);
        noise(o, t, d, .42, { type: 'lowpass', f: 300, to: 1800, att: d * .45, q: .7 });
        noise(o, t + d * .35, d * .6, .12, { f: 3500, to: 1500, att: d * .2 });
        wood(o, t + .02, 170, .14, .14);
        return d + .02;
      },
      sink: (o, t, sec = .7) => {
        wood(o, t, 140, .32, .16);
        noise(o, t + .06, sec * .8, .38, { type: 'lowpass', f: 2600, to: 250, att: .02 });
        for (let i = 0; i < 6; i++) tone(o, t + .25 + i * .08, 500 - i * 40 + jit(i) * 120, .07, .09, { to: 900 - i * 60 });
        return Math.max(sec, .75);
      },
      // ----- Bai: chon la, danh xuong ban (p la ghe), bo luot, chat, boc noc, an, ha phom -----
      pick: (o, t) => { paper(o, t, .16, .05, 3800); wood(o, t + .02, 760, .08, .03); return .08; },
      place: (o, t, p = 0) => { paper(o, t, .22, .07, 3000); wood(o, t + .06, [300, 250, 270, 230][p] ?? 260, .3, .08); return .16; },
      pass: (o, t) => { wood(o, t, 210, .2, .07); wood(o, t + .12, 180, .16, .08); return .22; },
      chop: (o, t) => {
        paper(o, t, .3, .06, 2600); drum(o, t + .05, .42, 170); metal(o, t + .06, 900, .13, .5);
        [587.33, 783.99, 1174.66].forEach((f, i) => pluck(o, t + .14 + i * .07, f, .15, .4));
        return .75;
      },
      draw: (o, t) => { paper(o, t, .28, .14, 1900); return .17; },
      eat: (o, t) => { paper(o, t, .26, .08, 3000); wood(o, t + .07, 330, .24, .08); pluck(o, t + .1, 587.33, .13, .22); pluck(o, t + .18, 880, .13, .28); return .48; },
      meld: (o, t) => { [0, .08, .16].forEach((d, i) => { paper(o, t + d, .24, .06, 2600 + i * 300); wood(o, t + d + .05, 280 + i * 40, .2, .06); }); return .3; },
      // ----- Ban choi: bi lan trong banh xe roi nay vao o (.84 cua bnOrbit), lat tung la -----
      ball: (o, t, sec = 3) => {
        const stop = sec * .8;
        noise(o, t, stop, .13, { f: 1500, to: 520, q: 1.6, att: .12 });
        for (let x = .1, i = 0; x < stop; i++) { wood(o, t + x, 1500 + (i % 2) * 130, .05 + .06 * x / stop, .025); x += .07 + .2 * (x / stop) ** 2; }
        [0, .1, .17, .22].forEach((d, i) => wood(o, t + stop + d, 1250 - i * 90, .26 - i * .05, .05));
        return stop + .3;
      },
      flips: (o, t, at = [0]) => { at.forEach(x => SFX.flip(o, t + x)); return at.at(-1) + .12; },
      // ----- Keno: bong roi vao khay; trung thi ngan len, trung cang nhieu cang cao -----
      pop: (o, t) => { tone(o, t, 420, .07, .16, { from: 250, glide: .03 }); wood(o, t + .03, 520, .14, .05); return .1; },
      hit: (o, t, n = 1) => { SFX.pop(o, t); const f = 523.25 * 2 ** ([0, 2, 5, 7, 9, 12, 14, 17, 19, 21][Math.min(10, n) - 1] / 12); tone(o, t + .04, f, .32, .13); tone(o, t + .04, f * 2.76, .12, .035); return .37; },
      // ----- Dieu va dao -----
      launch: (o, t) => { noise(o, t, .7, .24, { f: 500, to: 2400, att: .25, q: .8 }); [392, 523.25, 698.46].forEach((f, i) => pluck(o, t + .1 + i * .1, f, .13, .3)); return .72; },
      snap: (o, t) => { noise(o, t, .03, .32, { type: 'highpass', f: 2500 }); tone(o, t, 180, .5, .17, { from: 720, glide: .4, att: .001 }); noise(o, t + .05, .5, .16, { f: 1800, to: 350, att: .05 }); return .56; },
      gem: (o, t, n = 1) => { paper(o, t, .16, .06, 2400); const f = 587.33 * 2 ** (Math.min(12, n) / 12); [1, 1.5].forEach((r, i) => { tone(o, t + .06 + i * .07, f * r, .34, .13); tone(o, t + .06 + i * .07, f * r * 2.76, .12, .035); }); return .48; },
      trap: (o, t) => { drum(o, t, .4, 140); noise(o, t + .03, .45, .3, { type: 'lowpass', f: 2200, to: 260, att: .02 }); [311.13, 233.08].forEach((f, i) => tone(o, t + .12 + i * .16, f, .3, .12, { att: .01 })); return .6; },
      // ----- Vuon trai: trai no (n lan no lien tiep, cang cao cang trong), trai moi roi xuong -----
      vtNo: (o, t, n = 1) => { noise(o, t, .09, .26, { f: 900, to: 2600, q: 1.2 }); const f = 392 * 2 ** ([0, 4, 7, 12, 16][Math.min(5, n) - 1] / 12); [1, 1.25, 1.5].forEach((r, i) => tone(o, t + .02 + i * .045, f * r, .24, .12, { from: f * r * .7, glide: .04 })); return .36; },
      vtRoi: (o, t) => { [0, .06, .11, .18].forEach((d, i) => { wood(o, t + d, 230 + i * 35, .15, .05); tone(o, t + d, 520 - i * 40, .05, .05); }); return .24; },
      // Am thay cho beep(...) cua tro khac: giu dung cao do, doi sang tieng day go
      pluck: (o, t, notes = [660]) => { notes.forEach((f, i) => pluck(o, t + i * .09, f, .17, .22)); return notes.length * .09 + .16; },
    };

    // ===== Nhac nen: hai khuc tu soan, ngu cung =====
    const HZ = n => { const m = /^([A-G])(\d)$/.exec(n); return 440 * 2 ** (({ C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] - 4) * 12) / 12); };
    function compose({ bpm, bars, roots, lead, drums }) {
      const ev = [];
      bars.forEach((bar, b) => {
        let at = b * 4;
        for (const tok of bar.split(' ')) { const [n, len] = tok.split(':'); if (n !== '-') ev.push({ at, len: +len, n: HZ(n), kind: lead }); at += +len; }
        if (at !== b * 4 + 4) throw new Error('o nhip sai do dai: ' + bar);
        const r = HZ(roots[b % roots.length]);
        ev.push({ at: b * 4, len: 2, n: r, kind: 'bass' }, { at: b * 4 + 2, len: 2, n: r * 1.5, kind: 'bass' });
        drums.forEach(([beat, kind]) => ev.push({ at: b * 4 + beat, kind }));
        if (b % 4 === 3) ev.push({ at: b * 4 + 3.5, kind: 'trong' });
      });
      return { spb: 60 / bpm, beats: bars.length * 4, ev: ev.sort((a, b) => a.at - b.at) };
    }
    const TRACKS = {
      // Sanh: tuoi, tieng dan tranh, trong com va phach
      lobby: compose({
        bpm: 92, lead: 'tranh',
        bars: ['G4:1 A4:.5 C5:.5 D5:1.5 C5:.5', 'A4:1 G4:1 -:.5 F4:.5 G4:1', 'C5:.5 D5:.5 F5:1 D5:1 C5:1', 'A4:.5 C5:.5 G4:2 -:1',
          'D5:1 F5:.5 G5:.5 F5:1 D5:1', 'C5:1.5 A4:.5 C5:1 D5:1', 'A4:.5 G4:.5 F4:1 G4:.5 A4:.5 C5:1', 'G4:3 -:1',
          // doan B: len cao roi ve chu am
          'G5:1.5 F5:.5 D5:1 F5:1', 'G5:.5 A5:.5 G5:1 -:1 D5:1', 'F5:1 D5:.5 C5:.5 A4:1 C5:1', 'D5:3 -:1',
          'C5:.5 A4:.5 C5:1 D5:.5 F5:.5 D5:1', 'C5:1 A4:1 G4:1.5 F4:.5', 'G4:1 C5:1 A4:.5 G4:.5 F4:1', 'G4:2 C5:1 -:1'],
        roots: ['C3', 'F2', 'F2', 'C3', 'G2', 'A2', 'D3', 'C3'],
        drums: [[0, 'trong'], [1, 'phach'], [2.5, 'trong'], [3, 'phach']],
      }),
      // Ban choi: cham, thua not, am dan bau, de tap trung
      table: compose({
        bpm: 70, lead: 'bau',
        bars: ['D4:2 F4:1 G4:1', 'A4:3 -:1', 'C5:1 A4:1 G4:2', '-:2 F4:1 D4:1', 'G4:2 A4:1 C5:1', 'D5:3 -:1', 'C5:1.5 A4:.5 G4:1 F4:1', 'D4:3 -:1'],
        roots: ['D3', 'D3', 'A2', 'G2', 'G2', 'D3', 'A2', 'D3'],
        drums: [[0, 'trong'], [2, 'phach']],
      }),
    };
    function note(out, e, t, spb) {
      const d = (e.len || 1) * spb;
      if (e.kind === 'tranh') { pluck(out, t, e.n, .16, Math.max(.45, d * 1.3), e.len >= 2 ? e.n * .012 : 0); }
      else if (e.kind === 'bau') { tone(out, t, e.n, d * 1.05, .15, { from: e.n * .89, glide: .18, vib: e.n * .016, att: .03 }); tone(out, t, e.n * 2, d * .5, .025, { att: .02 }); noise(out, t, .012, .03, { f: 2400, q: 2 }); }
      else if (e.kind === 'bass') tone(out, t, e.n, d * .9, .09, { att: .02 });
      else if (e.kind === 'trong') drum(out, t, .13, 115);
      else wood(out, t, 1250, .055, .035);
    }
    const trackBus = {}, pos = {};
    for (const k in TRACKS) trackBus[k] = gain(0, musicBus);
    let cur = null;
    // Hen truoc cac not cua khuc hien tai den moc "until"
    function pump(until) {
      if (!cur) return;
      const tr = TRACKS[cur], p = pos[cur];
      for (;;) {
        const e = tr.ev[p.i], t = p.start + e.at * tr.spb;
        if (t >= until) return;
        note(trackBus[cur], e, Math.max(t, ac.currentTime), tr.spb);
        if (++p.i === tr.ev.length) { p.i = 0; p.start += tr.beats * tr.spb; }
      }
    }
    const fade = (param, v, sec) => { const t = ac.currentTime; param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); param.linearRampToValueAtTime(v, t + sec); };
    // Chuyen khuc (null la tat), mo dan va tat dan
    function music(name, sec = 1.5) {
      if (name === cur) return;
      if (cur) fade(trackBus[cur].gain, 0, sec);
      cur = name;
      if (!cur) return;
      pos[cur] = { i: 0, start: ac.currentTime + .08 };
      fade(trackBus[cur].gain, 1, sec);
    }
    // Sau khi ngung (tab an) thi dat lai moc de khong do don not cu
    const rewind = () => { if (cur) pos[cur] = { i: 0, start: ac.currentTime + .1 }; };

    return { ac, master, fxBus, musicBus, gain, stats, SFX, TRACKS, pump, music, rewind, fade, current: () => cur };
  }

  // ===== Phat that: chi sau thao tac dau tien =====
  const MUSIC_LEVEL = .5;
  let E = null, timer = 0, rvBus = null, rvEnd = 0, mute = 0, played = 0;
  const last = {};
  const vol = () => Math.min(1, Math.max(0, w.vol ?? .7));
  const wantMusic = () => w.music === false ? null : $('dlg').open && /(^| )g-/.test($('dlg').className) ? 'table' : 'lobby';
  function apply() {
    if (!E) return;
    E.master.gain.value = vol();
    E.fxBus.gain.value = w.sound ? 1 : 0;
    E.music(wantMusic());
  }
  function tick() { E.pump(E.ac.currentTime + .6); }
  function wake() {
    if (document.hidden) return;
    try {
      if (!E) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        E = engine(new AC(), MUSIC_LEVEL);
        apply();
      }
      if (E.ac.state !== 'running') E.ac.resume()?.catch(() => {});
      if (!timer) { timer = setInterval(tick, 120); tick(); }
    } catch {}
  }
  function sfx(name, arg, out) {
    if (!w.sound || !E || document.hidden || !E.SFX[name]) return false;
    // Cung mot tieng goi don dap thi chi phat mot lan
    const t = E.ac.currentTime, gap = name === 'peg' ? .03 : .06;
    if (t - last[name] < gap) return false;
    last[name] = t; played++;
    try { E.SFX[name](out || E.fxBus, t + .005, arg); } catch { return false; }
    return true;
  }
  window.sfx = (name, arg) => sfx(name, arg);
  window.sfxEngine = engine; // cho kiem thu dung bang OfflineAudioContext

  // ===== Gan vao code co san =====
  // beep: doi moi tieng bip cu sang tieng co chat lieu
  window.beep = (...notes) => {
    if (mute || !notes.length) return;
    const key = notes.join();
    if (key === '520,660,880') return void sfx('win');
    if (key === '520,660,780') return void sfx('gift');
    if (key === '300,220') return void sfx('lose');
    if (key === '660') return void sfx('chip');
    // Tan so le la tieng dem nhip (reveal, tha bi): dang co tieng dai thi bo
    if (notes.length === 1 && !Number.isInteger(notes[0])) {
      if (E && E.ac.currentTime < rvEnd) return;
      return void sfx('peg', notes[0] % 1);
    }
    sfx('pluck', notes);
  };

  const oldCelebrate = celebrate;
  window.celebrate = (net, bet = 10) => {
    mute++;
    try { oldCelebrate(net, bet); } finally { mute--; }
    // Bay va dut day da co tieng thua rieng, khong chong them
    if (net < 0 && E && E.ac.currentTime - Math.max(last.trap ?? -9, last.snap ?? -9) < .3) return;
    sfx(net === undefined ? 'flip' : net > 0 ? (net >= bet * 8 ? 'bigwin' : 'win') : net < 0 ? 'lose' : 'push');
  };

  const oldStop = stopReveal;
  window.stopReveal = () => {
    oldStop();
    rvEnd = 0;
    if (!rvBus) return;
    const b = rvBus; rvBus = null;
    E.fade(b.gain, 0, .08);
    setTimeout(() => b.disconnect(), 200);
  };

  // Muc thu ba tinh tham so tu so giay; bnflip khop nhip lat bai trong ban.css. Ten rong: im, tieng danh bai vua phat la du
  const KINDS = [[/tlend|pm-end/, ''], [/bnflip two/, 'flips', () => [.45, 1.35]], [/bnflip/, 'flips', s => Array.from({ length: Math.round((s - .5) / .65) }, (_, i) => .35 + i * .65)], [/bnspin/, 'ball', () => 4.5], [/vongquay/, 'wheel'], [/sink/, 'sink'], [/sail|wave/, 'wave'], [/shake/, 'shake'], [/roll|dice/, 'dice'], [/spin|reel/, 'spin'], [/deal|card/, 'deal']];
  const oldReveal = reveal;
  window.reveal = (ms, kind = '', net, bet) => {
    oldReveal(ms, kind, net, bet);
    if (still() || !E || !w.sound) return;
    const [, name, arg] = KINDS.find(k => k[0].test(kind)) || [];
    if (name === undefined) return;
    rvEnd = E.ac.currentTime + ms / 1000;
    if (!name) return;
    rvBus = E.gain(1, E.fxBus);
    delete last[name];
    sfx(name, arg ? arg(ms / 1000) : ms / 1000, rvBus);
  };

  if (typeof claim === 'function') {
    const oldClaim = claim;
    window.claim = p => {
      let ok = false;
      mute++;
      try { ok = oldClaim(p); } finally { mute--; }
      if (ok) sfx('gift');
      return ok;
    };
  }

  // Cham: chip cho o dat cuoc, go nhe cho nut con lai. Neu cu cham da co tieng rieng thi thoi.
  document.addEventListener('click', e => {
    wake();
    const b = e.target.closest?.('button, input[type=checkbox]');
    if (!b) return;
    const before = played, d = b.dataset;
    const isChip = d.stake !== undefined || d.bc !== undefined || d.xd !== undefined;
    const isWheel = b.id === 'act' && $('wheel');
    setTimeout(() => { if (played === before) sfx(isWheel ? 'wheel' : isChip ? 'chip' : 'tap'); }, 0);
  }, true);
  ['pointerdown', 'touchend', 'keydown'].forEach(t => document.addEventListener(t, wake, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => {
    if (!E) return;
    if (document.hidden) { clearInterval(timer); timer = 0; E.ac.suspend()?.catch(() => {}); }
    else { E.rewind(); wake(); }
  });

  // Vao ban / ra sanh thi doi khuc; dong cua so giua chung thi tat vong quay
  if (window.MutationObserver) new MutationObserver(apply).observe($('dlg'), { attributes: true, attributeFilter: ['open', 'class'] });

  // ===== Cai dat trong Tinh nang. Boc onMenu sau khi moi script da nap de khong de len nhau =====
  function addControls() {
    if ($('mus')) return;
    $('body').insertAdjacentHTML('beforeend', `<label class="row">Nhạc nền<input type="checkbox" id="mus" ${w.music === false ? '' : 'checked'}></label><label class="row">Âm lượng<input type="range" id="vol" min="0" max="100" step="5" value="${Math.round(vol() * 100)}" style="flex:1;max-width:220px;min-height:40px;accent-color:var(--gold)"></label>`);
    $('mus').onchange = e => { w.music = e.target.checked; save(); wake(); apply(); };
    $('vol').oninput = e => { w.vol = e.target.value / 100; apply(); };
    $('vol').onchange = () => { save(); sfx('chip'); };
    $('snd')?.addEventListener('change', apply);
  }
  document.addEventListener('DOMContentLoaded', () => {
    const prev = window.onMenu;
    window.onMenu = (...a) => { prev?.(...a); addControls(); };
  });
})();
