import type { CSSProperties, ReactNode } from 'react'
import type { DeviceType } from '../content/types'

const screenRatios: Record<DeviceType, number> = {
  'phone-portrait': 9 / 19.5,
  'phone-landscape': 19.5 / 9,
  monitor: 16 / 9,
  laptop: 16 / 10,
  browser: 16 / 10,
}

type DeviceMockupProps = {
  device: DeviceType
  screenRatio?: number
  children: ReactNode
}

/** Draws a device around its children, as large as fits in the space available. */
function DeviceMockup({ device, screenRatio, children }: DeviceMockupProps) {
  const style = { '--ratio': screenRatio ?? screenRatios[device] } as CSSProperties
  const kind = device.startsWith('phone') ? `phone ${device}` : device

  return (
    <div className="device-stage">
      <div className={`device ${kind}`} style={style}>
        <div className="device-frame">
          {device === 'browser' && (
            <div className="browser-bar" aria-hidden="true"><i /><i /><i /><span /></div>
          )}
          <div className="device-screen">{children}</div>
        </div>
        {(device === 'monitor' || device === 'laptop') && <div className="device-base" aria-hidden="true" />}
      </div>
    </div>
  )
}

export default DeviceMockup
