// Floating toolbar shown while an admin is dragging the watermark.
export default function DragToolbar({ onSave, onCancel }) {
  return (
    <div className="pointer-events-auto absolute left-1/2 top-6 flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/10 bg-[#0b0d16]/95 px-5 py-2.5 shadow-2xl">
      <span className="flex items-center gap-2 text-[13px] font-semibold text-slate-100">
        <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
        Drag the watermark to reposition
      </span>
      <button
        onClick={onCancel}
        className="rounded-full border border-white/10 px-3 py-1 text-[12px] font-semibold text-slate-200 transition hover:bg-white/10"
      >
        Cancel
      </button>
      <button
        onClick={onSave}
        className="rounded-full bg-gradient-to-r from-violet-500 to-cyan-500 px-4 py-1 text-[12px] font-bold text-white transition hover:brightness-110"
      >
        Save position
      </button>
    </div>
  )
}
