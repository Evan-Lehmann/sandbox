export default function SignUpUsernameInput({ onValueChange, ...props }) {
  function clearAutofill(input) {
    if (!input.matches(':autofill')) return false;

    input.value = '';
    onValueChange('');
    return true;
  }

  return (
    <input
      {...props}
      name="playerHandle"
      autoComplete="off"
      autoCapitalize="none"
      spellCheck={false}
      pattern="[A-Za-z0-9_]{3,15}"
      maxLength={15}
      required
      onFocus={(event) => clearAutofill(event.currentTarget)}
      onChange={(event) => {
        const input = event.currentTarget;
        if (!clearAutofill(input)) onValueChange(input.value);
      }}
    />
  );
}
