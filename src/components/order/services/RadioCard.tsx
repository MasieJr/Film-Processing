import RadioCircle from "@/components/RadioCircle";
import { ElementType } from "react";

type ListObject = { name: string; description: string; icon: ElementType };

type RadioCardProps = {
  label: string;
  type: string;
  object: ListObject[];
  selectedIndex: number;
  onChange: (index: number, type: string) => void;
  price?: number[];
  gridColumns: string;
  error: boolean;
};

export default function RadioCard({
  label,
  type,
  object,
  error,
  selectedIndex,
  onChange,
  gridColumns,
}: RadioCardProps) {
  return (
    <div className="flex flex-col" role="radiogroup">
      <div className="flex flex-row items-center justify-between">
        <label className="text-xl font-medium">{label}</label>
        {error ? (
          <p className="text-xs text-red-500 font-semibold text-right animate-bounce">
            **Please select a {type}**
          </p>
        ) : (
          <div></div>
        )}
      </div>
      <div className={`grid ${gridColumns} gap-3`}>
        {object.map((obj, index) => {
          const isSelected = selectedIndex === index;
          return (
            <button
              key={index}
              onClick={() => onChange(index, type)}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`w-full h-full min-h-20 gap-3 p-3
        border rounded-md text-left transition-all
        active:scale-[0.98] ${isSelected ? "bg-ffblue/80 dark:bg-ffgreen/80 text-white" : "bg-transparent"}`}
            >
              <div className="flex flex-row justify-between ">
                <obj.icon
                  className={`${isSelected ? "text-white" : "text-ffblue dark:text-ffgreen"}`}
                />
                <RadioCircle isSelected={isSelected} />
              </div>
              <span className="block text-sm font-semibold">{obj.name}</span>
              <span
                className={`block text-xs ${
                  isSelected
                    ? "text-white/80"
                    : "text-gray-700 dark:text-gray-400"
                }`}
              >
                {obj.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
