const fields = [
  { name: 'birthMonth', label: 'Month', digits: 2, hint: 'MM', autoComplete: 'bday-month' },
  { name: 'birthDay', label: 'Day', digits: 2, hint: 'DD', autoComplete: 'bday-day' },
  { name: 'birthYear', label: 'Year', digits: 4, hint: 'YYYY', autoComplete: 'bday-year' },
];

export default function BirthDateFields({ id, initialDate = '', error, onChange }) {
  const [year, month, day] = initialDate.split('-');
  const initialValues = { birthMonth: month, birthDay: day, birthYear: year };
  const hintId = `${id}-hint`;

  return (
    <fieldset className="auth-page-field auth-birth-date" aria-describedby={hintId} onChange={onChange}>
      <legend>Date of birth</legend>
      <div className="auth-birth-date-inputs">
        {fields.map(({ name, label, digits, hint, autoComplete }) => (
          <input
            key={name}
            name={name}
            data-field="birthDate"
            aria-label={label}
            aria-invalid={!!error || undefined}
            inputMode="numeric"
            maxLength={digits}
            pattern={digits === 4 ? '[0-9]{4}' : '[0-9]{1,2}'}
            placeholder={hint}
            autoComplete={autoComplete}
            defaultValue={initialValues[name] || ''}
            required
          />
        ))}
      </div>
      <p id={hintId} className={error ? 'auth-page-error' : 'auth-page-hint'} role={error ? 'alert' : undefined}>
        {error || 'You must be 18 or older.'}
      </p>
    </fieldset>
  );
}
