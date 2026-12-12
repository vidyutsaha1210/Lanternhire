// On-device resume text extraction. Nothing is uploaded. Exposes global JC_filetext.fileToText(file).
(function (g) {
  var MAX = 5 * 1024 * 1024, pdfjs = null;
  function fail(m) { var e = new Error(m); e.friendly = true; return e; }
  async function loadPdf() {
    if (pdfjs) return pdfjs;
    pdfjs = await import(chrome.runtime.getURL('vendor/pdf.min.mjs'));
    pdfjs.GlobalWorkerOptions.workerSrc = chrome.runtime.getURL('vendor/pdf.worker.min.mjs');
    return pdfjs;
  }
  async function pdfText(buf) {
    var lib = await loadPdf(), doc;
    try { doc = await lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise; }
    catch (e) {
      if (e && e.name === 'PasswordException') throw fail('This PDF is password-protected. Remove the password, or try a DOCX or paste the text.');
      throw fail('This PDF could not be read. Try a DOCX or paste the text.');
    }
    var out = [];
    for (var i = 1; i <= doc.numPages; i++) {
      var c = await (await doc.getPage(i)).getTextContent(), line = '';
      c.items.forEach(function (it) { line += it.str; line += it.hasEOL ? '\n' : ''; });
      out.push(line);
    }
    var text = out.join('\n').trim();
    if (text.replace(/\s/g, '').length < 20) throw fail('This PDF has no readable text; try a DOCX or paste the text.');
    return { text: text, kind: 'pdf', pages: doc.numPages };
  }
  // A DOCX is a zip. Before anything is unpacked: read the file list at the end of the zip, then unpack every entry into a counter (never into memory) and refuse a file that
  // really expands past the limit, whatever sizes it claims (a "zip bomb").
  var ZIP_MAX = 60 * 1024 * 1024;
  async function inflatedSize(data, cap) {
    var rd = new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).body.getReader(), n = 0;
    for (;;) { var c = await rd.read(); if (c.done) return n; n += c.value.length; if (n > cap) { try { await rd.cancel(); } catch (e) {} return n; } }
  }
  async function zipSafe(buf) {
    try {
      var b = new Uint8Array(buf), n = b.length, dv = new DataView(b.buffer, b.byteOffset, b.byteLength), eocd = -1;
      for (var i = n - 22; i >= Math.max(0, n - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
      if (eocd < 0) return false;
      var count = dv.getUint16(eocd + 10, true), off = dv.getUint32(eocd + 16, true), total = 0, k = 0;
      // Only one reading of the file is possible: the list sits exactly in front of the end record, the end record ends the file, and the entries follow one another from the first byte
      // with nothing in between, so every reader sees the same entries.
      var cdSize = dv.getUint32(eocd + 12, true); if (eocd + 22 !== n || off + cdSize !== eocd) return false;
      if (count < 1 || count > 3000 || off >= eocd) return false;
      var expect = 0, cd0 = off;
      // Walk every entry up to the end of the file list; do not trust the count the file states (a reader may keep going past it).
      while (off < eocd) {
        if (++k > 3000) return false;
        if (off + 46 > n || dv.getUint32(off, true) !== 0x02014b50) return false;
        var method = dv.getUint16(off + 10, true), csize = dv.getUint32(off + 20, true), lho = dv.getUint32(off + 42, true);
        if (csize === 0xFFFFFFFF || lho + 30 > n || dv.getUint32(lho, true) !== 0x04034b50) return false;
        var start = lho + 30 + dv.getUint16(lho + 26, true) + dv.getUint16(lho + 28, true); if (start + csize > n) return false;
        if (lho !== expect) return false; // entries must follow each other exactly
        var flags = dv.getUint16(off + 8, true), end = start + csize;
        if (flags & 8) { end += (end + 4 <= n && dv.getUint32(end, true) === 0x08074b50) ? 16 : 12; }
        expect = end;
        var data = b.subarray(start, start + csize), real;
        if (method === 0) real = csize; else if (method === 8) real = await inflatedSize(data, ZIP_MAX - total); else return false;
        total += real; if (total > ZIP_MAX) return false;
        off += 46 + dv.getUint16(off + 28, true) + dv.getUint16(off + 30, true) + dv.getUint16(off + 32, true);
      }
      return off === eocd && k === count && expect === cd0;
    } catch (e) { return false; }
  }
  async function fileToText(file) {
    if (!file) throw fail('No file chosen.');
    var name = (file.name || '').toLowerCase(), ext = (name.match(/\.([a-z0-9]+)$/) || [])[1];
    if (['pdf', 'docx', 'txt', 'md'].indexOf(ext) < 0) throw fail('Unsupported file type. Please use a PDF, DOCX, TXT or MD file.');
    if (file.size > MAX) throw fail('This file is over 5 MB. Please use a smaller file or paste the text.');
    if (ext === 'pdf') return pdfText(await file.arrayBuffer());
    if (ext === 'docx') {
      var r, ab = await file.arrayBuffer();
      if (!(await zipSafe(ab))) throw fail('This DOCX could not be read. Try a PDF or paste the text.');
      try { r = await g.mammoth.extractRawText({ arrayBuffer: ab }); }
      catch (e) { throw fail('This DOCX could not be read. Try a PDF or paste the text.'); }
      var t = (r.value || '').trim();
      if (!t) throw fail('This document has no readable text; paste the text instead.');
      return { text: t, kind: 'docx' };
    }
    var tx = (await file.text()).trim();
    if (!tx) throw fail('This file is empty.');
    return { text: tx, kind: ext };
  }
  g.JC_filetext = { fileToText: fileToText, zipSafe: zipSafe };
})(typeof self !== 'undefined' ? self : window);
