// Small Tailwind-styled form controls used by the admin panel.

export function Row({ label, hint, children }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div className="flex flex-col">
        <span className="text-[13px] font-semibold text-slate-100">{label}</span>
        {hint ? <span className="text-[11px] text-slate-400">{hint}</span> : null}
      </div>
      <div className="flex shrink-0 items-center gap-2">{children}</div>
    </div>
  )
}

export function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={[
        'relative h-6 w-11 rounded-full transition-colors duration-200',
        checked ? 'bg-violet-500' : 'bg-slate-600/70',
      ].join(' ')}
    >
      <span
        className={[
          'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200',
          checked ? 'translate-x-[22px]' : 'translate-x-0.5',
        ].join(' ')}
      />
    </button>
  )
}

export function TextField({ value, onChange, placeholder, className = '' }) {
  return (
    <input
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={[
        'w-44 rounded-lg border border-white/10 bg-black/40 px-2.5 py-1.5 text-[13px] text-slate-100',
        'outline-none placeholder:text-slate-500 focus:border-violet-400/60',
        className,
      ].join(' ')}
    />
  )
}

export function Slider({ value, min, max, step, onChange, format }) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="h-1.5 w-40 cursor-pointer appearance-none rounded-full bg-slate-600/70 accent-violet-500"
      />
      <span className="w-12 text-right font-mono text-[12px] text-slate-300 tabular-nums">
        {format ? format(value) : value}
      </span>
    </div>
  )
}

export function ColorField({ value, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-7 w-9 cursor-pointer rounded border border-white/10 bg-transparent"
      />
      <span className="font-mono text-[11px] uppercase text-slate-400">{value}</span>
    </div>
  )
}
