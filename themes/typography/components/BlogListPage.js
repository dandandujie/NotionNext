import { AdSlot } from '@/components/GoogleAdsense'
import SmartLink from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { useRouter } from 'next/router'
import { useMemo, useState } from 'react'
import CONFIG from '../config'
import { BlogItem } from './BlogItem'

/**
 * 博客列表（内置常驻搜索框 + 抽屉式多选分类/标签筛选）
 * @param {*} props
 * @returns
 */
export default function BlogListPage(props) {
  const { page = 1, posts = [], postCount = 0 } = props
  const router = useRouter()
  const { NOTION_CONFIG } = useGlobal()
  const POSTS_PER_PAGE = siteConfig('POSTS_PER_PAGE', 12, NOTION_CONFIG)
  const POST_LIST_STYLE = siteConfig('POST_LIST_STYLE', 'scroll', NOTION_CONFIG)
  const totalPage = Math.ceil(postCount / POSTS_PER_PAGE)
  const currentPage = +page

  const TYPOGRAPHY_POST_AD_ENABLE = siteConfig(
    'TYPOGRAPHY_POST_AD_ENABLE',
    false,
    CONFIG
  )

  const [searchQuery, setSearchQuery] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedCategories, setSelectedCategories] = useState([])
  const [selectedTags, setSelectedTags] = useState([])

  // 从当前文章列表动态聚合分类与标签（带数量统计）
  const { categoryList, tagList } = useMemo(() => {
    const catMap = new Map()
    const tagMap = new Map()
    ;(posts || []).forEach(p => {
      if (p?.category) {
        catMap.set(p.category, (catMap.get(p.category) || 0) + 1)
      }
      ;(p?.tags || []).forEach(t => {
        if (t) tagMap.set(t, (tagMap.get(t) || 0) + 1)
      })
    })
    return {
      categoryList: Array.from(catMap.entries()).sort((a, b) => b[1] - a[1]),
      tagList: Array.from(tagMap.entries()).sort((a, b) => b[1] - a[1])
    }
  }, [posts])

  const toggleItem = (list, setter, value) => {
    setter(prev =>
      prev.includes(value) ? prev.filter(item => item !== value) : [...prev, value]
    )
  }

  const clearAllFilters = () => {
    setSearchQuery('')
    setSelectedCategories([])
    setSelectedTags([])
  }

  // 实时多条件过滤：分类内 OR，标签内 OR，分类 ∩ 标签 ∩ 搜索词 AND
  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return (posts || []).filter(p => {
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(p?.category)
      ) {
        return false
      }
      if (selectedTags.length > 0) {
        const pTags = p?.tags || []
        const hasAnyTag = selectedTags.some(t => pTags.includes(t))
        if (!hasAnyTag) return false
      }
      if (q) {
        const haystack = [
          p?.title || '',
          p?.summary || '',
          p?.category || '',
          ...(p?.tags || [])
        ]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [posts, searchQuery, selectedCategories, selectedTags])

  const activeFilterCount = selectedCategories.length + selectedTags.length
  const hasAnyActive = activeFilterCount > 0 || searchQuery.trim().length > 0

  const showPrev = POST_LIST_STYLE === 'page' && currentPage > 1
  const showNext = POST_LIST_STYLE === 'page' && currentPage < totalPage
  const pagePrefix = router.asPath
    .split('?')[0]
    .replace(/\/page\/[1-9]\d*/, '')
    .replace(/\/$/, '')
    .replace('.html', '')

  return (
    <div className='w-full md:pr-8 mb-12 px-5'>
      {/* 顶部常驻搜索栏 + 筛选抽屉开关 */}
      <div className='mb-6 pt-2'>
        <div className='flex items-center gap-2.5'>
          {/* 常驻搜索框 */}
          <div className='relative flex-1'>
            <i className='fas fa-search absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none' />
            <input
              type='text'
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder='搜索文章标题、摘要、分类或标签...'
              aria-label='搜索文章'
              className='w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-gray-300/80 dark:border-gray-600 bg-white/85 dark:bg-[#2c2b2b] text-[var(--primary-color)] dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:border-[var(--primary-color)] dark:focus:border-gray-300 transition-colors'
            />
            {searchQuery && (
              <button
                type='button'
                onClick={() => setSearchQuery('')}
                aria-label='清空搜索'
                className='absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 px-1'>
                <i className='fas fa-times text-xs' />
              </button>
            )}
          </div>

          {/* 筛选抽屉按钮 */}
          <button
            type='button'
            onClick={() => setDrawerOpen(prev => !prev)}
            aria-expanded={drawerOpen}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm rounded-lg border transition-all duration-200 shrink-0 cursor-pointer ${
              drawerOpen || activeFilterCount > 0
                ? 'bg-[var(--primary-color)] text-white border-[var(--primary-color)] dark:bg-gray-100 dark:text-[#232222] dark:border-gray-100'
                : 'bg-white/85 dark:bg-[#2c2b2b] text-[var(--primary-color)] dark:text-gray-200 border-gray-300/80 dark:border-gray-600 hover:border-[var(--primary-color)]'
            }`}>
            <i className='fas fa-sliders-h text-xs' />
            <span>筛选</span>
            {activeFilterCount > 0 && (
              <span className='ml-0.5 px-1.5 py-0.2 text-xs rounded-full bg-white/25 dark:bg-black/15 font-semibold'>
                {activeFilterCount}
              </span>
            )}
            <i
              className={`fas fa-chevron-down text-[10px] transition-transform duration-300 ${
                drawerOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        {/* 抽屉式向下展开筛选面板 */}
        <div
          className={`transition-all duration-300 ease-in-out overflow-hidden ${
            drawerOpen ? 'max-h-[520px] opacity-100 mt-3' : 'max-h-0 opacity-0 mt-0'
          }`}>
          <div className='p-4 rounded-lg border border-gray-200/90 dark:border-gray-700 bg-white/95 dark:bg-[#2b2a2a] shadow-sm space-y-3.5'>
            {/* 分类筛选（多选） */}
            {categoryList.length > 0 && (
              <div>
                <div className='text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1.5'>
                  <i className='fa-regular fa-folder' />
                  <span>分类（可多选）</span>
                </div>
                <div className='flex flex-wrap gap-2'>
                  {categoryList.map(([cat, count]) => {
                    const active = selectedCategories.includes(cat)
                    return (
                      <button
                        key={cat}
                        type='button'
                        onClick={() =>
                          toggleItem(selectedCategories, setSelectedCategories, cat)
                        }
                        className={`px-3 py-1 text-xs rounded-full border transition-all duration-150 cursor-pointer ${
                          active
                            ? 'bg-[var(--primary-color)] text-white border-[var(--primary-color)] dark:bg-gray-100 dark:text-[#232222] dark:border-gray-100 font-medium'
                            : 'bg-transparent text-[var(--primary-color)] dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-[var(--primary-color)]'
                        }`}>
                        {cat}
                        <span className='ml-1 opacity-70'>({count})</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* 标签筛选（多选） */}
            {tagList.length > 0 && (
              <div>
                <div className='text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1.5'>
                  <i className='fas fa-tag' />
                  <span>标签（可多选）</span>
                </div>
                <div className='flex flex-wrap gap-1.5'>
                  {tagList.map(([tag, count]) => {
                    const active = selectedTags.includes(tag)
                    return (
                      <button
                        key={tag}
                        type='button'
                        onClick={() => toggleItem(selectedTags, setSelectedTags, tag)}
                        className={`px-2.5 py-1 text-xs rounded-md border transition-all duration-150 cursor-pointer ${
                          active
                            ? 'bg-[#276077] text-white border-[#276077] dark:bg-gray-200 dark:text-[#232222] dark:border-gray-200 font-medium'
                            : 'bg-gray-50 dark:bg-[#232222] text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-[#276077]'
                        }`}>
                        #{tag}
                        <span className='ml-1 opacity-65'>{count}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* 抽屉底部：匹配计数与重置 */}
            <div className='pt-2.5 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400'>
              <span>
                共匹配 <strong className='text-[var(--primary-color)] dark:text-white'>{filteredPosts.length}</strong> / {posts.length} 篇文章
              </span>
              {hasAnyActive && (
                <button
                  type='button'
                  onClick={clearAllFilters}
                  className='text-red-500 hover:text-red-600 dark:text-red-400 font-medium cursor-pointer'>
                  清空全部条件
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 抽屉收起时，若有生效条件则展示紧凑摘要条 */}
        {!drawerOpen && hasAnyActive && (
          <div className='mt-2.5 flex flex-wrap items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400'>
            <span>已筛选（{filteredPosts.length} 篇）：</span>
            {selectedCategories.map(cat => (
              <button
                key={`cat-${cat}`}
                type='button'
                onClick={() =>
                  toggleItem(selectedCategories, setSelectedCategories, cat)
                }
                className='inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--primary-color)]/15 text-[var(--primary-color)] dark:bg-gray-700 dark:text-gray-200 cursor-pointer'>
                {cat} <i className='fas fa-times text-[10px]' />
              </button>
            ))}
            {selectedTags.map(tag => (
              <button
                key={`tag-${tag}`}
                type='button'
                onClick={() => toggleItem(selectedTags, setSelectedTags, tag)}
                className='inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#276077]/15 text-[#276077] dark:bg-gray-700 dark:text-gray-200 cursor-pointer'>
                #{tag} <i className='fas fa-times text-[10px]' />
              </button>
            ))}
            <button
              type='button'
              onClick={clearAllFilters}
              className='ml-1 text-red-500 hover:underline cursor-pointer'>
              重置
            </button>
          </div>
        )}
      </div>

      {/* 文章列表 */}
      <div id='posts-wrapper'>
        {filteredPosts.length === 0 ? (
          <div className='py-16 text-center text-gray-500 dark:text-gray-400 border border-dashed border-gray-300 dark:border-gray-700 rounded-lg'>
            <p className='text-sm mb-3'>没有找到符合当前筛选条件的文章</p>
            {hasAnyActive && (
              <button
                type='button'
                onClick={clearAllFilters}
                className='px-4 py-1.5 text-xs rounded-md bg-[var(--primary-color)] text-white hover:opacity-90 cursor-pointer'>
                清空筛选条件
              </button>
            )}
          </div>
        ) : (
          filteredPosts.map((p, index) => (
            <div key={p.id}>
              {TYPOGRAPHY_POST_AD_ENABLE && (index + 1) % 3 === 0 && (
                <AdSlot type='in-article' />
              )}
              {TYPOGRAPHY_POST_AD_ENABLE && index + 1 === 4 && (
                <AdSlot type='flow' />
              )}
              <BlogItem post={p} />
            </div>
          ))
        )}
      </div>

      {/* 分页模式兼容（默认 scroll 模式下自动隐藏） */}
      {(showPrev || showNext) && (
        <div className='flex justify-between text-xs mt-1'>
          <SmartLink
            href={{
              pathname:
                currentPage - 1 === 1
                  ? `${pagePrefix}/`
                  : `${pagePrefix}/page/${currentPage - 1}`,
              query: router.query.s ? { s: router.query.s } : {}
            }}
            className={`${showPrev ? 'text-blue-600 border-b border-blue-400 visible ' : ' invisible bg-gray pointer-events-none '} no-underline pb-1 px-3`}>
            NEWER POSTS <i className='fa-solid fa-arrow-left'></i>
          </SmartLink>
          <SmartLink
            href={{
              pathname: `${pagePrefix}/page/${currentPage + 1}`,
              query: router.query.s ? { s: router.query.s } : {}
            }}
            className={`${showNext ? 'text-blue-600 border-b border-blue-400 visible ' : ' invisible bg-gray pointer-events-none '} no-underline pb-1 px-3`}>
            OLDER POSTS <i className='fa-solid fa-arrow-right'></i>
          </SmartLink>
        </div>
      )}
    </div>
  )
}
