import type { GlobalThemeOverrides } from 'naive-ui'

import { brandingConfig } from '@/app/config/branding'

export const themeOverrides: GlobalThemeOverrides = {
  common: {
    primaryColor: brandingConfig.primaryColor,
    primaryColorHover: '#1d4ed8',
    primaryColorPressed: '#1e40af',
    borderRadius: '6px',
  },
}
