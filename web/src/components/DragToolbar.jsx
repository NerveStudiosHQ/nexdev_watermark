import { createT } from '../locale.js'
import { PrimaryButton, OutlineButton } from './controls.jsx'
import { useUiScale } from '../hooks.js'

// Floating toolbar shown while an admin is dragging the watermark.
// While the watermark is actively being dragged it fades out of the way.
// The outer wrapper owns centering; the zoom layer owns resolution scaling
// (zoom, not a transform, keeps text crisp); the inner element owns the
// entrance animation.
export default function DragToolbar({ t = createT(null), onSave, onCancel, dimmed }) {
  const uiScale = useUiScale()
  return (
    <div
      className="absolute left-1/2 z-[60] -translate-x-1/2"
      style={{ top: `${Math.round(24 * uiScale)}px` }}
    >
      <div style={{ zoom: uiScale !== 1 ? uiScale : undefined }}>
      <div
        className={`nexdev-toolbar-in pointer-events-auto flex items-center gap-5 bg-[#1a1b1e] border border-[#2c2e33] rounded-[10px] px-4 py-3 text-[#c1c2c5] shadow-[0_16px_50px_rgba(0,0,0,0.6)] transition-opacity duration-200 ease-out ${
          dimmed ? 'opacity-[0.15]' : 'opacity-100'
        }`}
      >
        <div className="flex flex-col pl-1">
          <span className="flex items-center gap-2.5 text-[14px] font-medium whitespace-nowrap">
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
            {t('toolbar.text')}
          </span>
          <span className="pl-[18px] text-[12px] text-[#909296] whitespace-nowrap">
            {t('toolbar.resize')}
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <OutlineButton small onClick={onCancel}>
            {t('toolbar.cancel')}
          </OutlineButton>
          <PrimaryButton small onClick={onSave}>
            {t('toolbar.save')}
          </PrimaryButton>
        </div>
      </div>
      </div>
    </div>
  )
}
