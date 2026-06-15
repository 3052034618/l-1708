import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string, format: string = 'YYYY-MM-DD HH:mm:ss'): string {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  
  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
}

export function formatNumber(num: number, decimals: number = 2): string {
  return num.toFixed(decimals);
}

export function formatPercent(num: number, decimals: number = 1): string {
  return `${num.toFixed(decimals)}%`;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function debounce<T extends (...args: unknown[]) => unknown>(fn: T, delay: number): T {
  let timer: ReturnType<typeof setTimeout>;
  return ((...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  }) as T;
}

export function throttle<T extends (...args: unknown[]) => unknown>(fn: T, delay: number): T {
  let last = 0;
  return ((...args: Parameters<T>) => {
    const now = Date.now();
    if (now - last >= delay) {
      last = now;
      fn(...args);
    }
  }) as T;
}

export function calculateDepositionRate(thickness: number, timeHours: number): number {
  return thickness / timeHours;
}

export function validateBoundaryConditions(params: Record<string, unknown>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (params.upstreamFlow === undefined || params.upstreamFlow === null) {
    errors.push('上游流量不能为空');
  } else if (Number(params.upstreamFlow) < 0) {
    errors.push('上游流量不能为负数');
  }
  
  if (params.tidalRange === undefined || params.tidalRange === null) {
    errors.push('潮差不能为空');
  } else if (Number(params.tidalRange) < 0) {
    errors.push('潮差不能为负数');
  }
  
  return { valid: errors.length === 0, errors };
}

export function validateSedimentParams(params: Record<string, unknown>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (params.sedimentConcentration === undefined || params.sedimentConcentration === null) {
    errors.push('含沙量不能为空');
  } else if (Number(params.sedimentConcentration) < 0) {
    errors.push('含沙量不能为负数');
  }
  
  if (params.medianGrainSize === undefined || params.medianGrainSize === null) {
    errors.push('中值粒径不能为空');
  } else if (Number(params.medianGrainSize) <= 0) {
    errors.push('中值粒径必须大于0');
  }
  
  return { valid: errors.length === 0, errors };
}

export function getEstuaryList() {
  return [
    { id: 'est-001', name: '长江口', location: '上海市' },
    { id: 'est-002', name: '黄河口', location: '山东省' },
    { id: 'est-003', name: '珠江口', location: '广东省' },
    { id: 'est-004', name: '钱塘江口', location: '浙江省' },
    { id: 'est-005', name: '闽江口', location: '福建省' },
  ];
}

export function generateSalinityMapData(width: number, height: number): number[][] {
  const data: number[][] = [];
  for (let y = 0; y < height; y++) {
    const row: number[] = [];
    for (let x = 0; x < width; x++) {
      const baseSalinity = (x / width) * 35;
      const variation = Math.sin(y * 0.1) * 2 + Math.sin(x * 0.05 + y * 0.08) * 3;
      const noise = (Math.random() - 0.5) * 2;
      let salinity = baseSalinity + variation + noise;
      salinity = Math.max(0, Math.min(35, salinity));
      row.push(salinity);
    }
    data.push(row);
  }
  return data;
}

export function generateSedimentMapData(width: number, height: number): number[][] {
  const data: number[][] = [];
  for (let y = 0; y < height; y++) {
    const row: number[] = [];
    for (let x = 0; x < width; x++) {
      const centerX = width * 0.6;
      const centerY = height * 0.5;
      const dist = Math.sqrt(Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2));
      const maxDist = Math.sqrt(Math.pow(width * 0.4, 2) + Math.pow(height * 0.4, 2));
      const baseDeposition = (1 - dist / maxDist) * 2;
      const variation = Math.sin(x * 0.03) * Math.cos(y * 0.05) * 0.5;
      let value = baseDeposition + variation - 0.5;
      value = Math.max(-2, Math.min(2, value));
      row.push(value);
    }
    data.push(row);
  }
  return data;
}
