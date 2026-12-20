type RadioCircleProps = {
  error?: boolean;
  isSelected: boolean;
};

export default function RadioCircle({ error, isSelected }: RadioCircleProps) {
  return (
    <span
      className={`flex size-6 shrink-0 items-center justify-center
          rounded-full border-2 
          ${error ? "border-red-500" : "border-ffblue dark:border-ffgreen"} 
          ${isSelected ? "border-white dark:border-white" : ""}`}
    >
      {isSelected && <span className="size-3 rounded-full bg-white" />}
    </span>
  );
}
