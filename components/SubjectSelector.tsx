'use client';

export type Subject = '국어' | '영어' | '수학' | '과학' | '역사';

const SUBJECTS: { name: Subject; emoji: string }[] = [
  { name: '국어', emoji: '📖' },
  { name: '영어', emoji: '🔤' },
  { name: '수학', emoji: '🔢' },
  { name: '과학', emoji: '🔬' },
  { name: '역사', emoji: '🏛️' },
];

interface SubjectSelectorProps {
  selected: Subject | null;
  onSelect: (subject: Subject) => void;
}

export default function SubjectSelector({ selected, onSelect }: SubjectSelectorProps) {
  return (
    <div className="w-full">
      <h2 className="text-base font-bold text-gray-700 mb-3 flex items-center gap-2">
        <span>📚</span> 과목 선택
      </h2>
      <div className="flex flex-wrap gap-2">
        {SUBJECTS.map((s) => (
          <button
            key={s.name}
            onClick={() => onSelect(s.name)}
            className={`
              flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 font-semibold text-sm
              transition-all duration-150 cursor-pointer select-none
              ${selected === s.name
                ? 'bg-green-500 text-white border-green-600 shadow-md'
                : 'bg-white text-gray-600 border-gray-200 hover:border-green-400 hover:text-green-600'
              }
            `}
          >
            <span>{s.emoji}</span>
            {s.name}
          </button>
        ))}
      </div>
    </div>
  );
}
