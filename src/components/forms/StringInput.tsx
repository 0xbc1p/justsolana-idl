'use client';

import { Input } from '@/components/ui/Input';
import { Bars3BottomLeftIcon } from '@heroicons/react/24/outline';

interface Props {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  error?: string;
}

export function StringInput({
  value,
  onChange,
  label,
  placeholder = 'Enter string value',
  error,
}: Props) {
  return (
    <Input
      label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      error={error}
      icon={<Bars3BottomLeftIcon className="h-4 w-4" />}
    />
  );
}
