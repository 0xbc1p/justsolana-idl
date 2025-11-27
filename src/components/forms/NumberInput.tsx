'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/Input';
import { getNumericRange } from '@/lib/anchor/idl-parser';
import { HashtagIcon } from '@heroicons/react/24/outline';

interface Props {
  value: string;
  onChange: (value: string) => void;
  numericType: string;
  label?: string;
  error?: string;
}

export function NumberInput({
  value,
  onChange,
  numericType,
  label,
  error: externalError,
}: Props) {
  const [internalError, setInternalError] = useState<string | null>(null);
  const range = getNumericRange(numericType);

  useEffect(() => {
    if (value) {
      try {
        const num = BigInt(value);
        if (range) {
          if (num < range.min || num > range.max) {
            setInternalError(`Value must be between ${range.min} and ${range.max}`);
          } else {
            setInternalError(null);
          }
        }
      } catch {
        setInternalError('Invalid number');
      }
    } else {
      setInternalError(null);
    }
  }, [value, range]);

  const isFloat = numericType === 'f32' || numericType === 'f64';

  return (
    <Input
      label={label}
      type={isFloat ? 'number' : 'text'}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={`Enter ${numericType} value`}
      error={externalError || internalError || undefined}
      hint={range ? `Range: ${range.min} to ${range.max}` : undefined}
      icon={<HashtagIcon className="h-4 w-4" />}
    />
  );
}
