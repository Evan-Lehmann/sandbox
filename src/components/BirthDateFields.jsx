import { splitBirthDate } from '../lib/birthDate';

const fields = [
  { name: 'birthMonth', label: 'Month', digits: 2, max: 12, hint: 'MM', autoComplete: 'bday-month' },
  { name: 'birthDay', label: 'Day', digits: 2, max: 31, hint: 'DD', autoComplete: 'bday-day' },
  { name: 'birthYear', label: 'Year', digits: 4, hint: 'YYYY', autoComplete: 'bday-year' },
];

function advanceToNextField(event, max) {
  const { currentTarget: input, nativeEvent } = event;
  if (nativeEvent.inputType !== 'insertText' || nativeEvent.isComposing || !/^\d{2}$/.test(input.value)) return;

  const value = Number(input.value);
  const next = input.nextElementSibling;
  if (value >= 1 && value <= max && next?.value === '') next.focus();
}

export default function BirthDateFields({ id, initialDate = '', issue, onChange, disabled }) {
  const initialValues = splitBirthDate(initialDate);
  const hintId = `${id}-hint`;
  const keyboardHintId = `${id}-keyboard-hint`;

  function handlePaste(event) {
    const values = splitBirthDate(event.clipboardData.getData('text/plain'));
    if (!values) return;

    event.preventDefault();
    for (const { name } of fields) {
      event.currentTarget.elements.namedItem(name).value = values[name];
    }
    onChange?.();
  }

  return (
    <fieldset className="auth-page-field auth-birth-date" aria-describedby={`${hintId} ${keyboardHintId}`} onChange={onChange} onPaste={handlePaste} disabled={disabled}>
      <legend>Date of birth</legend>
      <span id={keyboardHintId} hidden>Typing a valid two-digit month or day moves to the next field if it is empty.</span>
      <div className="auth-birth-date-inputs">
        {fields.map(({ name, label, digits, max, hint, autoComplete }) => (
          <input
            key={name}
            name={name}
            data-field="birthDate"
            aria-label={label}
            aria-invalid={issue?.field === name || undefined}
            aria-describedby={issue?.field === name ? hintId : undefined}
            inputMode="numeric"
            maxLength={digits}
            pattern={digits === 4 ? '[0-9]{4}' : '[0-9]{1,2}'}
            placeholder={hint}
            autoComplete={autoComplete}
            defaultValue={initialValues?.[name] ?? ''}
            onChange={max ? (event) => advanceToNextField(event, max) : undefined}
            required
          />
        ))}
      </div>
      <p id={hintId} className={issue ? 'auth-page-error' : 'auth-page-hint'} role={issue ? 'alert' : undefined}>
        {issue?.message ?? 'You must be 18 or older.'}
      </p>
    </fieldset>
  );
}
