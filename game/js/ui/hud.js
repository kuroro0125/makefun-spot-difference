// HUD chips: stage, found pips, timer bar, hearts, live score, combo + decay bar, hint/zoom/mute/pause.
export function renderHud(el, s, cb) {
  const pips = Array.from({ length: s.total }, (_, i) =>
    `<span class="pip${i < s.found ? ' on' : ''}"></span>`).join('');
  const hearts = Array.from({ length: s.maxLives }, (_, i) =>
    `<span class="${i < s.lives ? '' : 'lost'}">♥</span>`).join('');
  const frac = Math.max(0, Math.min(1, s.timeLeft / s.timeTotal));
  const secs = Math.max(0, Math.ceil(s.timeLeft));
  el.innerHTML = `
    <div class="chip stage-chip"><div>
      <span class="lab">${s.kicker}</span>
      <span class="val">${s.title}</span>
      <div class="sub">${s.themeName}</div></div></div>
    <div class="chip"><div><span class="lab">Differences</span>
      <div class="pips">${pips}</div></div>
      <div><span class="val">${s.found}/${s.total}</span>
      <span class="lab">${s.total - s.found} left</span></div></div>
    <div class="chip timer-chip${s.timerFlash ? ' flash' : ''}">
      <div class="timer-top"><span class="lab">Gallery bell${s.timerFlash ? ' <span class="minus5">−5s</span>' : ''}</span>
      <span class="val" style="font-size:19px">${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</span></div>
      <div class="timer-track"><div class="timer-fill${frac < 0.22 ? ' low' : ''}" style="width:${(frac * 100).toFixed(1)}%"></div></div>
    </div>
    <div class="chip"><div><span class="lab">Lives</span><div class="hearts">${hearts}</div></div></div>
    <div class="chip score-chip"><div><span class="lab">Score</span>
      <span class="val">${s.score.toLocaleString()}</span></div></div>
    <div class="chip combo-chip${s.combo >= 2 ? ' hot' : ''}"><div class="combo-inner">
      <span class="lab">Combo${s.combo >= 1 ? ' · keep it alive' : ''}</span>
      <span class="val">${s.combo >= 2 ? '✦' : ''}×${Math.max(1, s.combo)}</span>
      <div class="combo-track"><div class="combo-fill" style="width:${Math.round(Math.max(0, Math.min(1, s.comboFrac || 0)) * 100)}%"></div></div>
      </div></div>
    <div class="chip" style="gap:7px">
      <button class="hud-btn" data-act="hint" ${s.hints <= 0 ? 'disabled' : ''} title="Hint (H)">✦ Hint ${s.hints}</button>
      <button class="hud-btn${s.zoom ? ' active' : ''}" data-act="zoom" title="Zoom lens (Z)">◎</button>
      <button class="hud-btn" data-act="mute" title="Mute (M)">${s.muted ? '♪̸' : '♪'}</button>
      <button class="hud-btn" data-act="menu" title="Pause (Esc)">❚❚</button>
    </div>`;
  el.querySelectorAll('[data-act]').forEach((b) =>
    b.addEventListener('click', () => cb[b.dataset.act] && cb[b.dataset.act]()));
}
