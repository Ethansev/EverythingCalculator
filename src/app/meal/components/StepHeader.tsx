export function StepHeader({
  titles,
  currentIndex,
  canGoTo,
  onGoTo,
}: {
  titles: string[];
  currentIndex: number;
  canGoTo: (index: number) => boolean;
  onGoTo: (index: number) => void;
}) {
  return (
    <header className="mb-4">
      <div className="grid grid-cols-[2.75rem_1fr_2.75rem] items-center">
        <span />
        <h1 className="text-center text-lg font-semibold text-stone-100">
          {titles[currentIndex]}
        </h1>
        <span className="text-right text-sm tabular-nums text-stone-500">
          {currentIndex + 1}/{titles.length}
        </span>
      </div>
      <nav aria-label="Steps" className="mt-1 flex gap-1.5">
        {titles.map((title, index) => (
          <button
            key={title}
            type="button"
            aria-label={title}
            aria-current={index === currentIndex ? "step" : undefined}
            disabled={!canGoTo(index)}
            onClick={() => onGoTo(index)}
            className="flex-1 py-2 disabled:cursor-default"
          >
            <span
              className={`block h-1 rounded-full ${
                index <= currentIndex ? "bg-green-600" : "bg-stone-800"
              }`}
            />
          </button>
        ))}
      </nav>
    </header>
  );
}
