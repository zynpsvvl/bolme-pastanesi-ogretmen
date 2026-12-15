// ==== BÖLME PASTANESİ · öğretmen sürümü · Hazırlayan: Zeynep Şevval Bozdağ ====
// Bu kodun tamamını Google E-Tablonuzda Uzantılar → Apps Komut Dosyası bölümüne yapıştırın, kaydedin ve
// Dağıt → Yeni dağıtım → Web uygulaması (Şu kullanıcı olarak çalıştır: Ben · Erişimi olanlar: Herkes) olarak yayınlayın.
// Hiçbir fonksiyonu elle çalıştırmayın; tabloyu uygulamadaki kurulum ekranı hazırlar.

// ================== ORTAK: dersler, soru üretici, analiz, test PDF ==================
// Bu bölüm hem uygulamada (index.html) hem Google Apps Script'te (Code.gs) aynen kullanılır.
var G = (function () {
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function dlen(x) { return String(x).length; }

  var LESSONS = [
    { id: 1, w: 1, kaz: 'M.4.1.5.1', ad: 'Bölme nedir? Terimler ve kalan' },
    { id: 2, w: 1, kaz: 'M.4.1.5.1', ad: '3 basamaklı ÷ 1 basamaklı' },
    { id: 3, w: 1, kaz: 'M.4.1.5.1', ad: 'Bölümde 0 olan durumlar' },
    { id: 4, w: 1, kaz: 'M.4.1.5.1', ad: '3 basamaklı ÷ 2 basamaklı' },
    { id: 5, w: 1, kaz: 'M.4.1.5.1', ad: 'Bölümün basamak sayısı + Kazanım değerlendirmesi' },
    { id: 6, w: 2, kaz: 'M.4.1.5.5', ad: 'Çarpma–bölme ilişkisi, sağlama' },
    { id: 7, w: 2, kaz: 'M.4.1.5.2', ad: '4 basamaklı ÷ 1 basamaklı' },
    { id: 8, w: 2, kaz: 'M.4.1.5.2', ad: '4 basamaklıda 0 olan durumlar + Değerlendirme' },
    { id: 9, w: 2, kaz: 'M.4.1.5.3', ad: '10, 100, 1000 ile zihinden bölme' },
    { id: 10, w: 2, kaz: 'M.4.1.5.4', ad: 'Bölme sonucunu tahmin etme' },
    { id: 11, w: 3, kaz: 'M.4.1.5.6', ad: 'Tek işlemli bölme problemleri' },
    { id: 12, w: 3, kaz: 'M.4.1.5.6', ad: '2–3 işlemli problemler' },
    { id: 13, w: 3, kaz: 'M.4.1.5.6', ad: 'Problem kurma + Değerlendirme' },
    { id: 14, w: 3, kaz: 'Tümü', ad: 'Genel tekrar + Ünite değerlendirmesi' },
    { id: 15, w: 3, kaz: 'Tümü', ad: 'Büyük yarışma' }
  ];
  var READY = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
  var LESSON_TYPES = { 1: ['paylastir', 'terim', 'kalanKural', 'enCok1'], 2: ['b3_1', 'bk1', 'yanlis1', 'sayiBul'], 3: ['sifir', 'hataAvcisi', 'bk0'], 4: ['b3_2', 'bk2', 'yanlis2', 'esitsizlik', 'enCok2'], 5: ['basamak', 'basNeden', 'basBul'],
    6: ['carpan', 'saglama', 'bolunenBul', 'bolenBul', 'esitlik'], 7: ['b4_1', 'bk4', 'basamak4', 'yanlis4'], 8: ['sifir4', 'bk40', 'hata4'], 9: ['zihin', 'zihinEksik', 'zihinYanlis', 'paketle'], 10: ['yuvarla', 'tahmin', 'tahminFark'],
    11: ['prob1'], 12: ['prob2', 'prob3'], 13: ['kurma', 'kurma2'], 14: [], 15: [] };
  var RACE_TYPES = { 1: ['kucuk'], 2: ['b3_1', 'kucuk'], 3: ['sifir', 'b3_1'], 4: ['b3_2', 'kucuk'], 5: ['basamak', 'b3_1', 'sifir', 'b3_2'],
    6: ['carpan', 'kucuk'], 7: ['b4_1', 'basamak4'], 8: ['sifir4', 'b4_1'], 9: ['zihin'], 10: ['yuvarla', 'zihin'], 11: ['b3_1', 'b3_2'], 12: ['b3_2', 'carpan'], 13: ['b4_1', 'sifir'],
    14: ['b3_1', 'sifir', 'b3_2', 'b4_1', 'zihin', 'basamak', 'carpan'], 15: ['b3_1', 'sifir', 'b3_2', 'b4_1', 'sifir4', 'zihin', 'basamak', 'basamak4', 'carpan', 'yuvarla'] };
  var TYPES = {
    kucuk: { ad: 'Temel bölme (çarpım tablosu)', op: true },
    paylastir: { ad: 'Eşit paylaştırma', op: true },
    terim: { ad: 'Bölme terimleri', op: false },
    kalanKural: { ad: 'Kalan < Bölen kuralı', op: false },
    b3_1: { ad: '3 basamaklı ÷ 1 basamaklı', op: true },
    sifir: { ad: 'Bölümde 0 olan bölmeler', op: true },
    hataAvcisi: { ad: 'Hatalı bölmeyi bulma', op: true },
    b3_2: { ad: '3 basamaklı ÷ 2 basamaklı', op: true },
    basamak: { ad: 'Bölümün basamak sayısı', op: true },
    enCok1: { ad: 'Bölünen en çok / en az (kalan kuralı)', op: false, work: true },
    bk1: { ad: 'Bölüm ve kalanı birlikte bulma', op: true },
    yanlis1: { ad: 'Yanlış bölme işlemini bulma', op: false, work: true },
    sayiBul: { ad: 'Sayı bulmacalı bölme', op: false, work: true },
    bk0: { ad: 'Bölümde 0 olan bölmede bölüm ve kalan', op: true },
    bk2: { ad: '2 basamaklı bölenle bölüm ve kalan', op: true },
    yanlis2: { ad: '2 basamaklı bölende yanlış işlemi bulma', op: false, work: true },
    esitsizlik: { ad: 'Bölme ile eşitsizlik', op: false, work: true },
    enCok2: { ad: 'Bölünen en çok / en az (2 basamaklı bölen)', op: false, work: true },
    basNeden: { ad: 'Basamak sayısı ve nedeni', op: false },
    basBul: { ad: 'Basamak sayısından bölüneni bulma', op: false },
    carpan: { ad: 'Verilmeyen çarpanı bulma', op: true, work: true }, saglama: { ad: 'Bölmenin sağlaması', op: false },
    bolunenBul: { ad: 'Verilmeyen bölüneni bulma', op: false, work: true }, bolenBul: { ad: 'Verilmeyen böleni bulma', op: false, work: true }, esitlik: { ad: 'Bölme ile eşitlik', op: false, work: true },
    b4_1: { ad: '4 basamaklı ÷ 1 basamaklı', op: true }, bk4: { ad: '4 basamaklıda bölüm ve kalan', op: true }, basamak4: { ad: '4 basamaklıda bölümün basamak sayısı', op: true }, yanlis4: { ad: '4 basamaklıda yanlış işlemi bulma', op: false, work: true },
    sifir4: { ad: '4 basamaklıda bölümde 0', op: true }, bk40: { ad: '4 basamaklıda 0’lı bölüm ve kalan', op: true }, hata4: { ad: '4 basamaklıda hatalı bölmeyi bulma', op: true },
    zihin: { ad: '10, 100, 1000 ile zihinden bölme', op: true }, zihinEksik: { ad: 'Zihinden bölmede eksik sayı', op: true }, zihinYanlis: { ad: 'Zihinden bölmede yanlışı bulma', op: false }, paketle: { ad: '10, 100, 1000’erli paketleme', op: false },
    yuvarla: { ad: 'En yakın onluğa / yüzlüğe yuvarlama', op: true }, tahmin: { ad: 'Bölme sonucunu tahmin etme', op: false, work: true }, tahminFark: { ad: 'Tahmin ile gerçek sonucun farkı', op: false, work: true },
    prob1: { ad: 'Tek işlemli bölme problemi', op: false, work: true }, prob2: { ad: 'İki işlemli problem', op: false, work: true }, prob3: { ad: 'Üç işlemli problem', op: false, work: true },
    kurma: { ad: 'İşleme uygun problemi seçme', op: false }, kurma2: { ad: 'İki işleme uygun problemi seçme', op: false }, kurAdim: { ad: 'Problem kurma', op: false }
  };
  var TYPE_ORDER = ['kucuk', 'paylastir', 'terim', 'kalanKural', 'enCok1', 'b3_1', 'bk1', 'sayiBul', 'yanlis1', 'sifir', 'bk0', 'hataAvcisi', 'b3_2', 'bk2', 'yanlis2', 'esitsizlik', 'enCok2', 'basamak', 'basNeden', 'basBul', 'carpan', 'saglama', 'bolunenBul', 'bolenBul', 'esitlik', 'b4_1', 'bk4', 'basamak4', 'yanlis4', 'sifir4', 'bk40', 'hata4', 'zihin', 'zihinEksik', 'zihinYanlis', 'paketle', 'yuvarla', 'tahmin', 'tahminFark', 'prob1', 'prob2', 'prob3', 'kurma', 'kurma2', 'kurAdim'];
  var TAGS = {
    kalanBuyuk: 'Kalanı bölenden büyük ya da eşit bırakma',
    sifirUnutma: 'Bölüme 0 yazmayı unutma',
    terim: 'Bölme terimlerini karıştırma',
    islem: 'Çarpma / çıkarma (hesap) hatası',
    tahmin: '"Kaç tane var?" tahmininde hata',
    basamak: 'Bölümün basamak sayısını bulamama',
    carpma: 'Çarpma–bölme ilişkisini kuramama', sifirSay: '10, 100, 1000 ile bölmede sıfırları yanlış silme', yuvarlama: 'Yuvarlama ve tahmin hatası',
    islemSecimi: 'Problemde yanlış işlem seçme', kalanYorum: 'Problemde kalanı yorumlayamama'
  };
  var TAG_TYPES = {
    kalanBuyuk: ['kalanKural', 'paylastir', 'b3_1', 'b3_2', 'hataAvcisi', 'enCok1', 'enCok2', 'bk1', 'bk2'],
    sifirUnutma: ['sifir', 'hataAvcisi', 'bk0', 'yanlis1'], terim: ['terim'],
    islem: ['b3_1', 'sifir', 'b3_2', 'bk1', 'bk2', 'yanlis1', 'yanlis2', 'esitsizlik', 'sayiBul'], tahmin: ['b3_2', 'b3_1', 'bk2'], basamak: ['basamak', 'basNeden', 'basBul', 'basamak4'],
    carpma: ['carpan', 'bolunenBul', 'bolenBul', 'saglama', 'esitlik'], sifirSay: ['zihin', 'zihinEksik', 'zihinYanlis', 'paketle'], yuvarlama: ['yuvarla', 'tahmin', 'tahminFark'],
    islemSecimi: ['prob1', 'prob2', 'prob3', 'kurma', 'kurma2'], kalanYorum: ['prob1', 'prob3']
  };
  var TAG_HINT = {
    kalanBuyuk: 'Unutma: kalan her zaman bölenden küçük olmalı.',
    sifirUnutma: 'İndirdiğin sayının içinde bölen yoksa bölüme 0 yazmalısın.',
    terim: 'Bölünen: paylaştırılan sayı. Bölen: kaça bölündüğü. Bölüm: her birine düşen. Kalan: artan.',
    islem: 'Çarpma ve çıkarmayı dikkatlice tekrar yap.',
    tahmin: 'Bölenin katlarına bak: sayıyı geçmeyen en yakın kat hangisi?',
    basamak: 'Bölünenin ilk rakam(lar)ını bölenle karşılaştır.',
    carpma: 'Bölünen = Bölen × Bölüm + Kalan. Çarpma ile bölme birbirinin tersidir.',
    sifirSay: 'Bölende kaç sıfır varsa bölünenin sonundan o kadar sıfır sil.',
    yuvarlama: 'Birler basamağı (ya da onlar basamağı) 5 ve üzeriyse yukarı, değilse aşağı yuvarlanır.',
    islemSecimi: 'Problemi dikkatlice oku: eşit paylaştırma ya da gruplama varsa bölme yaparız.',
    kalanYorum: 'Kalanı düşün: artan ürünler için bir kutu daha gerekir mi, yoksa artan para yetmez mi?'
  };

  // ---- uzun bölme adımları ----
  function divSteps(n, d) {
    var s = String(n), steps = [], i = 0, cur = +s[0];
    while (cur < d && i < s.length - 1) { i++; cur = cur * 10 + (+s[i]); }
    while (true) {
      var q = Math.floor(cur / d), p = q * d;
      steps.push({ part: cur, end: i, q: q, prod: p, rem: cur - p });
      if (i >= s.length - 1) break;
      i++; cur = (cur - p) * 10 + (+s[i]);
    }
    return steps;
  }

  // ---- soru kurucu ----
  function Q(type, text, op, ans, wrongs, o) {
    o = o || {};
    var seen = {}, ch = [{ v: String(ans), ok: true, tag: '' }];
    seen[String(ans)] = 1;
    for (var i = 0; i < wrongs.length; i++) {
      var w = wrongs[i];
      if (w.v === null || w.v === undefined || (typeof w.v === 'number' && (w.v < 0 || isNaN(w.v)))) continue;
      var sv = String(w.v); if (seen[sv]) continue;
      seen[sv] = 1; ch.push({ v: sv, ok: false, tag: w.tag || 'islem' });
    }
    var n = o.n || 4;
    if (typeof ans === 'number') {
      for (var k = 1; ch.length < n && k < 60; k++) {
        var c = ans + (k % 2 ? 1 : -1) * Math.ceil(k / 2);
        if (c < 0 || seen[String(c)]) continue;
        seen[String(c)] = 1; ch.push({ v: String(c), ok: false, tag: o.fillTag || 'islem' });
      }
    }
    ch = ch.slice(0, n);
    return { type: type, text: text, op: op, choices: o.keep ? ch : shuffle(ch), ex: o.ex || '', div: o.div || null };
  }
  function exDiv(n, d) {
    var q = Math.floor(n / d), r = n % d;
    return n + ' ÷ ' + d + ' = ' + q + ', kalan ' + r + '. Sağlama: ' + q + ' × ' + d + (r ? ' + ' + r : '') + ' = ' + n + '.';
  }

  var F = [
    { a: 'kurabiye', k: 'tabağa', l: 'tabakta' }, { a: 'kek', k: 'kutuya', l: 'kutuda' },
    { a: 'çikolata', k: 'pakete', l: 'pakette' }, { a: 'makaron', k: 'kutuya', l: 'kutuda' },
    { a: 'çörek', k: 'tepsiye', l: 'tepside' }, { a: 'lokum', k: 'kâseye', l: 'kâsede' }
  ];
  var ADLAR = ['Pastacı Ayşe', 'Pastacı Mert', 'Şef Elif', 'Usta Can', 'Pastacı Zehra', 'Şef Ömer', 'Usta Defne', 'Pastacı Emir'];

  function g_kucuk() {
    var d = ri(2, 9), q = ri(2, 9), r = Math.random() < 0.6 ? 0 : ri(1, d - 1), n = q * d + r;
    return Q('kucuk', '<b>' + n + ' ÷ ' + d + '</b> işleminde bölüm kaçtır?', n + ' ÷ ' + d + ' = ?', q,
      [{ v: q + 1, tag: 'islem' }, { v: q - 1, tag: r ? 'kalanBuyuk' : 'islem' }], { ex: exDiv(n, d), div: [n, d] });
  }
  function g_paylastir() {
    var f = pick(F), k = ri(3, 9), q = ri(3, 12), r = ri(0, k - 1), n = q * k + r;
    var L = function (a, b) { return a + ' ' + f.a + ' olur, ' + (b ? b + ' ' + f.a + ' artar' : 'hiç artmaz'); };
    var w = [{ v: L(q - 1, r + k), tag: 'kalanBuyuk' }, { v: L(q + 1, r), tag: 'islem' }];
    w.push(r ? { v: L(q, 0), tag: 'islem' } : { v: L(q, 1), tag: 'islem' });
    w.push({ v: L(q, (r + 1) % k), tag: 'islem' }, { v: L(q + 2, r), tag: 'islem' });
    return Q('paylastir', n + ' ' + f.a + ' ' + k + ' ' + f.k + ' eşit olarak paylaştırılıyor. Her ' + f.l + ' kaç ' + f.a + ' olur, kaç ' + f.a + ' artar?',
      n + ' ÷ ' + k + ' = ?', L(q, r), w, { ex: k + ' × ' + q + ' = ' + (k * q) + ', ' + n + ' − ' + (k * q) + ' = ' + r + '. Her ' + f.l + ' ' + q + ' ' + f.a + ' olur, ' + (r ? r + ' ' + f.a + ' artar.' : 'hiç ' + f.a + ' artmaz.'), div: [n, k] });
  }
  function g_terim() {
    var d = ri(3, 9), q = ri(12, 99), r = ri(1, d - 1), n = q * d + r;
    var which = pick(['bölünen', 'bölen', 'bölüm', 'kalan']);
    var map = { 'bölünen': n, 'bölen': d, 'bölüm': q, 'kalan': r };
    var ch = shuffle([n, d, q, r]).map(function (v) { return { v: String(v), ok: v === map[which], tag: 'terim' }; });
    return { type: 'terim', text: '<b>' + n + ' ÷ ' + d + '</b> işleminde bölüm ' + q + ' ve kalan ' + r + ' olarak bulunmuştur. Bu işlemde <b>' + which + '</b> hangisidir?',
      op: null, choices: ch, ex: 'Bölünen ' + n + ', bölen ' + d + ', bölüm ' + q + ', kalan ' + r + '.', div: [n, d] };
  }
  function g_kalanKural() {
    var d = ri(4, 12);
    if (Math.random() < 0.5)
      return Q('kalanKural', 'Bölen <b>' + d + '</b> olan bir bölme işleminde kalan <b>en çok</b> kaç olabilir?', null, d - 1,
        [{ v: d, tag: 'kalanBuyuk' }, { v: d + 1, tag: 'kalanBuyuk' }, { v: d - 2, tag: 'islem' }], { ex: 'Kalan her zaman bölenden küçüktür. ' + d + ' bölende kalan en çok ' + (d - 1) + ' olabilir.' });
    var bad = d + ri(0, 3), a = ri(1, d - 2);
    return Q('kalanKural', 'Bölen <b>' + d + '</b> olan bir bölme işleminde aşağıdakilerden hangisi kalan <b>olamaz</b>?', null, bad,
      [{ v: 0, tag: 'kalanBuyuk' }, { v: a, tag: 'kalanBuyuk' }, { v: d - 1, tag: 'kalanBuyuk' }], { ex: 'Kalan < Bölen olmalı. ' + bad + ' sayısı ' + d + ' sayısından küçük olmadığı için kalan olamaz.' });
  }
  function nq_b3_1() {
    var d, q, r, n;
    do { d = ri(2, 9); q = ri(Math.ceil(100 / d), Math.floor(999 / d)); r = Math.random() < 0.4 ? 0 : ri(1, d - 1); n = q * d + r; }
    while (n > 999 || n < 100 || /0/.test(String(q)) || q < 12);
    return { n: n, d: d, q: q, r: r };
  }
  function nq_sifir() {
    var d, q, r, n;
    do {
      d = ri(2, 9);
      if (Math.random() < 0.65) { var a = ri(1, 4), b = ri(1, 9); q = Math.random() < 0.5 ? a * 100 + b : a * 100 + b * 10; }
      else q = ri(1, 9) * 10;
      r = Math.random() < 0.5 ? 0 : ri(1, d - 1); n = q * d + r;
    } while (n < 100 || n > 999);
    return { n: n, d: d, q: q, r: r };
  }
  function nq_b3_2() {
    var d, q, r, n;
    do { d = ri(11, 99); q = ri(2, 89); r = Math.random() < 0.35 ? 0 : ri(1, d - 1); n = q * d + r; } while (n < 100 || n > 999);
    return { n: n, d: d, q: q, r: r };
  }
  function divQ(type, x, askKalan, extraW) {
    var n = x.n, d = x.d, q = x.q, r = x.r;
    if (askKalan)
      return Q(type, '<b>' + n + ' ÷ ' + d + '</b> işleminde kalan kaçtır?', n + ' ÷ ' + d + ' → kalan = ?', r,
        [{ v: r + d, tag: 'kalanBuyuk' }, { v: d, tag: 'kalanBuyuk' }, { v: r ? r - 1 : r + 1, tag: 'islem' }], { ex: exDiv(n, d), div: [n, d] });
    return Q(type, '<b>' + n + ' ÷ ' + d + '</b> işleminde bölüm kaçtır?', n + ' ÷ ' + d + ' = ?', q,
      (extraW || []).concat([{ v: q + 1, tag: type === 'b3_2' ? 'tahmin' : 'islem' }, { v: q - 1, tag: type === 'b3_2' ? 'tahmin' : 'kalanBuyuk' }, { v: q + 10, tag: 'islem' }]),
      { ex: exDiv(n, d), div: [n, d] });
  }
  function g_b3_1() { return divQ('b3_1', nq_b3_1(), Math.random() < 0.3); }
  function g_b3_2() { return divQ('b3_2', nq_b3_2(), Math.random() < 0.25); }
  function g_sifir() {
    var x = nq_sifir(), noZero = Number(String(x.q).replace(/0/g, ''));
    return divQ('sifir', x, false, [{ v: noZero, tag: 'sifirUnutma' }]);
  }
  function g_hataAvcisi() {
    var useZero = Math.random() < 0.5, x = useZero ? nq_sifir() : nq_b3_1(), kind = pick(['dogru', 'dogru', useZero ? 'sifir' : 'islem', 'kalan']);
    var sq = x.q, sr = x.r, tag = '';
    if (kind === 'sifir') { sq = Number(String(x.q).replace(/0/g, '')); tag = 'sifirUnutma'; }
    if (kind === 'kalan') { sq = x.q - 1; sr = x.r + x.d; tag = 'kalanBuyuk'; }
    if (kind === 'islem') { sq = x.q + pick([1, -1, 10]); tag = 'islem'; }
    var ok = kind === 'dogru';
    var why = ok ? 'Çözüm doğru. ' + exDiv(x.n, x.d) : (kind === 'sifir' ? 'Bölüme 0 yazmayı unutmuş! ' : kind === 'kalan' ? 'Kalan (' + sr + ') bölenden (' + x.d + ') küçük değil! ' : 'Hesap hatası var. ') + 'Doğrusu: ' + exDiv(x.n, x.d);
    return {
      type: 'hataAvcisi', text: pick(ADLAR) + ' bu işlemi şöyle çözmüş: <b>' + x.n + ' ÷ ' + x.d + ' = ' + sq + '</b>, kalan <b>' + sr + '</b>. Çözüm doğru mu?',
      op: x.n + ' ÷ ' + x.d + ' = ' + sq + ' (kalan ' + sr + ')', choices: [{ v: 'Doğru ✓', ok: ok, tag: tag }, { v: 'Yanlış ✗', ok: !ok, tag: 'islem' }],
      ex: why, div: [x.n, x.d]
    };
  }
  function basamakCevap(n, d) {
    var s = String(n), k = dlen(d), head = Number(s.slice(0, k));
    return { ans: head >= d ? s.length - k + 1 : s.length - k, head: head, k: k };
  }
  function g_basamak() {
    var d, n;
    if (Math.random() < 0.5) {
      d = ri(2, 9); var f = Math.max(1, Math.min(9, d + ri(-1, 1)));
      n = f * 100 + ri(0, 99);
    } else {
      d = ri(12, 98); var h = Math.max(10, Math.min(99, d + ri(-6, 6)));
      n = h * 10 + ri(0, 9);
    }
    var b = basamakCevap(n, d), ans = b.ans + ' basamaklı';
    var ch = [1, 2, 3].map(function (x) { return { v: x + ' basamaklı', ok: x + ' basamaklı' === ans, tag: 'basamak' }; });
    var ex = (b.k === 1 ? 'İlk rakam (' : 'İlk iki rakam (') + b.head + ') bölenden (' + d + ') ' + (b.head >= d ? 'küçük olmadığı' : 'küçük olduğu') + ' için bölüm ' + ans + 'dır. (' + n + ' ÷ ' + d + ' = ' + Math.floor(n / d) + ')';
    return { type: 'basamak', text: 'İşlem yapmadan bul: <b>' + n + ' ÷ ' + d + '</b> işleminde bölüm kaç basamaklıdır?', op: n + ' ÷ ' + d + ' → bölüm kaç basamaklı?', choices: ch, ex: ex, div: [n, d] };
  }

  // ---- örnek testlerden esinlenen soru türleri ----
  function kalansiz(nq, lo, hi) { lo = lo || 100; hi = hi || 999; var x, n, t = 0; do { x = nq(); n = x.q * x.d; t++; } while ((n < lo || n > hi) && t < 500); return { n: n, d: x.d, q: x.q, r: 0 }; }
  function bkQ(type, x) {
    var q = x.q, r = x.r, d = x.d, n = x.n, L = function (a, b) { return 'Bölüm ' + a + ', kalan ' + b; };
    var w = [];
    if (/0/.test(String(q))) w.push({ v: L(Number(String(q).replace(/0/g, '')), r), tag: 'sifirUnutma' });
    if (q > 1) w.push({ v: L(q - 1, r + d), tag: 'kalanBuyuk' });
    w.push({ v: L(q + 1, r), tag: 'islem' }, { v: L(q, r + 1), tag: 'islem' });
    if (r > 0) w.push({ v: L(q, r - 1), tag: 'islem' });
    return Q(type, '<b>' + n + ' ÷ ' + d + '</b> işleminde bölüm ve kalan hangi seçenekte doğru verilmiştir?', n + ' ÷ ' + d + ' = ?', L(q, r), w, { ex: exDiv(n, d), div: [n, d] });
  }
  function yanlisQ(type, nq, lo, hi) {
    var items = [], seen = {}, t = 0;
    while (items.length < 4 && t++ < 200) { var x = kalansiz(nq, lo, hi); if (seen[x.n + '/' + x.d]) continue; seen[x.n + '/' + x.d] = 1; items.push(x); }
    var wi = ri(0, 3), bad = items[wi], shown, tag = 'islem';
    if (/0/.test(String(bad.q)) && Math.random() < 0.7) { shown = Number(String(bad.q).replace(/0/g, '')); tag = 'sifirUnutma'; } else shown = bad.q + pick([1, -1]);
    var ch = items.map(function (x, i) { return { v: x.n + ' ÷ ' + x.d + ' = ' + (i === wi ? shown : x.q), ok: i === wi, tag: tag }; });
    return { type: type, text: 'Aşağıdaki bölme işlemlerinden hangisi <b>yanlıştır</b>?', op: null, choices: ch,
      ex: 'Yanlış olan: ' + bad.n + ' ÷ ' + bad.d + ' = ' + shown + ', kalan 0' + '. Doğrusu: ' + bad.n + ' ÷ ' + bad.d + ' = ' + bad.q + ', kalan 0' + '. Sağlama: ' + bad.q + ' × ' + bad.d + ' = ' + bad.n + '.', div: [bad.n, bad.d] };
  }
  function g_esitsizlik() {
    var x = kalansiz(nq_b3_2), n = x.n, d = x.d, q = x.q;
    if (Math.random() < 0.5)
      return Q('esitsizlik', '<b>A &lt; ' + n + ' ÷ ' + d + '</b> eşitsizliğini sağlayan en büyük A doğal sayısı kaçtır?', null, q - 1,
        [{ v: q, tag: 'islem' }, { v: q - 2, tag: 'islem' }, { v: q + 1, tag: 'islem' }], { ex: n + ' ÷ ' + d + ' = ' + q + '. A bu sayıdan küçük olmalı; en büyük A = ' + (q - 1) + '.', div: [n, d] });
    return Q('esitsizlik', '<b>' + n + ' ÷ ' + d + ' &lt; B</b> eşitsizliğini sağlayan en küçük B doğal sayısı kaçtır?', null, q + 1,
      [{ v: q, tag: 'islem' }, { v: q + 2, tag: 'islem' }, { v: q - 1, tag: 'islem' }], { ex: n + ' ÷ ' + d + ' = ' + q + '. B bu sayıdan büyük olmalı; en küçük B = ' + (q + 1) + '.', div: [n, d] });
  }
  function enCokQ(type, d, q) {
    var p = d * q;
    if (Math.random() < 0.6)
      return Q(type, 'Bölen <b>' + d + '</b> ve bölüm <b>' + q + '</b> olan bir bölme işleminde bölünen <b>en çok</b> kaç olabilir?', null, p + d - 1,
        [{ v: p + d, tag: 'kalanBuyuk' }, { v: p, tag: 'islem' }, { v: p + d - 2, tag: 'kalanBuyuk' }],
        { ex: 'Kalan en çok ' + (d - 1) + ' olabilir. Bölünen = Bölen × Bölüm + Kalan = ' + d + ' × ' + q + ' + ' + (d - 1) + ' = ' + (p + d - 1) + '.' });
    return Q(type, 'Bölen <b>' + d + '</b> ve bölüm <b>' + q + '</b> olan bir bölme işleminde bölünen <b>en az</b> kaç olabilir?', null, p,
      [{ v: p + d - 1, tag: 'islem' }, { v: p - 1, tag: 'islem' }, { v: p + 1, tag: 'islem' }],
      { ex: 'Kalan en az 0 olabilir. Bölünen = ' + d + ' × ' + q + ' + 0 = ' + p + '.' });
  }
  var SAYILAR = [['Üç basamaklı en büyük sayı', 999], ['Üç basamaklı en küçük sayı', 100], ['Rakamları birbirinden farklı üç basamaklı en büyük sayı', 987],
    ['Üç basamaklı en büyük çift sayı', 998], ['Rakamları birbirinden farklı üç basamaklı en küçük sayı', 102]];
  function g_sayiBul() {
    var s = pick(SAYILAR), n = s[1], d = ri(2, 9), q = Math.floor(n / d), r = n % d;
    return Q('sayiBul', s[0] + ' <b>' + d + '</b> sayısına bölünürse bölüm kaç olur?', null, q,
      [{ v: q + 1, tag: 'islem' }, { v: q - 1, tag: 'islem' }, { v: q + 10, tag: 'islem' }, { v: r, tag: 'terim' }],
      { ex: s[0] + ': ' + n + '. ' + exDiv(n, d), div: [n, d] });
  }
  function g_basNeden() {
    var d, n;
    if (Math.random() < 0.6) { d = ri(2, 9); n = Math.max(1, Math.min(9, d + ri(-1, 1))) * 100 + ri(0, 99); }
    else { d = ri(12, 98); n = Math.max(10, Math.min(99, d + ri(-5, 5))) * 10 + ri(0, 9); }
    var b = basamakCevap(n, d), sg = b.head > d ? '>' : b.head === d ? '=' : '<', wsg = sg === '<' ? '>' : '<';
    var other = b.ans === 3 ? 2 : b.ans === 1 ? 2 : (b.k === 1 ? 3 : 1);
    var L = function (a, s) { return a + ' basamaklı, çünkü ' + b.head + ' ' + s + ' ' + d; };
    return Q('basNeden', '<b>' + n + ' ÷ ' + d + '</b> işleminde bölüm kaç basamaklıdır? Nedeniyle birlikte doğru seçeneği bul.', null, L(b.ans, sg),
      [{ v: L(other, sg), tag: 'basamak' }, { v: L(b.ans, wsg), tag: 'basamak' }, { v: L(other, wsg), tag: 'basamak' }],
      { ex: (b.k === 1 ? 'İlk rakam (' : 'İlk iki rakam (') + b.head + ') bölenle (' + d + ') karşılaştırılır: ' + b.head + ' ' + sg + ' ' + d + '. Bölüm ' + b.ans + ' basamaklıdır.', div: [n, d] });
  }
  function g_basBul() {
    if (Math.random() < 0.55) {
      var d = ri(3, 9);
      if (Math.random() < 0.5)
        return Q('basBul', 'Bölen <b>' + d + '</b> olan bir bölme işleminde bölüm <b>3 basamaklıdır</b>. Üç basamaklı bölünen en az kaç olabilir?', null, d * 100,
          [{ v: 100, tag: 'basamak' }, { v: d * 100 - 1, tag: 'basamak' }, { v: (d + 1) * 100, tag: 'basamak' }],
          { ex: 'Bölümün 3 basamaklı olması için bölünenin ilk rakamı en az ' + d + ' olmalı. En küçük sayı: ' + (d * 100) + '.' });
      return Q('basBul', 'Bölen <b>' + d + '</b> olan bir bölme işleminde bölüm <b>2 basamaklıdır</b>. Üç basamaklı bölünen en çok kaç olabilir?', null, d * 100 - 1,
        [{ v: d * 100, tag: 'basamak' }, { v: 999, tag: 'basamak' }, { v: (d - 1) * 100, tag: 'basamak' }],
        { ex: 'Bölümün 2 basamaklı olması için bölünenin ilk rakamı ' + d + ' sayısından küçük olmalı. En büyük sayı: ' + (d * 100 - 1) + '.' });
    }
    var e = ri(12, 89);
    if (Math.random() < 0.5)
      return Q('basBul', 'Bölen <b>' + e + '</b> olan bir bölme işleminde bölüm <b>2 basamaklıdır</b>. Üç basamaklı bölünen en az kaç olabilir?', null, e * 10,
        [{ v: 100, tag: 'basamak' }, { v: e * 10 - 1, tag: 'basamak' }, { v: e * 10 + e, tag: 'basamak' }],
        { ex: 'Bölünenin ilk iki rakamı en az ' + e + ' olmalı. En küçük sayı: ' + (e * 10) + '.' });
    return Q('basBul', 'Bölen <b>' + e + '</b> olan bir bölme işleminde bölüm <b>1 basamaklıdır</b>. Üç basamaklı bölünen en çok kaç olabilir?', null, e * 10 - 1,
      [{ v: e * 10, tag: 'basamak' }, { v: 999, tag: 'basamak' }, { v: e * 9, tag: 'basamak' }],
      { ex: 'Bölünenin ilk iki rakamı ' + e + ' sayısından küçük olmalı. En büyük sayı: ' + (e * 10 - 1) + '.' });
  }

  // =============== 2. ve 3. HAFTA ===============
  function fmt(n) { var s = String(n); return s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s; }
  function nq_b4_1() {
    var d, q, r, n;
    do { d = ri(2, 9); q = ri(Math.ceil(1000 / d), Math.floor(9999 / d)); r = Math.random() < 0.4 ? 0 : ri(1, d - 1); n = q * d + r; }
    while (n > 9999 || n < 1000 || /0/.test(String(q)));
    return { n: n, d: d, q: q, r: r };
  }
  function nq_s4() {
    var d, q, r, n;
    do { d = ri(2, 9); q = ri(Math.ceil(1000 / d), Math.floor(9999 / d)); r = Math.random() < 0.5 ? 0 : ri(1, d - 1); n = q * d + r; }
    while (n > 9999 || n < 1000 || !/0/.test(String(q).slice(1)));
    return { n: n, d: d, q: q, r: r };
  }
  function hataQ(type, zeroFn, normFn) {
    var useZero = Math.random() < 0.5, x = useZero ? zeroFn() : normFn(), kind = pick(['dogru', 'dogru', useZero ? 'sifir' : 'islem', 'kalan']);
    var sq = x.q, sr = x.r, tag = '';
    if (kind === 'sifir') { sq = Number(String(x.q).replace(/0/g, '')); tag = 'sifirUnutma'; }
    if (kind === 'kalan') { sq = x.q - 1; sr = x.r + x.d; tag = 'kalanBuyuk'; }
    if (kind === 'islem') { sq = x.q + pick([1, -1, 10]); tag = 'islem'; }
    var ok = kind === 'dogru';
    var why = ok ? 'Çözüm doğru. ' + exDiv(x.n, x.d) : (kind === 'sifir' ? 'Bölüme 0 yazmayı unutmuş! ' : kind === 'kalan' ? 'Kalan (' + sr + ') bölenden (' + x.d + ') küçük değil! ' : 'Hesap hatası var. ') + 'Doğrusu: ' + exDiv(x.n, x.d);
    return { type: type, text: pick(ADLAR) + ' bu işlemi şöyle çözmüş: <b>' + x.n + ' ÷ ' + x.d + ' = ' + sq + '</b>, kalan <b>' + sr + '</b>. Çözüm doğru mu?',
      op: x.n + ' ÷ ' + x.d + ' = ' + sq + ' (kalan ' + sr + ')', choices: [{ v: 'Doğru ✓', ok: ok, tag: tag }, { v: 'Yanlış ✗', ok: !ok, tag: 'islem' }], ex: why, div: [x.n, x.d] };
  }
  // --- Ders 6: çarpma–bölme ilişkisi ---
  function g_carpan() {
    var x = kalansiz(nq_b3_2), left = Math.random() < 0.5;
    var eq = left ? x.d + ' × A = ' + x.n : 'A × ' + x.d + ' = ' + x.n;
    return Q('carpan', '<b>' + eq + '</b> olduğuna göre A kaçtır?', eq.replace('A', '?'), x.q,
      [{ v: x.q + 1, tag: 'islem' }, { v: x.q - 1, tag: 'islem' }, { v: x.n - x.d, tag: 'carpma' }],
      { ex: 'A = ' + x.n + ' ÷ ' + x.d + ' = ' + x.q + ', kalan 0' + '. Kontrol: ' + x.d + ' × ' + x.q + ' = ' + x.n + '.', div: [x.n, x.d] });
  }
  function g_saglama() {
    var x; do { x = nq_b3_1(); } while (x.r === 0);
    var L = [x.q + ' × ' + x.d + ' + ' + x.r, x.q + ' × ' + x.r + ' + ' + x.d, x.q + ' × ' + x.d + ' − ' + x.r, x.d + ' × ' + x.r + ' + ' + x.q];
    return Q('saglama', '<b>' + x.n + ' ÷ ' + x.d + '</b> işleminde bölüm ' + x.q + ' ve kalan ' + x.r + ' bulundu. Bu işlemin sağlaması için hangi işlem yapılır?', null, L[0],
      [{ v: L[1], tag: 'terim' }, { v: L[2], tag: 'carpma' }, { v: L[3], tag: 'terim' }],
      { ex: 'Bölünen = Bölen × Bölüm + Kalan. ' + x.q + ' × ' + x.d + ' + ' + x.r + ' = ' + x.n + '.', div: [x.n, x.d] });
  }
  function g_bolunenBul() {
    var d = Math.random() < 0.5 ? ri(3, 9) : ri(11, 30), q = ri(12, 60), r = ri(1, d - 1), n = d * q + r;
    return Q('bolunenBul', 'Bölen <b>' + d + '</b>, bölüm <b>' + q + '</b> ve kalan <b>' + r + '</b> olan bir bölme işleminde bölünen kaçtır?', null, n,
      [{ v: d * q, tag: 'carpma' }, { v: d * q - r, tag: 'carpma' }, { v: n + d, tag: 'islem' }],
      { ex: 'Bölünen = Bölen × Bölüm + Kalan = ' + d + ' × ' + q + ' + ' + r + ' = ' + n + '.', div: [n, d] });
  }
  function g_bolenBul() {
    var d, q, r, n; do { d = ri(11, 40); q = ri(12, 39); r = ri(1, d - 1); n = d * q + r; } while (n > 999);
    return Q('bolenBul', 'Bir bölme işleminde bölünen <b>' + n + '</b>, bölüm <b>' + q + '</b> ve kalan <b>' + r + '</b> ise bölen kaçtır?', null, d,
      [{ v: d + 1, tag: 'islem' }, { v: d - 1, tag: 'islem' }, { v: q, tag: 'terim' }],
      { ex: 'Önce kalanı çıkarırız: ' + n + ' − ' + r + ' = ' + (n - r) + '. Sonra bölüme böleriz: ' + (n - r) + ' ÷ ' + q + ' = ' + d + '.', div: [n - r, q] });
  }
  function g_esitlik() {
    var x, f, t = 0; do { x = kalansiz(nq_b3_2); f = pick([2, 3, 4, 5]); t++; } while ((x.q % f !== 0 || x.q / f < 2) && t < 300);
    var c = x.q / f;
    return Q('esitlik', '<b>' + x.n + ' ÷ ' + x.d + ' = ' + f + ' × C</b> eşitliğinde C yerine hangi sayı gelmelidir?', null, c,
      [{ v: x.q, tag: 'carpma' }, { v: c + 1, tag: 'islem' }, { v: c - 1, tag: 'islem' }],
      { ex: x.n + ' ÷ ' + x.d + ' = ' + x.q + ', kalan 0' + '. ' + f + ' × C = ' + x.q + ' olduğundan C = ' + x.q + ' ÷ ' + f + ' = ' + c + ', kalan 0' + '.', div: [x.n, x.d] });
  }
  // --- Ders 7–8: 4 basamaklı ÷ 1 basamaklı ---
  function g_basamak4() {
    var d = ri(2, 9), f = Math.max(1, Math.min(9, d + ri(-1, 1))), n = f * 1000 + ri(0, 999), b = basamakCevap(n, d), ans = b.ans + ' basamaklı';
    var ch = [2, 3, 4].map(function (x) { return { v: x + ' basamaklı', ok: x + ' basamaklı' === ans, tag: 'basamak' }; });
    return { type: 'basamak4', text: 'İşlem yapmadan bul: <b>' + n + ' ÷ ' + d + '</b> işleminde bölüm kaç basamaklıdır?', op: n + ' ÷ ' + d + ' → bölüm kaç basamaklı?', choices: ch,
      ex: 'İlk rakam (' + b.head + ') bölenden (' + d + ') ' + (b.head >= d ? 'küçük olmadığı' : 'küçük olduğu') + ' için bölüm ' + ans + 'dır. (' + n + ' ÷ ' + d + ' = ' + Math.floor(n / d) + ')', div: [n, d] };
  }
  // --- Ders 9: 10, 100, 1000 ile zihinden bölme ---
  function fmtQ(q) { q.choices.forEach(function (c) { if (/^\d+$/.test(c.v)) c.v = fmt(+c.v); }); return q; }
  function g_zihin() {
    var k = ri(1, 99), n = k * 1000, dv = pick([10, 100, 1000]), ans = n / dv;
    var w = dv === 10 ? [n / 100, n / 1000, n] : dv === 100 ? [n / 1000, n / 10, n / 10000 >= 1 && n % 10000 === 0 ? n / 10000 : ans * 100] : [n / 100, n / 10, k * 100];
    return fmtQ(Q('zihin', '<b>' + fmt(n) + ' ÷ ' + fmt(dv) + '</b> işleminin sonucu kaçtır?', fmt(n) + ' ÷ ' + fmt(dv) + ' = ?', ans,
      w.map(function (v) { return { v: v, tag: 'sifirSay' }; }),
      { ex: 'Bölenin sonunda ' + (String(dv).length - 1) + ' sıfır var. Bölünenin sonundan da ' + (String(dv).length - 1) + ' sıfır sileriz: ' + fmt(n) + ' ÷ ' + fmt(dv) + ' = ' + fmt(ans) + ', kalan 0' + '.' }));
  }
  function g_zihinEksik() {
    var k = ri(2, 99), n = k * 1000, dv = pick([10, 100, 1000]), res = n / dv;
    return fmtQ(Q('zihinEksik', '<b>? ÷ ' + fmt(dv) + ' = ' + fmt(res) + '</b> işleminde ? yerine hangi sayı gelmelidir?', '? ÷ ' + fmt(dv) + ' = ' + fmt(res), n,
      [{ v: n / 10, tag: 'sifirSay' }, { v: n * 10, tag: 'sifirSay' }, { v: res, tag: 'carpma' }],
      { ex: 'Bölüneni bulmak için çarparız: ' + fmt(res) + ' × ' + fmt(dv) + ' = ' + fmt(n) + '.' }));
  }
  function g_zihinYanlis() {
    var items = [], used = {};
    while (items.length < 4) { var k = ri(2, 99), dv = pick([10, 100, 1000]); if (used[k + '/' + dv]) continue; used[k + '/' + dv] = 1; items.push({ n: k * 1000, dv: dv, a: k * 1000 / dv }); }
    var wi = ri(0, 3), bad = items[wi], shown = pick([bad.a * 10, bad.a / 10 >= 1 && bad.a % 10 === 0 ? bad.a / 10 : bad.a * 10]);
    return { type: 'zihinYanlis', text: 'Aşağıdaki bölme işlemlerinden hangisi <b>yanlıştır</b>?', op: null,
      choices: items.map(function (x, i) { return { v: fmt(x.n) + ' ÷ ' + fmt(x.dv) + ' = ' + fmt(i === wi ? shown : x.a), ok: i === wi, tag: 'sifirSay' }; }),
      ex: 'Yanlış olan: ' + fmt(bad.n) + ' ÷ ' + fmt(bad.dv) + ' = ' + fmt(shown) + '. Doğrusu: ' + fmt(bad.a) + '.' };
  }
  function g_paketle() {
    var it = pick(ITEMS), dv = pick([10, 100, 1000]), k = ri(2, 99), n = k * 1000;
    return fmtQ(Q('paketle', 'Pastanede ' + fmt(n) + ' ' + it.a + ' var. Her pakete ' + fmt(dv) + ' ' + it.a + ' konursa kaç paket dolar?', null, n / dv,
      [{ v: n / dv * 100, tag: 'sifirSay' }, { v: n / dv * 10, tag: 'sifirSay' }, { v: n - dv, tag: 'islemSecimi' }],
      { ex: fmt(n) + ' ÷ ' + fmt(dv) + ' = ' + fmt(n / dv) + ' paket.' }));
  }
  // --- Ders 10: tahmin ---
  function rnd(n, to) { return Math.round(n / to) * to; }
  function g_yuvarla() {
    var to = Math.random() < 0.5 ? 10 : 100, n = to === 10 ? ri(11, 99) * (Math.random() < 0.5 ? 1 : 1) : ri(101, 989);
    if (n % to === 0) n += 3;
    var ans = rnd(n, to), other = ans === Math.floor(n / to) * to ? ans + to : ans - to;
    return Q('yuvarla', '<b>' + n + '</b> sayısı en yakın ' + (to === 10 ? 'onluğa' : 'yüzlüğe') + ' yuvarlanırsa kaç olur?', n + ' ≈ ?', ans,
      [{ v: other, tag: 'yuvarlama' }, { v: rnd(n, to === 10 ? 100 : 10), tag: 'yuvarlama' }, { v: n, tag: 'yuvarlama' }],
      { ex: n + ' sayısı ' + Math.floor(n / to) * to + ' ile ' + (Math.floor(n / to) * to + to) + ' arasındadır ve ' + ans + ' sayısına daha yakındır.' });
  }
  function tahminSet() {
    for (var t = 0; t < 500; t++) {
      if (Math.random() < 0.4) {
        var d1 = ri(2, 9), R1 = pick([200, 300, 400, 500, 600, 700, 800, 900]); if (R1 % d1) continue;
        var n1 = R1 + ri(-40, 40); if (rnd(n1, 100) !== R1) continue;
        return { n: n1, d: d1, R: R1, D: d1, g: R1 / d1, tek: true };
      }
      var D = ri(1, 9) * 10, g = ri(2, 40), R = D * g; if (R % 100 || R < 100 || R > 900) continue;
      var n = R + ri(-45, 45), d = D + ri(-4, 4); if (d < 11 || rnd(n, 100) !== R || rnd(d, 10) !== D || n < 100) continue;
      return { n: n, d: d, R: R, D: D, g: g };
    }
    return { n: 618, d: 3, R: 600, D: 3, g: 200, tek: true };
  }
  function tahminEx(s) { return s.n + ' ≈ ' + s.R + (s.tek ? '' : ', ' + s.d + ' ≈ ' + s.D) + '. Tahmin: ' + s.R + ' ÷ ' + s.D + ' = ' + s.g + '. Gerçek sonuç: ' + s.n + ' ÷ ' + s.d + ' = ' + Math.floor(s.n / s.d) + ', kalan ' + s.n % s.d + '.'; }
  function g_tahmin() {
    var s = tahminSet(), real = Math.floor(s.n / s.d);
    return Q('tahmin', '<b>' + s.n + ' ÷ ' + s.d + '</b> işleminde bölüneni en yakın yüzlüğe' + (s.tek ? '' : ', böleni en yakın onluğa') + ' yuvarlayarak sonucu tahmin edin. Tahmin kaçtır?', null, s.g,
      [{ v: real, tag: 'yuvarlama' }, { v: s.g * 10, tag: 'sifirSay' }, { v: s.g + (s.tek ? 100 : 10), tag: 'yuvarlama' }],
      { ex: tahminEx(s), div: [s.n, s.d] });
  }
  function g_tahminFark() {
    var s, real, t = 0; do { s = tahminSet(); real = Math.floor(s.n / s.d); t++; } while (real === s.g && t < 100);
    var f = Math.abs(s.g - real);
    return Q('tahminFark', '<b>' + s.n + ' ÷ ' + s.d + '</b> işleminde bölüneni en yakın yüzlüğe' + (s.tek ? '' : ', böleni en yakın onluğa') + ' yuvarlayarak tahmin yapılıyor. Tahmin ile gerçek bölüm arasındaki fark kaçtır?', null, f,
      [{ v: f + 1, tag: 'islem' }, { v: s.g, tag: 'yuvarlama' }, { v: real, tag: 'yuvarlama' }],
      { ex: tahminEx(s) + ' Fark: ' + Math.max(s.g, real) + ' − ' + Math.min(s.g, real) + ' = ' + f + '.', div: [s.n, s.d] });
  }
  // --- Ders 11–13: problemler ---
  var ITEMS = [{ a: 'kurabiye', acc: 'kurabiyeyi', pl: 'kurabiyeler', plAcc: 'kurabiyeleri' }, { a: 'kek', acc: 'keki', pl: 'kekler', plAcc: 'kekleri' },
    { a: 'çörek', acc: 'çöreği', pl: 'çörekler', plAcc: 'çörekleri' }, { a: 'makaron', acc: 'makaronu', pl: 'makaronlar', plAcc: 'makaronları' },
    { a: 'lokum', acc: 'lokumu', pl: 'lokumlar', plAcc: 'lokumları' }, { a: 'poğaça', acc: 'poğaçayı', pl: 'poğaçalar', plAcc: 'poğaçaları' }];
  var CONTS = [{ a: 'kutu', dat: 'kutuya', loc: 'kutuda', plDat: 'kutulara' }, { a: 'tabak', dat: 'tabağa', loc: 'tabakta', plDat: 'tabaklara' }, { a: 'paket', dat: 'pakete', loc: 'pakette', plDat: 'paketlere' }, { a: 'tepsi', dat: 'tepsiye', loc: 'tepside', plDat: 'tepsilere' }];
  function cap(s) { return s.charAt(0).toLocaleUpperCase('tr') + s.slice(1); }
  function stepOps(right, wrongs) { var ch = shuffle([right].concat(wrongs)); return { ch: ch, a: ch.indexOf(right) }; }
  function probQ(type, text, ans, wrongs, plan, steps, ex, div) {
    var q = Q(type, text, null, ans, wrongs, { ex: ex || plan.join(' · '), div: div });
    q.plan = plan; q.steps = steps; return q;
  }
  function g_prob1() {
    var ad = pick(ADLAR), it = pick(ITEMS), c = pick(CONTS), kind = ri(0, 5);
    var x = kind === 2 || kind === 3 || kind === 4 ? (function () { var y; do { y = pick([nq_b3_1, nq_b3_2])(); } while (y.r === 0); return y; })() : kalansiz(pick([nq_b3_1, nq_b3_2]));
    var n = x.n, d = x.d, q = x.q, r = x.r, op = n + ' ÷ ' + d, st = [Object.assign({ q: 'Hangi işlemi yapmalıyız?' }, stepOps(op, [n + ' × ' + d, n + ' − ' + d, n + ' + ' + d]))];
    var base = [n + ' ÷ ' + d + ' = ' + q + ', kalan ' + r];
    if (kind === 0) return probQ('prob1', ad + ' ' + n + ' ' + it.acc + ' ' + d + ' ' + c.dat + ' eşit olarak yerleştirdi. Her ' + c.loc + ' kaç ' + it.a + ' vardır?', q,
      [{ v: q + 1, tag: 'islem' }, { v: q - 1, tag: 'islem' }, { v: n - d, tag: 'islemSecimi' }], base, st, null, [n, d]);
    if (kind === 1) return probQ('prob1', 'Bir ' + c.dat + ' ' + d + ' ' + it.a + ' sığıyor. ' + n + ' ' + it.a + ' için kaç ' + c.a + ' gerekir?', q,
      [{ v: q + 1, tag: 'islem' }, { v: q - 1, tag: 'islem' }, { v: n - d, tag: 'islemSecimi' }], base, st, null, [n, d]);
    if (kind === 2) return probQ('prob1', n + ' ' + it.a + ' ' + d + ' ' + c.dat + ' eşit olarak dağıtılıyor. Dağıtımdan sonra kaç ' + it.a + ' artar?', r,
      [{ v: q, tag: 'terim' }, { v: r + 1, tag: 'islem' }, { v: r + d, tag: 'kalanBuyuk' }], base.concat(['Artan: kalan = ' + r]), st, null, [n, d]);
    if (kind === 3) return probQ('prob1', n + ' ' + it.a + ' ' + c.plDat + ' konacak. Bir ' + c.dat + ' en çok ' + d + ' ' + it.a + ' sığıyor. Bütün ' + it.plAcc + ' koymak için en az kaç ' + c.a + ' gerekir?', q + 1,
      [{ v: q, tag: 'kalanYorum' }, { v: q + 2, tag: 'islem' }, { v: r, tag: 'terim' }], base.concat(['Artan ' + r + ' ' + it.a + ' için 1 ' + c.a + ' daha: ' + q + ' + 1 = ' + (q + 1)]), st, null, [n, d]);
    if (kind === 4) return probQ('prob1', ad + ' ' + n + ' TL ile tanesi ' + d + ' TL olan pastalardan en çok kaç tane alabilir?', q,
      [{ v: q + 1, tag: 'kalanYorum' }, { v: r, tag: 'terim' }, { v: q - 1, tag: 'islem' }], base.concat(['Kalan ' + r + ' TL ile bir pasta daha alınamaz.']), st, null, [n, d]);
    return probQ('prob1', 'Bir pastane ' + d + ' günde toplam ' + n + ' ' + it.a + ' üretiyor. Her gün eşit sayıda ürettiğine göre bir günde kaç ' + it.a + ' üretir?', q,
      [{ v: q + 1, tag: 'islem' }, { v: q - 1, tag: 'islem' }, { v: n - d, tag: 'islemSecimi' }], base, st, null, [n, d]);
  }
  function g_prob2() {
    var ad = pick(ADLAR), it = pick(ITEMS), c = pick(CONTS), kind = ri(0, 3), t = 0;
    while (t++ < 800) {
      if (kind === 0) {
        var g = ri(2, 6), d = ri(3, 9), q = ri(12, 80); if ((q * d) % g) continue; var a = q * d / g; if (a < 20 || a > 400 || a === q) continue;
        return probQ('prob2', ad + ' günde ' + a + ' ' + it.a + ' yapıyor. ' + g + ' günde yaptığı ' + it.plAcc + ' ' + d + ' ' + c.dat + ' eşit olarak yerleştiriyor. Her ' + c.loc + ' kaç ' + it.a + ' olur?', q,
          [{ v: a * g, tag: 'islemSecimi' }, { v: q + 1, tag: 'islem' }, { v: q - 1, tag: 'islem' }], [a + ' × ' + g + ' = ' + (a * g), (a * g) + ' ÷ ' + d + ' = ' + q + ', kalan 0'],
          [Object.assign({ q: 'Önce hangi işlemi yapmalıyız?' }, stepOps(a + ' × ' + g, [a + ' ÷ ' + d, a + ' + ' + g])), Object.assign({ q: 'Sonra hangi işlemi yapmalıyız?' }, stepOps((a * g) + ' ÷ ' + d, [(a * g) + ' × ' + d, (a * g) + ' − ' + d]))], null, [a * g, d]);
      }
      if (kind === 1) {
        var d2 = ri(3, 9), q2 = ri(15, 90), tot = d2 * q2, a2 = ri(Math.ceil(tot * .3), Math.floor(tot * .7)), b2 = tot - a2; if (tot > 900) continue;
        return probQ('prob2', 'Pastanede ' + a2 + ' kurabiye ve ' + b2 + ' kek var. Bunların hepsi ' + d2 + ' tabağa eşit olarak paylaştırılırsa her tabakta kaç tatlı olur?', q2,
          [{ v: tot, tag: 'islemSecimi' }, { v: q2 + 1, tag: 'islem' }, { v: Math.floor(a2 / d2), tag: 'islemSecimi' }], [a2 + ' + ' + b2 + ' = ' + tot, tot + ' ÷ ' + d2 + ' = ' + q2 + ', kalan 0'],
          [Object.assign({ q: 'Önce hangi işlemi yapmalıyız?' }, stepOps(a2 + ' + ' + b2, [a2 + ' − ' + b2, a2 + ' ÷ ' + d2])), Object.assign({ q: 'Sonra hangi işlemi yapmalıyız?' }, stepOps(tot + ' ÷ ' + d2, [tot + ' × ' + d2, tot + ' − ' + d2]))], null, [tot, d2]);
      }
      if (kind === 2) {
        var p = ri(6, 25), m = ri(10, 50) * 10, s = ri(2, Math.floor(m / 20)) * 5, rem = m - s; if (rem < p * 3) continue; var q3 = Math.floor(rem / p);
        return probQ('prob2', ad + ' ' + m + ' TL ile pastaneye gitti. ' + s + ' TL ile bir pasta aldı. Kalan parasıyla tanesi ' + p + ' TL olan kurabiye paketlerinden en çok kaç tane alabilir?', q3,
          [{ v: Math.floor(m / p), tag: 'islemSecimi' }, { v: q3 + 1, tag: 'kalanYorum' }, { v: rem, tag: 'islemSecimi' }], [m + ' − ' + s + ' = ' + rem, rem + ' ÷ ' + p + ' = ' + q3 + ', kalan ' + rem % p],
          [Object.assign({ q: 'Önce hangi işlemi yapmalıyız?' }, stepOps(m + ' − ' + s, [m + ' + ' + s, m + ' ÷ ' + p])), Object.assign({ q: 'Sonra hangi işlemi yapmalıyız?' }, stepOps(rem + ' ÷ ' + p, [rem + ' × ' + p, rem + ' − ' + p]))], null, [rem, p]);
      }
      var d4 = ri(3, 9), q4 = ri(12, 70), left = d4 * q4, k = ri(10, 200), a4 = left + k; if (a4 > 999) continue;
      return probQ('prob2', a4 + ' ' + it.a + ' yapıldı. Bunların ' + k + ' tanesi satıldı. Kalan ' + it.pl + ' ' + d4 + ' ' + c.dat + ' eşit olarak konursa her ' + c.loc + ' kaç ' + it.a + ' olur?', q4,
        [{ v: Math.floor(a4 / d4), tag: 'islemSecimi' }, { v: left, tag: 'islemSecimi' }, { v: q4 + 1, tag: 'islem' }], [a4 + ' − ' + k + ' = ' + left, left + ' ÷ ' + d4 + ' = ' + q4 + ', kalan 0'],
        [Object.assign({ q: 'Önce hangi işlemi yapmalıyız?' }, stepOps(a4 + ' − ' + k, [a4 + ' + ' + k, a4 + ' ÷ ' + d4])), Object.assign({ q: 'Sonra hangi işlemi yapmalıyız?' }, stepOps(left + ' ÷ ' + d4, [left + ' × ' + d4, left + ' − ' + d4]))], null, [left, d4]);
    }
  }
  function g_prob3() {
    var it = pick(ITEMS), c = pick(CONTS), t = 0;
    while (t++ < 800) {
      if (Math.random() < 0.5) {
        var d = ri(3, 9), q = ri(12, 60), left = d * q, k = ri(10, 90), tot = left + k, a = ri(Math.ceil(tot * .35), Math.floor(tot * .65)), b = tot - a; if (tot > 999) continue;
        return probQ('prob3', 'Bir pastacı sabah ' + a + ', öğleden sonra ' + b + ' ' + it.a + ' yaptı. Bunların ' + k + ' tanesini sattı. Kalan ' + it.plAcc + ' ' + d + ' ' + c.dat + ' eşit olarak yerleştirdi. Her ' + c.loc + ' kaç ' + it.a + ' vardır?', q,
          [{ v: Math.floor(tot / d), tag: 'islemSecimi' }, { v: left, tag: 'islemSecimi' }, { v: q + 1, tag: 'islem' }], [a + ' + ' + b + ' = ' + tot, tot + ' − ' + k + ' = ' + left, left + ' ÷ ' + d + ' = ' + q + ', kalan 0'],
          [Object.assign({ q: '1. adımda hangi işlemi yapmalıyız?' }, stepOps(a + ' + ' + b, [a + ' − ' + b, a + ' ÷ ' + d])), Object.assign({ q: '2. adımda hangi işlemi yapmalıyız?' }, stepOps(tot + ' − ' + k, [tot + ' + ' + k, tot + ' ÷ ' + d])), Object.assign({ q: '3. adımda hangi işlemi yapmalıyız?' }, stepOps(left + ' ÷ ' + d, [left + ' × ' + d, left + ' − ' + d]))], null, [left, d]);
      }
      var d1 = ri(3, 9), q1 = ri(20, 99), r1 = ri(1, d1 - 1), n = d1 * q1 + r1, d2 = ri(2, 9); if (d2 === d1 || n > 999) continue; var a2 = Math.floor(n / d2);
      return probQ('prob3', 'Bir sayı ' + d1 + ' sayısına bölündüğünde bölüm ' + q1 + ', kalan ' + r1 + ' oluyor. Bu sayı ' + d2 + ' sayısına bölünürse bölüm kaç olur?', a2,
        [{ v: Math.floor(d1 * q1 / d2), tag: 'kalanYorum' }, { v: a2 + 1, tag: 'islem' }, { v: n, tag: 'islemSecimi' }], [d1 + ' × ' + q1 + ' = ' + (d1 * q1), (d1 * q1) + ' + ' + r1 + ' = ' + n, n + ' ÷ ' + d2 + ' = ' + a2 + ', kalan ' + n % d2],
        [Object.assign({ q: 'Önce sayıyı bulalım. 1. adım hangisi?' }, stepOps(d1 + ' × ' + q1, [d1 + ' + ' + q1, q1 + ' ÷ ' + d1])), Object.assign({ q: '2. adımda ne yaparız?' }, stepOps((d1 * q1) + ' + ' + r1, [(d1 * q1) + ' − ' + r1, (d1 * q1) + ' × ' + r1])), Object.assign({ q: '3. adımda ne yaparız?' }, stepOps(n + ' ÷ ' + d2, [n + ' × ' + d2, n + ' − ' + d2]))], null, [n, d2]);
    }
  }
  function g_kurma() {
    var x = kalansiz(nq_b3_1), it = pick(ITEMS), c = pick(CONTS), n = x.n, d = x.d;
    var right = n + ' ' + it.a + ' ' + d + ' ' + c.dat + ' eşit olarak konuyor. Her ' + c.loc + ' kaç ' + it.a + ' olur?';
    var q = Q('kurma', '<b>' + n + ' ÷ ' + d + '</b> işlemiyle çözülebilecek problem hangisidir?', null, right,
      [{ v: 'Her ' + c.loc + ' ' + d + ' ' + it.a + ' olan ' + n + ' ' + c.a + ' var. Toplam kaç ' + it.a + ' vardır?', tag: 'islemSecimi' },
       { v: n + ' ' + it.a + ' vardı, ' + d + ' tanesi satıldı. Kaç ' + it.a + ' kaldı?', tag: 'islemSecimi' },
       { v: n + ' ' + it.a + ' vardı, ' + d + ' tane daha yapıldı. Kaç ' + it.a + ' oldu?', tag: 'islemSecimi' }],
      { ex: 'Eşit paylaştırma bölme ile çözülür: ' + n + ' ÷ ' + d + ' = ' + x.q + ', kalan 0' + '.' });
    q.long = true; return q;
  }
  function g_kurma2() {
    var d = ri(3, 9), q = ri(15, 80), tot = d * q, a = ri(Math.ceil(tot * .3), Math.floor(tot * .7)), b = tot - a, it = pick(ITEMS);
    var right = 'Pastanede ' + a + ' kurabiye ve ' + b + ' ' + it.a + ' var. Hepsi ' + d + ' tabağa eşit olarak paylaştırılırsa her tabakta kaç tatlı olur?';
    var w = Q('kurma2', '<b>(' + a + ' + ' + b + ') ÷ ' + d + '</b> işlemiyle çözülebilecek problem hangisidir?', null, right,
      [{ v: 'Pastanede ' + a + ' kurabiye vardı, ' + b + ' tanesi satıldı. Kalanlar ' + d + ' tabağa eşit olarak paylaştırılırsa her tabakta kaç kurabiye olur?', tag: 'islemSecimi' },
       { v: a + ' kurabiye ' + d + ' tabağa eşit olarak paylaştırıldı. Sonra her tabağa ' + b + ' kurabiye daha eklendi. Her tabakta kaç kurabiye var?', tag: 'islemSecimi' },
       { v: 'Her biri ' + a + ' kurabiye olan ' + b + ' kutu ' + d + ' kişiye dağıtılıyor. Herkese kaç kurabiye düşer?', tag: 'islemSecimi' }],
      { ex: 'Önce toplanır, sonra bölünür: (' + a + ' + ' + b + ') ÷ ' + d + ' = ' + tot + ' ÷ ' + d + ' = ' + q + ', kalan 0' + '.' });
    w.long = true; return w;
  }
  // problem kurma etkinliği: adım adım cümle seçerek problem oluşturma
  function g_kurAdim() {
    var x = kalansiz(nq_b3_1), it = pick(ITEMS), c = pick(CONTS), n = x.n, d = x.d;
    var s1 = 'Pastanede ' + n + ' ' + it.a + ' var.', s2 = cap(it.pl) + ' ' + d + ' ' + c.dat + ' eşit olarak konuyor.', s3 = 'Her ' + c.loc + ' kaç ' + it.a + ' olur?';
    var q = Q('kurAdim', s1 + ' ' + s2 + ' ' + s3, null, x.q, [{ v: x.q + 1, tag: 'islem' }, { v: x.q - 1, tag: 'islem' }, { v: n - d, tag: 'islemSecimi' }], { ex: n + ' ÷ ' + d + ' = ' + x.q + ', kalan 0' + '.', div: [n, d] });
    q.kur = n + ' ÷ ' + d;
    q.steps = [Object.assign({ q: 'Problemin ilk cümlesini seç:', add: s1 }, stepOps(s1, ['Pastanede ' + d + ' ' + it.a + ' var.', 'Pastanede ' + n + ' ' + c.a + ' var.'])),
      Object.assign({ q: 'Şimdi ne yapılıyor?', add: s2 }, stepOps(s2, ['Her ' + c.dat + ' ' + d + ' ' + it.a + ' daha ekleniyor.', cap(it.pl) + (/ler$/.test(it.pl) ? 'in ' : 'ın ') + d + ' tanesi satılıyor.'])),
      Object.assign({ q: 'Soruyu seç:', add: s3 }, stepOps(s3, ['Toplam kaç ' + it.a + ' olur?', 'Kaç ' + it.a + ' kalır?']))];
    q.plan = [n + ' ÷ ' + d + ' = ' + x.q + ', kalan 0']; return q;
  }

  var GEN = { kucuk: g_kucuk, paylastir: g_paylastir, terim: g_terim, kalanKural: g_kalanKural, b3_1: g_b3_1, sifir: g_sifir, hataAvcisi: g_hataAvcisi, b3_2: g_b3_2, basamak: g_basamak,
    enCok1: function () { return enCokQ('enCok1', ri(3, 9), ri(4, 12)); }, enCok2: function () { return enCokQ('enCok2', ri(12, 40), ri(12, 25)); },
    bk1: function () { return bkQ('bk1', nq_b3_1()); }, bk0: function () { return bkQ('bk0', nq_sifir()); }, bk2: function () { return bkQ('bk2', nq_b3_2()); },
    yanlis1: function () { return yanlisQ('yanlis1', Math.random() < 0.5 ? nq_sifir : nq_b3_1); }, yanlis2: function () { return yanlisQ('yanlis2', nq_b3_2); },
    esitsizlik: g_esitsizlik, sayiBul: g_sayiBul, basNeden: g_basNeden, basBul: g_basBul,
    carpan: g_carpan, saglama: g_saglama, bolunenBul: g_bolunenBul, bolenBul: g_bolenBul, esitlik: g_esitlik,
    b4_1: function () { return divQ('b4_1', nq_b4_1(), Math.random() < 0.3); }, bk4: function () { return bkQ('bk4', nq_b4_1()); }, basamak4: g_basamak4,
    yanlis4: function () { return yanlisQ('yanlis4', Math.random() < 0.5 ? nq_s4 : nq_b4_1, 1000, 9999); },
    sifir4: function () { var x = nq_s4(); return divQ('sifir4', x, false, [{ v: Number(String(x.q).replace(/0/g, '')), tag: 'sifirUnutma' }]); },
    bk40: function () { return bkQ('bk40', nq_s4()); }, hata4: function () { return hataQ('hata4', nq_s4, nq_b4_1); },
    zihin: g_zihin, zihinEksik: g_zihinEksik, zihinYanlis: g_zihinYanlis, paketle: g_paketle,
    yuvarla: g_yuvarla, tahmin: g_tahmin, tahminFark: g_tahminFark,
    prob1: g_prob1, prob2: g_prob2, prob3: g_prob3, kurma: g_kurma, kurma2: g_kurma2, kurAdim: g_kurAdim };
  function gen(t) { return GEN[t](); }
  function quiz(types, n, opt) {
    opt = opt || {};
    var ts = types.filter(function (t) { return !opt.metinsiz || TYPES[t].op; });
    if (!ts.length) ts = ['kucuk'];
    var out = [], order = shuffle(ts);
    for (var i = 0; i < n; i++) out.push(gen(order[i % order.length]));
    return out;
  }

  // ---- analiz ----
  // rows: [zamanMs, ad, ders, bolum, tur, dogru(bool), hata]
  function aggregate(rows) {
    var A = {};
    rows.forEach(function (r) {
      var ad = r[1]; if (!ad) return;
      var a = A[ad] || (A[ad] = { lessons: {}, types: {}, tags: {}, last: 0, n: 0, week: 0 });
      if (r[3] === 'oneri') { var o = a.oneri || (a.oneri = { n: 0, izledi: 0 }); o.n++; if (r[5]) o.izledi++; return; }
      var L = a.lessons[r[2]] || (a.lessons[r[2]] = { c: 0, w: 0 });
      var T = a.types[r[4]] || (a.types[r[4]] = { c: 0, w: 0 });
      if (r[5]) { L.c++; T.c++; } else { L.w++; T.w++; if (r[6]) a.tags[r[6]] = (a.tags[r[6]] || 0) + 1; }
      a.n++; if (r[0] > a.last) a.last = r[0];
      if (Date.now() - r[0] < 7 * 864e5) a.week++;
    });
    return A;
  }
  function focus(agg, allowed) {
    agg = agg || { types: {}, tags: {} };
    var out = [];
    allowed.forEach(function (t) { var s = agg.types[t]; if (s && s.c + s.w >= 2 && s.w / (s.c + s.w) >= 0.3) out.push({ t: TYPES[t].ad, r: s.w / (s.c + s.w) }); });
    out.sort(function (a, b) { return b.r - a.r; });
    var tg = Object.keys(agg.tags || {}).sort(function (a, b) { return agg.tags[b] - agg.tags[a]; }).slice(0, 3).map(function (k) { return TAGS[k] + ' (' + agg.tags[k] + ' kez)'; });
    return { konular: out.map(function (o) { return o.t + ' (%' + Math.round(o.r * 100) + ' yanlış)'; }), hatalar: tg };
  }
  function personalTest(agg, allowed, n) {
    agg = agg || { types: {}, tags: {} };
    var w = {};
    allowed.forEach(function (t) { var s = agg.types[t] || { c: 0, w: 0 }, all = s.c + s.w; w[t] = 1 + 6 * (all ? s.w / all : 0.35); });
    Object.keys(agg.tags || {}).forEach(function (tag) { (TAG_TYPES[tag] || []).forEach(function (t) { if (w[t] != null) w[t] += Math.min(3, agg.tags[tag] * 0.5); }); });
    var types = Object.keys(w), sum = 0, used = 0, alloc = {};
    types.forEach(function (t) { sum += w[t]; });
    types.forEach(function (t) { alloc[t] = Math.floor(n * w[t] / sum); used += alloc[t]; });
    types.sort(function (a, b) { return (n * w[b] / sum - alloc[b]) - (n * w[a] / sum - alloc[a]); });
    for (var i = 0; used < n; i++) { alloc[types[i % types.length]]++; used++; }
    var qs = [];
    TYPE_ORDER.forEach(function (t) { for (var k = 0; k < (alloc[t] || 0); k++) qs.push(gen(t)); });
    return qs;
  }
  function allowedTypes(settings, agg) {
    var t = [];
    READY.forEach(function (id) { if (settings && settings.locks && settings.locks[id]) t = t.concat(LESSON_TYPES[id]); });
    if (!t.length && agg) Object.keys(agg.types || {}).forEach(function (k) { if (TYPES[k] && t.indexOf(k) < 0) t.push(k); });
    if (!t.length) t = LESSON_TYPES[1];
    return t.filter(function (x, i) { return t.indexOf(x) === i; });
  }

  // ---- kişisel test (A4, PDF'e dönüştürülür) ----
  function testHtml(ad, qs, fc, tarih) {
    var L = ['A', 'B', 'C', 'D'];
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var h = '<html><head><meta charset="utf-8"><style>' +
      'body{font-family:Arial,Helvetica,sans-serif;font-size:12.5pt;color:#3b2418;margin:0}' +
      '.top{border:2px solid #d63a6f;border-radius:10px;padding:8px 14px;margin-bottom:12px}' +
      'h1{font-size:17pt;color:#d63a6f;margin:0 0 4px}.sub{font-size:11pt;color:#6b4a3a}' +
      '.q{border:1px solid #e3cbb9;border-radius:8px;padding:8px 12px;margin:0 0 10px;page-break-inside:avoid}' +
      '.no{display:inline-block;background:#d63a6f;color:#fff;border-radius:50%;width:22px;height:22px;text-align:center;line-height:22px;font-weight:bold;margin-right:6px;font-size:11pt}' +
      '.ch{margin-top:6px}.ch span{display:inline-block;width:24%}' +
      '.is{height:64px;border:1px dashed #d9b9a5;margin-top:6px;border-radius:6px;font-size:8.5pt;color:#b59a88;padding:2px 6px}' +
      '.imza{margin-top:14px;text-align:right;font-size:9.5pt;color:#9a7866;font-style:italic}' +
      'table{border-collapse:collapse;width:100%}td,th{border:1px solid #e3cbb9;padding:5px 8px;font-size:11pt;text-align:left}th{background:#fbe3ea}' +
      '</style></head><body>' +
      '<div class="top"><h1>Bölme Pastanesi · Kişisel Çalışma Testi</h1><div class="sub">Ad Soyad: <b>' + esc(ad) + '</b> &nbsp;&nbsp; Tarih: ' + esc(tarih) + ' &nbsp;&nbsp; Doğru sayısı: ...... / ' + qs.length + '</div></div>';
    qs.forEach(function (q, i) {
      h += '<div class="q"><span class="no">' + (i + 1) + '</span>' + q.text + '<div class="ch">' +
        q.choices.map(function (c, j) { var wide = q.choices.some(function (x) { return x.v.length > 14; }); return '<span' + (q.long ? ' style="width:100%"' : wide ? ' style="width:48%"' : '') + '><b>' + L[j] + ')</b> ' + esc(c.v) + '</span>'; }).join('') + '</div>' +
        ((TYPES[q.type].op || TYPES[q.type].work) && q.type !== 'basamak' ? '<div class="is">İşlem alanı</div>' : '') + '</div>';
    });
    h += '<p class="imza">Bölme Pastanesi · Hazırlayan: Zeynep Şevval Bozdağ</p>';
    h += '<div style="page-break-before:always"></div><div class="top"><h1>Cevap anahtarı · ' + esc(ad) + '</h1><div class="sub">Öğretmen için</div></div><table><tr><th>Soru</th><th>Cevap</th><th>Konu</th><th>Çözüm</th></tr>';
    qs.forEach(function (q, i) {
      var k = 0; q.choices.forEach(function (c, j) { if (c.ok) k = j; });
      h += '<tr><td>' + (i + 1) + '</td><td><b>' + L[k] + ')</b> ' + esc(q.choices[k].v) + '</td><td>' + TYPES[q.type].ad + '</td><td>' + esc(q.ex) + '</td></tr>';
    });
    h += '</table>';
    if (fc && (fc.konular.length || fc.hatalar.length))
      h += '<p style="margin-top:14px"><b>Bu test neye göre hazırlandı?</b><br>' +
        (fc.konular.length ? 'Zorlandığı konular: ' + fc.konular.join(', ') + '<br>' : '') +
        (fc.hatalar.length ? 'Sık yaptığı hatalar: ' + fc.hatalar.join(', ') : '') + '</p>';
    else h += '<p style="margin-top:14px">Henüz yeterli çalışma verisi yok; sorular açılmış derslerden dengeli seçildi.</p>';
    h += '<p class="imza">Bölme Pastanesi · Hazırlayan: Zeynep Şevval Bozdağ</p>';
    return h + '</body></html>';
  }

  return {
    ri: ri, pick: pick, shuffle: shuffle, dlen: dlen, LESSONS: LESSONS, READY: READY, LESSON_TYPES: LESSON_TYPES, RACE_TYPES: RACE_TYPES,
    TYPES: TYPES, TAGS: TAGS, TAG_HINT: TAG_HINT, divSteps: divSteps, gen: gen, quiz: quiz, basamakCevap: basamakCevap,
    nq: { b3_1: nq_b3_1, sifir: nq_sifir, b3_2: nq_b3_2, b4_1: nq_b4_1, sifir4: nq_s4 }, fmt: fmt, tahminSet: tahminSet, rnd: rnd,
    aggregate: aggregate, focus: focus, personalTest: personalTest, allowedTypes: allowedTypes, testHtml: testHtml
  };
})();


