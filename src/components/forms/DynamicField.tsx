'use client';

import { IdlType, IdlTypeDef } from '@/types/idl';
import { isNumericType, getTypeName } from '@/lib/anchor/idl-parser';
import { PubkeyInput } from './PubkeyInput';
import { NumberInput } from './NumberInput';
import { BoolInput } from './BoolInput';
import { StringInput } from './StringInput';
import { BytesInput } from './BytesInput';

interface Props {
  type: IdlType;
  value: unknown;
  onChange: (value: unknown) => void;
  label?: string;
  typesMap: Map<string, IdlTypeDef>;
  error?: string;
}

export function DynamicField({
  type,
  value,
  onChange,
  label,
  typesMap,
  error,
}: Props) {
  // Handle primitive string types
  if (typeof type === 'string') {
    switch (type) {
      case 'pubkey':
        return (
          <PubkeyInput
            label={label}
            value={(value as string) || ''}
            onChange={onChange}
            error={error}
          />
        );

      case 'bool':
        return (
          <BoolInput
            label={label}
            value={(value as boolean) || false}
            onChange={onChange}
          />
        );

      case 'string':
        return (
          <StringInput
            label={label}
            value={(value as string) || ''}
            onChange={onChange}
            error={error}
          />
        );

      case 'bytes':
        return (
          <BytesInput
            label={label}
            value={(value as string) || ''}
            onChange={onChange}
            error={error}
          />
        );

      default:
        // Numeric types
        if (isNumericType(type)) {
          return (
            <NumberInput
              label={label}
              value={(value as string) || ''}
              onChange={(v) => onChange(v)}
              numericType={type}
              error={error}
            />
          );
        }

        return (
          <div className="text-sm text-yellow-500">
            Unsupported type: {type}
          </div>
        );
    }
  }

  // Handle Option type
  if ('option' in type) {
    const hasValue = value !== null && value !== undefined;

    return (
      <div className="space-y-1.5 sm:space-y-2">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {label && (
            <label className="text-xs sm:text-sm font-medium text-[var(--color-text-secondary)]">{label}</label>
          )}
          <span className="text-[10px] text-[var(--color-text-dim)] px-1.5 py-0.5 rounded bg-[var(--color-surface)] font-mono">
            Optional: {getTypeName(type.option)}
          </span>
          <button
            type="button"
            onClick={() => onChange(hasValue ? null : getDefaultValue(type.option))}
            className="text-[10px] sm:text-xs text-[var(--color-neon-primary)] hover:text-[var(--color-neon-secondary)] transition-colors"
          >
            {hasValue ? 'Set to None' : 'Set Value'}
          </button>
        </div>
        {hasValue && (
          <div className="pl-3 sm:pl-4 border-l-2 border-[var(--color-neon-primary)]/30">
            <DynamicField
              type={type.option}
              value={value}
              onChange={onChange}
              typesMap={typesMap}
            />
          </div>
        )}
      </div>
    );
  }

  // Handle Vec type
  if ('vec' in type) {
    const arrayValue = (value as unknown[]) || [];

    return (
      <div className="space-y-1.5 sm:space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {label && (
            <label className="text-xs sm:text-sm font-medium text-[var(--color-text-secondary)]">
              {label}{' '}
              <span className="text-[10px] text-[var(--color-text-dim)] px-1.5 py-0.5 rounded bg-[var(--color-surface)] font-mono ml-1">
                Vec&lt;{getTypeName(type.vec)}&gt;
              </span>
            </label>
          )}
          <button
            type="button"
            onClick={() => onChange([...arrayValue, getDefaultValue(type.vec)])}
            className="text-[10px] sm:text-xs bg-[var(--color-surface)] hover:bg-[var(--color-elevated)] text-[var(--color-neon-primary)] px-2 sm:px-2.5 py-1 rounded-md border border-[var(--color-border)] hover:border-[var(--color-neon-primary)]/30 transition-all"
          >
            + Add
          </button>
        </div>
        <div className="space-y-2 pl-3 sm:pl-4 border-l-2 border-[var(--color-neon-primary)]/30">
          {arrayValue.map((item, index) => (
            <div key={index} className="flex items-start gap-1.5 sm:gap-2">
              <div className="flex-1 min-w-0">
                <DynamicField
                  type={type.vec}
                  value={item}
                  onChange={(newValue) => {
                    const newArray = [...arrayValue];
                    newArray[index] = newValue;
                    onChange(newArray);
                  }}
                  label={`[${index}]`}
                  typesMap={typesMap}
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  const newArray = arrayValue.filter((_, i) => i !== index);
                  onChange(newArray);
                }}
                className="text-[var(--color-error)] hover:text-[var(--color-error)]/80 text-[10px] sm:text-xs mt-5 sm:mt-6 transition-colors flex-shrink-0"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Handle Array type (fixed size)
  if ('array' in type) {
    const [itemType, size] = type.array;
    const arrayValue = (value as unknown[]) || Array(size).fill(getDefaultValue(itemType));

    return (
      <div className="space-y-1.5 sm:space-y-2">
        {label && (
          <label className="text-xs sm:text-sm font-medium text-[var(--color-text-secondary)]">
            {label}{' '}
            <span className="text-[10px] text-[var(--color-text-dim)] px-1.5 py-0.5 rounded bg-[var(--color-surface)] font-mono ml-1">
              [{getTypeName(itemType)}; {size}]
            </span>
          </label>
        )}
        <div className="space-y-2 pl-3 sm:pl-4 border-l-2 border-[var(--color-neon-primary)]/30">
          {Array.from({ length: size }).map((_, index) => (
            <DynamicField
              key={index}
              type={itemType}
              value={arrayValue[index]}
              onChange={(newValue) => {
                const newArray = [...arrayValue];
                newArray[index] = newValue;
                onChange(newArray);
              }}
              label={`[${index}]`}
              typesMap={typesMap}
            />
          ))}
        </div>
      </div>
    );
  }

  // Handle Defined type (struct/enum)
  if ('defined' in type) {
    const typeDef = typesMap.get(type.defined.name);

    if (!typeDef) {
      return (
        <div className="text-xs sm:text-sm text-[var(--color-warning)] p-2 rounded-lg bg-[var(--color-warning)]/10 border border-[var(--color-warning)]/20">
          Unknown type: {type.defined.name}
        </div>
      );
    }

    if (typeDef.type.kind === 'struct') {
      const fields = typeDef.type.fields;
      const structValue = (value as Record<string, unknown>) || {};

      // Handle named fields
      if (Array.isArray(fields) && fields.length > 0 && typeof fields[0] === 'object' && fields[0] !== null && 'name' in fields[0]) {
        return (
          <div className="space-y-2 sm:space-y-3">
            {label && (
              <label className="text-xs sm:text-sm font-medium text-[var(--color-text-secondary)]">
                {label}{' '}
                <span className="text-[10px] text-[var(--color-text-dim)] px-1.5 py-0.5 rounded bg-[var(--color-surface)] font-mono ml-1">
                  {type.defined.name}
                </span>
              </label>
            )}
            <div className="space-y-2 sm:space-y-3 pl-3 sm:pl-4 border-l-2 border-[var(--color-neon-primary)]/30">
              {(fields as Array<{ name: string; type: IdlType }>).map((field) => (
                <DynamicField
                  key={field.name}
                  type={field.type}
                  value={structValue[field.name]}
                  onChange={(newValue) => {
                    onChange({ ...structValue, [field.name]: newValue });
                  }}
                  label={field.name}
                  typesMap={typesMap}
                />
              ))}
            </div>
          </div>
        );
      }
    }

    if (typeDef.type.kind === 'enum') {
      const variants = typeDef.type.variants;
      const enumValue = (value as { variant: string; fields?: unknown }) || {
        variant: variants[0]?.name || '',
      };

      return (
        <div className="space-y-1.5 sm:space-y-2">
          {label && (
            <label className="text-xs sm:text-sm font-medium text-[var(--color-text-secondary)]">
              {label}{' '}
              <span className="text-[10px] text-[var(--color-text-dim)] px-1.5 py-0.5 rounded bg-[var(--color-surface)] font-mono ml-1">
                {type.defined.name}
              </span>
            </label>
          )}
          <div className="relative">
            <select
              value={enumValue.variant}
              onChange={(e) => onChange({ variant: e.target.value })}
              className="w-full px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-lg bg-[var(--color-deep)] border border-[var(--color-border)] text-[var(--color-text-primary)] font-mono text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-neon-primary)]/20 focus:border-[var(--color-neon-primary)] transition-all appearance-none cursor-pointer"
            >
              {variants.map((variant) => (
                <option key={variant.name} value={variant.name}>
                  {variant.name}
                </option>
              ))}
            </select>
            <div className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg className="h-4 w-4 text-[var(--color-text-dim)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
      );
    }
  }

  return (
    <div className="text-xs sm:text-sm text-[var(--color-warning)] p-2 rounded-lg bg-[var(--color-warning)]/10 border border-[var(--color-warning)]/20 break-all">
      Unsupported complex type: {JSON.stringify(type)}
    </div>
  );
}

function getDefaultValue(type: IdlType): unknown {
  if (typeof type === 'string') {
    switch (type) {
      case 'bool':
        return false;
      case 'string':
        return '';
      case 'pubkey':
      case 'bytes':
        return '';
      default:
        return '0';
    }
  }

  if ('option' in type) return null;
  if ('vec' in type) return [];
  if ('array' in type) return Array(type.array[1]).fill(getDefaultValue(type.array[0]));
  if ('defined' in type) return {};

  return null;
}
