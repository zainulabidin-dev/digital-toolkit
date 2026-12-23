import { useCopy } from '../hooks/useCopy';

interface Props {
  text: string;
  label?: string;
  disabled?: boolean;
}

export function CopyButton({ text, label = 'Copy', disabled = false }: Props) {
  const { state, copy } = useCopy();
  return (
    <button
      type="button"
      className="btn btn--small"
      disabled={disabled || !text}
      onClick={() => void copy(text)}
      aria-live="polite"
    >
      {state === 'copied' ? 'Copied ✓' : state === 'failed' ? 'Copy failed' : label}
    </button>
  );
}
