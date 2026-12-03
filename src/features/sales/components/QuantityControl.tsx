
interface QuantityControlProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
  label?: string;
}

export function QuantityControl({
  value,
  max,
  onChange,
  label = 'Quantidade',
}: QuantityControlProps) {
  return (
    <div
      className="sale-quantity-control"
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        aria-label={`Diminuir ${label.toLowerCase()}`}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>

      <output aria-live="polite">
        {value}
      </output>

      <button
        type="button"
        aria-label={`Aumentar ${label.toLowerCase()}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}
