/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {FormEvent, useEffect, useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowRight, Minus, Plus, Search, ShoppingBag, Trash2, X} from 'lucide-react';

type ActiveDrawer = 'search' | 'bag' | 'menu' | null;
type ProductSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXXL';
type CategoryFilter = 'All' | 'Tees' | 'Sets';

interface Product {
  id: string;
  index: string;
  category: 'Tees' | 'Sets';
  name: string;
  subtitle: string;
  price: number;
  image: string;
}

interface BagItem {
  key: string;
  product: Product;
  size: ProductSize;
  quantity: number;
}

const SIZES: ProductSize[] = ['XS', 'S', 'M', 'L', 'XL', 'XXXL'];

const PRODUCTS: Product[] = [
  {
    id: 'fih-tee',
    index: '01',
    category: 'Tees',
    name: 'Fih Graphic Tee',
    subtitle: 'Heavyweight Cotton · Black',
    price: 232,
    image: '/assets/aistudio/image_5682f5f2.png',
  },
  {
    id: 'cosmic-wolf-tee',
    index: '02',
    category: 'Tees',
    name: 'Cosmic Wolf Tee',
    subtitle: 'All-Over Print · Nebula',
    price: 232,
    image: '/assets/aistudio/image_46a80a5a.png',
  },
  {
    id: 'wolf-shirt-boxer-set',
    index: '03',
    category: 'Sets',
    name: 'Wolf Shirt & Boxer Set',
    subtitle: '2-Piece Full Set · Grey / Print',
    price: 499,
    image: '/assets/aistudio/image_74939afa.png',
  },
  {
    id: 'pink-pimp-set',
    index: '04',
    category: 'Sets',
    name: 'pink pimp set',
    subtitle: 'Full Tailored Set · Pink',
    price: 499,
    image: '/assets/aistudio/image_421fea83.png',
  },
];