// ================== SUNUCU (Google Apps Script) ==================
// Bölme Pastanesi · öğretmen sürümü · Hazırlayan: Zeynep Şevval Bozdağ
// Kurulum: bu kodun tamamını Google E-Tablonuzun Uzantılar → Apps Komut Dosyası bölümüne yapıştırın,
// kaydedin ve Dağıt → Yeni dağıtım → Web uygulaması (Erişim: Herkes) olarak yayınlayın.
// Hiçbir fonksiyonu elle çalıştırmanız gerekmez: uygulamadaki kurulum ekranı tabloyu kendisi hazırlar.

var EPOSTA_BILDIRIM = false; // true yaparsanız her yeni test e-postanıza da gelir
var VARSAYILAN_SIFRE = '1234';
var PROPS = PropertiesService.getScriptProperties();

// ---- Sınıf listesi kurulum ekranından gelir ----
var SINIF_LISTESI = [];
// Listeyi Sheet'e yazar (kurulum bunu kendisi çağırır; liste değişirse bu fonksiyonu tekrar çalıştırabilirsiniz)
function ogrenciListesiniYukle() {
  saveStudents(SINIF_LISTESI.map(function (r) { return { ad: r[0], no: r[1] }; }));
  return SINIF_LISTESI.length + ' öğrenci yüklendi';
}

