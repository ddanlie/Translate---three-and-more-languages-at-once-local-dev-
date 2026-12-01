import { useEffect, useRef, useState } from "react";

interface Props {
  text: string;
  defaultValue?: string;
  onWordSelect: (word: string) => void;
  onTextChange?: (text: string) => void;
  className?: string;
  fontSize?: string;
  maxLength?: number;
  baseHeight?: number;
}

interface WordRange {
  word: string;
  start: number;
  end: number;
}

interface Segment {
  value: string;
  start: number;
  end: number;
  isWord: boolean;
}

const WORD_REGEX = /[\p{L}\p{N}_]+(?:['’\-][\p{L}\p{N}_]+)*/gu;

function tokenize(text: string): Segment[] {
  const segments: Segment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  WORD_REGEX.lastIndex = 0;

  while ((match = WORD_REGEX.exec(text)) !== null) {
    const start = match.index;
    const end = start + match[0].length;

    if (start > lastIndex) {
      segments.push({
        value: text.slice(lastIndex, start),
        start: lastIndex,
        end: start,
        isWord: false,
      });
    }

    segments.push({
      value: match[0],
      start,
      end,
      isWord: true,
    });

    lastIndex = end;
  }

  if (lastIndex < text.length) {
    segments.push({
      value: text.slice(lastIndex),
      start: lastIndex,
      end: text.length,
      isWord: false,
    });
  }

  return segments;
}

function findWordRange(
  text: string,
  selectionStart: number,
  selectionEnd: number
): WordRange | null {
  WORD_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;

  while ((match = WORD_REGEX.exec(text)) !== null) {
    const start = match.index;
    const end = start + match[0].length;

    const intersects =
      selectionStart === selectionEnd
        ? selectionStart >= start && selectionStart < end
        : selectionStart < end && selectionEnd > start;

    if (intersects) {
      return {
        word: match[0],
        start,
        end,
      };
    }
  }

  return null;
}

const sharedStyles = {
  width: "100%",
  boxSizing: "border-box" as const,
  padding: "0.75em",
  background: "transparent",
  color: "inherit",
  // Use the individual font-family property instead of the `font` shorthand.
  // The shorthand resets font-size, which would override the caller's
  // `fontSize` prop regardless of object order.
  fontFamily: "inherit",
  lineHeight: 1.5,
  whiteSpace: "pre-wrap" as const,
  wordBreak: "normal" as const,
  overflowWrap: "break-word" as const,
  overflow: "auto",
};

// Default layout classes used when the caller doesn't provide their own className.
const defaultLayoutClasses =
  "h-[8em] min-h-[6em] border border-[rgba(127,127,127,0.35)] rounded-[0.5em] resize-y";

export default function SelectableTextArea({
  text,
  defaultValue,
  maxLength,
  onWordSelect,
  onTextChange,
  fontSize,
  className,
  baseHeight = 128,
}: Props) {
  const [value, setValue] = useState(text);
  const [selectedWord, setSelectedWord] = useState<WordRange | null>(null);
  const [hoveredWord, setHoveredWord] = useState<number | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-grow the textarea up to 15% beyond its base height, then scroll.
  const maxHeight = baseHeight * 1.15;
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";
    const nextHeight = Math.min(textarea.scrollHeight, maxHeight);
    textarea.style.height = `${nextHeight}px`;
  }, [value, maxHeight]);

  // Synchronize external text changes.
  useEffect(() => {
    setValue(text);
    setSelectedWord(null);
    setHoveredWord(null);
  }, [text]);

  // Close selection mode when clicking outside the component.
  useEffect(() => {
    if (!selectedWord) return;

    const handleOutsideClick = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setSelectedWord(null);
        setHoveredWord(null);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [selectedWord]);

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = event.target.value;

    if (maxLength !== undefined && newValue.length > maxLength) {
      return;
    }

    setValue(newValue);
    onTextChange?.(newValue);
  };

  const handleDoubleClick = (
    event: React.MouseEvent<HTMLTextAreaElement>
  ) => {
    const textarea = event.currentTarget;

    const range = findWordRange(
      value,
      textarea.selectionStart,
      textarea.selectionEnd
    );

    if (!range) return;

    event.preventDefault();

    setSelectedWord(range);
    setHoveredWord(null);

    onWordSelect(range.word);
  };

  const handleWordClick = (segment: Segment) => {
    setSelectedWord({
      word: segment.value,
      start: segment.start,
      end: segment.end,
    });

    setHoveredWord(null);

    onWordSelect(segment.value);
  };

  const handleSelectionAreaClick = () => {
    setSelectedWord(null);
    setHoveredWord(null);

    // Restore textarea focus when clicking non-word space.
    requestAnimationFrame(() => {
      textareaRef.current?.focus();

      if (selectedWord) {
        textareaRef.current?.setSelectionRange(
          selectedWord.start,
          selectedWord.start
        );
      }
    });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      setSelectedWord(null);
      setHoveredWord(null);
    }
  };

  const segments = tokenize(value);

  return (
    <div ref={containerRef} style={{ width: "100%" }}>
      <style>{`
        .selectable-textarea::placeholder {
          color: rgba(0, 0, 0, 0.5);
        }
      `}</style>
      {!selectedWord ? (
        // STATE 1: Normal editable textarea
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onDoubleClick={handleDoubleClick}
          wrap="soft"
          className={`selectable-textarea ${className || defaultLayoutClasses}`}
          spellCheck={false}
          placeholder={defaultValue}
          style={{
            ...sharedStyles,
            display: "block",
            outline: "none",
            minHeight: `${baseHeight}px`,
            maxHeight: `${maxHeight}px`,
            ...(fontSize ? { fontSize } : {}),
          }}
        />
      ) : (
        // STATE 2: Word selection mode
        <div
          role="textbox"
          aria-readonly="true"
          aria-multiline="true"
          tabIndex={0}
          onClick={handleSelectionAreaClick}
          onKeyDown={handleKeyDown}
          className={className || defaultLayoutClasses}
          style={{
            ...sharedStyles,
            overflowWrap: "anywhere",
            maxWidth: "100%",
            minWidth: 0,
            userSelect: "none",
            cursor: "text",
            outline: "none",
            ...(fontSize ? { fontSize } : {}),
          }}
        >
          {segments.map((segment) => {
            if (!segment.isWord) {
              return (
                <span key={segment.start}>
                  {segment.value}
                </span>
              );
            }

            const isSelected =
              selectedWord.start === segment.start;

            const isHovered =
              hoveredWord === segment.start;

            return (
              <span
                key={segment.start}
                onClick={(event) => {
                  event.stopPropagation();
                  handleWordClick(segment);
                }}
                onMouseEnter={() => {
                  setHoveredWord(segment.start);
                }}
                onMouseLeave={() => {
                  setHoveredWord(null);
                }}
                style={{
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                  cursor: "pointer",
                  borderRadius: "5px",
                  paddingInline: "0px",
                  backgroundColor: isSelected
                    ? "#5B4BFF"
                    : isHovered
                    ? "rgba(91, 75, 255, 0.28)"
                    : "transparent",
                  color: isSelected ? "#FFFFFF" : "inherit",
                  transition: "background-color 120ms ease",
                }}
                onDoubleClick={(event) => {
                  event.stopPropagation();
                  setSelectedWord(null);
                  setHoveredWord(null);

                  requestAnimationFrame(() => {
                    textareaRef.current?.focus();
                  });
                }}
              >
                {segment.value}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}