// Talks to the backend, and gets pictures ready before they are sent.
export class Problem extends Error { constructor(message, status) { super(message); this.status = status; } }

export async function call(path, { method = 'GET', body } = {}) {
  let r;
  try {
    r = await fetch(`/api/${path}`, { method, ...(body instanceof Blob ? { body } : body ? { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}) });
  } catch { throw new Problem('No internet right now. Your text is safe in this window.', 0); }
  const data = await r.json().catch(() => null);
  if (!r.ok) throw new Problem(data?.error ?? 'The server didn’t answer. Try again in a minute.', r.status);
  return data;
}

const toBlob = (canvas, type, quality) => new Promise((done) => canvas.toBlob(done, type, quality));

// Big photos are made smaller here. This also removes the place and phone details a camera hides in a photo.
export async function sendPicture(file, max = 1600) {
  if (!file.type.startsWith('image/')) throw new Problem('That file isn’t a picture. Use JPG, PNG, WebP or GIF.');
  let bitmap;
  try { bitmap = await createImageBitmap(file); } catch { throw new Problem('This picture can’t be opened here. Save it as JPG or PNG and try again.'); }
  let { width, height } = bitmap;
  let blob = file;
  if (file.type !== 'image/gif') {
    const scale = Math.min(1, max / width, 2400 / height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
    const canvas = Object.assign(document.createElement('canvas'), { width, height });
    const pen = canvas.getContext('2d');
    pen.imageSmoothingQuality = 'high';
    pen.drawImage(bitmap, 0, 0, width, height);
    blob = await toBlob(canvas, 'image/webp', 0.86);
    if (blob.type !== 'image/webp') { // Safari can't write WebP
      pen.globalCompositeOperation = 'destination-over';
      pen.fillStyle = '#fff';
      pen.fillRect(0, 0, width, height);
      blob = await toBlob(canvas, 'image/jpeg', 0.86);
    }
  }
  bitmap.close();
  const { src } = await call('media', { method: 'POST', body: blob });
  return { src, width, height };
}

const load = (src) => new Promise((done, no) => { const i = new Image(); i.onload = () => done(i); i.onerror = no; i.src = src; });

// The picture people see when the post is shared on LinkedIn or WhatsApp.
export async function shareImage({ title, topic, cover, lang }) {
  const c = Object.assign(document.createElement('canvas'), { width: 1200, height: 630 });
  const g = c.getContext('2d');
  const display = "'Archivo Condensed', 'Khand', Impact, sans-serif";
  const hand = lang === 'hi' ? "'Khand', 'Kalam', cursive" : "'Kalam', cursive";
  await Promise.all([document.fonts.load(`900 90px ${display}`, title), document.fonts.load(`700 40px ${hand}`, topic || 'Blog'), document.fonts.load("600 30px 'Hanken'", 'Munna')]).catch(() => {});
  const ink = '#15131c';
  g.fillStyle = '#fbfaf3'; g.fillRect(0, 0, 1200, 630);
  g.fillStyle = '#e3e9f6';
  for (let x = 28; x < 1200; x += 35) g.fillRect(x, 0, 1.5, 630);
  for (let y = 28; y < 630; y += 35) g.fillRect(0, y, 1200, 1.5);
  const photo = cover ? await load(cover).catch(() => null) : null;
  const room = photo ? 610 : 1050;

  // Title: the biggest size that fits in four lines
  const wrap = (size) => {
    g.font = `900 ${size}px ${display}`;
    g.wordSpacing = `${size * 0.07}px`;
    const lines = [''];
    for (const w of title.split(/\s+/)) {
      const next = lines.at(-1) ? `${lines.at(-1)} ${w}` : w;
      if (g.measureText(next).width > room && lines.at(-1)) lines.push(w); else lines[lines.length - 1] = next;
    }
    return lines;
  };
  const tall = /[\u0900-\u097f]/.test(title) ? 1.2 : 1;
  let size = photo ? 92 : 124;
  let lines = wrap(size);
  while (size > 34 && (lines.length * size * tall > 330 || lines.length > 4 || lines.some((l) => g.measureText(l).width > room))) { size -= 4; lines = wrap(size); }
  const top = 84;
  if (topic) {
    g.wordSpacing = '0px';
    g.font = `700 38px ${hand}`;
    const w = Math.min(room - 30, g.measureText(topic).width);
    g.fillStyle = '#ffc629'; g.fillRect(70, top - 8, w + 24, 26);
    g.fillStyle = ink; g.fillText(topic, 82, top + 14, room - 30);
  }
  g.fillStyle = ink; g.font = `900 ${size}px ${display}`; g.wordSpacing = `${size * 0.07}px`;
  const start = top + (topic ? 50 : 0) + size * 0.86 * (tall > 1 ? 1.12 : 1);
  lines.forEach((l, i) => g.fillText(l, 72, start + i * size * tall));
  g.wordSpacing = '0px';

  if (photo) {
    g.save(); g.translate(942, 292); g.rotate(0.035);
    g.fillStyle = ink; g.fillRect(-197 + 10, -205 + 10, 394, 410);
    g.fillStyle = '#fff'; g.fillRect(-197, -205, 394, 410);
    g.strokeStyle = ink; g.lineWidth = 6; g.strokeRect(-197, -205, 394, 410);
    const [w, h] = [362, 378];
    const s = Math.max(w / photo.width, h / photo.height);
    g.drawImage(photo, (photo.width - w / s) / 2, (photo.height - h / s) / 2, w / s, h / s, -w / 2, -h / 2, w, h);
    g.fillStyle = '#ffc629e6'; g.rotate(-0.08); g.fillRect(-62, -226, 124, 36);
    g.restore();
  }

  g.fillStyle = ink; g.fillRect(0, 520, 1200, 110);
  g.save(); g.translate(108, 575); g.rotate(-0.08);
  g.fillStyle = '#2b59ff'; g.beginPath(); g.roundRect(-36, -32, 72, 64, 13); g.fill();
  g.fillStyle = '#fff'; g.font = "900 40px 'Archivo Condensed', Impact, sans-serif"; g.textAlign = 'center'; g.fillText('MK', 0, 14); g.restore();
  g.fillStyle = '#fbfaf3'; g.font = "600 32px 'Hanken', sans-serif"; g.fillText('Munna Kumar', 168, 586);
  g.textAlign = 'right'; g.fillStyle = '#ffc629'; g.fillText('munnakumar.in', 1128, 586);
  const blob = await toBlob(c, 'image/jpeg', 0.88);
  return (await call('media', { method: 'POST', body: blob })).src;
}
