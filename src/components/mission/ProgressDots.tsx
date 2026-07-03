interface ProgressDotsProps {
  steps: string[];
  currentIndex: number;
}

export default function ProgressDots({ steps, currentIndex }: ProgressDotsProps) {
  return (
    <div className="flex items-center justify-center gap-3">
      {steps.map((label, i) => (
        <div key={label} className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full text-base font-bold transition ${
              i < currentIndex
                ? "bg-green-400 text-white"
                : i === currentIndex
                  ? "bg-purple text-white"
                  : "bg-soft text-navy/40"
            }`}
          >
            {i < currentIndex ? "✓" : i + 1}
          </div>
          {i < steps.length - 1 && (
            <div className={`h-1 w-6 rounded-full ${i < currentIndex ? "bg-green-400" : "bg-soft"}`} />
          )}
        </div>
      ))}
    </div>
  );
}
