'use client';

import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';

import { cn } from '@/lib/utils/cn';

const CONTROL_CLASS =
  'h-10 w-full rounded-lg border border-line bg-surface-raised px-3 text-sm text-text ' +
  'placeholder:text-muted transition-colors hover:border-brand/40 disabled:opacity-50';

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</span>
      {children}
    </label>
  );
}

export type TextInputProps = InputHTMLAttributes<HTMLInputElement>;

export function TextInput({ className, ...rest }: TextInputProps) {
  return <input className={cn(CONTROL_CLASS, className)} {...rest} />;
}

export type SelectOption<T extends string> = { value: T; label: string };

export type SelectProps<T extends string> = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  'onChange' | 'value'
> & {
  value: T;
  options: readonly SelectOption<T>[];
  onValueChange: (value: T) => void;
};

export function Select<T extends string>({
  value,
  options,
  onValueChange,
  className,
  ...rest
}: SelectProps<T>) {
  return (
    <select
      value={value}
      onChange={(event) => onValueChange(event.target.value as T)}
      className={cn(CONTROL_CLASS, 'cursor-pointer appearance-none pr-8', className)}
      {...rest}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

