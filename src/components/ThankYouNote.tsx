import { ElementType, ReactNode } from "react";

type ThankYouNoteProps = {
  icon: ElementType;
  heading: string;
  text: ReactNode;
};

export default function ThankYouNote({
  icon: Icon,
  heading,
  text,
}: ThankYouNoteProps) {
  return (
    <div className="flex gap-4">
      <div className="mt-1">
        <Icon className="w-5 h-5 text-ffblue dark:text-ffgreen" />
      </div>
      <div>
        <h4 className="font-bold">{heading}</h4>
        <p className="text-gray-700 dark:text-gray-400 text-sm mt-1">{text}</p>
      </div>
    </div>
  );
}
