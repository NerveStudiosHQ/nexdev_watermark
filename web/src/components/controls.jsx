// Mantine-inspired dark primitives for the nexdev_watermark admin panel.
// Strictly black and white: Mantine's dark gray scale with white as the
// only accent.
//   #1a1b1e body · #141517 dark.8 · #25262b dark.6 (surfaces/inputs)
//   #2c2e33 dark.5 (dividers/hover) · #373a40 dark.4 (borders)
//   #c1c2c5 text · #909296 dimmed · #ffffff accent

export function Icon({ name, className = 'w-4 h-4', strokeWidth = 2 }) {
  const paths = {
    close: <path d="M18 6 6 18M6 6l12 12" />,
    check: <path d="M20 6 9 17l-5-5" />,
    move: (
      <path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20" />
    ),
    badge: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="M7 15V9l3 4 3-4v6M17 9v6" />
      </>
    ),
    image: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-3.5-3.5a2 2 0 0 0-2.8 0L6 20" />
      </>
    ),
    upload: (
      <>
        <path d="M12 15V3M7 8l5-5 5 5" />
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      </>
    ),
    reset: (
      <>
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
        <path d="M3 3v5h5" />
      </>
    ),
    sliders: (
      <>
        <path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3" />
        <path d="M14 2v4M8 10v4M16 18v4" />
      </>
    ),
    sparkle: (
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" />
    ),
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {paths[name] ?? null}
    </svg>
  )
}

/** Mantine filled button (white). */
export function PrimaryButton({ children, onClick, small, disabled, className = '' }) {
  return (
    <div
      onClick={disabled ? undefined : onClick}
      className={`${small ? 'h-8 px-3.5 text-[13px]' : 'h-9 px-[18px] text-[14px]'} inline-flex items-center justify-center gap-2 bg-white text-black rounded-[8px] font-semibold cursor-pointer whitespace-nowrap hover:bg-white/[0.85] transition-colors ${
        disabled ? 'opacity-40 pointer-events-none' : ''
      } ${className}`}
    >
      {children}
    </div>
  )
}

/** Mantine default variant (dark surface + border); muted = subtle variant. */
export function OutlineButton({ children, onClick, muted, small, disabled, className = '' }) {
  return (
    <div
      onClick={disabled ? undefined : onClick}
      className={`${small ? 'h-8 px-3.5 text-[13px]' : 'h-9 px-[18px] text-[14px]'} inline-flex items-center justify-center gap-2 rounded-[8px] font-medium cursor-pointer whitespace-nowrap transition-colors ${
        muted
          ? 'text-[#909296] hover:bg-[#25262b] hover:text-[#c1c2c5]'
          : 'bg-[#25262b] border border-[#373a40] text-[#c1c2c5] hover:bg-[#2c2e33] hover:text-white'
      } ${disabled ? 'opacity-40 pointer-events-none' : ''} ${className}`}
    >
      {children}
    </div>
  )
}

/** Paper: bordered dark surface holding a group of rows. */
export function Card({ children, className = '' }) {
  return (
    <div className={`rounded-[8px] border border-[#373a40] bg-[#25262b] px-4 ${className}`}>
      <div className="divide-y divide-[#2c2e33]">{children}</div>
    </div>
  )
}

/** Label + description on the left, control on the right. */
export function Row({ label, hint, children }) {
  return (
    <div className="min-h-[54px] flex items-center justify-between gap-4 py-2.5">
      <div className="flex flex-col min-w-0">
        <span className="text-[14px] font-medium text-[#c1c2c5] leading-snug">{label}</span>
        {hint ? <span className="text-[12px] text-[#909296] leading-snug mt-0.5">{hint}</span> : null}
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">{children}</div>
    </div>
  )
}

/** SegmentedControl: raised indicator slides between options. */
export function Segmented({ value, onChange, options }) {
  const idx = Math.max(0, options.findIndex((o) => o.value === value))
  return (
    <div className="relative flex h-10 rounded-[8px] bg-[#141517] p-[4px]">
      <div
        className="absolute top-[4px] bottom-[4px] left-[4px] rounded-[6px] bg-[#373a40] shadow-[0_1px_3px_rgba(0,0,0,0.35)] transition-transform duration-200 ease-out"
        style={{
          width: `calc((100% - 8px) / ${options.length})`,
          transform: `translateX(${idx * 100}%)`,
        }}
      />
      {options.map((o) => (
        <div
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`relative flex-1 flex items-center justify-center px-3 text-[14px] cursor-pointer whitespace-nowrap transition-colors ${
            value === o.value ? 'text-white font-medium' : 'text-[#909296] font-medium hover:text-[#c1c2c5]'
          }`}
        >
          {o.label}
        </div>
      ))}
    </div>
  )
}

/** Switch: white filled when on. */
export function Toggle({ checked, onChange }) {
  return (
    <div
      onClick={() => onChange(!checked)}
      className={`relative w-[42px] h-[24px] rounded-full cursor-pointer transition-colors ${
        checked ? 'bg-white' : 'bg-[#25262b] border border-[#373a40]'
      }`}
    >
      <span
        className={`absolute top-1/2 -translate-y-1/2 h-[18px] w-[18px] rounded-full transition-all shadow-[0_1px_3px_rgba(0,0,0,0.4)] ${
          checked ? 'left-[21px] bg-black' : 'left-[3px] bg-white/70'
        }`}
      />
    </div>
  )
}

export function TextField({ value, onChange, placeholder, className = '' }) {
  return (
    <input
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-[220px] h-9 px-3 bg-[#25262b] border border-[#373a40] rounded-[8px] text-[#c1c2c5] text-[14px] font-normal focus:border-white/40 transition-colors ${className}`}
    />
  )
}

/** Slider: white filled bar, white thumb (thumb styled in CSS). */
export function Slider({ value, min, max, step, onChange, format, onDragStart }) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100))
  return (
    <div className="flex items-center gap-3">
      <div className="relative w-[200px] h-4 flex items-center">
        <div className="absolute inset-x-0 h-[6px] rounded-full bg-[#373a40]" />
        <div className="absolute left-0 h-[6px] rounded-full bg-white/[0.85]" style={{ width: `${pct}%` }} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          onMouseDown={onDragStart}
          className="nexdev-range absolute inset-0 w-full h-full"
        />
      </div>
      <span className="w-[56px] text-right text-[13px] font-medium text-[#c1c2c5] tabular-nums">
        {format ? format(value) : value}
      </span>
    </div>
  )
}

export function ColorField({ value, onChange }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-9 w-12 rounded-[8px] border border-[#373a40] bg-[#25262b] p-[5px]">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="nexdev-color w-full h-full"
        />
      </div>
      <span className="w-[68px] text-[13px] font-medium text-[#909296] tabular-nums">{value}</span>
    </div>
  )
}
