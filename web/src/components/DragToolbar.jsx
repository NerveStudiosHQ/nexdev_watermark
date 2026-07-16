import { createT } from '../locale.js'
import { PrimaryButton, OutlineButton } from './controls.jsx'

// Floating toolbar shown while an admin is dragging the watermark.
// While the watermark is actively being dragged it fades out of the way.
export default function DragToolbar({ t = createT(null), onSave, onCancel, dimmed }) {
  return (
    <div
      className={`nex-toolbar-in pointer-events-auto absolute left-1/2 top-6 -translate-x-1/2 z-[60] flex items-center gap-5 bg-[#1a1b1e] border border-[#2c2e33] rounded-[10px] px-4 py-3 text-[#c1c2c5] shadow-[0_16px_50px_rgba(0,0,0,0.6)] transition-opacity duration-200 ease-out ${
        dimmed ? 'opacity-[0.15]' : 'opacity-100'
      }`}
    >
      <span className="flex items-center gap-2.5 pl-1 text-[14px] font-medium whitespace-nowrap">
        <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
        {t('toolbar.text')}
      </span>
      <div className="flex items-center gap-2.5">
        <OutlineButton small onClick={onCancel}>
          {t('toolbar.cancel')}
        </OutlineButton>
        <PrimaryButton small onClick={onSave}>
          {t('toolbar.save')}
        </PrimaryButton>
      </div>
    </div>
  )
}
