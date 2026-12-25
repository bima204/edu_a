import type { InputHTMLAttributes } from 'react';

interface RupiahInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> {
  value: string | number;
  onValueChange: (rawDigits: string) => void;
}

/**
 * Input nominal otomatis berformat Rupiah (mis. Rp 105.000) sambil menyimpan digit mentah.
 */
export function RupiahInput({ value, onValueChange, placeholder = 'Rp 0', ...rest }: RupiahInputProps) {
  const digits = String(value ?? '').replace(/\D/g, '');
  const display = digits ? `Rp ${Number(digits).toLocaleString('id-ID')}` : '';

  return (
    <input
      {...rest}
      type="text"
      inputMode="numeric"
      placeholder={placeholder}
      value={display}
      onChange={(e) => onValueChange(e.target.value.replace(/\D/g, ''))}
    />
  );
}
