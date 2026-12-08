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
  async function fileToText(file) {
    if (!file) throw fail('No file chosen.');
    var name = (file.name || '').toLowerCase(), ext = (name.match(/\.([a-z0-9]+)$/) || [])[1];
    if (['pdf', 'docx', 'txt', 'md'].indexOf(ext) < 0) throw fail('Unsupported file type. Please use a PDF, DOCX, TXT or MD file.');
    if (file.size > MAX) throw fail('This file is over 5 MB. Please use a smaller file or paste the text.');
    if (ext === 'pdf') return pdfText(await file.arrayBuffer());
    if (ext === 'docx') {
      var r;
      try { r = await g.mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() }); }
      catch (e) { throw fail('This DOCX could not be read. Try a PDF or paste the text.'); }
      var t = (r.value || '').trim();
      if (!t) throw fail('This document has no readable text; paste the text instead.');
      return { text: t, kind: 'docx' };
    }
    var tx = (await file.text()).trim();
    if (!tx) throw fail('This file is empty.');
    return { text: tx, kind: ext };
  }
  g.JC_filetext = { fileToText: fileToText };
})(typeof self !== 'undefined' ? self : window);
