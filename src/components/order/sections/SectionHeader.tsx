type headerProps = {
  heading: string;
  subHeading: string;
};

export default function SectionHeader({ heading, subHeading }: headerProps) {
  return (
    <div>
      <h1 className="text-4xl font-bold">{heading}</h1>
      <p className="text-sm text-gray-700 dark:text-gray-400 font-semibold">
        {subHeading}
      </p>
    </div>
  );
}