function kurulum() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var tabs = {
    'Ayarlar': ['Ders', 'Başlık', 'Hafta', 'Kilit', 'Video başlangıç (dk:sn)'],
    'Öğrenciler': ['Ad Soyad', 'Okul numarası'],
    'Cevaplar': ['Tarih', 'Öğrenci', 'Ders', 'Bölüm', 'Soru türü', 'Sonuç', 'Hata türü'],
    'Testler': ['Tarih', 'Öğrenci', 'Odak konular', 'PDF']
  };
  Object.keys(tabs).forEach(function (n) {
    var sh = ss.getSheetByName(n) || ss.insertSheet(n);
    if (sh.getLastRow() === 0) sh.appendRow(tabs[n]);
    sh.getRange(1, 1, 1, tabs[n].length).setFontWeight('bold').setBackground('#fde6ee');
    sh.setFrozenRows(1);
  });
  var ay = ss.getSheetByName('Ayarlar');
  ay.getRange('E:E').setNumberFormat('@');
  if (ay.getLastRow() < 2) ay.getRange(2, 1, G.LESSONS.length, 5).setValues(G.LESSONS.map(function (l) { return [l.id, l.ad, l.w, 'KAPALI', '0:00']; }));
  ss.getSheetByName('Öğrenciler').getRange('B:B').setNumberFormat('@');
  var s1 = ss.getSheetByName('Sheet1') || ss.getSheetByName('Sayfa1');
  if (s1 && ss.getSheets().length > 4 && s1.getLastRow() === 0) ss.deleteSheet(s1);
  if (!PROPS.getProperty('PIN')) PROPS.setProperty('PIN', VARSAYILAN_SIFRE);
  if (getStudents().length === 0) ogrenciListesiniYukle();
  klasor();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'haftalikTestler') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('haftalikTestler').timeBased().onWeekDay(ScriptApp.WeekDay.FRIDAY).atHour(18).create();
  return 'Kurulum tamam';
}

