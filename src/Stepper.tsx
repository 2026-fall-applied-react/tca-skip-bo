import { useState } from "react";

type StepperProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
};

export const Stepper: React.FC<StepperProps> = ({
  label,
  value,
  min,
  max,
  onChange,
}) => {
  // While typing, the raw text is kept so the field can be empty mid-edit
  const [draft, setDraft] = useState<string | null>(null);

  const step = (next: number) => {
    setDraft(null);
    onChange(next);
  };

  const handleTyped = (raw: string) => {
    const digits = raw.replace(/\D/g, "");
    if (digits === "") {
      setDraft("");
      return;
    }
    const clamped = Math.min(max, Math.max(min, Number(digits)));
    setDraft(String(clamped));
    onChange(clamped);
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="font-semibold text-center">{label}</span>
      <div className="flex items-center gap-4">
        <button
          type="button"
          className="btn btn-circle btn-lg btn-outline"
          aria-label={`Decrease ${label}`}
          disabled={value <= min}
          onClick={() => step(value - 1)}
        >
          −
        </button>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          className="input input-bordered text-4xl font-bold w-24 h-16 text-center"
          aria-label={label}
          value={draft ?? String(value)}
          onChange={(e) => handleTyped(e.target.value)}
          onFocus={(e) => e.target.select()}
          onBlur={() => setDraft(null)}
        />
        <button
          type="button"
          className="btn btn-circle btn-lg btn-outline"
          aria-label={`Increase ${label}`}
          disabled={value >= max}
          onClick={() => step(value + 1)}
        >
          +
        </button>
      </div>
    </div>
  );
};
