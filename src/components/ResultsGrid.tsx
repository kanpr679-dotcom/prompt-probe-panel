import ResultCard from "./ResultCard";

interface ResultsGridProps {
  results: Record<string, { response: string | null; isLoading: boolean; error?: string | null }>;
  selectedModels: string[];
}

const ResultsGrid = ({ results, selectedModels }: ResultsGridProps) => {
  if (selectedModels.length === 0) return null;

  const hasAnyResult = Object.values(results).some(
    (r) => r.response || r.isLoading || r.error
  );

  if (!hasAnyResult) return null;

  const cols =
    selectedModels.length === 1
      ? "grid-cols-1 max-w-2xl mx-auto"
      : selectedModels.length === 2
        ? "grid-cols-1 md:grid-cols-2"
        : selectedModels.length === 3
          ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
          : "grid-cols-1 md:grid-cols-2";

  return (
    <div className={`grid gap-4 ${cols}`}>
      {selectedModels.map((id) => (
        <ResultCard
          key={id}
          modelId={id}
          response={results[id]?.response ?? null}
          isLoading={results[id]?.isLoading ?? false}
          error={results[id]?.error ?? null}
        />
      ))}
    </div>
  );
};

export default ResultsGrid;
