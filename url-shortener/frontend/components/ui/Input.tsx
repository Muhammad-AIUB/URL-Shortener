import clsx from "clsx";

type InputProps = {
  label?: string;
  type?: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  className?: string;
};

export default function Input({
  label,
  type = "text",
  value,
  placeholder,
  onChange,
  error,
  disabled = false,
  className,
}: InputProps) {
  return (
    <div className={clsx("flex flex-col gap-1.5 w-full", className)}>
      {label && (
        <label className="text-sm font-medium text-slate-700">{label}</label>
      )}
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={clsx(
          "w-full rounded-lg border px-4 py-2.5 text-sm transition-all duration-200",
          "placeholder:text-slate-400",
          "focus:outline-none focus:ring-2 focus:ring-offset-0",
          "disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed",
          error
            ? "border-red-300 focus:border-red-500 focus:ring-red-200"
            : "border-slate-300 hover:border-slate-400 focus:border-indigo-500 focus:ring-indigo-200"
        )}
      />
      {error && <p className="text-xs text-red-600 mt-0.5">{error}</p>}
    </div>
  );
}
