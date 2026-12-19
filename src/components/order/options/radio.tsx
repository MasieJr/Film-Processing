type RadioProps = {
  isSelected: boolean;
  option: string;
  description: string;
  select: () => void;
  error: boolean;
};

export default function Radio({
  isSelected,
  option,
  description,
  select,
  error,
}: RadioProps) {
  return (
    <button
      type="button"
      onClick={select}
      aria-pressed={isSelected}
      className={`flex w-full h-full min-h-20 flex-row gap-3 p-3
        border rounded-md items-center text-left transition-all
        active:scale-[0.98] ${error ? "border-red-500" : "border-ffblue dark:border-ffgreen"} 
        ${
          isSelected
            ? "bg-ffblue/80 text-white dark:bg-ffgreen/50"
            : "bg-transparent"
        }`}
    >
      <span
        className={`flex size-6 shrink-0 items-center justify-center
          rounded-full border-2 
          ${error ? "border-red-500" : "border-ffblue dark:border-ffgreen"} 
          ${isSelected ? "border-white dark:border-white" : ""}`}
      >
        {isSelected && <span className="size-3 rounded-full bg-white" />}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block font-medium">{option}</span>
        <span
          className={`block text-sm ${
            isSelected ? "text-white/80" : "text-gray-700 dark:text-gray-400"
          }`}
        >
          {description}
        </span>
      </span>
    </button>
  );
}
