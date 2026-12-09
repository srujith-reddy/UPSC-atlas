// Small loading spinner, in the accent colour
export default function Spinner({ size = 18, label }) {
  return <span className="spinner" style={{ width: size, height: size }} role={label ? 'status' : undefined} aria-label={label} />
}
