type SectionsProps = {
  selectedSection: number;
};

const TOTAL_SECTIONS = 4;

export default function Sections({ selectedSection }: SectionsProps) {
  return (
    <div className="sticky top-0 z-20 flex items-center justify-center gap-2 bg-white/90 py-2 text-xs text-black backdrop-blur-lg dark:bg-[#1e1e1e]/90 dark:text-white">
      {Array.from({ length: TOTAL_SECTIONS }, (_, index) => {
        const section = index + 1;
        const isCompleted = selectedSection > section;
        const isCurrent = selectedSection === section;
        const isActive = isCompleted || isCurrent;
        return (
          <div key={section} className="flex items-center gap-2">
            <div
              aria-current={isCurrent ? "step" : undefined}
              className={`
                flex size-8 shrink-0 items-center justify-center
                rounded-full border border-ffgreen
                ${
                  isActive
                    ? "bg-ffblue text-white dark:bg-ffgreen"
                    : "bg-transparent text-gray-500"
                }
              `}
            >
              {section}
            </div>
            {section < TOTAL_SECTIONS && (
              <div
                className={`
                  h-1 w-15 rounded-full
                  ${isCompleted ? "bg-ffgreen" : "bg-gray-300 dark:bg-gray-600"}
                `}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