// Şifre hiç belirlenmemişse ya da varsayılan şifre duruyor ve öğrenci listesi boşsa tablo "kurulmamış" sayılır
function kuruluMu() {
  var p = PROPS.getProperty('PIN');
  if (!p) return false;
  return !(p === VARSAYILAN_SIFRE && (!sh('Öğrenciler') || getStudents().length === 0));
}
function ilkKurulum(r) {
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (kuruluMu()) return { ok: false, err: 'kurulu' };
    if (!/^\d{4}$/.test(String(r.pin))) return { ok: false, err: 'pin' };
    PROPS.setProperty('PIN', String(r.pin));
    kurulum();
    saveStudents((r.list || []).slice(0, 80));
    if (Array.isArray(r.metinsiz)) PROPS.setProperty('METINSIZ', JSON.stringify(r.metinsiz.slice(0, 40).map(function (x) { return String(x).slice(0, 60); })));
    if (r.ogretmen) PROPS.setProperty('OGRETMEN', JSON.stringify({ ad: String(r.ogretmen.ad || '').slice(0, 40), okul: String(r.ogretmen.okul || '').slice(0, 60), sinif: String(r.ogretmen.sinif || '').slice(0, 20) }));
    return { ok: true };
  } finally { lock.releaseLock(); }
}

