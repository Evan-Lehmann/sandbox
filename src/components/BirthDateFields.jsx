import { splitBirthDate } from '../lib/birthDate';

const fields = [
  { name: 'birthMonth', label: 'Month', digits: 2, hint: 'MM', autoComplete: 'bday-month' },
  { name: 'birthDay', label: 'Day', digits: 2, hint: 'DD', autoComplete: 'bday-day' },
  { name: 'birthYear', label: 'Year', digits: 4, hint: 'YYYY', autoComplete: 'bday-year' },
];

export default function BirthDateFields({ id, initialDate = '', issue, onChange, disabled }) {
  const initialValues = splitBirthDate(initialDate);
  const hintId = `${id}-hint`;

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
    <fieldset className="auth-page-field auth-birth-date" aria-describedby={hintId} onChange={onChange} onPaste={handlePaste} disabled={disabled}>
      <legend>Date of birth</legend>
      <div className="auth-birth-date-inputs">
        {fields.map(({ name, label, digits, hint, autoComplete }) => (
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
