export type RGB = { r: number; g: number; b: number };

export function paceToColor(pace: number): string {
  const minPace = 3;
  const maxPace = 8;
  const t = Math.max(0, Math.min(1, (pace - minPace) / (maxPace - minPace)));

  const green: RGB = { r: 34, g: 197, b: 94 };
  const yellow: RGB = { r: 234, g: 179, b: 8 };
  const red: RGB = { r: 239, g: 68, b: 68 };

  let color: RGB;
  if (t < 0.5) {
    const localT = t * 2;
    color = {
      r: Math.round(green.r + (yellow.r - green.r) * localT),
      g: Math.round(green.g + (yellow.g - green.g) * localT),
      b: Math.round(green.b + (yellow.b - green.b) * localT),
    };
  } else {
    const localT = (t - 0.5) * 2;
    color = {
      r: Math.round(yellow.r + (red.r - yellow.r) * localT),
      g: Math.round(yellow.g + (red.g - yellow.g) * localT),
      b: Math.round(yellow.b + (red.b - yellow.b) * localT),
    };
  }

  return `rgb(${color.r}, ${color.g}, ${color.b})`;
}

export function densityToHeatmapColor(density: number, maxDensity: number = 50): string {
  const t = Math.max(0, Math.min(1, density / maxDensity));

  const blue: RGB = { r: 59, g: 130, b: 246 };
  const cyan: RGB = { r: 34, g: 211, b: 238 };
  const green: RGB = { r: 34, g: 197, b: 94 };
  const yellow: RGB = { r: 234, g: 179, b: 8 };
  const orange: RGB = { r: 249, g: 115, b: 22 };
  const red: RGB = { r: 239, g: 68, b: 68 };

  let color: RGB;
  if (t < 0.2) {
    const localT = t / 0.2;
    color = lerpRGB(blue, cyan, localT);
  } else if (t < 0.4) {
    const localT = (t - 0.2) / 0.2;
    color = lerpRGB(cyan, green, localT);
  } else if (t < 0.6) {
    const localT = (t - 0.4) / 0.2;
    color = lerpRGB(green, yellow, localT);
  } else if (t < 0.8) {
    const localT = (t - 0.6) / 0.2;
    color = lerpRGB(yellow, orange, localT);
  } else {
    const localT = (t - 0.8) / 0.2;
    color = lerpRGB(orange, red, localT);
  }

  return `rgb(${color.r}, ${color.g}, ${color.b})`;
}

export function heartRateToColor(heartRate: number): string {
  if (heartRate < 60) return '#60a5fa';
  if (heartRate < 100) return '#22c55e';
  if (heartRate < 140) return '#eab308';
  if (heartRate < 170) return '#f97316';
  return '#ef4444';
}

export function bloodOxygenToColor(oxygen: number): string {
  if (oxygen >= 98) return '#22c55e';
  if (oxygen >= 95) return '#eab308';
  return '#ef4444';
}

export function statusToColor(status: string): string {
  switch (status) {
    case 'normal':
    case 'resolved':
    case 'approved':
    case 'delivered':
    case 'completed':
    case 'idle':
      return '#22c55e';
    case 'busy':
    case 'low':
    case 'warning':
    case 'pending':
    case 'dispatched':
    case 'signing':
    case 'pending_leader':
    case 'pending_material':
    case 'pending_director':
    case 'delivering':
    case 'following':
    case 'patrolling':
    case 'active':
      return '#eab308';
    case 'emergency':
    case 'critical':
    case 'rejected':
    case 'returning':
      return '#ef4444';
    case 'draft':
      return '#94a3b8';
    default:
      return '#64748b';
  }
}

export function densityLevelToColor(level: 'normal' | 'warning' | 'critical'): string {
  switch (level) {
    case 'normal':
      return '#22c55e';
    case 'warning':
      return '#eab308';
    case 'critical':
      return '#ef4444';
  }
}

export function runnerStatusColor(isAbnormal: boolean, isRecordBreaking: boolean): string {
  if (isAbnormal) return '#ef4444';
  if (isRecordBreaking) return '#a855f7';
  return '#3b82f6';
}

function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function lerpRGB(a: RGB, b: RGB, t: number): RGB {
  return {
    r: lerp(a.r, b.r, t),
    g: lerp(a.g, b.g, t),
    b: lerp(a.b, b.b, t),
  };
}

export function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 };
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
}
