import LazyImage from '@/components/LazyImage'
import SmartLink from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import { MenuList } from './MenuList'
import SocialButton from './SocialButton'

/**
 * 菜单导航（含头像资料卡）
 * @param {*} props
 * @returns
 */
export default function NavBar(props) {
  const { siteInfo } = props
  const avatarSrc = siteInfo?.icon || siteConfig('AVATAR') || ''
  const author = siteConfig('AUTHOR')
  const bio = siteConfig('BIO')

  return (
    <div className='flex flex-col justify-between md:mt-16 md:h-[78vh] md:w-44'>
      <div className='flex flex-col items-center md:items-start'>
        <header className='w-fit self-center md:self-start md:pb-6 md:border-l-2 dark:md:border-white dark:text-white md:border-[var(--primary-color)] text-[var(--primary-color)] md:[writing-mode:vertical-lr] px-4 hover:bg-[var(--primary-color)] dark:hover:bg-white hover:text-white dark:hover:text-[var(--primary-color)] ease-in-out duration-700 md:hover:pt-4 md:hover:pb-4 mb-3'>
          <SmartLink href='/'>
            <div className='flex flex-col-reverse md:flex-col items-center md:items-start'>
              <div className='font-bold text-4xl text-center' id='blog-name'>
                {siteConfig('TYPOGRAPHY_BLOG_NAME')}
              </div>
              <div className='font-bold text-xl text-center' id='blog-name-en'>
                {siteConfig('TYPOGRAPHY_BLOG_NAME_EN')}
              </div>
            </div>
          </SmartLink>
        </header>

        {/* 作者头像与简介 */}
        <div className='flex items-center md:flex-col md:items-start gap-3 px-4 mb-4'>
          {avatarSrc && (
            <SmartLink href='/about' className='shrink-0'>
              <LazyImage
                src={avatarSrc}
                alt={author || 'avatar'}
                className='w-12 h-12 md:w-14 md:h-14 rounded-full object-cover border border-[var(--primary-color)]/25 dark:border-gray-600 shadow-sm hover:scale-105 transition-transform duration-200'
              />
            </SmartLink>
          )}
          <div className='text-left'>
            {author && (
              <div className='text-sm font-semibold text-[var(--primary-color)] dark:text-gray-100'>
                {author}
              </div>
            )}
            {bio && (
              <p className='text-xs text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2 mt-0.5 max-w-[180px]'>
                {bio}
              </p>
            )}
          </div>
        </div>
      </div>

      <nav className='md:pt-0 z-20 flex-shrink-0 px-2 md:px-4'>
        <div id='nav-bar-inner' className='text-sm md:text-md'>
          <MenuList {...props} />
        </div>
        <SocialButton />
      </nav>
    </div>
  )
}
