// 파일 받기: 전체 시간이 아니라 '받는 도중 멈춘 시간'을 잰다.
// 느려도 조금씩 오고 있으면 끝까지 기다리고, 5초 동안 하나도 안 오면 끊고 다시 받는다(모두 5번).
const STALL = 5000, TRIES = 5;
export async function grab(url) {
  for (let i = 0; ; i++) {
    const ac = new AbortController();
    let timer;
    const beat = () => { clearTimeout(timer); timer = setTimeout(() => ac.abort(), STALL + i * 2500); };
    try {
      beat();
      // 다시 받을 때는 받다 만 저장본을 쓰지 않고 새로 받아 저장해 둔다(뒤이은 import가 이 저장본을 쓴다)
      const r = await fetch(url, { signal: ac.signal, cache: i ? 'reload' : 'default' });
      if (!r.ok) throw new Error(`${url} ${r.status}`);
      beat();
      if (!r.body) return await r.arrayBuffer();
      const reader = r.body.getReader(), parts = [];
      let size = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value); size += value.length;
        beat();
      }
      const all = new Uint8Array(size);
      let at = 0;
      for (const p of parts) { all.set(p, at); at += p.length; }
      return all.buffer;
    } catch (e) {
      if (i >= TRIES - 1) throw e;
    } finally { clearTimeout(timer); }
    await new Promise((r) => setTimeout(r, 400 * (i + 1)));
  }
}
