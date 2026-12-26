import { useMemo, useState } from 'react';
import { ArrowRight, Calendar, Clock, User, X } from 'lucide-react';
import { ASSETS, BLOG_POSTS } from '../data/storeData';
import type { BlogPost } from '../types';
import { SafeImage } from '../components/SafeImage';
import { ScrollReveal } from '../components/ScrollReveal';
import { Ambient3DBackdrop } from '../components/Ambient3DBackdrop';

const BLOG_CATEGORIES = ['All Posts', 'Food Tips', 'Recipes', 'Offers', 'Lifestyle'] as const;
type BlogFilter = (typeof BLOG_CATEGORIES)[number];

export function BlogPage() {
  const [activeCategory, setActiveCategory] = useState<BlogFilter>('All Posts');
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  const visiblePosts = useMemo(() => {
    if (activeCategory === 'All Posts') return BLOG_POSTS;
    return BLOG_POSTS.filter((post) => post.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="bg-[#120C07] text-[#FAF5EE] min-h-[75vh]">
      {/* Dark Blog Hero */}
      <section className="relative overflow-hidden border-b border-[#FFC107]/20">
        <div className="absolute inset-0">
          <SafeImage
            src={ASSETS.loadedFries}
            alt="Fresh dishes from the HB Fast Food & Ice Bar blog"
            objectPosition="72% 45%"
            className="h-full w-full object-cover animate-hero-zoom opacity-55"
          />
          <div className="hero-vignette absolute inset-0" />
        </div>
        <Ambient3DBackdrop />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <h1 className="animate-hero-rise hero-delay-1 font-display italic text-5xl sm:text-6xl font-extrabold text-gold-shimmer">
            Our Blog
          </h1>
          <p className="animate-hero-rise hero-delay-2 mt-2 text-base font-semibold text-[#FAF5EE] tracking-wide">
            Food · Tips · Lifestyle
          </p>
        </div>
      </section>

      {/* Main Articles + Dark Categories Sidebar */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Articles Grid */}
          <div className="lg:col-span-9">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                {activeCategory === 'All Posts' ? 'Latest Articles' : activeCategory}
              </h2>
              <span className="text-xs text-[#C7B7A5] tabular-nums">
                {visiblePosts.length} {visiblePosts.length === 1 ? 'story' : 'stories'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
              {visiblePosts.map((post, idx) => (
                <ScrollReveal
                  key={`${activeCategory}-${post.id}`}
                  variant="scale-pop"
                  delayMs={Math.min(idx * 55, 300)}
                  className="h-full"
                >
                  <article
                    onClick={() => setSelectedPost(post)}
                    className="card-animated-border group flex h-full flex-col overflow-hidden rounded-2xl bg-[#FAF5EE] text-[#1A120A] shadow-lg hover:-translate-y-1.5 transition-all duration-300 cursor-pointer"
                  >
                    <div className="relative h-44 overflow-hidden bg-[#1A120A]">
                      <SafeImage
                        src={post.image}
                        alt={post.title}
                        objectPosition={post.imagePosition}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-center gap-2 text-[11px] font-semibold text-[#8A7764]">
                        <span className="text-[#C27803]">{post.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.readTime}</span>
                      </div>

                      <h3 className="mt-1.5 text-base font-extrabold leading-snug text-[#1A120A] group-hover:text-[#B45309] transition-colors">
                        {post.title}
                      </h3>
                      <p className="mt-2 text-xs text-[#6B5C4D] line-clamp-2 leading-relaxed">
                        {post.excerpt}
                      </p>

                      <div className="mt-auto pt-4 flex items-center justify-between text-xs text-[#6B5C4D] border-t border-[#E9DCC8]">
                        <span>{post.date}</span>
                        <span className="inline-flex items-center gap-1 font-bold text-[#1A120A] group-hover:text-[#C27803]">
                          Read
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>

          {/* Right Categories Sidebar matching mockup */}
          <aside className="lg:col-span-3 rounded-2xl bg-[#1C140C] border border-[#FFC107]/25 p-5 lg:sticky lg:top-[84px]">
            <h3 className="font-display text-xl font-bold text-[#FFC107] pb-3 border-b border-white/10">
              Categories
            </h3>
            <ul className="mt-3 space-y-1.5">
              {BLOG_CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                const count =
                  cat === 'All Posts'
                    ? BLOG_POSTS.length
                    : BLOG_POSTS.filter((p) => p.category === cat).length;
                return (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FFC107] text-[#1A120A]'
                          : 'text-[#E8D9C5] hover:bg-white/10'
                      }`}
                    >
                      <span>{cat}</span>
                      <span className="text-xs tabular-nums opacity-80">{count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      </section>

      {/* Full Article Reader Modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedPost.title}
        >
          <div
            className="animate-backdrop-in fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setSelectedPost(null)}
            aria-hidden="true"
          />
          <article className="animate-modal-pop relative z-10 max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#FAF5EE] text-[#1A120A] shadow-2xl border border-[#FFC107]/25">
            <div className="relative h-64 w-full bg-[#1A120A]">
              <SafeImage
                src={selectedPost.image}
                alt={selectedPost.title}
                objectPosition={selectedPost.imagePosition}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                aria-label="Close article"
                className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#6B5C4D] mb-2">
                <span className="font-bold text-[#C27803]">{selectedPost.category}</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {selectedPost.date}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {selectedPost.readTime}
                </span>
                <span className="inline-flex items-center gap-1">
                  <User className="h-3.5 w-3.5" />
                  {selectedPost.author}
                </span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1A120A]">
                {selectedPost.title}
              </h2>

              <div className="mt-5 space-y-4 text-sm sm:text-base leading-relaxed text-[#3C2F22]">
                {selectedPost.content.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <div className="mt-8 pt-5 border-t border-[#E5D7C2] flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedPost(null)}
                  className="rounded-full bg-[#FFC107] px-6 py-2.5 text-sm font-extrabold text-[#1A120A] hover:bg-[#F5B000] cursor-pointer"
                >
                  Close Article
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
