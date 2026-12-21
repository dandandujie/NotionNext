/* eslint-disable react/no-unknown-property */
import CONFIG from './config'
import { themeConsoleStyle } from '@/lib/themeConsoleStyle'
/**
 * 此处样式只对当前主题生效
 * 此处不支持 tailwindCSS 的 @apply 语法
 * @returns
 */
const Style = () => {
  return (
    <style jsx global>{`
      html {
        -webkit-font-smoothing: antialiased;
      }
      .font-typography {
        font-weight: 400;
        font-family:
          Source Sans Pro,
          Roboto,
          Helvetica,
          Helvetica Neue,
          Source Han Sans SC,
          Source Han Sans TC,
          PingFang SC,
          PingFang HK,
          PingFang TC,
          sans-serif !important;
        }
      }
      // 底色
      .dark body {
        background-color: rgb(35, 34, 34);
      }
      // 文本不可选取
      .forbid-copy {
        user-select: none;
        -webkit-user-select: none;
        -ms-user-select: none;
      }

      .dark #theme-typography {
        background-image: linear-gradient(
              to right,
              rgb(255 255 255 / 0.04) 1px,
              transparent 1px
            ),
            linear-gradient(to bottom, rgb(255 255 255 / 0.04) 1px, transparent 1px);
      }

      #theme-typography {
        --primary-color: #2e405b;
        background-color: rgb(255 255 255) / 1;
        color: #2e405b;
        background-size: 7px 7px;
        text-shadow: 1px 1px 1px rgb(0 0 0 / 0.04);
        background-image: linear-gradient(
            to right,
            rgb(0 0 0 / 0.04) 1px,
            transparent 1px
          ),
          linear-gradient(to bottom, rgb(0 0 0 / 0.04) 1px, transparent 1px);
      }

      #theme-typography #blog-name {
        font-family: HiraMinProN-W6, 'Source Han Serif CN',
          'Source Han Serif SC', 'Source Han Serif TC', serif;
      }

      #theme-typography #blog-name-en {
        font-family: HiraMinProN-W6, 'Source Han Serif CN',
          'Source Han Serif SC', 'Source Han Serif TC', serif;
      }

      #theme-typography .blog-item-title {
        color: #276077;
      }

      .dark #theme-typography .blog-item-title {
        color: #d1d5db;
      }

      .notion {
        margin-top: 0 !important;
        margin-bottom: 0 !important;
      }

      /* 恢复清晰可拖拽的滚动条 */
      #theme-typography .typography-scrollbar {
        scrollbar-width: thin;
        scrollbar-color: rgba(46, 64, 91, 0.35) transparent;
      }

      #theme-typography .typography-scrollbar::-webkit-scrollbar {
        width: 8px;
        height: 8px;
      }

      #theme-typography .typography-scrollbar::-webkit-scrollbar-track {
        background: transparent;
      }

      #theme-typography .typography-scrollbar::-webkit-scrollbar-thumb {
        background-color: rgba(46, 64, 91, 0.32);
        border-radius: 9999px;
        border: 2px solid transparent;
        background-clip: content-box;
      }

      #theme-typography .typography-scrollbar::-webkit-scrollbar-thumb:hover {
        background-color: rgba(46, 64, 91, 0.58);
      }

      .dark #theme-typography .typography-scrollbar {
        scrollbar-color: rgba(209, 213, 219, 0.35) transparent;
      }

      .dark #theme-typography .typography-scrollbar::-webkit-scrollbar-thumb {
        background-color: rgba(209, 213, 219, 0.32);
      }

      .dark #theme-typography .typography-scrollbar::-webkit-scrollbar-thumb:hover {
        background-color: rgba(209, 213, 219, 0.58);
      }

      ${themeConsoleStyle('typography', CONFIG)}
  `}</style>
  )
}

export { Style }
