import type { ThemeConfig } from 'antd'

export const theme: ThemeConfig = {
  token: {
    colorPrimary: '#3659cf',
    colorLink: '#3659cf',
    colorText: '#18243d',
    colorTextSecondary: '#62708a',
    colorBgLayout: '#f5f7fb',
    colorBorder: '#dbe2ed',
    colorBorderSecondary: '#e2e7f0',
    borderRadius: 8,
    borderRadiusLG: 14,
    padding: 16,
    paddingLG: 24,
    fontFamily: 'Inter, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
  },
  components: {
    Menu: {
      itemSelectedBg: '#ebf0ff',
      itemColor: '#52617c',
      itemHeight: 44,
      itemMarginBlock: 5,
    },
    Button: { primaryShadow: '0 2px 4px #24449f22' },
  },
}
