import clsx from "clsx";

type ToastProps = {
  message: string;
  type?: "success" | "error" | "info";
};

export default function Toast({ message, type = "success" }: ToastProps) {
  return (
    <div
      className={clsx(
        "fixed bottom-6 right-6 z-50 rounded-lg px-4 py-3 shadow-lg",
        "animate-[slideIn_0.3s_ease-out] flex items-center gap-2",
        "backdrop-blur-sm border",
        type === "success" &&
          "bg-emerald-50 text-emerald-800 border-emerald-200",
        type === "error" && "bg-red-50 text-red-800 border-red-200",
        type === "info" && "bg-slate-800 text-white border-slate-700"
      )}
    >
      {type === "success" && (
        <svg
          className="w-5 h-5 text-emerald-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 13l4 4L19 7"
          />
        </svg>
      )}
      {type === "error" && (
        <svg
          className="w-5 h-5 text-red-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      )}
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
}
