"use client";

import React from "react";

type LabelMode = {
  label: string;
  value: string;
  onChange: (v: string) => void;
};

type ColorMode = {
  color: string;
  onChangeComplete: (c: { hex: string }) => void;
};

function toHex(c: string | undefined): string {
  const raw = c?.trim() ? c.trim() : "#000000";
  return raw.startsWith("#") ? raw : `#${raw}`;
}

export default function ColorPicker(props: LabelMode | ColorMode) {
  if ("color" in props && props.onChangeComplete) {
    return (
      <input
        type="color"
        value={toHex(props.color)}
        onChange={(e) => props.onChangeComplete({ hex: e.target.value })}
        className="h-10 w-full max-w-xs cursor-pointer rounded border border-gray-300 dark:border-gray-600"
      />
    );
  }
  const p = props as LabelMode;
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium capitalize text-gray-700 dark:text-gray-200">
        {p.label}
      </span>
      <input
        type="color"
        value={toHex(p.value)}
        onChange={(e) => p.onChange(e.target.value)}
        className="h-10 w-full max-w-xs cursor-pointer rounded border border-gray-300 dark:border-gray-600"
      />
    </label>
  );
}
