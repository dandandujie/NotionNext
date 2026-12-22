import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { isBrowser } from '@/lib/utils'
import dynamic from 'next/dynamic'
import SmartLink from '@/components/SmartLink'
import { useRouter } from 'next/router'
import { createContext, useContext, useEffect, useRef } from 'react'
import CONFIG from './config'
import { Style } from './style'

const AdSlot = dynamic(
  () => import('@/components/GoogleAdsense').then(mod => mod.AdSlot),
  { ssr: false }
)
const BlogPostBar = dynamic(() => import('./components/BlogPostBar'), {
  ssr: true
})
const Catalog = dynamic(() => import('./components/Catalog'), {
  ssr: true
})
const NotionPage = dynamic(() => import('@/components/NotionPage'), {
  ssr: true
})

const AlgoliaSearchModal = dynamic(
  () => import('@/components/AlgoliaSearchModal'),
  { ssr: false }
)

// 主题组件

const BlogArchiveItem = dynamic(() => import('./components/BlogArchiveItem'), {
  ssr: false
})
const ArticleLock = dynamic(() => import('./components/ArticleLock'), {
  ssr: false
})
const ArticleInfo = dynamic(() => import('./components/ArticleInfo'), {
  ssr: false
})
const Comment = dynamic(() => import('@/components/Comment'), { ssr: false })
const ArticleAround = dynamic(() => import('./components/ArticleAround'), {
  ssr: false
})
const TopBar = dynamic(() => import('./components/TopBar'), { ssr: false })
const NavBar = dynamic(() => import('./components/NavBar'), { ssr: false })
const JumpToTopButton = dynamic(() => import('./components/JumpToTopButton'), {
  ssr: false
})
const Footer = dynamic(() => import('./components/Footer'), { ssr: false })
const WWAds = dynamic(() => import('@/components/WWAds'), { ssr: false })
const BlogListPage = dynamic(() => import('./components/BlogListPage'), {
  ssr: false
})
const RecommendPosts = dynamic(() => import('./components/RecommendPosts'), {
  ssr: false
})

// 主题全局状态
const ThemeGlobalSimple = createContext()
export const useSimpleGlobal = () => useContext(ThemeGlobalSimple)

/**
 * 基础布局
 *
 * @param {*} props
 * @returns
 */
const LayoutBase = props => {
  const { children } = props
  const { onLoading, fullWidth } = useGlobal()
  // const onLoading = true
  const searchModal = useRef(null)

  return (
    <ThemeGlobalSimple.Provider value={{ searchModal }}>
      <div
        id='theme-typography'
        className={`${siteConfig('FONT_STYLE')} font-typography h-screen flex flex-col dark:text-gray-300 bg-white dark:bg-[#232222] overflow-hidden`}>
        <Style />

        {siteConfig('SIMPLE_TOP_BAR', null, CONFIG) && <TopBar {...props} />}

        <div className='flex flex-1 mx-auto overflow-hidden py-8 md:p-0 md:max-w-7xl md:px-24 w-screen'>
          {/* 主体 - 使用 flex 布局 */}
          {/* 文章详情才显示 */}
          {/* {props.post && (
            <div className='mt-20 hidden md:block md:fixed md:left-5 md:w-[300px]'>
              <Catalog {...props} />
            </div>
          )} */}
          <div className='overflow-hidden md:mt-20 flex-1 '>
            {/* 左侧内容区域 - 可滚动并保留拖拽滚动条 */}
            <div
              id='container-inner'
              className='h-full w-full md:px-16 overflow-y-auto typography-scrollbar relative'>
              {/* 移动端导航 - 显示在顶部 */}
              <div className='md:hidden'>
                <NavBar {...props} />
              </div>
              {onLoading ? (
                // loading 时显示 spinner
                <div className='flex items-center justify-center min-h-[500px] w-full'>
                  <div className='animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900 dark:border-white'></div>
                </div>
              ) : (
                <>{children}</>
              )}
              <AdSlot type='native' />
              {/* 移动端页脚 - 显示在底部 */}
              <div className='md:hidden  z-30  '>
                <Footer {...props} />
              </div>
            </div>
          </div>

          {/* 右侧导航和页脚 - 固定不滚动 */}
          <div className='hidden md:flex md:flex-col md:flex-shrink-0 md:h-[100vh] sticky top-20'>
            <NavBar {...props} />
            <Footer {...props} />
          </div>
        </div>

        <div className='fixed right-4 bottom-4 z-20'>
          <JumpToTopButton />
        </div>

        {/* 搜索框 */}
        <AlgoliaSearchModal cRef={searchModal} {...props} />
      </div>
    </ThemeGlobalSimple.Provider>
  )
}

