import { useLayoutEffect, useRef } from 'react';
import { PLAYER_HANDLE_PATTERN } from '../lib/playerHandle';

function restoreChosenValue(input, value) {
  if (input && input.value !== value) input.value = value;
}

export default function SignUpUsernameInput({ value, onValueChange, ...props }) {
  const inputRef = useRef(null);

  useLayoutEffect(() => {
    const restore = () => restoreChosenValue(inputRef.current, value);
    restore();
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, [value]);

  return (
    <input
      {...props}
      ref={inputRef}
      name="playerHandle"
      value={value}
      data-empty-handle={value === '' ? '' : undefined}
      autoComplete="off"
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      pattern={PLAYER_HANDLE_PATTERN.source}
      maxLength={15}
      required
      onAnimationStart={(event) => restoreChosenValue(event.currentTarget, value)}
      onBlur={(event) => restoreChosenValue(event.currentTarget, value)}
      onFocus={(event) => restoreChosenValue(event.currentTarget, value)}
      onChange={(event) => {
        const { currentTarget: input, nativeEvent } = event;
        if (input !== input.ownerDocument.activeElement || input.matches(':autofill') || !nativeEvent.isTrusted
          || nativeEvent.inputType === 'insertReplacementText') {
          restoreChosenValue(input, value);
          return;
        }
        onValueChange(input.value);
      }}
    />
  );
}
