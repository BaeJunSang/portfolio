if (document.documentElement.dataset.work === 'jeonho-vr') {
  const launch = document.createElement('button');
  launch.className = 'walk-open';
  launch.type = 'button';
  launch.setAttribute('aria-haspopup', 'dialog');
  launch.innerHTML = `<svg viewBox="0 0 32 24" aria-hidden="true"><path d="M15 18C7 18 2 15 2 12s6-6 14-6 14 3 14 6c0 2-3 4-7 5M11 14l4 4-4 4"/></svg>360° 산책하기`;
  document.querySelector('.cover-art').append(launch);

  // 같은 30m를 15m씩, 6m씩 이동하는 경우를 나란히 그린다.
  const intervals = document.querySelector('#solve .facts-row');
  intervals.querySelectorAll('div').forEach((row, index) => {
    const scale = document.createElement('span');
    scale.setAttribute('aria-hidden', 'true');
    scale.innerHTML = '<i></i>'.repeat(index ? 6 : 3);
    row.append(scale);
  });
  const scaleLabel = document.createElement('p');
  scaleLabel.className = 'scale-label';
  scaleLabel.textContent = '30m 구간을 예로 들면, 두 번에 지나던 길을 다섯 번에 나눠 둘러봅니다.';
  intervals.after(scaleLabel);
  const handover = document.createElement('p');
  handover.className = 'handover';
  handover.innerHTML = '<strong>납품 이후</strong> 담당 선생님이 직접 체험한 뒤 추가 수정 없이 납품을 마쳤습니다. 이후 같은 방식으로 김포 장릉을 촬영해 해설을 담은 별도 앱도 만들었습니다.';
  document.querySelector('#proof .stack').append(handover);
  const labels = document.createElement('div');
  labels.className = 'photo-labels';
  labels.setAttribute('aria-hidden', 'true');
  labels.innerHTML = '<span>원본</span><span>보정본</span>';
  document.querySelector('#proof .ev-media').append(labels);

  const dialog = document.createElement('dialog');
  dialog.className = 'walk';
  dialog.setAttribute('aria-label', '전호습지 산책로 360° 체험');
  dialog.innerHTML = `
    <header><strong>전호습지 산책로</strong><span>세 지점 미리보기</span>
      <button class="walk-close" aria-label="닫기">×</button></header>
    <div class="walk-photo">
      <canvas tabindex="0" autofocus aria-label="산책로 파노라마" aria-describedby="walk-tip"></canvas>
      <button class="walk-step" hidden></button>
      <p role="status"></p>
    </div>
    <footer>
      <p id="walk-tip">좌우로 드래그하거나 ← → 키로 둘러보세요.</p>
      <button class="walk-front">정면 보기</button>
      <div><button class="walk-prev">이전 지점</button><output></output><button class="walk-next">다음 지점</button></div>
    </footer>`;
  document.body.append(dialog);
  const canvas = dialog.querySelector('canvas'), ctx = canvas.getContext('2d', { alpha: false });
  const step = dialog.querySelector('.walk-step'), status = dialog.querySelector('[role=status]');
  const prev = dialog.querySelector('.walk-prev'), next = dialog.querySelector('.walk-next');
  const turn = Math.PI * 2;
  let photo, point, yaw, dragX, frame;

  // p001~003의 수평 360° × 수직 60° 구간. 원본 y=1248~2528에서 수평선은 52.5%다.
  function draw() {
    frame = 0;
    if (!photo || !dialog.open) return;
    const { width, height } = canvas;
    const focal = Math.max(height, width / 2);
    const radius = photo.width / turn;
    const center = photo.width * .505 + yaw * radius;
    for (let x = 0; x < width; x++) {
      const dx = x + .5 - width / 2;
      const u = (center + radius * Math.atan(dx / focal) + photo.width) % photo.width;
      const h = 2 * radius * Math.atan(height / (2 * Math.hypot(dx, focal)));
      ctx.drawImage(photo, Math.min(u, photo.width - 1), photo.height * .525 - h / 2, 1, h, x, 0, 1, height);
    }
    const forward = Math.cos(yaw) > 0;
    const x = .5 - Math.tan(yaw) * focal / width;
    const out = x < .12 || x > .88 || (forward ? point === 3 : point === 1);
    if (out && document.activeElement === step) canvas.focus({ preventScroll: true });
    step.hidden = out;
    step.style.left = x * 100 + '%';
    step.setAttribute('aria-label', forward ? '앞쪽 다음 지점으로 이동' : '뒤쪽 이전 지점으로 이동');
  }
  function face(angle) {
    yaw = angle % turn;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  new ResizeObserver(() => {
    if (!dialog.open) return;
    const scale = Math.min(devicePixelRatio, 1440 / canvas.clientWidth);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    face(yaw);
  }).observe(canvas);

  let loading;
  async function visit(index) {
    if (index < 1 || index > 3) return;
    const img = new Image();
    loading = img;
    status.textContent = '사진을 불러오는 중입니다.';
    img.src = 'assets/img/jeonho-vr-walk-' + index + '.webp';
    try {
      await img.decode();
      if (loading !== img) return;
      photo = img;
      point = index;
      status.textContent = '';
      dialog.querySelector('output').textContent = point + ' / 3';
      const focus = document.activeElement;
      if (point === 1 && focus === prev) canvas.focus({ preventScroll: true });
      prev.disabled = point === 1;
      next.disabled = false;
      next.textContent = point === 3 ? '처음으로' : '다음 지점';
      face(yaw);
    } catch {
      if (loading === img) status.textContent = '사진을 불러오지 못했습니다. 다시 시도해 주세요.';
    }
  }
  launch.onclick = () => {
    point = 1;
    yaw = 0;
    prev.disabled = next.disabled = step.hidden = true;
    dialog.querySelector('output').textContent = '';
    dialog.showModal();
    visit(1);
  };
  dialog.querySelector('.walk-close').onclick = () => dialog.close();
  dialog.querySelector('.walk-front').onclick = () => face(0);
  prev.onclick = () => visit(point - 1);
  next.onclick = () => {
    if (point === 3) { face(0); visit(1); }
    else visit(point + 1);
  };
  step.onclick = () => visit(point + (Math.cos(yaw) > 0 ? 1 : -1));
  dialog.onclose = () => {
    loading = photo = null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  dialog.onkeydown = e => {
    e.stopPropagation();
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      face(yaw + (e.key === 'ArrowRight' ? 1 : -1) * turn / 24);
    }
  };
  dialog.onwheel = e => e.stopPropagation();
  canvas.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    dragX = e.clientX;
  };
  canvas.onpointermove = e => {
    if (!e.isPrimary || !canvas.hasPointerCapture(e.pointerId)) return;
    face(yaw + (dragX - e.clientX) / Math.max(canvas.clientHeight, canvas.clientWidth / 2));
    dragX = e.clientX;
  };
}
