import { InputHTMLAttributes, useState } from "react";

const round = (value: number) => Math.round(value * 10) / 10;

/**
 * Number with one decimal place. Only valid numbers are reported; leaving the
 * field brings back the last one.
 */
export default function NumberInput({
  value,
  onChange,
  min,
  format = (rounded) => rounded.toFixed(1),
  ...input
}: {
  value: number;
  onChange: (value: number) => void;
  /** Smallest valid number. */
  min: number;
  format?: (rounded: number) => string;
} & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "onChange" | "onBlur" | "min"
>) {
  // Formatting while somebody types would move the cursor and add digits.
  const [draft, setDraft] = useState<string>();
  return (
    <input
      {...input}
      type="number"
      min={min}
      value={draft ?? format(round(value))}
      onChange={(e) => {
        setDraft(e.target.value);
        const next = round(parseFloat(e.target.value));
        if (next >= min) onChange(next);
      }}
      onBlur={() => setDraft(undefined)}
    />
  );
}