function doGet() { return out({ ok: true, mesaj: 'Bölme Pastanesi sunucusu çalışıyor.' }); }
function doPost(e) {
  var r = {};
  try { r = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false, err: 'istek' }); }
  try { return out(handle(r)); } catch (err) { return out({ ok: false, err: String(err) }); }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function sh(n) { return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(n); }

// --- deneme sınırı (şifre/kod tahminini engeller) ---
function tooMany(key) { var c = CacheService.getScriptCache(); return Number(c.get('f_' + key) || 0) >= 10; }
function fail(key) { var c = CacheService.getScriptCache(), n = Number(c.get('f_' + key) || 0) + 1; c.put('f_' + key, String(n), 600); }
function checkPin(p) {
  if (tooMany('pin')) return 'kilit';
  if (String(p) === (PROPS.getProperty('PIN') || VARSAYILAN_SIFRE)) return 'ok';
  fail('pin'); return 'yanlis';
}
function checkKod(ad, kod) {
  if (tooMany('v_' + ad)) return 'kilit';
  var ok = getStudents().some(function (s) { return s.ad === ad && s.kod === String(kod); });
  if (!ok) fail('v_' + ad);
  return ok ? 'ok' : 'yanlis';
}

function handle(r) {
  var a = r.action, v;
  // İlk kurulum (öğretmen sürümü): yalnızca henüz şifre belirlenmemiş, hiç kurulmamış bir tabloda çalışır
  if (a === 'ping') return { ok: true, kurulu: kuruluMu() };
  if (a === 'setup') return ilkKurulum(r);
  if (!sh('Ayarlar') || !sh('Öğrenciler')) return { ok: false, err: 'kurulmadi' };
  if (a === 'state') return { ok: true, settings: getSettings(), students: getStudents().map(function (s) { return s.ad; }) };
  if (a === 'veliLogin' || a === 'log' || a === 'studentReport') {
    v = checkKod(r.ad, r.kod);
    if (v !== 'ok') return { ok: false, err: v === 'kilit' ? 'kilit' : 'kod' };
    if (a === 'veliLogin') return { ok: true };
    if (a === 'log') { appendRows(r.ad, r.rows || []); return { ok: true }; }
    return { ok: true, report: G.aggregate(readRows())[r.ad] || null };
  }
  v = checkPin(r.pin);
  if (a === 'teacherLogin') return { ok: v === 'ok', err: v === 'kilit' ? 'kilit' : '' };
  if (v !== 'ok') return { ok: false, err: v === 'kilit' ? 'kilit' : 'pin' };
  if (a === 'saveSettings') { setSettings(r.settings); return { ok: true }; }
  if (a === 'saveStudents') { saveStudents(r.list || []); return teacherData(); }
  if (a === 'teacherData') return teacherData();
  if (a === 'makeTest') {
    var rows = readRows(), A = G.aggregate(rows), settings = getSettings();
    var names = r.ad === 'HEPSI' ? getStudents().map(function (s) { return s.ad; }).filter(function (n) { return A[n] && A[n].week > 0; }) : [r.ad];
    names.forEach(function (n) { makeTestFor(n, A[n], settings); });
    var d = teacherData(rows); d.made = names.length; return d;
  }
  if (a === 'resetReport') { raporuSifirla(!!r.tests); return teacherData(); }
  if (a === 'setPin') { if (!/^\d{4}$/.test(String(r.newPin))) return { ok: false }; PROPS.setProperty('PIN', String(r.newPin)); return { ok: true }; }
  return { ok: false, err: 'bilinmeyen' };
}
function teacherData(rows) {
  return { ok: true, settings: getSettings(), students: getStudents(), report: G.aggregate(rows || readRows()), tests: getTests() };
}

