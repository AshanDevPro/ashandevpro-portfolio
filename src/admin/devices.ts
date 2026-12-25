import type { DeviceType } from '../content/types'

export const devices: { id: DeviceType; label: string }[] = [
  { id: 'monitor', label: 'Computer monitor' },
  { id: 'laptop', label: 'Laptop' },
  { id: 'browser', label: 'Browser window' },
  { id: 'phone-portrait', label: 'Phone, upright' },
  { id: 'phone-landscape', label: 'Phone, sideways' },
]
