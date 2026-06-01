'use client';

const COUNTS = [1, 3, 5, 7, 10, 15, 20];

interface ProblemCountSelectorProps {
  count: number;
  onChange: (count: number) => void;
}

export default function ProblemCountSelector({ count, onChange }: ProblemCountSelectorProps) {
  return (
    <div className="w-full">
      <h2 className="text-base font-bold text-gray-700 mb-3 flex items-center gap-2">
        <span>🔢</span> 문제 생성 개수
      </h2>
      <div className="flex flex-wrap gap-2">
        {COUNTS.map((n) => (
          <button
            key={n}
            onClick={() => onChange(n)}
            className={`
              w-12 h-12 rounded-xl font-bold text-sm border-2 transition-all duration-150
              ${count === n
                ? 'bg-green-500 text-white border-green-600 shadow-md'
                : 'bg-white text-gray-600 border-gray-200 hover:border-green-400 hover:text-green-600'
              }
            `}
          >
            {n}
          </button>
        ))}
      </div>
      <p className="text-xs text-gray-400 mt-2">선택: <strong className="text-green-600">{count}개</strong> 유사 문제 + 빈칸 채우기 10개</p>
    </div>
  );
}