// --- ayarlar ---
// Metinsiz mod (okuma-yazma bilmeyen öğrenciler) — öğretmen panelinden değiştirilebilir
var METINSIZ_VARSAYILAN = [];
function getSettings() {
  var s = { weeks: {}, locks: {}, video: {} }, ay = sh('Ayarlar');
  var vals = ay.getLastRow() > 1 ? ay.getRange(2, 1, ay.getLastRow() - 1, 5).getValues() : [];
  G.LESSONS.forEach(function (l) { s.weeks[l.id] = l.w; s.locks[l.id] = false; s.video[l.id] = '0:00'; });
  vals.forEach(function (r) {
    var id = Number(r[0]); if (!id) return;
    s.weeks[id] = Number(r[2]) || 1;
    s.locks[id] = /^a/i.test(String(r[3]));
    var vv = r[4];
    if (vv instanceof Date) vv = vv.getHours() + ':' + ('0' + vv.getMinutes()).slice(-2);
    s.video[id] = String(vv || '0:00');
  });
  try { var m = JSON.parse(PropertiesService.getScriptProperties().getProperty('METINSIZ') || 'null'); s.metinsiz = Array.isArray(m) ? m : METINSIZ_VARSAYILAN; } catch (e) { s.metinsiz = METINSIZ_VARSAYILAN; }
  return s;
}
function setSettings(s) {
  var ay = sh('Ayarlar');
  if (Array.isArray(s.metinsiz)) PropertiesService.getScriptProperties().setProperty('METINSIZ', JSON.stringify(s.metinsiz.slice(0, 40).map(function (x) { return String(x).slice(0, 60); })));
  ay.getRange(2, 1, G.LESSONS.length, 5).setValues(G.LESSONS.map(function (l) {
    var v = String((s.video && s.video[l.id]) || '0:00');
    if (!/^\d{1,3}(:[0-5]\d)?$/.test(v)) v = '0:00';
    return [l.id, l.ad, Number(s.weeks[l.id]) || l.w, s.locks[l.id] ? 'AÇIK' : 'KAPALI', v];
  }));
}

