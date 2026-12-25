// 接頭語よみの問題を作る（ブラウザと node の両方で使う）。
// 中身は、千葉県 計量検定所「国際単位系（SI）」の接頭語の表（ヨタ〜ヨクトの20個。2026-12-07・12-21 に読んだ）と、
// 産総研 計量標準総合センターの第27回国際度量衡総会（2022年）の資料に書いてある4つ（ロナ R・クエタ Q・ロント r・クエクト q）だけ（2026-12-21 に読んだ）。
// 1問は、記号・10のべき・身近な量・並びから接頭語（名前）を選ぶ。記号・名前から10の何乗かを選ぶ問題もある。
// 記号から名前を当てたら、2段目で「10の何乗の範囲か」（6つ）を選ぶ。
// 乱数 R は呼ぶ回数が毎回同じになるように使う（sort の比較の中では引かない）。同じ tag なら、どの端末でも同じ問題になる。
// KINDS・言い回し・まちがいの選び肢は、足すだけでも過去の日の問題が変わる（選ぶ範囲が変わるため）。公開したあとは変えず、変えるときは qa/run.mjs の PINS と PINQ を作り直す。
(function (root) {
  "use strict";
  const LV = ["やさしい", "ふつう", "むずかしい"];

  // 出典（画面の「なぜ」に出す）
  const SRC = {
    chiba: ["千葉県 計量検定所「国際単位系（SI）」", "https://www.pref.chiba.lg.jp/keiryou/keiryou-kentei/si.html"],
    aist: ["産総研 計量標準総合センター「第27回国際度量衡総会（CGPM）」", "https://unit.aist.go.jp/qualmanmet/nmijico/meeting/2022FY/221115_27thCGPM.pdf"],
  };

  // 接頭語：[名前, 記号, 10の何乗]。大きい順。最初の4つ（ロナ・クエタ・ロント・クエクト）が2022年に足されたもの
  const PF = [
    ["クエタ", "Q", 30], ["ロナ", "R", 27], ["ヨタ", "Y", 24], ["ゼタ", "Z", 21], ["エクサ", "E", 18], ["ペタ", "P", 15], ["テラ", "T", 12], ["ギガ", "G", 9], ["メガ", "M", 6], ["キロ", "k", 3], ["ヘクト", "h", 2], ["デカ", "da", 1],
    ["デシ", "d", -1], ["センチ", "c", -2], ["ミリ", "m", -3], ["マイクロ", "μ", -6], ["ナノ", "n", -9], ["ピコ", "p", -12], ["フェムト", "f", -15], ["アト", "a", -18], ["ゼプト", "z", -21], ["ヨクト", "y", -24], ["ロント", "r", -27], ["クエクト", "q", -30],
  ];
  const NAMES = PF.map((x) => x[0]);
  const IDX = (name) => NAMES.indexOf(name);
  const SYM = PF.map((x) => x[1]), EXP = PF.map((x) => x[2]);
  const NEW = [0, 1, 22, 23]; // 2022年に足された4つ
  const CLASSIC = PF.map((_, i) => i).filter((i) => !NEW.includes(i)); // 千葉県のページの20個
  const COMMON = ["キロ", "メガ", "ギガ", "テラ", "ミリ", "マイクロ", "ナノ", "ピコ", "センチ", "デシ"].map(IDX); // やさしい用
  const UNITQ = ["キロ", "メガ", "ギガ", "センチ", "ミリ", "マイクロ", "ナノ"].map(IDX); // 「1 □m ＝ …」にする接頭語
  const STEP3 = (i) => Math.abs(EXP[i]) % 3 === 0 && EXP[i] !== 0; // 3つごとに並ぶもの
  const POW = (e) => `10の${e}乗`;
  // 大文字・小文字のどちらも接頭語の記号になるもの
  const CASEPAIR = { Q: "q", q: "Q", R: "r", r: "R", Y: "y", y: "Y", Z: "z", z: "Z", P: "p", p: "P", M: "m", m: "M" };
  // まぎらわしい相手：大文字・小文字が両方ある記号はその相手、ほかは10のべきの符号だけがちがう相手
  const PAIR = (i) => { const s = SYM[i]; if (CASEPAIR[s]) return SYM.indexOf(CASEPAIR[s]); return EXP.indexOf(-EXP[i]); };

  // 2段目「10の何乗の範囲か」の6つ。名前と sub に1段目の答えの言葉を書かない
  const GROUPS = {
    s0: { name: "10の1〜3乗", sub: "10倍〜1,000倍", r: [1, 3] },
    s1: { name: "10の6〜12乗", sub: "100万倍〜1兆倍", r: [6, 12] },
    s2: { name: "10の15〜30乗", sub: "1000兆倍以上", r: [15, 30] },
    s3: { name: "10の-1〜-3乗", sub: "10分の1〜1000分の1", r: [-3, -1] },
    s4: { name: "10の-6〜-12乗", sub: "100万分の1〜1兆分の1", r: [-12, -6] },
    s5: { name: "10の-15〜-30乗", sub: "1000兆分の1以下", r: [-30, -15] },
  };
  const GK = Object.keys(GROUPS);
  const GRP_WHY = {};
  for (const g of GK) GRP_WHY[g] = "10のべきが " + GROUPS[g].name.replace("10の", "").replace("乗", "") + " の間にあります。";
  const GSRC = Object.fromEntries(GK.map((g) => [g, ["chiba"]]));
  const grpOf = (e) => GK.find((g) => e >= GROUPS[g].r[0] && e <= GROUPS[g].r[1]) || null;

  // part:ri:begin（shared-workflows の template/parts/data/ri.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
  // part:ri:end
  // part:shuffle:begin（shared-workflows の template/parts/data/shuffle.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function shuffle(R, a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ri(R, 0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  // part:shuffle:end
  // part:pickN:begin（shared-workflows の template/parts/data/pickN.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function pickN(R, a, n) { return shuffle(R, a).slice(0, n); }
  // part:pickN:end
  // part:wrongByRank:begin（shared-workflows の template/parts/data/wrongByRank.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function wrongByRank(R, ans, pool, n) { const u = [...new Set(pool)].filter((v) => v !== ans), lo = u.filter((v) => v < ans), hi = u.filter((v) => v > ans); if (lo.length + hi.length < n) return pickN(R, u, n); const a = Math.max(0, n - hi.length), b = Math.min(n, lo.length), r = a + Math.floor(R() * (b - a + 1)); return [...pickN(R, lo, r), ...pickN(R, hi, n - r)]; }
  // part:wrongByRank:end
  // part:freshTag:begin（shared-workflows の template/parts/data/freshTag.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function freshTag(tag, from) { const m = /\|(\d{4}-\d\d-\d\d):/.exec(String(tag || "")); return !m || m[1] >= from; }
  // part:freshTag:end
  // 数の選び肢は、2026-12-24 以降の日と練習だけ「正解より小さい選び肢の数」をどれも同じ割合にする（正解がいつも大きさの真ん中、をなくす。過去の日の問題は変えない）
  let FRESH = false;
  const numOf = (o) => { const ms = String(o).replace(/(\d),(?=\d{3})/g, "$1").match(/-?\d+(?:\.\d+)?万?/g); return ms && ms.length === 1 ? parseFloat(ms[0]) * (ms[0].endsWith("万") ? 1e4 : 1) : NaN; };
  function wrongOf(R, ans, ws, n) {
    const u = [...new Set(ws)].filter((x) => x !== ans), byNum = new Map(u.map((x) => [numOf(x), x]));
    if (!FRESH || typeof ans !== "string" || !Number.isFinite(numOf(ans)) || byNum.has(NaN) || byNum.size !== u.length || byNum.size < n || byNum.has(numOf(ans))) return pickN(R, ws, n);
    return wrongByRank(R, numOf(ans), [...byNum.keys()], n).map((v) => byNum.get(v));
  }
  const MEDIA = { sym: "記号", pow: "10のべき", unit: "身近な量", chain: "並び", case: "大文字・小文字", fact: "決まり" };

  // 名前の選び肢：やさしいは3つ、ふつう・むずかしいは4つ。むずかしいはまぎらわしい相手 p を必ず入れる
  function distract(R, a, lv, p, pool) {
    const all = pool.filter((i) => i !== a);
    if (lv === 0) return pickN(R, all, 2);
    if (lv === 2 || p !== undefined) return [p, ...pickN(R, all.filter((i) => i !== p), 2)];
    return pickN(R, all, 3);
  }
  // 接頭語の名前を選ぶ問題。pick(R)：{ a：答えの番号, q：問い, v, p }
  function nameQ(media, pool, pick, grp) {
    return (R, lv) => {
      const x = pick(R), p = lv === 2 || x.pp ? (x.p !== undefined ? x.p : PAIR(x.a)) : undefined;
      const ds = distract(R, x.a, lv, p !== undefined && pool.includes(p) ? p : undefined, pool.filter((i) => !(x.ex || []).includes(i)));
      const o = { type: "act", media, q: x.q, opts: shuffle(R, [x.a, ...ds]).map((i) => NAMES[i]), ans: NAMES[x.a], rev: false, v: `${x.v}:${ds.join(".")}`, why: x.why };
      if (grp) { o.grp = grpOf(EXP[x.a]); o.gwhy = `「${NAMES[x.a]}」は10の${EXP[x.a]}乗。${GROUPS[o.grp].name}の間です。`; }
      return o;
    };
  }
  const whyOf = (i) => `「${NAMES[i]}」の記号は「${SYM[i]}」で、${POW(EXP[i])}を表します。`;
  // 10の e 乗を書き下す（大きい数は3けたごとにコンマ）
  const withComma = (e) => { const s = "1" + "0".repeat(e); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
  const val = (e) => (e >= 0 ? withComma(e) : "0." + "0".repeat(-e - 1) + "1");

  // 決まりの問題：[問い, 答え, まちがいの候補]を問題ごとに1つ選ぶ。まちがいは lv0 で2つ、ほかは3つ
  function factQ(items) {
    return (R, lv) => {
      const si = ri(R, 0, items.length - 1), [q, ans, ws0, why, more = []] = items[si], ws = FRESH ? ws0.concat(more) : ws0, ds = wrongOf(R, ans, ws, lv === 0 ? 2 : 3); // more：2026-12-24 以降の日と練習だけ使う、まちがいの候補の足し
      return { type: "fact", media: MEDIA.fact, q, opts: shuffle(R, [ans, ...ds]), ans, rev: false, v: `${si}:${ds.map((d) => ws.indexOf(d)).join(".")}`, why };
    };
  }

  const A = (id, lv, name, look, key, why, src, make) => ({ id, lv, name, look, key, why, src, make });

  const KINDS = [
    // ---- やさしい ----
    A("sym", 0, "記号から名前", "k・M・m・μ などの記号を思い出します。", "k はキロ、M はメガ、m はミリ、μ はマイクロです。", "接頭語は、記号から名前を答えられるようにします。", ["chiba"],
      nameQ(MEDIA.sym, COMMON, (R) => { const a = COMMON[ri(R, 0, COMMON.length - 1)], s = ri(R, 0, 2); return { a, q: [`記号「${SYM[a]}」の接頭語は？`, `「${SYM[a]}」は、どの接頭語の記号？`, `記号が「${SYM[a]}」なのは？`][s], v: `${a}.${s}`, why: whyOf(a) }; }, true)),
    A("pow", 0, "10のべきから名前", "10の3乗は1,000倍、10の-3乗は1,000分の1です。", "3乗はキロ、6乗はメガ、-3乗はミリ、-6乗はマイクロです。", "接頭語は10のべきで大きさが決まります。", ["chiba"],
      nameQ(MEDIA.pow, COMMON, (R) => { const a = COMMON[ri(R, 0, COMMON.length - 1)], s = ri(R, 0, 2); return { a, q: [`${POW(EXP[a])}を表す接頭語は？`, `${POW(EXP[a])}にあたる接頭語は？`, `${POW(EXP[a])}は、どの接頭語？`][s], v: `${a}.${s}`, why: whyOf(a) }; })),
    A("unit", 0, "身近な量", "1 km は 1,000 m、1 mm は 0.001 m です。", "1,000はキロ、100万はメガ、0.001はミリ、0.000001はマイクロです。", "接頭語がつくと、もとの単位の何倍かが決まります。", ["chiba"],
      nameQ(MEDIA.unit, UNITQ, (R) => { const a = UNITQ[ri(R, 0, UNITQ.length - 1)], u = ["m", "g", "L", "s", "W"][ri(R, 0, 4)]; return { a, q: `1 □${u} ＝ ${val(EXP[a])} ${u}。□に入る接頭語は？`, v: `${a}.${u}`, why: `「${NAMES[a]}」（${SYM[a]}）は${POW(EXP[a])}。1 ${SYM[a]}${u} ＝ ${val(EXP[a])} ${u}です。` }; })),
    // ---- ふつう ----
    A("sym2", 1, "記号から名前（全部）", "da のように2文字の記号もあります。", "h はヘクト、da はデカ、d はデシ、c はセンチです。", "接頭語は、記号から名前を答えられるようにします。", ["chiba"],
      nameQ(MEDIA.sym, CLASSIC, (R) => { const a = CLASSIC[ri(R, 0, CLASSIC.length - 1)], s = ri(R, 0, 2); return { a, q: [`記号「${SYM[a]}」の接頭語は？`, `「${SYM[a]}」は、どの接頭語の記号？`, `記号が「${SYM[a]}」なのは？`][s], v: `${a}.${s}`, why: whyOf(a) }; }, true)),
    A("pow2", 1, "10のべきから名前（全部）", "3つごと以外に、10・100・0.1・0.01倍もあります。", "1乗はデカ、2乗はヘクト、-1乗はデシ、-2乗はセンチです。", "接頭語は10のべきで大きさが決まります。", ["chiba"],
      nameQ(MEDIA.pow, CLASSIC, (R) => { const a = CLASSIC[ri(R, 0, CLASSIC.length - 1)], s = ri(R, 0, 2); return { a, q: [`${POW(EXP[a])}を表す接頭語は？`, `${POW(EXP[a])}にあたる接頭語は？`, `${POW(EXP[a])}は、どの接頭語？`][s], v: `${a}.${s}`, why: whyOf(a) }; })),
    A("case", 1, "大文字と小文字", "M と m、P と p は、べつの接頭語です。", "大文字は大きい側、小文字は小さい側が多い（k・h・da だけは小文字）。", "大文字と小文字で、べつの接頭語になる記号があります。", ["chiba"],
      nameQ(MEDIA.case, CLASSIC, (R) => { const cs = ["Y", "y", "Z", "z", "P", "p", "M", "m"], s = ri(R, 0, 2), c = cs[ri(R, 0, cs.length - 1)], a = SYM.indexOf(c); return { a, pp: true, p: SYM.indexOf(CASEPAIR[c]), q: [`${/[A-Z]/.test(c) ? "大" : "小"}文字の記号「${c}」の接頭語は？`, `「${c}」（${/[A-Z]/.test(c) ? "大" : "小"}文字）は、どの接頭語？`, `${/[A-Z]/.test(c) ? "大" : "小"}文字の「${c}」にあたる接頭語は？`][s], v: `${a}.${s}`, why: `「${c}」は${NAMES[a]}（${POW(EXP[a])}）。${CASEPAIR[c]}は${NAMES[SYM.indexOf(CASEPAIR[c])]}です。` }; }, true)),
    A("step", 1, "1000倍・1000分の1", "3つごとに、1000倍ずつ大きくなります。", "キロの1000倍はメガ、メガの1000倍はギガです。", "10の3乗ごとに、接頭語が1つ進みます。", ["chiba"],
      (R, lv) => {
        const big = CLASSIC.filter((i) => EXP[i] >= 3 && STEP3(i)), small = CLASSIC.filter((i) => EXP[i] <= -3 && STEP3(i));
        const up = ri(R, 0, 1) === 0;
        // 隣り合う2つ（10のべきが3ちがう）：lo が小さい方。1000倍なら lo→hi、1000分の1なら hi→lo
        const pairs = []; for (const g of [big, small]) { const s = g.slice().sort((x, y) => EXP[x] - EXP[y]); for (let i = 0; i + 1 < s.length; i++) pairs.push([s[i], s[i + 1]]); }
        const pi = ri(R, 0, pairs.length - 1), [lo, hi] = pairs[pi], s = ri(R, 0, 1);
        const from = up ? lo : hi, to = up ? hi : lo, a = to;
        const w = up ? "1000倍" : "1000分の1";
        const ds = distract(R, a, lv, PAIR(a) !== from ? PAIR(a) : undefined, CLASSIC.filter((i) => i !== from));
        return { type: "act", media: MEDIA.chain, q: [`「${NAMES[from]}」の${w}は？`, `「${NAMES[from]}」を${w}にした接頭語は？`][s], opts: shuffle(R, [a, ...ds]).map((i) => NAMES[i]), ans: NAMES[a], rev: false, v: `${from}.${up ? 1 : 0}.${s}:${ds.join(".")}`, why: `「${NAMES[from]}」は${POW(EXP[from])}。${w}は${POW(EXP[a])}で、「${NAMES[a]}」です。` };
      }),
    // ---- むずかしい ----
    A("new", 2, "2022年の4つ（記号）", "R・Q は大文字、r・q は小文字です。", "R はロナ、Q はクエタ、r はロント、q はクエクトです。", "2022年に、4つの接頭語が足されました。", ["aist"],
      nameQ(MEDIA.sym, PF.map((_, i) => i), (R) => { const a = NEW[ri(R, 0, 3)], s = ri(R, 0, 2); return { a, p: SYM.indexOf(CASEPAIR[SYM[a]]), q: [`記号「${SYM[a]}」の接頭語は？`, `「${SYM[a]}」は、どの接頭語の記号？`, `記号が「${SYM[a]}」なのは？`][s], v: `${a}.${s}`, why: whyOf(a) }; }, true)),
    A("newpow", 2, "2022年の4つ（べき）", "27乗と30乗、-27乗と-30乗です。", "ロナは27乗、クエタは30乗、ロントは-27乗、クエクトは-30乗です。", "2022年に、4つの接頭語が足されました。", ["aist"],
      nameQ(MEDIA.pow, PF.map((_, i) => i), (R) => { const a = NEW[ri(R, 0, 3)], s = ri(R, 0, 2); return { a, p: EXP.indexOf(-EXP[a]), q: [`${POW(EXP[a])}を表す接頭語は？`, `${POW(EXP[a])}にあたる接頭語は？`, `${POW(EXP[a])}は、どの接頭語？`][s], v: `${a}.${s}`, why: whyOf(a) }; })),
    A("exp", 2, "名前から10の何乗", "名前から10のべきを思い出します。", "キロは3乗、ミリは-3乗、ヘクトは2乗、センチは-2乗です。", "接頭語は10のべきで大きさが決まります。", ["chiba", "aist"],
      (R, lv) => {
        const a = ri(R, 0, PF.length - 1), s = ri(R, 0, 2), ex = [EXP[a], -EXP[a], ...EXP.filter((e) => e !== EXP[a] && e !== -EXP[a])];
        const ws = pickN(R, ex.slice(2), 2), ds = [-EXP[a], ...ws], ans = POW(EXP[a]);
        return { type: "fact", media: MEDIA.pow, q: [`「${NAMES[a]}」は10の何乗？`, `接頭語「${NAMES[a]}」が表すのは？`, `「${NAMES[a]}」（${SYM[a]}）の大きさは？`][s], opts: shuffle(R, [ans, ...ds.map(POW)]), ans, rev: false, v: `${a}.${s}:${ws.join(".")}`, why: whyOf(a) };
      }),
    A("stepn", 2, "新しい4つの並び", "ヨタの上にロナ、ロナの上にクエタがあります。", "ヨタ→ロナ→クエタ、ヨクト→ロント→クエクトと、1000倍ずつです。", "10の3乗ごとに、接頭語が1つ進みます。", ["aist"],
      (R, lv) => {
        const pairs = [["ヨタ", "ロナ"], ["ロナ", "クエタ"], ["ロント", "ヨクト"], ["クエクト", "ロント"]].map((c) => c.map(IDX)); // 10のべきの小さい方が先
        const [lo, hi] = pairs[ri(R, 0, 3)], up = ri(R, 0, 1) === 0, s = ri(R, 0, 1);
        // lo が10のべきの小さい方。1000倍なら lo→hi、1000分の1なら hi→lo
        const from = up ? lo : hi, to = up ? hi : lo, w = up ? "1000倍" : "1000分の1";
        const ds = distract(R, to, lv, PAIR(to) !== from ? PAIR(to) : undefined, PF.map((_, i) => i).filter((i) => i !== from));
        return { type: "act", media: MEDIA.chain, q: [`「${NAMES[from]}」の${w}は？`, `「${NAMES[from]}」を${w}にした接頭語は？`][s], opts: shuffle(R, [to, ...ds]).map((i) => NAMES[i]), ans: NAMES[to], rev: false, v: `${from}.${up ? 1 : 0}.${s}:${ds.join(".")}`, why: `「${NAMES[from]}」は${POW(EXP[from])}。${w}は${POW(EXP[to])}で、「${NAMES[to]}」です。` };
      }),
    A("hazure", 2, "3つごとでない接頭語", "10・100・0.1・0.01倍の4つです。", "デカ・ヘクト・デシ・センチの4つだけが3つごとではありません。", "デカ・ヘクト・デシ・センチが、3つごとでない4つです。", ["chiba"],
      factQ([
        ["10のべきが3の倍数でない接頭語は、いくつ？", "4つ", ["2つ", "3つ", "5つ", "6つ"], "10・100・0.1・0.01倍の、デカ・ヘクト・デシ・センチの4つです。", ["1つ", "7つ"]],
        ["3つごとの並びからはずれる接頭語は、いくつ？", "4つ", ["2つ", "3つ", "5つ", "6つ"], "10・100・0.1・0.01倍の、デカ・ヘクト・デシ・センチの4つです。", ["1つ", "7つ"]],
        ["10のべきが3の倍数でない接頭語は、どれ？", "ヘクト", ["キロ", "メガ", "ミリ", "ナノ"], "ヘクトは10の2乗で、3の倍数ではありません。"],
        ["記号が2文字の接頭語は、どれ？", "デカ", ["ヘクト", "デシ", "センチ", "キロ"], "デカの記号は「da」です。"],
      ])),
    A("kai", 2, "2022年の決まり", "足されたのは2022年です。", "2022年に4つが足されました。会議は第27回です。", "2022年に、4つの接頭語が足されました。", ["aist"],
      factQ([
        ["2022年に新しく足された接頭語は、いくつ？", "4つ", ["2つ", "3つ", "5つ", "6つ"], "ロナ・クエタ・ロント・クエクトの4つが足されました。", ["1つ", "7つ", "8つ"]],
        ["新しい接頭語を決めた会議は、どれ？", "第27回国際度量衡総会", ["第20回国際度量衡総会", "第23回国際度量衡総会", "第26回国際度量衡総会", "第28回国際度量衡総会"], "2022年11月の第27回国際度量衡総会で決まりました。", ["第29回国際度量衡総会", "第30回国際度量衡総会"]],
        ["ロナ・クエタ・ロント・クエクトが足されたのは、いつ？", "2022年", ["2012年", "2016年", "2018年", "2024年"], "2022年の第27回国際度量衡総会で決まりました。", ["2026年", "2028年"]],
      ])),
  ];
  const BY = Object.fromEntries(KINDS.map((k) => [k.id, k]));
  const kindsOf = (lv) => KINDS.filter((k) => k.lv === lv).map((k) => k.id);

  // part:seedOf:begin（shared-workflows の template/parts/data/seedOf.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function seedOf(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // part:seedOf:end
  // part:rng:begin（shared-workflows の template/parts/data/rng.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // part:rng:end

  // 1問を作る。tag は「種類|種」（例 "sym|2026-12-21:d0"）。同じ tag ならいつも同じ問題
  function make(tag) {
    const [kind] = String(tag).split("|"), k = Object.prototype.hasOwnProperty.call(BY, kind) ? BY[kind] : null;
    if (!k) return null;
    FRESH = freshTag(tag, "2026-12-24");
    const p = k.make(rng(seedOf(tag)), k.lv), grp = p.grp || null;
    return { tag, kind, lv: k.lv, name: k.name, look: k.look, key: k.key, ...p, why: p.why || k.why, grp, gwhy: grp ? p.gwhy || GRP_WHY[grp] : "", src: [...new Set([...k.src, ...(grp ? GSRC[grp] : [])])].map((s) => SRC[s]) };
  }
  const keyOf = (P) => `${P.kind}:${P.q}:${P.opts.slice().sort().join("/")}`;

  // part:hardPick:begin（shared-workflows の template/parts/data/hardPick.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function hardPick(date, pool, extra, n) { const ord = (a) => a.slice().sort((x, y) => seedOf("hard-order:" + x) - seedOf("hard-order:" + y)), p = ord(pool), e = ord(extra || []); while (p.length < 2 * n && e.length) p.push(e.shift()); const s = (Math.floor(Date.parse(date) / 864e5) * n) % p.length; return Array.from({ length: Math.min(n, p.length) }, (_, i) => p[(s + i) % p.length]); }
  // part:hardPick:end
  // 2026-12-24 から上級の種類は前の日と重ならないよう回して選ぶ（上級が前の日と同じ種類 63%。5種類から3つをでたらめに選ぶと6割重なる）。
  // 足りない種類は「ふつう」から足す。今日のむずかしい1問は上級の3種類のほかから選ぶ。過去の日の問題は変えない
  const HARD_ROT_FROM = "2026-12-24";
  const hardWin = (date) => hardPick(date, kindsOf(2), kindsOf(1), 3);
  function dailyTags(date) {
    const R = rng(seedOf("day:" + date)), e = pickN(R, kindsOf(0), 2), n = pickN(R, kindsOf(1), 2), h = pickN(R, date >= HARD_ROT_FROM ? kindsOf(2).filter((x) => !hardWin(date).includes(x)) : kindsOf(2), 1);
    return [...e, ...n, ...h].map((id, i) => `${id}|${date}:d${i}`);
  }
  function hardTags(date) {
    if (date >= HARD_ROT_FROM) return hardWin(date).map((id, i) => `${id}|${date}:h${i}`);
    const dh = dailyTags(date)[4].split("|")[0], R = rng(seedOf("hard:" + date)), h = pickN(R, kindsOf(2).filter((x) => x !== dh), 3);
    return h.map((id, i) => `${id}|${date}:h${i}`);
  }

  const SGO = { KINDS, BY, GROUPS, GRP_WHY, GSRC, LV, SRC, PF, NAMES, ORGS: NAMES, PAIR, MEDIA, kindsOf, seedOf, rng, make, keyOf, dailyTags, hardTags, pickN };
  if (typeof module !== "undefined" && module.exports) module.exports = SGO; else root.SGO = SGO;
})(typeof self !== "undefined" ? self : this);
