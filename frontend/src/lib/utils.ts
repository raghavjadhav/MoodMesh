import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateSessionToken(): string {
  const chars = '0123456789abcdef'
  let token = ''
  for (let i = 0; i < 8; i++) {
    token += chars[Math.floor(Math.random() * chars.length)]
  }
  return `anon_${token}`
}

export function lerp(start: number, end: number, factor: number): number {
  return start + (end - start) * factor
}