// --- öğrenciler ---
function getStudents() {
  var o = sh('Öğrenciler'); if (o.getLastRow() < 2) return [];
  return o.getRange(2, 1, o.getLastRow() - 1, 2).getValues()
    .filter(function (r) { return String(r[0]).trim(); })
    .map(function (r) { return { ad: String(r[0]).trim(), kod: String(r[1]).trim() }; });
}
// Öğrenci listesi: [{ no, ad }] — öğrenciler evde okul numarasıyla giriş yapar
function saveStudents(list) {
  var o = sh('Öğrenciler'), seen = {};
  var rows = list.filter(function (x) { var no = String(x.no).trim(); if (!/^\d{1,6}$/.test(no) || seen[no] || !String(x.ad).trim()) return false; seen[no] = 1; return true; })
    .map(function (x) { return [String(x.ad).trim(), String(x.no).trim()]; });
  if (o.getLastRow() > 1) o.getRange(2, 1, o.getLastRow() - 1, 2).clearContent();
  o.getRange('B:B').setNumberFormat('@');
  if (rows.length) o.getRange(2, 1, rows.length, 2).setValues(rows);
}

// --- cevaplar ---
function appendRows(ad, rows) {
  if (!rows.length) return;
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var now = new Date(), c = sh('Cevaplar');
    var vals = rows.slice(0, 50).map(function (x) { return [now, ad, Number(x[0]), String(x[1]), String(x[2]), String(x[1]) === 'oneri' ? (x[3] ? 'İzledi' : 'İzlemedi') : x[3] ? 'Doğru' : 'Yanlış', String(x[4] || '')]; });
    c.getRange(c.getLastRow() + 1, 1, vals.length, 7).setValues(vals);
    try { ogrenciSayfasinaYaz(ad, vals); } catch (e) { console.log('öğrenci sayfası: ' + e); }
  } finally { lock.releaseLock(); }
}

