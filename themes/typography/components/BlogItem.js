import LazyImage from '@/components/LazyImage'
import NotionIcon from '@/components/NotionIcon'
import NotionPage from '@/components/NotionPage'
import SmartLink from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { formatDateFmt } from '@/lib/utils/formatDate'
import CONFIG from '../config'

export const BlogItem = props => {
  const { post } = props
  const { NOTION_CONFIG } = useGlobal()
  const showPageCover =
    siteConfig('TYPOGRAPHY_POST_COVER_ENABLE', true, CONFIG) &&
    Boolean(post?.pageCoverThumbnail)
  const showPreview =
    siteConfig('POST_LIST_PREVIEW', false, NOTION_CONFIG) && post.blockMap

  return (
    <div
      key={post.id}
      className='group mt-6 mb-8 pb-6 border-b border-gray-200/70 dark:border-gray-700/60 last:border-b-0'>
      <div className='flex flex-col sm:flex-row gap-4 items-start'>
        {/* 文章封面 */}
        {showPageCover && (
          <div className='article-cover shrink-0 w-full sm:w-44 md:w-48 h-40 sm:h-32 overflow-hidden rounded-md border border-gray-200/70 dark:border-gray-700'>
            <SmartLink href={post.href} className='block w-full h-full'>
              <LazyImage
                src={post.pageCoverThumbnail}
                alt={post.title}
                className='w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500'
              />
            </SmartLink>
          </div>
        )}

        <article className='article-info flex-1 min-w-0'>
          <h2 className='mb-2'>
            <SmartLink
              href={post.href}
              className='text-xl underline decoration-2 font-bold text-[var(--primary-color)] dark:text-white dark:hover:bg-white dark:hover:text-[var(--primary-color)] duration-200 transition-all rounded-sm'>
              {siteConfig('POST_TITLE_ICON') && (
                <NotionIcon icon={post.pageIcon} />
              )}
              {post.title}
            </SmartLink>
          </h2>

          {/* 文章元信息：发布日期、分类、标签 */}
          <header className='text-xs sm:text-sm text-[var(--primary-color)]/80 dark:text-gray-400 flex flex-wrap items-center gap-x-3 gap-y-1 mb-2 leading-6'>
            <span>
              发布于
              <SmartLink
                className='pl-1 hover:text-red-400 transition-all duration-200'
                href={`/archive#${formatDateFmt(post?.publishDate, 'yyyy-MM')}`}>
                {post.date?.start_date || post.createdTime}
              </SmartLink>
            </span>

            {post.category && (
              <SmartLink
                href={`/category/${encodeURIComponent(post.category)}`}
                className='inline-flex items-center px-2 py-0.5 rounded bg-[var(--primary-color)]/10 dark:bg-gray-700 text-[var(--primary-color)] dark:text-gray-200 hover:bg-[var(--primary-color)] hover:text-white transition-colors duration-200'>
                <i className='fa-regular fa-folder mr-1 text-xs' />
                {post.category}
              </SmartLink>
            )}

            {post?.tags && post.tags.length > 0 && (
              <div className='flex flex-wrap items-center gap-1.5'>
                {post.tags.map(t => (
                  <SmartLink
                    key={t}
                    href={`/tag/${encodeURIComponent(t)}`}
                    className='hover:text-red-400 transition-all duration-200'>
                    <span>#{t}</span>
                  </SmartLink>
                ))}
              </div>
            )}
          </header>

          <main className='text-sm sm:text-base text-[var(--primary-color)]/90 dark:text-gray-300 line-clamp-3 overflow-hidden text-ellipsis relative leading-[1.7]'>
            {!showPreview && <>{post.summary}</>}
            {showPreview && post?.blockMap && (
              <div className='line-clamp-4 overflow-hidden'>
                <NotionPage post={post} />
                <hr className='border-dashed py-4' />
              </div>
            )}
          </main>
        </article>
      </div>
    </div>
  )
}
