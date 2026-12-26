import type { Group } from 'three';

export type Frame = (time: number, value: number, dt: number) => string;
export type Build = (g: Group) => Frame;
export type Slider = { label: string; min: number; max: number; step: number; value: number };
export type Entry = { group: string; name: string; formula: string; slider: Slider; build: Build };
export type Tree = { group: Group; update?: (time: number) => void };
export type Point = [number, number, number];