// ---------- her öğrenciye ayrı sayfa ----------
var BOLUM_ADI = { etkinlik: 'Etkinlik', degerlendirme: 'Değerlendirme', oneri: 'Konu anlatımı önerisi', yarisma: 'Yarışma' };
var OS_BASLIK = ['Tarih', 'Ders', 'Bölüm', 'Soru türü', 'Sonuç', 'Hata türü'];
var OS_ILK = 8; // cevaplar bu satırdan başlar
function sayfaAdi(ad) { return String(ad).replace(/[\[\]\*\?\/\\:]/g, ' ').trim().slice(0, 90) || 'Öğrenci'; }
function ogrenciSayfasi(ad) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), n = sayfaAdi(ad), s = ss.getSheetByName(n);
  if (s) return s;
  s = ss.insertSheet(n, ss.getSheets().length);
  s.getRange('A1').setValue(ad).setFontSize(16).setFontWeight('bold').setFontColor('#5f1b0e');
  s.getRange('A2').setValue('Bölme Pastanesi · öğrenci sayfası').setFontColor('#b17458');
  s.getRange('A3:A6').setValues([['Toplam soru'], ['Doğru yüzdesi'], ['Son çalışma'], ['En sık hata']]).setFontWeight('bold');
  s.getRange('D3:D4').setValues([['Konu anlatımı önerisi'], ['Önerilen anlatımı izledi']]).setFontWeight('bold');
  s.getRange(OS_ILK - 1, 1, 1, OS_BASLIK.length).setValues([OS_BASLIK]).setFontWeight('bold').setBackground('#fbe2c4');
  s.setFrozenRows(OS_ILK - 1);
  s.setColumnWidth(1, 140); s.setColumnWidth(2, 260); s.setColumnWidth(3, 150); s.setColumnWidth(4, 280); s.setColumnWidth(5, 90); s.setColumnWidth(6, 300);
  return s;
}
function ogrenciSatiri(v) { // v: [tarih, ad, ders, bölüm, tür, sonuç, hata]
  var l = G.LESSONS[Number(v[2]) - 1], t = G.TYPES[v[4]], h = G.TAGS[v[6]];
  return [v[0], l ? 'Ders ' + l.id + ' · ' + l.ad : 'Ders ' + v[2], BOLUM_ADI[v[3]] || v[3], v[3] === 'oneri' ? (v[6] === 'hizli' ? 'Çok hızlı cevapladı' : 'Zorlandı') : (t ? t.ad : v[4]), v[5], v[3] === 'oneri' ? '' : (h || '')];
}
function ogrenciSayfasinaYaz(ad, vals) {
  var s = ogrenciSayfasi(ad), rows = vals.map(ogrenciSatiri), start = Math.max(s.getLastRow() + 1, OS_ILK);
  s.getRange(start, 1, rows.length, 6).setValues(rows);
  s.getRange(start, 1, rows.length, 1).setNumberFormat('dd.mm.yyyy hh:mm');
  s.getRange(start, 5, rows.length, 1).setBackgrounds(rows.map(function (r) { return [r[4] === 'Doğru' || r[4] === 'İzledi' ? '#e6efd6' : r[4] === 'Yanlış' ? '#f8d6cf' : '#ffffff']; }));
  ogrenciOzeti(s);
}
function ogrenciOzeti(s) {
  var n = s.getLastRow() - OS_ILK + 1; if (n < 1) return;
  var d = s.getRange(OS_ILK, 1, n, 6).getValues(), top = 0, dog = 0, son = null, hata = {}, on = 0, izl = 0;
  d.forEach(function (r) {
    if (r[0] && (!son || r[0] > son)) son = r[0];
    if (r[2] === 'Konu anlatımı önerisi') { on++; if (r[4] === 'İzledi') izl++; return; }
    top++; if (r[4] === 'Doğru') dog++; else if (r[5]) hata[r[5]] = (hata[r[5]] || 0) + 1;
  });
  var en = Object.keys(hata).sort(function (a, b) { return hata[b] - hata[a]; })[0];
  s.getRange('B3:B6').setValues([[top], [top ? dog / top : 0], [son || ''], [en ? en + ' (' + hata[en] + ' kez)' : '–']]);
  s.getRange('B4').setNumberFormat('0%'); s.getRange('B5').setNumberFormat('dd.mm.yyyy hh:mm');
  s.getRange('E3:E4').setValues([[on], [izl]]);
}
// Bir kez çalıştırın: her öğrenciye sayfa açar, eski cevapları sayfalara dağıtır, "Cevaplar"ı gizler
function ogrenciSayfalariniOlustur() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  getStudents().forEach(function (o) { ogrenciSayfasi(o.ad || o[0]); });
  var c = sh('Cevaplar');
  if (c && c.getLastRow() > 1) {
    var by = {};
    c.getRange(2, 1, c.getLastRow() - 1, 7).getValues().forEach(function (v) { (by[v[1]] = by[v[1]] || []).push(v); });
    Object.keys(by).forEach(function (ad) {
      var s = ogrenciSayfasi(ad); if (s.getLastRow() >= OS_ILK) s.getRange(OS_ILK, 1, s.getLastRow() - OS_ILK + 1, 6).clearContent().setBackground(null);
      ogrenciSayfasinaYaz(ad, by[ad]);
    });
  }
  if (c) c.hideSheet();
}
// Sınıf raporunu sıfırlar: önce gizli bir yedek sayfası alır, sonra cevapları ve öğrenci sayfalarındaki satırları temizler
function raporuSifirla(testlerDe) {
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet(), c = sh('Cevaplar');
    if (c.getLastRow() > 1) {
      var y = c.copyTo(ss).setName('Yedek ' + Utilities.formatDate(new Date(), 'Europe/Istanbul', 'dd.MM.yyyy HH.mm'));
      y.hideSheet();
      c.getRange(2, 1, c.getLastRow() - 1, c.getLastColumn()).clearContent();
    }
    getStudents().forEach(function (o) {
      var s = ss.getSheetByName(sayfaAdi(o.ad)); if (!s) return;
      if (s.getLastRow() >= OS_ILK) s.getRange(OS_ILK, 1, s.getLastRow() - OS_ILK + 1, 6).clearContent().setBackground(null);
      s.getRange('B3:B6').setValues([[0], [0], [''], ['–']]); s.getRange('E3:E4').setValues([[0], [0]]);
    });
    if (testlerDe) { var t = sh('Testler'); if (t.getLastRow() > 1) t.getRange(2, 1, t.getLastRow() - 1, t.getLastColumn()).clearContent(); }
  } finally { lock.releaseLock(); }
}
function readRows() {
  var c = sh('Cevaplar'); if (c.getLastRow() < 2) return [];
  return c.getRange(2, 1, c.getLastRow() - 1, 7).getValues().map(function (r) {
    return [r[0] instanceof Date ? r[0].getTime() : new Date(r[0]).getTime(), String(r[1]), Number(r[2]), r[3], r[4], r[5] === 'Doğru' || r[5] === 'İzledi', r[6]];
  });
}

// --- kişisel testler ---
function klasor() {
  var id = PROPS.getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var f = DriveApp.createFolder('Bölme – Kişisel Testler');
  PROPS.setProperty('FOLDER_ID', f.getId()); return f;
}
function makeTestFor(ad, agg, settings) {
  var al = G.allowedTypes(settings, agg), fc = G.focus(agg, al), qs = G.personalTest(agg, al, 10);
  var tarih = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd.MM.yyyy');
  var html = G.testHtml(ad, qs, fc, tarih);
  var pdf = Utilities.newBlob(html, 'text/html', 'test.html').getAs('application/pdf').setName(ad + ' - Bölme testi - ' + tarih + '.pdf');
  var file = klasor().createFile(pdf);
  var odak = fc.konular.concat(fc.hatalar).join('; ') || 'Dengeli tekrar';
  sh('Testler').appendRow([new Date(), ad, odak, file.getUrl()]);
  if (EPOSTA_BILDIRIM) MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Yeni kişisel test: ' + ad, 'Bölme Pastanesi kişisel testi ektedir.\nOdak: ' + odak, { attachments: [pdf] });
}
function getTests() {
  var t = sh('Testler'); if (t.getLastRow() < 2) return [];
  var n = Math.min(150, t.getLastRow() - 1);
  return t.getRange(t.getLastRow() - n + 1, 1, n, 4).getValues().reverse().map(function (r) {
    return { tarih: r[0] instanceof Date ? Utilities.formatDate(r[0], Session.getScriptTimeZone(), 'dd.MM.yyyy') : String(r[0]), ad: String(r[1]), odak: String(r[2]), url: String(r[3]) };
  });
}
// Her cuma 18.00'de otomatik çalışır (kurulum fonksiyonu tetikleyiciyi kurar)
function haftalikTestler() {
  var A = G.aggregate(readRows()), settings = getSettings();
  getStudents().forEach(function (s) { if (A[s.ad] && A[s.ad].week > 0) makeTestFor(s.ad, A[s.ad], settings); });
}