/**
 * 博客首页
 * 首页就是列表
 * @param {*} props
 * @returns
 */
const LayoutIndex = props => {
  return <LayoutPostList {...props} />
}
/**
 * 博客列表
 * @param {*} props
 * @returns
 */
const LayoutPostList = props => {
  return (
    <>
      <BlogPostBar {...props} />
      <BlogListPage {...props} />
    </>
  )
}

/**
 * 搜索页
 * 也是博客列表
 * @param {*} props
 * @returns
 */
const LayoutSearch = props => {
  const { keyword } = props

  useEffect(() => {
    if (!isBrowser || !keyword) {
      return
    }

    let isAborted = false
    const markTask = () => {
      if (isAborted) {
        return
      }
      import('@/components/Mark')
        .then(module => {
          if (isAborted) {
            return
          }
          const replaceSearchResult = module.default
          const doms = document.getElementById('posts-wrapper')
          if (doms && replaceSearchResult) {
            replaceSearchResult({
              doms,
              search: keyword,
              target: {
                element: 'span',
                className: 'text-red-500 border-b border-dashed'
              }
            })
          }
        })
        .catch(error => {
          console.error('Failed to load mark component:', error)
        })
    }

    if (window.requestIdleCallback) {
      const taskId = window.requestIdleCallback(markTask)
      return () => {
        isAborted = true
        window.cancelIdleCallback(taskId)
      }
    }

    const timeoutId = window.setTimeout(markTask, 120)
    return () => {
      isAborted = true
      window.clearTimeout(timeoutId)
    }
  }, [keyword])

  return <LayoutPostList {...props} />
}

 function groupArticlesByYearArray(articles) {
  const grouped = {};

  for (const article of articles) {
    const year = new Date(article.publishDate).getFullYear().toString();
    if (!grouped[year]) {
      grouped[year] = [];
    }
    grouped[year].push(article);
  }

  for (const year in grouped) {
    grouped[year].sort((a, b) => b.publishDate - a.publishDate);
  }

  // 转成数组并按年份倒序
  return Object.entries(grouped)
    .sort(([a], [b]) => b - a)
    .map(([year, posts]) => ({ year, posts }));
}



/**
 * 归档页
 * @param {*} props
 * @returns
 */
const LayoutArchive = props => {
  const { posts } = props
  const sortPosts = groupArticlesByYearArray(posts)
  return (
    <>
      <div className='mb-10 pb-20 md:pb-12 p-5  min-h-screen w-full'>
        {sortPosts.map(p => (
          <BlogArchiveItem
            key={p.year}
            archiveTitle={p.year}
            archivePosts={p.posts}
          />
        ))}
      </div>
    </>
  )
}

/**
 * 文章详情
 * @param {*} props
 * @returns
 */
const LayoutSlug = props => {
  const { post, lock, validPassword, prev, next, recommendPosts } = props
  const { fullWidth } = useGlobal()

  return (
    <>
      {lock && <ArticleLock validPassword={validPassword} />}

      {!lock && post && (
        <div
          className={`px-5 pt-3 ${fullWidth ? '' : 'xl:max-w-4xl 2xl:max-w-6xl'}`}>
          {/* 文章信息 */}
          <ArticleInfo post={post} />

          {/* 广告嵌入 */}
          {/* <AdSlot type={'in-article'} /> */}
          <WWAds orientation='horizontal' className='w-full' />

          <div id='article-wrapper'>
            {/* Notion 文章主体 */}
            {!lock && <NotionPage post={post} />}
          </div>

          {/* 分享 */}
          {/* <ShareBar post={post} /> */}

          {/* 广告嵌入 */}
          <AdSlot type={'in-article'} />

          {post?.type === 'Post' && (
            <>
              <ArticleAround prev={prev} next={next} />
              <RecommendPosts recommendPosts={recommendPosts} />
            </>
          )}

          {/* 评论区 */}
          <Comment frontMatter={post} />
        </div>
      )}
    </>
  )
}

/**
 * 404
 * @param {*} props
 * @returns
 */
