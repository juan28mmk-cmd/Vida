function ProgressBar({ label, detail, value }) {
  return (
    <div className="progress-item">
      <div className="progress-heading">
        <span>{label}</span>
        <strong>{value}%</strong>
      </div>
      <div className="progress-track" aria-hidden="true">
        <div className="progress-fill" style={{ width: `${value}%` }} />
      </div>
      <p>{detail}</p>
    </div>
  );
}

export default ProgressBar;
