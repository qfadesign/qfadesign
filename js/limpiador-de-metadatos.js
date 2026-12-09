/* qfadesign · Limpiar etiquetas de ia (Herramientas)
   Borra C2PA (Content Credentials), XMP, EXIF, IPTC y textos incrustados de JPG, PNG y WebP, y las credenciales/metadatos de videos MP4, MOV y M4V.
   NO vuelve a comprimir ni a dibujar la imagen: solo se sacan bloques de datos del archivo y el resto se copia byte a byte,
   por eso los píxeles quedan idénticos. Todo corre en el dispositivo (no se sube nada).
   Estructura: 1) motor (analizar / limpiar)  2) .zip  3) interfaz. */
(function (root) {
  'use strict';

  /* ───────── utilidades ───────── */
  var dec8 = typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-8', { fatal: false }) : null;
  function utf8(u8) { return dec8 ? dec8.decode(u8) : latin1(u8); }
  function latin1(u8) { var s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return s; }
  function ascii(u8, a, n) { var s = ''; for (var i = a; i < a + n && i < u8.length; i++) s += String.fromCharCode(u8[i]); return s; }
  function u16(u8, o, le) { return le ? u8[o] | (u8[o + 1] << 8) : (u8[o] << 8) | u8[o + 1]; }
  function u32(u8, o, le) { return le ? (u8[o] | (u8[o + 1] << 8) | (u8[o + 2] << 16) | (u8[o + 3] << 24)) >>> 0 : ((u8[o] << 24) | (u8[o + 1] << 16) | (u8[o + 2] << 8) | u8[o + 3]) >>> 0; }
  function same(u8, a, firma) { for (var i = 0; i < firma.length; i++) if (u8[a + i] !== firma.charCodeAt(i)) return false; return true; }
  function juntar(partes) {
    var n = 0, i; for (i = 0; i < partes.length; i++) n += partes[i].length;
    var o = new Uint8Array(n), p = 0; for (i = 0; i < partes.length; i++) { o.set(partes[i], p); p += partes[i].length; }
    return o;
  }

  /* ───────── marcas de IA (se buscan en XMP, textos, EXIF y comentarios) ───────── */
  var IA = [
    [/trainedAlgorithmicMedia|compositeWithTrainedAlgorithmicMedia|algorithmicMedia|compositeSynthetic/i, 'Origen IA (IPTC)'],
    [/midjourney|nijijourney/i, 'Midjourney'],
    [/dall[-·\s]?e|openai|chatgpt|gpt[-\s]?image|gpt-?4o/i, 'OpenAI'],
    [/stable[\s-]?diffusion|sdxl|automatic1111|comfyui|invokeai|fooocus|novelai|dreamstudio|stability\.ai/i, 'Stable Diffusion'],
    [/firefly|generative[\s-]?(fill|expand|ai)|genfill/i, 'Adobe Firefly'],
    [/\bgemini\b|nano[\s-]?banana|\bimagen[\s-]?[234]\b|google ai|synthid/i, 'Google IA'],
    [/leonardo\.?ai|ideogram|black[\s-]?forest|recraft|playground[\s-]?ai|\bkrea\b/i, 'Generador de IA'],
    [/ai[-\s]?generated|generated (by|with|using) ai|made with ai|genai|artificial intelligence/i, 'Etiqueta de IA'],
    [/Steps: \d+, Sampler|Negative prompt:|"class_type"\s*:/i, 'Prompt / parámetros']
  ];
  /* Credenciales "en la nube" de Adobe: el archivo solo lleva el enlace (dcterms:provenance → cai-manifests.adobe.com / urn:c2pa) */
  var C2PA_NUBE = /cai-manifests\.adobe\.com|urn[:-]c2pa|dcterms:provenance|xmpMM:ManifestStore|c2pa\.(?:actions|assertions|claim)/i;
  function buscarIA(texto, sal, r) {
    for (var i = 0; i < IA.length; i++) if (IA[i][0].test(texto) && sal.indexOf(IA[i][1]) < 0) sal.push(IA[i][1]);
    if (C2PA_NUBE.test(texto)) {
      if (sal.indexOf('Credenciales de contenido (C2PA)') < 0) sal.push('Credenciales de contenido (C2PA)');
      if (r) marcar(r, 'C2PA');
    }
  }

  /* ───────── EXIF (TIFF) mínimo: campos de texto, GPS y orientación ───────── */
  var CAMPOS = { 0x010E: 'Descripción', 0x010F: 'Marca de cámara', 0x0110: 'Modelo', 0x0131: 'Software', 0x013B: 'Autor', 0x8298: 'Copyright', 0x9286: 'Comentario de usuario', 0xA430: 'Propietario', 0xA431: 'N° de serie', 0xA435: 'N° de serie del lente' };
  var TAM = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
  function leerExif(t) {
    var r = { orientacion: 1, gps: false, campos: [], texto: '', ok: false };
    if (!t || t.length < 12) return r;
    var le;
    if (t[0] === 0x49 && t[1] === 0x49) le = true; else if (t[0] === 0x4D && t[1] === 0x4D) le = false; else return r;
    if (u16(t, 2, le) !== 42) return r;
    r.ok = true;
    var vistos = {};
    function ifd(off, nivel) {
      if (off < 8 || off + 2 > t.length || vistos[off] || nivel > 3) return;
      vistos[off] = 1;
      var n = u16(t, off, le);
      for (var i = 0; i < n; i++) {
        var e = off + 2 + i * 12; if (e + 12 > t.length) break;
        var tag = u16(t, e, le), tipo = u16(t, e + 2, le), cnt = u32(t, e + 4, le), tam = (TAM[tipo] || 1) * cnt;
        var vo = tam <= 4 ? e + 8 : u32(t, e + 8, le);
        if (tag === 0x0112 && tipo === 3) r.orientacion = u16(t, e + 8, le) || 1;
        else if (tag === 0x8769 && nivel === 0) ifd(u32(t, e + 8, le), nivel + 1);
        else if (tag === 0x8825) r.gps = true;
        else if (CAMPOS[tag] && (tipo === 2 || tipo === 7) && vo + tam <= t.length && tam > 0 && tam < 4096) {
          var v = tipo === 7 && cnt > 8 ? latin1(t.subarray(vo + 8, vo + tam)) : latin1(t.subarray(vo, vo + tam));
          v = v.replace(/\0+$/g, '').replace(/[^\x20-\x7E\u00A0-\u00FF]/g, '').trim();
          if (v) { r.campos.push([CAMPOS[tag], v]); r.texto += ' ' + v; }
        }
      }
    }
    ifd(u32(t, 4, le), 0);
    return r;
  }
  function exifRelevante(tam, ex) { return !(ex.ok && tam <= 26 && !ex.campos.length && !ex.gps); } /* un EXIF de solo orientación no es un dato personal */
  function exifMinimo(o) { /* TIFF de 26 bytes que solo guarda la orientación */
    return new Uint8Array([0x49, 0x49, 0x2A, 0, 8, 0, 0, 0, 1, 0, 0x12, 0x01, 3, 0, 1, 0, 0, 0, o & 255, 0, 0, 0, 0, 0, 0, 0]);
  }

  /* ───────── resultado común ───────── */
  function nuevo(fmt) { return { fmt: fmt, hallado: [], ia: [], campos: [], gps: false, orientacion: 1, icc: false }; }
  function marcar(r, k) { if (r.hallado.indexOf(k) < 0) r.hallado.push(k); }

  /* ───────── JPEG ───────── */
  function jpeg(u8) {
    if (u8[0] !== 0xFF || u8[1] !== 0xD8) return null;
    var r = nuevo('jpg'), segs = [], i = 2, n = u8.length, cola = n, texto = '';
    while (i + 1 < n) {
      if (u8[i] !== 0xFF) { cola = i; break; }
      var m = u8[i + 1];
      if (m === 0xFF) { i++; continue; }
      if (m === 0x01 || (m >= 0xD0 && m <= 0xD8)) { segs.push({ m: m, a: i, b: i + 2 }); i += 2; continue; }
      if (m === 0xD9) { segs.push({ m: m, a: i, b: i + 2 }); cola = i + 2; break; }
      var len = u16(u8, i + 2, false), fin = i + 2 + len;
      if (len < 2 || fin > n) throw new Error('JPG dañado');
      var s = { m: m, a: i, b: fin, quitar: false };
      var p = i + 4, pl = fin - p;
      if (m >= 0xE0 && m <= 0xEF) {
        if (m === 0xE0) { /* JFIF / JFXX: se queda (es técnico) */ }
        else if (m === 0xE1 && same(u8, p, 'Exif\0\0')) {
          var ex = leerExif(u8.subarray(p + 6, fin));
          s.quitar = true; if (exifRelevante(pl - 6, ex)) marcar(r, 'EXIF'); if (ex.orientacion > 1) r.orientacion = ex.orientacion; if (ex.gps) r.gps = true;
          r.campos = r.campos.concat(ex.campos); texto += ex.texto;
        } else if (m === 0xE1 && same(u8, p, 'http://ns.adobe.com/xap/1.0/\0')) {
          s.quitar = true; marcar(r, 'XMP'); texto += ' ' + utf8(u8.subarray(p + 29, fin));
        } else if (m === 0xE1 && same(u8, p, 'http://ns.adobe.com/xmp/extension/\0')) {
          s.quitar = true; marcar(r, 'XMP'); texto += ' ' + utf8(u8.subarray(p, fin));
        } else if (m === 0xE2 && same(u8, p, 'ICC_PROFILE\0')) { s.icc = true; r.icc = true; }
        else if (m === 0xE2 && same(u8, p, 'MPF\0')) { /* imágenes múltiples (HDR / profundidad): se respeta tal cual */ }
        else if (m === 0xEB && (same(u8, p, 'JP') || /c2pa|jumb/i.test(latin1(u8.subarray(p, Math.min(fin, p + 64)))))) {
          s.quitar = true; var c2 = /c2pa|contentcredentials/i.test(latin1(u8.subarray(p, Math.min(fin, p + 4096))));
          marcar(r, c2 ? 'C2PA' : 'JUMBF'); texto += ' ' + latin1(u8.subarray(p, Math.min(fin, p + 262144))); if (c2 && r.ia.indexOf('Credenciales de contenido (C2PA)') < 0) r.ia.push('Credenciales de contenido (C2PA)');
        } else if (m === 0xED) { s.quitar = true; marcar(r, 'IPTC'); texto += ' ' + latin1(u8.subarray(p, fin)); }
        else if (m === 0xEE && same(u8, p, 'Adobe')) { /* define el espacio de color: se queda */ }
        else { s.quitar = true; marcar(r, 'Otros datos'); }
      } else if (m === 0xFE) { s.quitar = true; marcar(r, 'Comentario'); texto += ' ' + latin1(u8.subarray(p, fin)); }
      segs.push(s); i = fin;
      if (m === 0xDA) { cola = i; break; }
    }
    buscarIA(texto, r.ia, r);
    r.limpiar = function (op) {
      var partes = [], ori = op.orientacion !== false && r.orientacion > 1, puesto = !ori, k;
      partes.push(u8.subarray(0, 2));
      for (k = 0; k < segs.length; k++) {
        var g = segs[k];
        if (g.quitar || (g.icc && op.icc === false)) continue;
        partes.push(u8.subarray(g.a, g.b));
        if (!puesto && g.m === 0xE0) { puesto = true; partes.push(app1(exifMinimo(r.orientacion))); }
      }
      if (!puesto) partes.splice(1, 0, app1(exifMinimo(r.orientacion)));
      partes.push(u8.subarray(cola));
      return juntar(partes);
    };
    function app1(tiff) {
      var d = new Uint8Array(4 + 6 + tiff.length), l = 2 + 6 + tiff.length;
      d[0] = 0xFF; d[1] = 0xE1; d[2] = l >> 8; d[3] = l & 255; d.set([0x45, 0x78, 0x69, 0x66, 0, 0], 4); d.set(tiff, 10); return d;
    }
    return r;
  }

  /* ───────── PNG ───────── */
  var PNG_FIRMA = [137, 80, 78, 71, 13, 10, 26, 10];
  var PNG_TECNICOS = { tRNS: 1, gAMA: 1, cHRM: 1, sRGB: 1, sBIT: 1, bKGD: 1, hIST: 1, pHYs: 1, sPLT: 1, cICP: 1, mDCV: 1, cLLI: 1, mDCv: 1, cLLi: 1, acTL: 1, fcTL: 1, fdAT: 1, iCCP: 2 };
  function inflar(u8) {
    if (typeof DecompressionStream === 'undefined') return Promise.resolve(null);
    try {
      var ds = new DecompressionStream('deflate'), w = ds.writable.getWriter();
      w.write(u8).catch(function () {}); w.close().catch(function () {});
      return new Response(ds.readable).arrayBuffer().then(function (b) { return new Uint8Array(b); }, function () { return null; });
    } catch (e) { return Promise.resolve(null); }
  }
  function chunkExif(tiff) { /* chunk eXIf: largo + 'eXIf' + datos + CRC */
    var c = new Uint8Array(12 + tiff.length), l = tiff.length;
    c[0] = l >>> 24; c[1] = (l >> 16) & 255; c[2] = (l >> 8) & 255; c[3] = l & 255; c.set([0x65, 0x58, 0x49, 0x66], 4); c.set(tiff, 8);
    var x = crc32(c.subarray(4, 8 + l)); c[8 + l] = x >>> 24; c[9 + l] = (x >> 16) & 255; c[10 + l] = (x >> 8) & 255; c[11 + l] = x & 255; return c;
  }
  var KEY_IA = /^(parameters|prompt|workflow|sd-metadata|invokeai_metadata|invokeai_graph|dream|negative prompt|generation[_ ]?time|comfy)/i;
  function png(u8) {
    for (var q = 0; q < 8; q++) if (u8[q] !== PNG_FIRMA[q]) return null;
    var r = nuevo('png'), chunks = [], i = 8, n = u8.length, pend = [], texto = '';
    while (i + 12 <= n) {
      var len = u32(u8, i, false), tipo = ascii(u8, i + 4, 4), fin = i + 12 + len;
      if (fin > n) throw new Error('PNG dañado');
      var c = { tipo: tipo, a: i, b: fin, quitar: false };
      var d = u8.subarray(i + 8, i + 8 + len), critico = tipo.charCodeAt(0) < 97;
      if (tipo === 'iCCP') { r.icc = true; c.icc = true; }
      else if (tipo === 'caBX') { c.quitar = true; marcar(r, 'C2PA'); texto += ' ' + latin1(d.subarray(0, 262144)); if (r.ia.indexOf('Credenciales de contenido (C2PA)') < 0) r.ia.push('Credenciales de contenido (C2PA)'); }
      else if (tipo === 'eXIf') {
        c.quitar = true; var ex = leerExif(d); if (exifRelevante(d.length, ex)) marcar(r, 'EXIF'); if (ex.orientacion > 1) r.orientacion = ex.orientacion; if (ex.gps) r.gps = true; r.campos = r.campos.concat(ex.campos); texto += ex.texto;
      } else if (tipo === 'tEXt' || tipo === 'zTXt' || tipo === 'iTXt') {
        c.quitar = true; var z = d.indexOf(0), clave = z > 0 ? latin1(d.subarray(0, z)) : '';
        if (tipo === 'iTXt' && clave === 'XML:com.adobe.xmp') marcar(r, 'XMP'); else marcar(r, 'Texto');
        if (KEY_IA.test(clave) && r.ia.indexOf('Prompt / parámetros') < 0) r.ia.push('Prompt / parámetros');
        texto += ' ' + clave;
        if (tipo === 'tEXt') texto += ' ' + latin1(d.subarray(z + 1));
        else if (tipo === 'zTXt') pend.push(inflar(d.subarray(z + 2)));
        else { /* iTXt: clave\0 flag método idioma\0 clave-traducida\0 texto */
          var fl = d[z + 1], p = z + 3, z2 = d.indexOf(0, p); z2 = z2 < 0 ? p : z2; var z3 = d.indexOf(0, z2 + 1); z3 = z3 < 0 ? z2 : z3;
          var cuerpo = d.subarray(z3 + 1); if (fl) pend.push(inflar(cuerpo)); else texto += ' ' + utf8(cuerpo);
        }
      } else if (tipo === 'tIME') { c.quitar = true; marcar(r, 'Fecha'); }
      else if (!critico && !PNG_TECNICOS[tipo]) { c.quitar = true; marcar(r, 'Otros datos'); }
      chunks.push(c); i = fin;
      if (tipo === 'IEND') break;
    }
    var cola = i;
    r.listo = Promise.all(pend).then(function (ds) {
      for (var k = 0; k < ds.length; k++) if (ds[k]) texto += ' ' + utf8(ds[k]);
      buscarIA(texto, r.ia, r);
    });
    r.limpiar = function (op) {
      var partes = [new Uint8Array(PNG_FIRMA)], ori = op.orientacion !== false && r.orientacion > 1, puesto = !ori;
      for (var k = 0; k < chunks.length; k++) {
        var g = chunks[k]; if (g.quitar || (g.icc && op.icc === false)) continue;
        if (!puesto && g.tipo === 'IDAT') { puesto = true; partes.push(chunkExif(exifMinimo(r.orientacion))); }
        partes.push(u8.subarray(g.a, g.b));
      }
      partes.push(u8.subarray(cola));
      return juntar(partes);
    };
    return r;
  }

  /* ───────── WebP ───────── */
  function webp(u8) {
    if (!same(u8, 0, 'RIFF') || !same(u8, 8, 'WEBP')) return null;
    var r = nuevo('webp'), ch = [], i = 12, fin = Math.min(u8.length, 8 + u32(u8, 4, true)), texto = '';
    while (i + 8 <= fin) {
      var t = ascii(u8, i, 4), len = u32(u8, i + 4, true), dat = i + 8, b = dat + len + (len & 1);
      if (dat + len > u8.length) throw new Error('WebP dañado');
      var c = { t: t, a: i, b: Math.min(b, u8.length), quitar: false }, d = u8.subarray(dat, dat + len);
      if (t === 'EXIF') {
        c.quitar = true; var off = same(d, 0, 'Exif\0\0') ? 6 : 0, ex = leerExif(d.subarray(off)); if (exifRelevante(d.length - off, ex)) marcar(r, 'EXIF');
        if (ex.orientacion > 1) r.orientacion = ex.orientacion; if (ex.gps) r.gps = true; r.campos = r.campos.concat(ex.campos); texto += ex.texto;
      } else if (t === 'XMP ') { c.quitar = true; marcar(r, 'XMP'); texto += ' ' + utf8(d); }
      else if (t === 'C2PA') { c.quitar = true; marcar(r, 'C2PA'); texto += ' ' + latin1(d.subarray(0, 262144)); if (r.ia.indexOf('Credenciales de contenido (C2PA)') < 0) r.ia.push('Credenciales de contenido (C2PA)'); }
      else if (t === 'ICCP') { c.icc = true; r.icc = true; }
      else if (t !== 'VP8 ' && t !== 'VP8L' && t !== 'VP8X' && t !== 'ALPH' && t !== 'ANIM' && t !== 'ANMF') { c.quitar = true; marcar(r, 'Otros datos'); }
      ch.push(c); i = b;
    }
    buscarIA(texto, r.ia, r);
    r.limpiar = function (op) {
      var ori = op.orientacion !== false && r.orientacion > 1, partes = [], k, tieneX = false, iccFuera = false;
      for (k = 0; k < ch.length; k++) {
        var g = ch[k]; if (g.t === 'VP8X') tieneX = true;
        if (g.quitar) continue;
        if (g.icc && op.icc === false) { iccFuera = true; continue; }
        var trozo = u8.slice(g.a, g.b);
        if (g.t === 'VP8X') { trozo[8] &= ~(0x08 | 0x04); if (iccFuera || op.icc === false) trozo[8] &= ~0x20; if (ori) trozo[8] |= 0x08; }
        partes.push(trozo);
      }
      if (ori && tieneX) {
        var tiff = exifMinimo(r.orientacion), h = new Uint8Array(8 + tiff.length);
        h.set([0x45, 0x58, 0x49, 0x46], 0); h[4] = tiff.length; h.set(tiff, 8); partes.push(h);
      }
      var cuerpo = juntar(partes), sal = new Uint8Array(12 + cuerpo.length);
      sal.set([0x52, 0x49, 0x46, 0x46], 0); var tam = 4 + cuerpo.length;
      sal[4] = tam & 255; sal[5] = (tam >> 8) & 255; sal[6] = (tam >> 16) & 255; sal[7] = (tam >>> 24) & 255;
      sal.set([0x57, 0x45, 0x42, 0x50], 8); sal.set(cuerpo, 12); return sal;
    };
    return r;
  }


  /* ───────── Video MP4 / MOV / M4V ─────────
     No se vuelve a codificar nada: imagen y sonido quedan idénticos. Los bloques de datos (C2PA, XMP, ubicación, textos del dispositivo)
     se tapan con un bloque 'free' del mismo tamaño, así no se mueve ningún byte y el video sigue reproduciéndose igual.
     Solo lee los encabezados y los bloques chicos: el video entero nunca se carga en memoria. */
  var UU_C2PA = 'd8fec3d61b0e483c92975828877ec481', UU_XMP = 'be7acfcb97a942e89c71999491e3afac', MAX_MOOV = 64 * 1048576;
  function hex(u8, a, n) { var s = ''; for (var i = a; i < a + n; i++) s += ('0' + u8[i].toString(16)).slice(-2); return s; }
  function leer(f, a, n) { return f.slice(a, a + n).arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
  function C2(r) { if (r.ia.indexOf('Credenciales de contenido (C2PA)') < 0) r.ia.push('Credenciales de contenido (C2PA)'); }
  function video(f) {
    var r = nuevo('mp4'), cortes = [], texto = '', tam = f.size, ultimoMdat = 0, hayMoov = false, pasos = [];
    function caja(m, o, fin, base) { /* lee un encabezado de caja dentro del buffer m */
      var s = u32(m, o, false), hl = 8;
      if (s === 1) { s = u32(m, o + 12, false); hl = 16; } else if (s === 0) s = fin - o;
      if (s < hl || o + s > fin) return null;
      return { t: ascii(m, o + 4, 4), a: base + o, b: base + o + s, o: o, hl: hl, s: s };
    }
    function quitar(c, top) { cortes.push({ a: c.a, b: c.b, hl: c.hl, s: c.s, top: !!top }); }
    function hijos(m, d, e, base, nivel) {
      var o = d, c;
      while (o + 8 <= e && (c = caja(m, o, e, base))) {
        var cuerpo = m.subarray(c.o + c.hl, c.o + c.s);
        if (c.t === 'trak') hijos(m, c.o + c.hl, c.o + c.s, base, 'trak');
        else if (c.t === 'udta') hijos(m, c.o + c.hl, c.o + c.s, base, 'udta');
        else if (c.t === 'meta' && nivel !== 'udta') { /* metadatos de QuickTime / iTunes (ubicación, marca, modelo, software…) */
          var tx = latin1(cuerpo.subarray(0, 262144)); texto += ' ' + tx;
          if (/c2pa|jumb/i.test(tx)) { marcar(r, 'C2PA'); C2(r); } else marcar(r, 'Otros datos');
          if (/location|ISO6709|xyz/i.test(tx)) r.gps = true;
          quitar(c);
        } else if (nivel === 'udta' && c.t !== 'chpl') { /* se conservan solo los capítulos */
          var tt = latin1(cuerpo.subarray(0, 262144)); texto += ' ' + tt;
          if (c.t === '\xA9xyz') r.gps = true;
          else if (c.t === 'XMP_') marcar(r, 'XMP');
          else if (c.t === 'meta') { if (/c2pa|jumb/i.test(tt)) { marcar(r, 'C2PA'); C2(r); } else marcar(r, 'Otros datos'); }
          else if (c.t !== 'free' && c.t !== 'skip' && c.t !== 'wide') marcar(r, 'Otros datos');
          if (c.t !== 'free' && c.t !== 'skip' && c.t !== 'wide') quitar(c);
        }
        o += c.s;
      }
    }
    function paso(a) {
      if (a + 8 > tam) return Promise.resolve();
      return leer(f, a, 32).then(function (h) {
        var c = caja(h, 0, tam - a, a); if (!c) throw new Error('Video dañado');
        var sig = Promise.resolve();
        if (c.t === 'mdat') ultimoMdat = c.b;
        else if (c.t === 'uuid') {
          var id = hex(h, c.hl, 16);
          if (id === UU_C2PA || id === UU_XMP) {
            marcar(r, id === UU_C2PA ? 'C2PA' : 'XMP'); if (id === UU_C2PA) C2(r); quitar(c, true);
            sig = leer(f, c.a + c.hl + 16, Math.min(c.s - c.hl - 16, 1048576)).then(function (d) { texto += ' ' + (id === UU_XMP ? utf8(d) : latin1(d)); });
          }
        } else if (c.t === 'meta') { /* un 'meta' suelto al principio del archivo: en videos solo trae datos */
          marcar(r, 'Otros datos'); quitar(c, true);
          sig = leer(f, c.a + c.hl, Math.min(c.s - c.hl, 262144)).then(function (d) { var tx = latin1(d); texto += ' ' + tx; if (/c2pa|jumb/i.test(tx)) { marcar(r, 'C2PA'); C2(r); } });
        } else if (c.t === 'moov') {
          hayMoov = true; if (c.s > MAX_MOOV) throw new Error('Video demasiado complejo');
          sig = leer(f, c.a, c.s).then(function (m) { hijos(m, c.hl, c.s, c.a, 'moov'); });
        } else if (c.t === 'ftyp' && ascii(h, 8, 4) === 'qt  ') r.fmt = 'mov';
        return sig.then(function () { return paso(c.b); });
      });
    }
    return paso(0).then(function () {
      if (!hayMoov) throw new Error('Formato no compatible (usá JPG, PNG, WebP, MP4 o MOV)');
      buscarIA(texto, r.ia, r);
      if (cortes.length) r.hallado.length || marcar(r, 'Otros datos');
      r.video = true;
      r.limpiar = function () {
        var orden = cortes.slice().sort(function (x, y) { return x.a - y.a; }), piezas = [], p = 0, i, c;
        for (i = 0; i < orden.length; i++) {
          c = orden[i]; if (c.a < p) continue;
          piezas.push(f.slice(p, c.a));
          if (c.top && c.a >= ultimoMdat) { p = c.b; continue; } /* detrás de todo el video: se saca de verdad */
          var hd = new Uint8Array(c.hl); /* en el medio: se tapa con 'free' para no mover nada */
          if (c.hl === 8) { hd[0] = c.s >>> 24; hd[1] = (c.s >> 16) & 255; hd[2] = (c.s >> 8) & 255; hd[3] = c.s & 255; }
          else { hd[3] = 1; hd[12] = c.s >>> 24; hd[13] = (c.s >> 16) & 255; hd[14] = (c.s >> 8) & 255; hd[15] = c.s & 255; }
          hd[4] = 0x66; hd[5] = 0x72; hd[6] = 0x65; hd[7] = 0x65;
          piezas.push(hd, new Uint8Array(c.b - c.a - c.hl)); p = c.b;
        }
        piezas.push(f.slice(p));
        return new Blob(piezas, { type: r.fmt === 'mov' ? 'video/quicktime' : 'video/mp4' });
      };
      return r;
    });
  }

  /* ───────── API del motor ───────── */
  function analizar(u8) {
    if (typeof Blob !== 'undefined' && u8 instanceof Blob) return video(u8);
    var r = jpeg(u8) || png(u8) || webp(u8);
    if (!r) return Promise.reject(new Error('Formato no compatible (usá JPG, PNG, WebP, MP4 o MOV)'));
    return (r.listo || Promise.resolve()).then(function () { return r; });
  }
  function resumen(r) {
    var o = r.hallado.slice(); if (r.gps && o.indexOf('Ubicación') < 0) o.push('Ubicación'); return o;
  }

  /* ───────── .zip sin compresión (las imágenes ya vienen comprimidas) ───────── */
  var TABLA = null;
  function crc32(u8) {
    if (!TABLA) { TABLA = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; TABLA[n] = c >>> 0; } }
    var x = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) x = TABLA[(x ^ u8[i]) & 255] ^ (x >>> 8); return (x ^ 0xFFFFFFFF) >>> 0;
  }
  function zip(archivos) { /* [{nombre, datos:Uint8Array}] */
    var enc = new TextEncoder(), locales = [], central = [], pos = 0, ahora = new Date();
    var hora = (ahora.getHours() << 11) | (ahora.getMinutes() << 5) | (ahora.getSeconds() >> 1), fecha = ((ahora.getFullYear() - 1980) << 9) | ((ahora.getMonth() + 1) << 5) | ahora.getDate();
    function w16(a, o, v) { a[o] = v & 255; a[o + 1] = (v >> 8) & 255; }
    function w32(a, o, v) { a[o] = v & 255; a[o + 1] = (v >>> 8) & 255; a[o + 2] = (v >>> 16) & 255; a[o + 3] = (v >>> 24) & 255; }
    archivos.forEach(function (f) {
      var nom = enc.encode(f.nombre), crc = crc32(f.datos), L = new Uint8Array(30 + nom.length), C = new Uint8Array(46 + nom.length);
      w32(L, 0, 0x04034b50); w16(L, 4, 20); w16(L, 6, 0x0800); w16(L, 8, 0); w16(L, 10, hora); w16(L, 12, fecha); w32(L, 14, crc); w32(L, 18, f.datos.length); w32(L, 22, f.datos.length); w16(L, 26, nom.length); w16(L, 28, 0); L.set(nom, 30);
      w32(C, 0, 0x02014b50); w16(C, 4, 20); w16(C, 6, 20); w16(C, 8, 0x0800); w16(C, 10, 0); w16(C, 12, hora); w16(C, 14, fecha); w32(C, 16, crc); w32(C, 20, f.datos.length); w32(C, 24, f.datos.length); w16(C, 28, nom.length); w32(C, 42, pos); C.set(nom, 46);
      locales.push(L, f.datos); central.push(C); pos += L.length + f.datos.length;
    });
    var cd = juntar(central), fin = new Uint8Array(22);
    w32(fin, 0, 0x06054b50); w16(fin, 8, archivos.length); w16(fin, 10, archivos.length); w32(fin, 12, cd.length); w32(fin, 16, pos);
    return new Blob(locales.concat([cd, fin]), { type: 'application/zip' });
  }

  var motor = { analizar: analizar, resumen: resumen, zip: zip, crc32: crc32 };
  if (typeof module !== 'undefined' && module.exports) module.exports = motor;
  root.qfaMetadatos = motor;

  /* ───────── interfaz ───────── */
  if (typeof document === 'undefined' || !document.getElementById('lmFile')) return;
  var $ = function (id) { return document.getElementById(id); };
  var MAX_N = 40, MAX_B = 60 * 1048576, MAX_V = 2 * 1073741824, OP = { icc: true, orientacion: true }; /* siempre se conservan el perfil de color y la orientación */
  var items = [], salida = [], urls = [], gen = 0; /* gen: cada "borrar" o carga nueva lo sube y corta lo que estaba en curso */
  var el = { drop: $('lmDrop'), file: $('lmFile'), lista: $('lmLista'), ver: $('lmVeredicto'), acc: $('lmAcc'), go: $('lmGo'), msg: $('lmMsg'), sal: $('lmSalidaBox'), salLista: $('lmSalida'), zip: $('lmZip'), res: $('lmRes'), borrar: $('lmBorrar'), borrarBox: $('lmBorrarBox'), estado: $('lmEstado') };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function peso(b) {
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b / 1024).toLocaleString('es-AR', { maximumFractionDigits: 1 }) + ' KB';
    return (b / 1048576).toLocaleString('es-AR', { maximumFractionDigits: 2 }) + ' MB';
  }
  function aviso(t) { el.msg.hidden = !t; el.msg.textContent = t || ''; }
  function mime(f) { return f === 'png' ? 'image/png' : f === 'webp' ? 'image/webp' : f === 'mov' ? 'video/quicktime' : f === 'mp4' ? 'video/mp4' : 'image/jpeg'; }
  function esVideo(f) { return /^video\//.test(f.type) || /\.(mp4|m4v|mov)$/i.test(f.name); }
  function hayVideo() { return items.some(function (x) { return x.video; }); }
  function soltarUrls() { urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = []; }
  function soltarUrl(u) { if (!u) return; URL.revokeObjectURL(u); var k = urls.indexOf(u); if (k >= 0) urls.splice(k, 1); }
  function anunciar(t) { el.estado.textContent = ''; setTimeout(function () { el.estado.textContent = t; }, 30); }
  function botonQuitar(attr, i, nombre) { return '<span class="cv-b"><button class="lm-x" type="button" ' + attr + '="' + i + '" aria-label="Quitar ' + esc(nombre) + '">Quitar</button></span>'; }
  /* Borra TODO lo cargado: imágenes en memoria, miniaturas, resultados y enlaces de descarga. Corta también lo que esté procesándose. */
  function borrarTodo() {
    gen++; soltarUrls(); items = []; salida = [];
    el.lista.innerHTML = ''; el.salLista.innerHTML = ''; el.sal.hidden = true; el.zip.hidden = true;
    el.ver.hidden = true; el.ver.innerHTML = ''; el.acc.hidden = true; el.go.disabled = true; el.go.textContent = 'Limpiar etiquetas de ia';
    el.borrarBox.hidden = true; aviso(''); anunciar('Se borraron todas las imágenes de este navegador.');
  }
  function conIA(it) { return !it.error && it.r.ia.length > 0; }
  var IC_IA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2 22 20.5H2L12 3.2Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 10v5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="17.8" r="1.5" fill="currentColor"/></svg>', IC_OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="m7.6 12.3 3 3 5.9-6.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function banner(nodo, tipo, titulo, sub) { /* tipo: 'ia' (rojo) o 'no' (verde) */
    nodo.className = 'lm-ver ' + tipo; nodo.hidden = false;
    nodo.innerHTML = '<span class="lm-vi">' + (tipo === 'ia' ? IC_IA : IC_OK) + '</span><span class="lm-vt"><strong>' + esc(titulo) + '</strong>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>';
  }

  function pintarLista() {
    var h = '', buenos = items.filter(function (x) { return !x.error; }), ia = items.filter(conIA);
    items.forEach(function (it, n) {
      if (it.error) { h += '<li class="cv-it err"><span class="cv-th pd-ext" aria-hidden="true">!</span><p class="cv-n">' + esc(it.nombre) + '</p><p class="cv-m">' + esc(it.error) + '</p>' + botonQuitar('data-q', n, it.nombre) + '</li>'; return; }
      var si = conIA(it), estado = si ? '<span class="lm-t ia">' + IC_IA + 'Se detectó IA</span><span class="lm-ia">' + it.r.ia.map(esc).join(' · ') + '</span>' : '<span class="lm-t no">' + IC_OK + 'No se detectó IA</span>';
      h += '<li class="cv-it ' + (si ? 'lm-si' : 'lm-no') + '">' + (it.video ? '<video class="cv-th" src="' + it.miniatura + '#t=0.1" muted playsinline preload="metadata" aria-hidden="true"></video>' : '<img class="cv-th" src="' + it.miniatura + '" alt="">') + '<p class="cv-n">' + esc(it.nombre) + '</p><p class="cv-m">' + peso(it.bytes.length) + ' · ' + (it.video ? 'VIDEO ' : '') + it.r.fmt.toUpperCase() + '<span class="lm-tags">' + estado + '</span></p>' + botonQuitar('data-q', n, it.nombre) + '</li>';
    });
    el.lista.innerHTML = h; el.borrarBox.hidden = !items.length;
    if (buenos.length) {
      var n = buenos.length, t, sub, v = hayVideo();
      if (!ia.length) { t = n === 1 ? 'No se detectó IA' : v ? 'No se detectó IA en ningún archivo' : 'No se detectó IA en ninguna imagen'; sub = n === 1 ? (v ? 'Este archivo no tiene etiquetas de IA: no hace falta limpiarlo.' : 'Esta imagen no tiene etiquetas de IA: no hace falta limpiarla.') : 'Revisamos ' + n + (v ? ' archivos y ninguno tiene etiquetas de IA.' : ' imágenes y ninguna tiene etiquetas de IA.'); banner(el.ver, 'no', t, sub); }
      else {
        t = n === 1 ? 'Se detectó IA' : ia.length === n ? 'Se detectó IA en ' + (v ? 'los ' + n + ' archivos' : 'las ' + n + ' imágenes') : 'Se detectó IA en ' + ia.length + ' de ' + n + (v ? ' archivos' : ' imágenes');
        sub = n === 1 ? (v ? 'Este archivo tiene etiquetas de IA. Tocá el botón para borrarlas.' : 'Esta imagen tiene etiquetas de IA. Tocá el botón para borrarlas.') : v ? 'Los que tienen IA están marcados. Los demás no se tocan.' : 'Las que tienen IA están marcadas. Las demás no se tocan.';
        banner(el.ver, 'ia', t, sub);
      }
    } else { el.ver.hidden = true; }
    el.acc.hidden = !ia.length;
    el.go.disabled = !ia.length;
    el.go.textContent = ia.length > 1 ? 'Limpiar etiquetas de ia de ' + ia.length + (hayVideo() ? ' archivos' : ' imágenes') : 'Limpiar etiquetas de ia';
  }
  function empezar(files) {
    aviso(''); files = Array.prototype.slice.call(files || []);
    if (!files.length) return;
    var g = ++gen; soltarUrls(); items = []; salida = []; el.sal.hidden = true; el.salLista.innerHTML = ''; el.zip.hidden = true; el.lista.innerHTML = ''; el.borrarBox.hidden = false;
    if (files.length > MAX_N) { aviso('Podés revisar hasta ' + MAX_N + ' archivos a la vez: tomé los primeros ' + MAX_N + '.'); files = files.slice(0, MAX_N); }
    el.ver.hidden = false; el.ver.className = 'lm-ver buscando'; el.ver.innerHTML = '<span class="lm-vt"><strong>Buscando etiquetas de IA…</strong></span>'; el.acc.hidden = true;
    Promise.all(files.map(function (f) {
      if (esVideo(f)) {
        if (f.size > MAX_V) return Promise.resolve({ nombre: f.name, error: 'Pesa más de 2 GB.' });
        return analizar(f).then(function (r) {
          var u = URL.createObjectURL(f); urls.push(u);
          return { nombre: f.name, file: f, video: true, bytes: { length: f.size }, r: r, miniatura: u };
        }).catch(function (e) { return { nombre: f.name, error: e && e.message ? e.message : 'No se pudo leer.' }; });
      }
      if (f.size > MAX_B) return Promise.resolve({ nombre: f.name, error: 'Pesa más de 60 MB.' });
      return f.arrayBuffer().then(function (ab) {
        var u8 = new Uint8Array(ab);
        return analizar(u8).then(function (r) {
          var u = URL.createObjectURL(new Blob([u8], { type: mime(r.fmt) })); urls.push(u);
          return { nombre: f.name, bytes: u8, r: r, miniatura: u };
        });
      }).catch(function (e) { return { nombre: f.name, error: e && e.message ? e.message : 'No se pudo leer.' }; });
    })).then(function (nuevos) { if (g !== gen) { nuevos.forEach(function (x) { soltarUrl(x.miniatura); }); return; } items = nuevos; pintarLista(); });
  }

  function limpiarTodo() {
    var g = gen, aLimpiar = items.filter(conIA), hechos = [];
    if (!aLimpiar.length) return;
    el.go.disabled = true; aviso(''); salida = [];
    aLimpiar.reduce(function (p, it, k) {
      return p.then(function () {
        if (g !== gen) return;
        el.go.textContent = 'Limpiando ' + (k + 1) + ' de ' + aLimpiar.length + '…';
        var sal = it.r.limpiar(OP);
        return analizar(sal).then(function (v) {
          if (g !== gen) return;
          var m = it.nombre.lastIndexOf('.'), base = m > 0 ? it.nombre.slice(0, m) : it.nombre, ext = it.video ? (/\.[a-z0-9]+$/i.exec(it.nombre) || ['.' + it.r.fmt])[0].toLowerCase() : it.r.fmt === 'jpg' ? '.jpg' : '.' + it.r.fmt;
          var nombre = base + '-limpio' + ext, n = 2; while (hechos.indexOf(nombre) >= 0) nombre = base + '-limpio-' + n++ + ext; hechos.push(nombre);
          var url = URL.createObjectURL(new Blob([sal], { type: mime(it.r.fmt) })); urls.push(url);
          salida.push({ nombre: nombre, video: !!it.video, datos: sal, url: url, antes: it.bytes.length, despues: sal.length || sal.size, quitado: resumen(it.r), ia: it.r.ia, resto: resumen(v).concat(v.ia) });
        });
      });
    }, Promise.resolve()).then(function () { if (g === gen) mostrarSalida(); }, function (e) { if (g !== gen) return; aviso('No se pudieron limpiar las etiquetas: ' + (e && e.message ? e.message : 'error')); pintarLista(); });
  }
  function mostrarSalida() {
    var h = '', todas = true;
    salida.forEach(function (s, k) {
      var ok = !s.resto.length; if (!ok) todas = false;
      var l = ok ? '<b>Se limpió:</b> ' + (s.quitado.length ? s.quitado.map(esc).join(', ') : 'marcas de IA') : '<b class="mas">No se pudo limpiar todo. Quedó: ' + s.resto.map(esc).join(', ') + '</b>';
      var dif = s.antes - s.despues;
      h += '<li class="cv-it ' + (ok ? 'lm-no' : 'lm-si') + '"><span class="cv-th pd-ext" aria-hidden="true">' + (ok ? '✓' : '!') + '</span><p class="cv-n">' + esc(s.nombre) + '</p><p class="cv-m">' + l + '<br>' + peso(s.antes) + ' → ' + peso(s.despues) + (dif > 0 ? ' (−' + peso(dif) + ')' : '') + '</p><span class="cv-b"><a class="cv-d" href="' + s.url + '" download="' + esc(s.nombre) + '" aria-label="Descargar ' + esc(s.nombre) + '">Descargar</a><button class="lm-x" type="button" data-qs="' + k + '" aria-label="Quitar ' + esc(s.nombre) + '">Quitar</button></span></li>';
    });
    el.salLista.innerHTML = h;
    var imgs = salida.filter(function (s) { return !s.video; }).length; el.zip.hidden = imgs < 2; el.zip.textContent = imgs < salida.length ? 'Descargar imágenes (.zip)' : 'Descargar todo (.zip)';
    el.lista.innerHTML = ''; el.acc.hidden = true; el.ver.hidden = true; el.sal.hidden = false; el.borrarBox.hidden = false;
    var sinIA = items.filter(function (x) { return !x.error && !conIA(x); }).length;
    banner(el.res, todas ? 'no' : 'ia', todas ? 'Listo: ya no hay etiquetas de IA' : 'Atención: en alguna quedaron datos', (salida.length === 1 ? (hayVideo() ? 'Se limpió 1 archivo' : 'Se limpió 1 imagen') : 'Se limpiaron ' + salida.length + (hayVideo() ? ' archivos' : ' imágenes')) + (todas ? ' y no quedó ninguna marca.' : ', pero en alguna quedaron datos.') + (sinIA ? ' ' + sinIA + (hayVideo() ? (sinIA === 1 ? ' archivo sin IA no se tocó.' : ' archivos sin IA no se tocaron.') : (sinIA === 1 ? ' imagen sin IA no se tocó.' : ' imágenes sin IA no se tocaron.')) : ''));
    el.sal.hidden = false;
  }

  el.file.addEventListener('change', function () { empezar(el.file.files); el.file.value = ''; });
  ['dragenter', 'dragover'].forEach(function (ev) { el.drop.addEventListener(ev, function (e) { e.preventDefault(); el.drop.classList.add('over'); }); });
  ['dragleave', 'drop'].forEach(function (ev) { el.drop.addEventListener(ev, function (e) { e.preventDefault(); el.drop.classList.remove('over'); }); });
  el.drop.addEventListener('drop', function (e) { empezar(e.dataTransfer && e.dataTransfer.files); });
  el.go.addEventListener('click', limpiarTodo);
  el.borrar.addEventListener('click', borrarTodo);
  el.lista.addEventListener('click', function (e) { /* quitar una imagen de la lista */
    var b = e.target.closest && e.target.closest('[data-q]'); if (!b) return;
    var it = items[+b.getAttribute('data-q')]; if (!it) return;
    soltarUrl(it.miniatura); items.splice(+b.getAttribute('data-q'), 1); it.bytes = null;
    if (!items.length) borrarTodo(); else { pintarLista(); anunciar('Se quitó ' + it.nombre + '.'); }
  });
  el.salLista.addEventListener('click', function (e) { /* quitar un resultado ya limpio */
    var b = e.target.closest && e.target.closest('[data-qs]'); if (!b) return;
    var k = +b.getAttribute('data-qs'), s = salida[k]; if (!s) return;
    soltarUrl(s.url); salida.splice(k, 1); s.datos = null;
    if (!salida.length) borrarTodo(); else { mostrarSalida(); anunciar('Se quitó ' + s.nombre + '.'); }
  });
  el.zip.addEventListener('click', function () {
    var a = document.createElement('a'), u = URL.createObjectURL(zip(salida.filter(function (s) { return !s.video; }).map(function (s) { return { nombre: s.nombre, datos: s.datos }; })));
    urls.push(u); a.href = u; a.download = 'imagenes-limpias.zip'; document.body.appendChild(a); a.click(); a.remove();
  });
})(typeof self !== 'undefined' ? self : this);
