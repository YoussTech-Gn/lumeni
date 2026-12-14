export default function Details({ open, openFromKeyboard }) {
  return <>
    <button type="button" onClick={open}>Details</button>
    <div role="button" tabIndex={0} onClick={open} onKeyDown={openFromKeyboard}>More details</div>
  </>;
}