export default function App() {
  const [activeDrawer, setActiveDrawer] = useState<ActiveDrawer>(null);
  const [drawerTitle, setDrawerTitle] = useState<string>('Search');
  const [drawerNote, setDrawerNote] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, ProductSize>>({
    'fih-tee': 'M',
    'cosmic-wolf-tee': 'M',
    'wolf-shirt-boxer-set': 'M',
    'pink-pimp-set': 'M',
  });
  const [bag, setBag] = useState<BagItem[]>([]);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [checkoutNotice, setCheckoutNotice] = useState(false);
  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState('');
  const [notifySubmitted, setNotifySubmitted] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setActiveDrawer(null);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const totalBagCount = useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag]
  );

  const bagSubtotal = useMemo(
    () => bag.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [bag]
  );

  const visibleProducts = useMemo(() => {
    if (categoryFilter === 'All') return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === categoryFilter);
  }, [categoryFilter]);

  function openComingSoonDrawer(type: 'search' | 'menu', title: string, note: string) {
    if (activeDrawer === type && drawerTitle === title) {
      setActiveDrawer(null);
      return;
    }
    setDrawerTitle(title);
    setDrawerNote(note);
    setActiveDrawer(type);
  }

  function openBagDrawer() {
    setCheckoutNotice(false);
    setActiveDrawer((current) => (current === 'bag' ? null : 'bag'));
  }

  function handleSelectSize(productId: string, size: ProductSize) {
    setSelectedSizes((prev) => ({...prev, [productId]: size}));
  }

  function handleAddToBag(product: Product) {
    const size = selectedSizes[product.id] ?? 'M';
    const key = `${product.id}__${size}`;

    setBag((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? {...item, quantity: item.quantity + 1} : item
        );
      }
      return [...prev, {key, product, size, quantity: 1}];
    });

    setCheckoutNotice(false);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((current) => (current === product.id ? null : current));
    }, 1200);
  }

  function updateQuantity(key: string, delta: number) {
    setBag((prev) =>
      prev
        .map((item) =>
          item.key === key ? {...item, quantity: item.quantity + delta} : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromBag(key: string) {
    setBag((prev) => prev.filter((item) => item.key !== key));
  }

  function handleCategoryClick(filter: CategoryFilter) {
    setCategoryFilter(filter);
    setActiveDrawer(null);
    const el = document.getElementById('collection');
    if (el) {
      el.scrollIntoView({behavior: 'smooth'});
    }
  }

  function handleNotifySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!notifyEmail.trim()) return;
    setNotifySubmitted(true);
    setNotifyEmail('');
  }

  return (
    <div id="top" className="min-h-dvh w-full bg-[#09090b] text-zinc-100 selection:bg-white selection:text-zinc-950">
      {/* Sticky Streetwear Header */}
      <header className="sticky top-0 z-30 h-14 w-full border-b border-white/15 bg-[#09090b]/85 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-5 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:px-8 md:px-12">
          {/* Left Zone: Category Nav Links (with spacer on small tablet so title stays dead center) */}
          <div className="hidden sm:flex items-center">
            <nav aria-label="Store categories" className="hidden md:flex items-center gap-6 text-xs font-medium tracking-wide text-zinc-300">
              {(['All', 'Tees', 'Sets'] as CategoryFilter[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryClick(cat)}
                  className={`whitespace-nowrap shrink-0 transition-colors duration-150 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-sm py-1 cursor-pointer ${
                    categoryFilter === cat ? 'text-white underline' : 'hover:text-white'
                  }`}
                >
                  {cat === 'All' ? 'Shop All' : cat}
                </button>
              ))}
              <button
                type="button"
                onClick={() =>
                  openComingSoonDrawer(
                    'menu',
                    'Lookbook',
                    'Season 01 editorial lookbook is coming soon.'
                  )
                }
                className="whitespace-nowrap shrink-0 hover:text-white transition-colors duration-150 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-sm py-1 cursor-pointer"
              >
                Lookbook
              </button>
            </nav>
          </div>

          {/* Center Zone: Brand Wordmark centered in the middle */}
          <a
            href="#top"
            onClick={() => setActiveDrawer(null)}
            className="justify-self-center font-display text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-sm"
          >
            ✟✴Mehmo✴✟
          </a>

          {/* Right Zone: Top-right Search, Bag, and 3-line Menu */}
          <div className="flex items-center justify-end gap-1 sm:gap-2 shrink-0 sm:justify-self-end">
            <button
              type="button"
              onClick={() =>
                openComingSoonDrawer(
                  'search',
                  'Search',
                  'Catalog search for ✟✴Mehmo✴✟ is coming soon.'
                )
              }
              aria-expanded={activeDrawer === 'search'}
              aria-controls="store-drawer"
              className={`inline-flex min-h-[40px] items-center gap-1.5 px-2.5 sm:px-3 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 cursor-pointer ${
                activeDrawer === 'search'
                  ? 'bg-white text-zinc-950'
                  : 'text-zinc-100 hover:bg-white/10'
              }`}
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Search</span>
            </button>

            <button
              type="button"
              onClick={openBagDrawer}
              aria-expanded={activeDrawer === 'bag'}
              aria-controls="store-drawer"
              className={`inline-flex min-h-[40px] items-center gap-1.5 px-2.5 sm:px-3 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 cursor-pointer ${
                activeDrawer === 'bag'
                  ? 'bg-white text-zinc-950'
                  : 'text-zinc-100 hover:bg-white/10'
              }`}
            >
              <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Bag</span>
              <span className="tabular-nums text-xs opacity-75">({totalBagCount})</span>
            </button>

            <button
              type="button"
              onClick={() =>
                openComingSoonDrawer(
                  'menu',
                  'Menu',
                  'Additional store sections and archive drops are coming soon.'
                )
              }
              aria-label="Open menu"
              aria-expanded={activeDrawer === 'menu' && drawerTitle === 'Menu'}
              aria-controls="store-drawer"
              className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center px-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 cursor-pointer shrink-0 ${
                activeDrawer === 'menu' && drawerTitle === 'Menu'
                  ? 'bg-white text-zinc-950'
                  : 'text-zinc-100 hover:bg-white/10'
              }`}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <line x1="2.5" y1="5" x2="17.5" y2="5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                <line x1="2.5" y1="10" x2="17.5" y2="10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                <line x1="2.5" y1="15" x2="17.5" y2="15" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Slide-Over Drawer (Search, Menu, and Interactive Bag) */}
      <AnimatePresence>
        {activeDrawer && (
          <>
            <motion.div
              key="drawer-backdrop"
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0}}
              transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
              onClick={() => setActiveDrawer(null)}
              aria-hidden="true"
              className="fixed inset-0 z-40 bg-black/65 backdrop-blur-[2px]"
            />
            <motion.aside
              key="drawer-panel"
              id="store-drawer"
              role="dialog"
              aria-modal="true"
              aria-label={activeDrawer === 'bag' ? 'Shopping bag' : `${drawerTitle} panel`}
              initial={{x: '100%'}}
              animate={{x: 0}}
              exit={{x: '100%'}}
              transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
              className="fixed right-0 top-0 z-50 flex h-dvh w-full max-w-md flex-col justify-between border-l border-zinc-800 bg-[#09090b] p-6 sm:p-8 text-zinc-100 shadow-2xl"
            >
              {activeDrawer === 'bag' ? (
                <>
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                    <span className="text-xs font-medium tracking-wide text-zinc-300">
                      Bag ({totalBagCount})
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveDrawer(null)}
                      aria-label="Close bag"
                      className="inline-flex h-10 w-10 items-center justify-center text-zinc-400 hover:bg-zinc-900 hover:text-white transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 cursor-pointer"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto py-6">
                    {bag.length === 0 ? (
                      <div className="py-12">
                        <p className="font-display text-3xl font-semibold tracking-tight text-white">
                          Your bag is empty
                        </p>
                        <p className="mt-2 text-sm text-zinc-400">
                          Select a size and add pieces from the drop below.
                        </p>
                        <a
                          href="#collection"
                          onClick={() => setActiveDrawer(null)}
                          className="mt-6 inline-flex min-h-[44px] items-center gap-2 bg-white px-5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors"
                        >
                          <span>Browse Drop</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                      </div>
                    ) : (
                      <ul className="divide-y divide-zinc-800">
                        {bag.map((item) => (
                          <li key={item.key} className="flex gap-4 py-4">
                            <div className="h-20 w-20 shrink-0 border border-zinc-800 bg-white p-1.5">
                              <img
                                src={item.product.image}
                                alt={item.product.name}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-contain"
                              />
                            </div>
                            <div className="flex flex-1 flex-col justify-between">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="text-sm font-semibold text-white">
                                    {item.product.name}
                                  </p>
                                  <p className="mt-0.5 text-xs text-zinc-400">
                                    Size {item.size}
                                  </p>
                                </div>
                                <p className="text-sm font-semibold tabular-nums text-white">
                                  ${item.product.price * item.quantity}
                                </p>
                              </div>

                              <div className="mt-3 flex items-center justify-between">
                                <div className="inline-flex items-center border border-zinc-800">
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(item.key, -1)}
                                    aria-label={`Decrease quantity of ${item.product.name}`}
                                    className="inline-flex h-8 w-8 items-center justify-center text-zinc-300 hover:bg-zinc-900 hover:text-white cursor-pointer"
                                  >
                                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <span className="w-8 text-center text-xs tabular-nums text-white">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(item.key, 1)}
                                    aria-label={`Increase quantity of ${item.product.name}`}
                                    className="inline-flex h-8 w-8 items-center justify-center text-zinc-300 hover:bg-zinc-900 hover:text-white cursor-pointer"
                                  >
                                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => removeFromBag(item.key)}
                                  aria-label={`Remove ${item.product.name}`}
                                  className="inline-flex h-8 w-8 items-center justify-center text-zinc-500 hover:text-white transition-colors cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {bag.length > 0 && (
                    <div className="border-t border-zinc-800 pt-5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-zinc-400">Subtotal</span>
                        <span className="text-base font-semibold tabular-nums text-white">
                          ${bagSubtotal}
                        </span>
                      </div>
                      {checkoutNotice && (
                        <p className="mt-3 text-xs font-medium text-zinc-300">
                          Checkout is coming soon.
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => setCheckoutNotice(true)}
                        className="mt-4 flex min-h-[46px] w-full items-center justify-center bg-white px-5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-200 cursor-pointer"
                      >
                        Checkout
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div>
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                      <span className="text-xs font-medium tracking-wide text-zinc-400">
                        {drawerTitle}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveDrawer(null)}
                        aria-label="Close drawer"
                        className="inline-flex h-10 w-10 items-center justify-center text-zinc-400 hover:bg-zinc-900 hover:text-white transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 cursor-pointer"
                      >
                        <X className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="pt-8">
                      <p className="font-display text-4xl font-semibold tracking-tight text-white">
                        coming soon
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                        {drawerNote}
                      </p>

                      {activeDrawer === 'menu' && (
                        <div className="mt-8 border-t border-zinc-800">
                          {(['All', 'Tees', 'Sets'] as CategoryFilter[]).map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => handleCategoryClick(cat)}
                              className="flex w-full min-h-[48px] items-center justify-between border-b border-zinc-800/80 text-left text-sm font-medium text-zinc-200 hover:text-white transition-colors duration-150 cursor-pointer"
                            >
                              <span>{cat === 'All' ? 'Shop All' : cat}</span>
                              <ArrowRight className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="border-t border-zinc-800 pt-5 flex items-center justify-between text-xs text-zinc-500">
                    <span>✟✴Mehmo✴✟</span>
                    <span>Season 01</span>
                  </div>
                </>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Section 1: Full-Bleed Campaign Hero */}
      <section className="relative flex min-h-[calc(100dvh-3.5rem)] w-full flex-col justify-end overflow-hidden border-b border-zinc-800">
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black">
          {!heroImageFailed && (
            <img
              src="/assets/aistudio/image_2ff35f2c.png"
              alt="✟✴Mehmo✴✟ Season 01 Campaign"
              referrerPolicy="no-referrer"
              onError={() => setHeroImageFailed(true)}
              className="h-full w-full object-cover object-center select-none"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/25 to-[#09090b]/90"
          />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-center px-5 pb-16 pt-24 text-center sm:px-8 sm:pb-20 md:px-12">
          <p className="text-xs sm:text-sm font-medium text-zinc-300">
            Season 01 · Drop Live
          </p>
          <h1 className="mt-2 font-display text-[clamp(2.5rem,6vw,4.75rem)] font-bold leading-[1.02] tracking-tight text-white text-balance">
            ✟✴Mehmo✴✟
          </h1>
          <p className="mt-3 text-base sm:text-lg text-zinc-300">
            Limited Capsule Release
          </p>

          <div className="mt-7">
            <a
              href="#collection"
              className="inline-flex min-h-[44px] items-center gap-2.5 bg-white px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors duration-150 hover:bg-zinc-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              <span>Shop Drop</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Section 2: Ruei-Inspired Product Listings */}
      <section id="collection" className="relative w-full overflow-hidden border-b border-zinc-800 bg-black">
        <img
          src="/assets/aistudio/image_4dde05fd.png"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 z-0 h-full w-full object-cover object-center select-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 bg-black/40"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 py-24 sm:px-8 sm:py-32 md:px-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-zinc-800 pb-6">
            <div>
              <p className="text-xs font-medium text-zinc-400">
                Season 01
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                Featured Drop
              </h2>
            </div>

            <div className="flex items-center gap-1 border border-zinc-800 p-1 bg-[#111114] self-start sm:self-auto">
              {(['All', 'Tees', 'Sets'] as CategoryFilter[]).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setCategoryFilter(filter)}
                  className={`min-h-[36px] px-3.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                    categoryFilter === filter
                      ? 'bg-white text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {visibleProducts.map((product) => {
              const activeSize = selectedSizes[product.id] ?? 'M';
              const justAdded = recentlyAddedId === product.id;

              return (
                <article
                  key={product.id}
                  className="group flex flex-col border border-zinc-800/90 bg-[#111114]/95 transition-transform duration-200 hover:-translate-y-0.5 hover:border-zinc-600"
                >
                  <div className="relative flex h-44 w-full items-center justify-center overflow-hidden border-b border-zinc-800 bg-white p-4">
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                          <span className="tabular-nums">{product.index}</span>
                          <span aria-hidden="true">·</span>
                          <span>{product.category}</span>
                        </div>
                        <span className="text-sm font-semibold tabular-nums text-white">
                          ${product.price}
                        </span>
                      </div>

                      <h3 className="mt-1 text-sm font-semibold text-zinc-100">
                        {product.name}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-zinc-400">
                        {product.subtitle}
                      </p>
                    </div>

                    {/* Size Selector */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-[11px] text-zinc-400">
                        <span>Size</span>
                        <span className="font-medium text-zinc-200">{activeSize}</span>
                      </div>
                      <div className="mt-1.5 grid grid-cols-6 gap-1" role="group" aria-label={`Select size for ${product.name}`}>
                        {SIZES.map((size) => {
                          const isSelected = activeSize === size;
                          return (
                            <button
                              key={size}
                              type="button"
                              onClick={() => handleSelectSize(product.id, size)}
                              aria-pressed={isSelected}
                              className={`min-h-[34px] border text-[11px] font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                                isSelected
                                  ? 'border-white bg-white text-zinc-950'
                                  : 'border-zinc-800 bg-[#09090b] text-zinc-300 hover:border-zinc-600 hover:text-white'
                              }`}
                            >
                              {size}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAddToBag(product)}
                        className={`mt-3 flex min-h-[40px] w-full items-center justify-center text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                          justAdded
                            ? 'bg-zinc-200 text-zinc-950'
                            : 'bg-white text-zinc-950 hover:bg-zinc-200'
                        }`}
                      >
                        {justAdded ? `Added (${activeSize}) to Bag` : `Add to Bag — $${product.price}`}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Minimalist Streetwear Footer */}
      <footer className="border-t border-zinc-800 bg-[#09090b]">
        <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 md:px-12">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:items-end">
            <div>
              <p className="font-display text-xl font-bold text-white">
                ✟✴Mehmo✴✟
              </p>
              <p className="mt-2 max-w-md text-sm text-zinc-400">
                Drop alerts and restock updates for Season 01.
              </p>
            </div>

            <form onSubmit={handleNotifySubmit} className="flex flex-col sm:flex-row gap-3 md:justify-end">
              <label htmlFor="drop-notify-email" className="sr-only">
                Email address for drop notifications
              </label>
              <input
                id="drop-notify-email"
                type="email"
                required
                value={notifyEmail}
                onChange={(e) => {
                  setNotifyEmail(e.target.value);
                  if (notifySubmitted) setNotifySubmitted(false);
                }}
                placeholder="Email for drop alerts"
                className="min-h-[44px] w-full sm:max-w-xs border border-zinc-800 bg-[#111114] px-4 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-400 focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[44px] bg-white px-5 text-sm font-semibold text-zinc-950 transition-colors duration-150 hover:bg-zinc-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {notifySubmitted ? 'Added — Coming Soon' : 'Notify Me'}
              </button>
            </form>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800/80 pt-6 text-xs text-zinc-500">
            <span>© 2026 ✟✴Mehmo✴✟</span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  openComingSoonDrawer(
                    'search',
                    'Search',
                    'Catalog search for ✟✴Mehmo✴✟ is coming soon.'
                  )
                }
                className="hover:text-zinc-200 transition-colors cursor-pointer"
              >
                Search
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={openBagDrawer}
                className="hover:text-zinc-200 transition-colors cursor-pointer"
              >
                Bag ({totalBagCount})
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() =>
                  openComingSoonDrawer(
                    'menu',
                    'Policies',
                    'Shipping and store policies are coming soon.'
                  )
                }
                className="hover:text-zinc-200 transition-colors cursor-pointer"
              >
                Policies
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