const Layout404 = props => {
  const { post } = props
  const router = useRouter()
  const waiting404 = siteConfig('POST_WAITING_TIME_FOR_404') * 1000
  useEffect(() => {
    // 404
    if (!post) {
      setTimeout(() => {
        if (isBrowser) {
          const article = document.querySelector(
            '#article-wrapper #notion-article'
          )
          if (!article) {
            router.push('/404').then(() => {
              console.warn('找不到页面', router.asPath)
            })
          }
        }
      }, waiting404)
    }
  }, [post])
  return <>404 Not found.</>
}

/**
 * 分类列表（支持 "一级分类 · 二级子分类" 两级展示）
 * @param {*} props
 * @returns
 */
const LayoutCategoryIndex = props => {
  const { categoryOptions = [] } = props

  const groups = []
  const groupMap = new Map()
  const standalone = []

  categoryOptions.forEach(category => {
    const rawName = String(category?.name || '').trim()
    if (!rawName) return
    const parts = rawName.split(/\s*[·/]\s*/)
    if (parts.length >= 2) {
      const parentName = parts[0].trim()
      const childName = parts.slice(1).join(' · ').trim()
      if (!groupMap.has(parentName)) {
        const g = { name: parentName, total: 0, children: [] }
        groupMap.set(parentName, g)
        groups.push(g)
      }
      const g = groupMap.get(parentName)
      g.total += Number(category.count || 0)
      g.children.push({
        fullName: rawName,
        label: childName,
        count: Number(category.count || 0)
      })
    } else {
      standalone.push(category)
    }
  })

  return (
    <div id='category-list' className='px-5 py-2 space-y-8'>
      {groups.map(group => (
        <section
          key={group.name}
          className='border-b border-gray-100 dark:border-gray-800 pb-6 last:border-b-0'>
          <div className='mb-3'>
            <SmartLink
              href={`/category/${encodeURIComponent(group.name)}`}
              className='inline-flex items-baseline gap-2 text-lg font-semibold tracking-tight text-gray-900 dark:text-gray-100 hover:opacity-70 duration-200'>
              <span>{group.name}</span>
              <span className='text-xs font-normal text-gray-400 dark:text-gray-500'>
                {group.total}
              </span>
            </SmartLink>
          </div>
          <div className='flex flex-wrap gap-2.5'>
            {group.children.map(child => (
              <SmartLink
                key={child.fullName}
                href={`/category/${encodeURIComponent(child.fullName)}`}
                className='inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md border border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300 hover:border-gray-900 hover:text-black dark:hover:border-gray-300 dark:hover:text-white duration-200'>
                <span>{child.label}</span>
                <span className='text-xs text-gray-400 dark:text-gray-500'>
                  {child.count}
                </span>
              </SmartLink>
            ))}
          </div>
        </section>
      ))}

      {standalone.length > 0 && (
        <div className='flex flex-wrap gap-2.5'>
          {standalone.map(category => (
            <SmartLink
              key={category.name}
              href={`/category/${encodeURIComponent(category.name)}`}
              className='inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md border border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300 hover:border-gray-900 hover:text-black dark:hover:border-gray-300 dark:hover:text-white duration-200'>
              <span>{category.name}</span>
              <span className='text-xs text-gray-400 dark:text-gray-500'>
                {category.count}
              </span>
            </SmartLink>
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * 标签列表
 * @param {*} props
 * @returns
 */
const LayoutTagIndex = props => {
  const { tagOptions = [] } = props
  return (
    <div id='tags-list' className='px-5 py-2 flex flex-wrap gap-2.5'>
      {tagOptions.map(tag => (
        <SmartLink
          key={tag.name}
          href={`/tag/${encodeURIComponent(tag.name)}`}
          className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-gray-200 dark:border-gray-700 text-xs text-gray-700 dark:text-gray-300 hover:border-gray-900 hover:text-black dark:hover:border-gray-300 dark:hover:text-white duration-200'>
          <span># {tag.name}</span>
          {tag.count ? (
            <span className='text-gray-400 dark:text-gray-500'>{tag.count}</span>
          ) : null}
        </SmartLink>
      ))}
    </div>
  )
}

export {
  Layout404,
  LayoutArchive,
  LayoutBase,
  LayoutCategoryIndex,
  LayoutIndex,
  LayoutPostList,
  LayoutSearch,
  LayoutSlug,
  LayoutTagIndex,
  CONFIG as THEME_CONFIG
}
