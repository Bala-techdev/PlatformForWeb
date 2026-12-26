export function formatBytesCompact(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  const kb = n / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function computeTargetDimensions({
  naturalWidth,
  naturalHeight,
  targetWidth = 0,
  targetHeight = 0,
  lockAspectRatio = true,
}) {
  const nw = Math.max(1, Math.round(naturalWidth));
  const nh = Math.max(1, Math.round(naturalHeight));
  const tw = Math.max(0, Math.round(Number(targetWidth) || 0));
  const th = Math.max(0, Math.round(Number(targetHeight) || 0));

  if (tw === 0 && th === 0) return { width: nw, height: nh };
  if (!lockAspectRatio) {
    return {
      width: tw > 0 ? tw : nw,
      height: th > 0 ? th : nh,
    };
  }
  if (tw > 0 && th === 0) {
    return { width: tw, height: Math.max(1, Math.round((tw / nw) * nh)) };
  }
  if (th > 0 && tw === 0) {
    return { width: Math.max(1, Math.round((th / nh) * nw)), height: th };
  }
  // Both provided with lockAspectRatio: fit inside box without distortion
  const scale = Math.min(tw / nw, th / nh);
  return {
    width: Math.max(1, Math.round(nw * scale)),
    height: Math.max(1, Math.round(nh * scale)),
  };
}
