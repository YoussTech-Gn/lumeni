export default function AccessCode() {
  return <input aria-label="Access code" autoComplete="one-time-code" onPaste={(event) => event.preventDefault()} />;
}
