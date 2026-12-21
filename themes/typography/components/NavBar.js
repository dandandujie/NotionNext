import LazyImage from '@/components/LazyImage'
import SmartLink from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import { MenuList } from './MenuList'
import SocialButton from './SocialButton'

/**
 * 菜单导航（宽栏大头像 + 完整签名展示）
 * @param {*} props
 * @returns
 */
export default function NavBar(props) {
  const { siteInfo } = props
  const avatarSrc = siteInfo?.icon || siteConfig('AVATAR') || ''
  const author = siteConfig('AUTHOR')
  const bio = siteConfig('BIO')

  return (
    <div className='flex flex-col justify-between md:mt-14 md:h-[82vh] md:w-64 md:pl-6 md:border-l md:border-gray-200/70 dark:md:border-gray-700/60'>
      <div className='flex flex-col items-center md:items-start w-full'>
        {/* 顶部/右侧站点标题与大头像组合 */}
        <div className='flex flex-col md:flex-row items-center md:items-start gap-4 w-full mb-4'>
          <header className='w-fit md:pb-4 md:border-l-2 dark:md:border-white dark:text-white md:border-[var(--primary-color)] text-[var(--primary-color)] md:[writing-mode:vertical-lr] px-3 hover:bg-[var(--primary-color)] dark:hover:bg-white hover:text-white dark:hover:text-[var(--primary-color)] ease-in-out duration-500'>
            <SmartLink href='/'>
              <div className='flex flex-col-reverse md:flex-col items-center md:items-start'>
                <div className='font-bold text-3xl md:text-4xl text-center' id='blog-name'>
                  {siteConfig('TYPOGRAPHY_BLOG_NAME')}
                </div>
                <div className='font-bold text-lg md:text-xl text-center' id='blog-name-en'>
                  {siteConfig('TYPOGRAPHY_BLOG_NAME_EN')}
                </div>
              </div>
            </SmartLink>
          </header>

          {avatarSrc && (
            <SmartLink href='/about' className='shrink-0 md:mt-1'>
              <LazyImage
                src={avatarSrc}
                alt={author || 'avatar'}
                className='w-20 h-20 md:w-24 md:h-24 rounded-full object-cover border-2 border-[var(--primary-color)]/25 dark:border-gray-600 shadow-md hover:scale-105 transition-transform duration-200'
              />
            </SmartLink>
          )}
        </div>

        {/* 作者名与完整个性签名（不截断） */}
        <div className='w-full px-4 md:px-0 mb-5 text-center md:text-left'>
          {author && (
            <div className='text-base font-bold text-[var(--primary-color)] dark:text-gray-100'>
              {author}
            </div>
          )}
          {bio && (
            <p className='text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed mt-1.5 whitespace-pre-wrap break-words'>
              {bio}
            </p>
          )}
        </div>
      </div>

      <nav className='md:pt-0 z-20 flex-shrink-0 w-full px-2 md:px-0'>
        <div id='nav-bar-inner' className='text-sm md:text-md'>
          <MenuList {...props} />
        </div>
        <SocialButton />
      </nav>
    </div>
  )
}
