import { useState } from 'react';
import { Plus } from 'lucide-react';
import Button from '@/components/common/Button';

const OPTION_LABELS = ['Option A', 'Option B', 'Option C', 'Option D'];

export default function QuestionForm({ onAddQuestion }) {
  const [prompt, setPrompt] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [error, setError] = useState('');

  const handleOptionChange = (index, value) => {
    setOptions((prev) => prev.map((opt, idx) => (idx === index ? value : opt)));
  };

  const handleAdd = () => {
    setError('');
    if (!prompt.trim() || prompt.trim().length < 5) {
      setError('Question prompt must be at least 5 characters.');
      return;
    }

    const cleanedOptions = options.map((opt) => opt.trim());
    if (cleanedOptions.some((opt) => !opt)) {
      setError('Please fill in all four answer options.');
      return;
    }

    onAddQuestion?.({
      id: `q-${Date.now()}`,
      prompt: prompt.trim(),
      options: cleanedOptions,
      correctIndex: Number(correctIndex),
      explanation: explanation.trim(),
    });

    setPrompt('');
    setOptions(['', '', '', '']);
    setCorrectIndex(0);
    setExplanation('');
  };

  return (
    <div className="space-y-4 rounded-[12px] border border-border bg-background/70 p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-heading">Add Multiple-Choice Question</h3>
        <span className="text-xs text-text-secondary">Select the radio button for the correct option</span>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-danger">
          {error}
        </p>
      )}

      <div>
        <label
          htmlFor="question-prompt"
          className="mb-1.5 block text-xs font-semibold text-heading"
        >
          Question Prompt
        </label>
        <input
          id="question-prompt"
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., What hook memoizes a Context value object?"
          className="h-[40px] w-full rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {OPTION_LABELS.map((label, idx) => (
          <div key={label} className="space-y-1">
            <div className="flex items-center justify-between">
              <label
                htmlFor={`question-opt-${idx}`}
                className="text-xs font-medium text-text-secondary"
              >
                {label}
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-heading">
                <input
                  type="radio"
                  name="question-correct-option"
                  checked={correctIndex === idx}
                  onChange={() => setCorrectIndex(idx)}
                  className="h-3.5 w-3.5 accent-primary"
                />
                <span>Correct</span>
              </label>
            </div>
            <input
              id={`question-opt-${idx}`}
              type="text"
              value={options[idx]}
              onChange={(e) => handleOptionChange(idx, e.target.value)}
              placeholder={`Enter ${label}`}
              className="h-[38px] w-full rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        ))}
      </div>

      <div>
        <label
          htmlFor="question-explanation"
          className="mb-1.5 block text-xs font-medium text-text-secondary"
        >
          Answer Explanation (optional, shown on quiz results)
        </label>
        <input
          id="question-explanation"
          type="text"
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          placeholder="Briefly explain why the correct option is right..."
          className="h-[38px] w-full rounded-[10px] border border-border bg-surface px-3 text-sm text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          leftIcon={<Plus size={15} />}
          onClick={handleAdd}
        >
          Add Question to Quiz
        </Button>
      </div>
    </div>
  );
}