/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./vln/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      // 1. COLORS: Phân loại theo mục đích sử dụng (Semantic Tokens)
      // - background: Màu nền cho các khối, dải phân cách, viền (Backgrounds/Borders)
      // - text: Hệ màu chữ chuẩn hóa (Typography Colors)
      // - status: Các màu trạng thái, thông báo (Semantic Colors)
      colors: {
        primary: '#084ab9',
        secondary: '#6c757d',
        brand: {
          DEFAULT: '#004DCD',
          deep: '#003082',
          bright: '#0030B2',
        },
        // Màu nền và các element bao quanh (Thay thế cho surface)
        background: {
          DEFAULT: '#ffffff',
          main: '#ffffff',
          border: '#E3E3E5',
          surface: '#E5E7EB',
          divider: '#F0F0F0',
          lighter: '#ECEDEF',
          dividerDark: '#E3E3E5',
          band: '#F4F4F4', // Dải phân cách giữa các section lớn
          tint: '#F0F4FF', // Nền nhẹ cho icon hoặc badge
          gray: '#F3F4F6',
        },
        // Hệ màu chữ (Typography Colors)
        text: {
          DEFAULT: '#212325',
          main: '#212325',
          muted: '#64646D',
          subtle: '#999999',
          dark: '#333333',
          darker: '#717375',
          placeholder: '#A3A3A3',
          white: '#ffffff',
        },
        // Các màu trạng thái (Semantic Colors)
        status: {
          hot: '#D90000',
          urgent: '#007536',
          danger: '#BF1D28',
          salary: '#CF1322',
          like: '#1992F5',
          success: '#28a745',
          warning: '#FFA500',
          partner: '#FF641E',
          // Alias tương thích ngược
          dangerDeep: '#BF1D28',
        },
        // Màu viền (nhân bản từ background để dùng cho border-*)
        // Sử dụng tên rõ ràng: DEFAULT, surface, divider, muted, subtle
        border: {
          DEFAULT: '#E3E3E5',     // same as background.border
          surface: '#E5E7EB',     // same as background.surface (deeper border/background)
          divider: '#F0F0F0',     // same as background.divider (light divider)
          muted: '#BFBFBF',       // neutral muted border
          subtle: '#CFD1D6',      // subtle border tone
        },
      },

      // 2. SPACING & Z-INDEX: Hệ thống khoảng cách tổng quát (Dùng cho Padding, Margin, Gap)
      // - xxs: 2px | xs: 4px | sm: 8px | md: 12px | lg: 16px | xl: 20px | 2xl: 24px | 3xl: 32px
      spacing: {
        'none': '0px',
        'xxs': '2px',
        'xs': '4px',
        'sm': '8px',
        'md': '12px',
        'lg': '16px', // Mặc định cho lề container/gutter
        'xl': '20px',
        '2xl': '24px', // Mặc định cho khoảng cách section
        '3xl': '32px',
        '4xl': '40px',
      },
      zIndex: {
        '0': '0',
        'hide': '-1',
        'base': '1',
        'docked': '10',
        'sticky': '50',
        'header': '100',
        'modal': '200',
        'overlay': '300',
        'toast': '400',
        'tooltip': '500',
      },

      // 3. SIZE ELEMENT SYSTEM: Chia rõ rệt 2 nhóm Phần trăm (%) và Pixels (px)
      // Class gợi ý: w-pc-full, h-sz-logo, rounded-sz-sm...
      percent: {
        'full': '100%',
        'half': '50%',
        'third': '33.33%',
        'two-thirds': '66.66%',
        'quarter': '25%',
        'three-quarters': '75%',
      },
      pixels: {
        // Elements chuẩn hóa
        'logo': '77px',
        'chip': '80px',
        'header': '56px',
        'divider-sm': '14px',
        // Kích thước Icon (sz-icon-*)
        'icon-xs': '12px',
        'icon-sm': '16px',
        'icon-md': '24px',
        'icon-lg': '32px',
        'icon-xl': '48px',
        // Kích thước Image/Avatar (sz-image-*)
        'image-xs': '32px',
        'image-sm': '40px',
        'image-base': '52px',
        'image-md': '64px',
        'image-lg': '80px',
        'image-xl': '120px',
        // Kích thước Control/Button (sz-control-*)
        'control-xs': '32px',
        'control-sm': '36px',
        'control-base': '40px',
        'control-md': '48px',
        'control-lg': '56px',
        // Border Radius chuẩn hóa (rounded-sz-*)
        'none': '0px',
        'xs': '4px',
        'sm': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        'full': '9999px',
      },

      // 4. TYPOGRAPHY: Cỡ chữ (Semantic Names) và Độ đậm (Weight)
      fontSize: {
        'tiny': ['10px', { lineHeight: '14px' }],
        'xs': ['12px', { lineHeight: '18px' }],
        'sm': ['14px', { lineHeight: '20px' }],
        'base': ['16px', { lineHeight: '24px' }],
        'lg': ['18px', { lineHeight: '24px' }],
        'xl': ['20px', { lineHeight: '28px' }],
        '2xl': ['24px', { lineHeight: '32px' }],
        '3xl': ['30px', { lineHeight: '36px' }],
      },
      fontWeight: {
        'regular': '400',
        'medium': '500',
        'semibold': '600',
        'bold': '700',
      },

      // 5. TRANSLATE: Dùng cho Animation và tinh chỉnh vị trí
      translate: {
        'y-xs': '2px',
        'y-sm': '3px',
        'y-md': '6px',
        'x-xs': '2px',
        'x-sm': '3px',
      },
    },
  },
  plugins: [
    // PLUGIN TỰ ĐỘNG TẠO CLASS TỪ PERCENT VÀ PIXELS CHO W, H, ROUNDED, MIN/MAX
    function ({ matchUtilities, theme }) {
      // 1. Nhóm Percent (%) -> pc-*
      matchUtilities(
        {
          'pc': (value) => ({ width: value, height: value }), // pc-full (Đặt cả W và H)
          'w-pc': (value) => ({ width: value }),              // w-pc-full
          'h-pc': (value) => ({ height: value }),             // h-pc-full
          'rounded-pc': (value) => ({ borderRadius: value }), // rounded-pc-full (Hình tròn)
          'min-w-pc': (value) => ({ minWidth: value }),
          'max-w-pc': (value) => ({ maxWidth: value }),
          'min-h-pc': (value) => ({ minHeight: value }),
          'max-h-pc': (value) => ({ maxHeight: value }),
        },
        { values: theme('percent') }
      );

      // 2. Nhóm Pixels (px) -> sz-*
      matchUtilities(
        {
          'sz': (value) => ({ width: value, height: value }), // sz-80 (Đặt cả W và H)
          'w-sz': (value) => ({ width: value }),              // w-sz-logo
          'h-sz': (value) => ({ height: value }),             // h-sz-header
          'rounded-sz': (value) => ({ borderRadius: value }), // rounded-sz-sm
          'min-w-sz': (value) => ({ minWidth: value }),
          'max-w-sz': (value) => ({ maxWidth: value }),
          'min-h-sz': (value) => ({ minHeight: value }),
          'max-h-sz': (value) => ({ maxHeight: value }),
          'gap-sz': (value) => ({ gap: value }),              // gap-sz-sm
        },
        { values: theme('pixels') }
      );
    },
  ],
};
