// ==UserScript==
// @name         Manhuagui Ultimate Reader — Immersive Large-Screen Manga Engine
// @name:zh-CN   漫画柜终极沉浸阅读器 — 大屏精读引擎
// @name:zh      漫画柜终极沉浸阅读器 — 大屏精读引擎
// @namespace    https://github.com/yinglongwu0222/manhuagui-ultimate-reader
// @version      5.2.0
// @description  Open-source, non-commercial all-in-one large-screen manga reader for Manhuagui with auto EN/ZH bilingual UI: 0ms flicker-free isolated Shadow DOM shell, zero-eval pure JS decoder (p,a,c,k,e,r + LZString + #__VIEWSTATE catalog decryption), 4-in-1 reading engine (vertical webtoon / single page / RTL & LTR double-page spreads with wide-spread detection, cover offset & book gutter shadow), optical magnifier loupe (hold Z), SVG convolution sharpening & 6 eye-care color presets, smart CDN latency router with circuit breaker & token auto-renewal, sliding-window preloader & memory reclamation, zero-refresh SPA chapter catalog drawer, bookshelf/history/bookmarks/per-comic profiles, thumbnail overview (M), command palette (Ctrl/⌘+K), zero-dependency lossless ZIP/CBZ chapter export, cross-subdomain sync & lossless v4 migration.
// @description:zh-CN  开源非商用·支持中英双语自动跟随系统的漫画柜全功能大屏阅读引擎：0毫秒无闪烁全隔离Shadow DOM应用壳、零eval纯JS解码器(完整支持p,a,c,k,e,r+LZString+受限作品#__VIEWSTATE目录解密)、四合一阅读引擎(条漫瀑布流/单页精读/日漫双页右开/双页左开+跨页宽图智能识别与封面独立偏移校正+仿真实体书中缝光影)、视觉锚点缩放与光学细节放大镜(长按Z)、多档SVG卷积锐化与6套专业护眼调色、图床线路智能测速熔断与防盗链签名自动续期、滑动窗口防风控预加载与远距内存自动回收、全话目录零刷新跳章抽屉、追更书架/阅读历史/名场面书签/单漫独立配置记忆、缩略图平铺总览(M)与全局指令面板(Ctrl/⌘+K)、零依赖纯手写整话ZIP/CBZ无损打包下载、跨子域同步与旧版v4配置无损迁移
// @description:zh     开源非商用·支持中英双语自动跟随系统的漫画柜全功能大屏阅读引擎：0毫秒无闪烁全隔离Shadow DOM应用壳、零eval纯JS解码器(完整支持p,a,c,k,e,r+LZString+受限作品#__VIEWSTATE目录解密)、四合一阅读引擎(条漫瀑布流/单页精读/日漫双页右开/双页左开+跨页宽图智能识别与封面独立偏移校正+仿真实体书中缝光影)、视觉锚点缩放与光学细节放大镜(长按Z)、多档SVG卷积锐化与6套专业护眼调色、图床线路智能测速熔断与防盗链签名自动续期、滑动窗口防风控预加载与远距内存自动回收、全话目录零刷新跳章抽屉、追更书架/阅读历史/名场面书签/单漫独立配置记忆、缩略图平铺总览(M)与全局指令面板(Ctrl/⌘+K)、零依赖纯手写整话ZIP/CBZ无损打包下载、跨子域同步与旧版v4配置无损迁移
// @author       yinglongwu0222
// @license      免费开源·禁止商用（详见仓库 LICENSE 文件）
// @homepageURL  https://github.com/yinglongwu0222/manhuagui-ultimate-reader
// @supportURL   https://github.com/yinglongwu0222/manhuagui-ultimate-reader/issues
// @downloadURL  https://raw.githubusercontent.com/yinglongwu0222/manhuagui-ultimate-reader/main/manhuagui-ultimate-reader.user.js
// @updateURL    https://raw.githubusercontent.com/yinglongwu0222/manhuagui-ultimate-reader/main/manhuagui-ultimate-reader.user.js
// @match        *://*.manhuagui.com/comic/*/*.html*
// @match        *://*.mhgui.com/comic/*/*.html*
// @match        *://manhuagui.com/comic/*/*.html*
// @match        *://mhgui.com/comic/*/*.html*
// @icon         https://www.manhuagui.com/favicon.ico
// @run-at       document-start
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @grant        GM_addValueChangeListener
// @grant        GM_xmlhttpRequest
// @grant        GM_openInTab
// @grant        unsafeWindow
// @connect      hamreus.com
// @connect      *.hamreus.com
// @connect      manhuagui.com
// @connect      *.manhuagui.com
// @connect      mhgui.com
// @connect      *.mhgui.com
// @connect      raw.githubusercontent.com
// ==/UserScript==

(function () {
    'use strict';

    // 仅在顶层窗口运行，杜绝 iframe 广告页误注入
    if (window.top !== window.self) return;

    const INSTANCE_FLAG = '__MHG_ULTIMATE_READER_V5__';
    if (window[INSTANCE_FLAG]) return;
    window[INSTANCE_FLAG] = true;

    const win = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;

    /* =========================================================================
     * 1. 全局常量、默认配置、EN/ZH 国际化引擎、主题色板与零依赖 SVG 图标引擎
     * ========================================================================= */
    const VERSION = '5.2.0';
    const UPDATE_SCRIPT_URL = 'https://raw.githubusercontent.com/yinglongwu0222/manhuagui-ultimate-reader/main/manhuagui-ultimate-reader.user.js';
    const UPDATE_HOMEPAGE_URL = 'https://github.com/yinglongwu0222/manhuagui-ultimate-reader';
    const STORAGE_MISSING = '__MHG_ULT_MISSING__';

    const KEYS = Object.freeze({
        CONFIG: 'mhg_ult5_config',
        PROFILES: 'mhg_ult5_comic_profiles',
        HISTORY: 'mhg_ult5_history',
        BOOKMARKS: 'mhg_ult5_bookmarks',
        STATS: 'mhg_ult5_stats',
        MIGRATED_V4: 'mhg_ult5_migrated_v4',
        LEGACY_V4_CFG: 'MHG_PRO_READER_V4_CFG',
        LEGACY_V4_PROG: 'MHG_PRO_READER_V4_PROGRESS'
    });

    const MAX_PROFILES = 300;
    const MAX_HISTORY = 500;
    const MAX_BOOKMARKS = 400;
    const MAX_READ_CIDS_PER_COMIC = 1500;
    const STATS_RETENTION_DAYS = 60;
    const MEMORY_EVICT_THRESHOLD = 90;
    const MEMORY_EVICT_DISTANCE = 52;

    const VALID_UI_LANGS = new Set(['auto', 'en', 'zh']);
    const VALID_MODES = new Set(['vertical', 'single', 'double-rtl', 'double-ltr']);
    const VALID_FITS = new Set(['height', 'width', 'contain', 'original']);
    const VALID_SHARPEN = new Set(['off', 'soft', 'crisp', 'ultra']);
    const VALID_TONES = new Set(['original', 'ink', 'paper', 'sepia', 'night', 'oled-invert']);
    const VALID_BACKDROPS = new Set(['obsidian', 'oled', 'slate', 'charcoal', 'parchment', 'studio-light']);
    const VALID_ACCENTS = new Set(['emerald', 'cobalt', 'amber', 'rose', 'violet']);
    const VALID_ARCHIVE_EXT = new Set(['zip', 'cbz']);

    // 支持单漫专属覆盖的配置键
    const PROFILE_OVERRIDABLE_KEYS = new Set([
        'mode', 'widthPercent', 'fitMode', 'spreadExpand', 'spreadExpandFactor',
        'spreadRatio', 'coverOffset', 'bookGutterShadow', 'seamless', 'pageGap',
        'sharpenLevel', 'tonePreset', 'brightness', 'contrast', 'saturation', 'warmth'
    ]);

    const DEFAULT_CONFIG = Object.freeze({
        enabled: true,
        uiLang: 'auto',             // auto | en | zh
        mode: 'vertical',           // vertical | single | double-rtl | double-ltr
        widthPercent: 58,           // 瀑布流单页黄金栏宽 (30 - 100)
        fitMode: 'height',          // 单页/双页适配模式: height | width | contain | original
        spreadExpand: true,         // 瀑布流中跨页宽图自动横展
        spreadExpandFactor: 1.48,   // 瀑布流宽图横展倍率 (1.15 - 1.85)
        spreadRatio: 1.12,          // 宽图判定宽高比阈值 (1.05 - 1.50)
        coverOffset: true,          // 双页模式封面独立单页（对齐跨页）
        bookGutterShadow: true,     // 双页模式仿真书籍中缝光影
        seamless: false,            // 条漫 0 间距无缝拼接
        pageGap: 16,                // 瀑布流页间距 (0 - 48px)
        sharpenLevel: 'soft',       // off | soft | crisp | ultra
        tonePreset: 'original',     // original | ink | paper | sepia | night | oled-invert
        brightness: 100,            // 自定义亮度 50 - 140
        contrast: 100,              // 自定义对比度 70 - 160
        saturation: 100,            // 自定义饱和度 0 - 160
        warmth: 0,                  // 自定义暖色调 0 - 45
        ambientGlow: true,          // 双层流光毛玻璃背景
        ambientIntensity: 34,       // 流光亮度 15 - 60
        backdropTheme: 'obsidian',  // obsidian | oled | slate | charcoal | parchment | studio-light
        accentTheme: 'emerald',     // emerald | cobalt | amber | rose | violet
        leftMinimap: true,          // 左侧页码导览舱
        autoHideHud: true,          // 阅读时自动淡隐顶栏与胶囊
        showPageActions: true,      // 鼠标悬停页面角落快捷操作
        clickZones: true,           // 单页/双页点击左右区域翻页
        spaNavigation: true,        // 目录切换零刷新 SPA 跳章
        infiniteNext: true,         // 滑到底部/末页无缝续章
        preloadAhead: 8,            // 视口前方预加载页数 (3 - 20)
        concurrency: 4,             // 并发下载线程 (1 - 6)
        cdnMode: 'auto',            // auto 或指定 CDN origin
        memoryReclaim: true,        // 长会话远距位图内存自动回收
        autoScrollSpeed: 5,         // 自动滚屏速度档位 (1 - 20)
        autoFlipSec: 8,             // 单页/双页自动翻页间隔 (3 - 30秒)
        pauseScrollOnWheel: true,   // 反向滚轮自动暂停自滚
        loupeZoom: 2.6,             // 光学放大镜倍率 (1.8 - 5.0)
        archiveExt: 'zip',          // 章节打包格式: zip | cbz
        zenMode: false              // 禅模式：完全隐藏所有悬浮 UI
    });

    let StoreRef = null;

    const I18N = Object.freeze({
        en: Object.freeze({
            // Themes
            themeBackdropObsidian: 'Obsidian',
            themeBackdropOled: 'Pure Black (OLED)',
            themeBackdropSlate: 'Deep Slate',
            themeBackdropCharcoal: 'Warm Charcoal',
            themeBackdropParchment: 'Warm Parchment',
            themeBackdropStudioLight: 'Studio Light',
            themeAccentEmerald: 'Emerald',
            themeAccentCobalt: 'Cobalt Blue',
            themeAccentAmber: 'Amber Gold',
            themeAccentRose: 'Sakura Rose',
            themeAccentViolet: 'Night Violet',

            // Time & Duration & Defaults
            timeJustNow: 'Just now',
            timeMinAgo: '{n}m ago',
            timeHourAgo: '{n}h ago',
            timeDayAgo: '{n}d ago',
            durHoursMins: '{h}h {m}m',
            durMins: '{m}m',
            durSecs: '{s}s',
            defaultFilename: 'Manhuagui',
            unknownComic: 'Unknown Comic',
            currentChapter: 'Current Chapter',
            catalogFallbackGroup: 'List {n}',
            catalogFallbackChapter: 'Ch. {cid}',
            filePageSuffix: 'P{pad}',
            backupFilenamePrefix: 'manhuagui-reader-backup',

            // Errors
            errInvalidBackupJson: 'Invalid JSON backup format',
            errInvalidFormat: 'Invalid format',
            errNoGmXhr: 'GM_xmlhttpRequest is not enabled in this userscript manager',
            errHttpStatus: 'Request failed (HTTP {status})',
            errNetwork: 'Network error',
            errTimeout: 'Request timed out',
            errAllNodesFailed: 'All CDN nodes failed',

            // Modes
            modeShortVertical: 'Scroll',
            modeShortSingle: 'Single',
            modeShortDoubleRtl: '2P RTL',
            modeShortDoubleLtr: '2P LTR',
            modeLabelVertical: 'Vertical Webtoon',
            modeLabelSingle: 'Single Page',
            modeLabelDoubleRtl: 'Double Page (RTL)',
            modeLabelDoubleLtr: 'Double Page (LTR)',
            toastModeSwitched: 'Switched to: {mode}',

            // Stage, Pages & Overlays
            chapterPageCount: '{n} pages',
            pageLoadingLabel: '{cname} · Page {page} / {total}',
            pageLoadingSpread: 'Loading {cname} · Page {page}...',
            pageLoadFailedShort: 'Page {page} failed to load',
            pageLoadFailedAllNodes: 'Page {page} failed across all CDN nodes',
            pageRetrying: 'Retrying page {page}...',
            btnReloadPage: 'Reload Page',
            pageTagSpread: 'P.{page} · Spread',
            pageTagNormal: 'P.{page} / {total}',
            tipRemoveBookmark: 'Remove bookmark',
            tipAddBookmark: 'Bookmark this page',
            tipRotate90: 'Rotate 90° CW (R)',
            tipToggleSpread: 'Toggle spread / single-page override',
            tipSaveOriginalPage: 'Save original HD image',
            tipReloadSwitchCdn: 'Reload via alternate CDN',

            // Bottom Nav & Continuity Hints
            btnPrevChapter: 'Prev Chapter',
            btnFullCatalog: 'Chapters',
            btnComicHome: 'Comic Page',
            btnNextChapter: 'Next Chapter',
            hintInfiniteReady: 'Auto-next ready · Scroll near bottom to append next chapter seamlessly',
            hintEndOfChapter: 'Reached the end of this chapter',
            hintLatestChapter: 'You are on the latest chapter',
            hintPreloadingNext: 'Preloading next chapter in background...',
            hintNextParseLimited: 'Next chapter parsing restricted — use the button above to switch manually',
            hintNextNetError: 'Network error loading next chapter — click "Next Chapter" to navigate',

            // Core Toasts & Actions
            toastWheelPauseScroll: 'Upward scroll detected — auto-scroll paused',
            toastWidthPercent: 'Page width: {n}%',
            toastPagedZoom: 'Zoom {pct}% (double-click to reset)',
            toastZoomReset: 'Reset to 100% view',
            toastLoupeOn: 'Optical loupe pinned (scroll to zoom, press Z to close)',
            toastLoupeOff: 'Optical loupe closed',
            toastChapterAppended: 'Seamlessly loaded: {cname} ({total} pages)',
            toastPageRotated: 'Page {page} rotated to {deg}°',
            toastLockedSpread: 'Page {page} locked as wide spread',
            toastLockedSingle: 'Page {page} locked as single page',
            toastBookmarkAdded: 'Bookmarked: {cname} · P.{page}',
            toastBookmarkRemoved: 'Removed bookmark on page {page}',
            toastFirstPageOfChapter: 'Already on page 1',
            actPrevChapter: 'Previous Chapter',
            toastAlreadyFirstPage: 'Already at the first page',
            toastLoadingNextChapter: 'Seamlessly loading next chapter...',
            toastLastPageOfChapter: 'Reached the last page',
            actNextChapterArrow: 'Next Chapter →',
            toastReachedLatestEnd: 'Reached the end of the latest chapter',
            toastTokenAutoRenewed: '{cname} image token auto-renewed, retrying...',
            toastNoFailedPages: 'No failed pages to retry',
            toastRetryingFailed: 'Retrying {n} failed image(s)...',
            toastJumpedTo: 'Jumped to: {cname} · P.{page}',
            toastSpaLoadingChapter: 'Loading chapter seamlessly...',
            toastResumePage: 'Last read on page {page}',
            actResumeReading: 'Resume',
            toastAutoFlipOn: 'Auto page-turn enabled · Every {sec}s',
            toastAutoScrollBottom: 'Reached bottom — auto-scroll stopped',
            toastAutoScrollOn: 'Auto-scrolling · Speed {speed} (Space to pause)',
            toastAutoPlayPaused: 'Auto-play paused',
            toastScrollSpeed: 'Auto-scroll speed: Lv. {speed}',

            // Download & Archive Export
            toastSaveNeedsXhr: 'Saving images requires GM_xmlhttpRequest permission',
            toastFetchingPage: 'Fetching original image for page {page}...',
            toastPageSaved: 'Saved page {page} (.{ext})',
            toastPageSaveFailed: 'Failed to save page {page}: {err}',
            toastExportBusy: 'A chapter export task is already running',
            toastExportNeedsXhr: 'Chapter archive export requires GM_xmlhttpRequest permission',
            exportPreparing: 'Preparing image downloads...',
            exportProgress: 'Downloading {done} / {total} pages ({mb} MB)',
            exportPacking: 'Packing lossless ZIP/CBZ archive...',
            toastExportCancelled: 'Chapter export cancelled',
            toastExportFailedEmpty: 'Failed to download chapter images; archive aborted',
            toastExportPartial: 'Export finished ({ok} saved, {fail} failed)',
            toastExportDone: 'Exported full chapter: {filename}',
            toastExportPackError: 'Archive creation failed: {err}',
            dlPillTitle: 'Exporting: {title}',
            btnCancel: 'Cancel',

            // Topbar, Edge Nav, Left Dock & Bottom HUD
            tipOpenCatalog: 'Open chapter catalog (C)',
            tipToggleFavorite: 'Add / remove from Bookshelf',
            tipPrevChapter: 'Previous chapter ([)',
            tipNextChapter: 'Next chapter (])',
            tipModeShortcut: '{label} (Shortcut {key})',
            tipCoverOffset: 'Toggle cover offset to align double-page spreads (O)',
            btnCoverSolo: 'Cover Solo',
            btnCoverPaired: 'Paired P1',
            tipPalette: 'Command Palette (Ctrl/⌘+K)',
            tipOverview: 'Page Thumbnail Overview (M)',
            tipLibrary: 'Bookshelf / History / Bookmarks (B)',
            tipExportArchive: 'Download full chapter archive (ZIP/CBZ)',
            tipFullscreen: 'Toggle Fullscreen (F)',
            tipExitReader: 'Exit reader & return to original page',
            tipNextPageLeft: 'Next Page (← / A)',
            tipPrevPageRight: 'Prev Page (→ / D)',
            tipPrevPageLeft: 'Prev Page (← / A)',
            tipNextPageRight: 'Next Page (→ / D)',
            tipMinimapJump: 'Click a page number to jump',
            tipHudOverview: 'Click for thumbnail overview (M)',
            hudPageSingle: 'P.{page} / {total}',
            hudPageSpread: 'P.{p1}-{p2} / {total}',
            tipHudScrubber: 'Drag to scrub pages',
            tipHudBookmark: 'Bookmark / unbookmark this page',
            tipHudAuto: 'Auto-scroll / Auto-turn (P or Space in Scroll mode)',
            hudAutoIdle: 'Auto',
            hudAutoCountdown: '{sec}s',
            tipHudLoupe: 'Optical Magnifier Loupe (hold Z / Shift+Z to pin)',
            tipHudRetryFailed: 'Retry all failed pages',
            tipHudZen: 'Zen Mode — hide all floating UI (H)',
            tipHudSettings: 'Reader Studio Settings (G)',

            // Inspector Drawer (Reader Studio)
            studioTitle: 'Reader Studio',
            tipCloseEsc: 'Close (Esc)',
            tabLayout: 'Layout',
            tabOptics: 'Optics',
            tabEngine: 'Engine',
            tabControls: 'System',

            // Scope Selector
            scopeSectionLabel: 'Settings Scope',
            btnClearComicOverrides: 'Clear {n} override(s)',
            toastRestoredGlobal: 'Restored global default profile',
            scopePerComicBadge: 'Per-Comic Ready',
            scopeGlobal: 'Global Defaults',
            scopeComic: 'This Comic',
            scopeComicCount: 'This Comic ({n})',

            // Layout Tab
            secReadingEngine: '4-in-1 Reading Engine',
            secVerticalSizing: 'Scroll View Sizing',
            hintAltWheel: 'Alt+Wheel',
            presetWidth48: 'Focus 48%',
            presetWidth58: 'Ideal 58%',
            presetWidth72: 'Wide 72%',
            presetWidth88: 'Full 88%',
            lblAnchorWidth: 'Anchor-Locked Column Width',
            lblSpreadExpand: 'Auto-Expand Wide Spreads',
            subSpreadExpand: 'Detect double-page wide artwork and expand beyond column width',
            lblSpreadFactor: 'Wide-Spread Expansion Factor',
            lblSeamless: 'Seamless Webtoon Mode (0px Gap)',
            subSeamless: 'Remove gaps and corners for continuous vertical webtoons',
            lblPageGap: 'Standard Page Gap',
            secPagedFit: 'Single / Double Page Fit',
            fitHeight: 'Height',
            fitContain: 'Contain',
            fitWidth: 'Width',
            fitOriginal: '1:1',
            btnZoomOut: 'Zoom -',
            btnZoomReset: 'Reset 100%',
            btnZoomIn: 'Zoom +',
            lblCoverOffset: 'Solo Cover Offset (O)',
            subCoverOffset: 'Display page 1 solo so 2-3, 4-5 spreads align naturally',
            lblGutterShadow: 'Realistic Book Gutter Shadow',
            subGutterShadow: 'Add soft spine crease shading between paired pages',
            lblSpreadRatio: 'Wide-Spread Aspect Threshold',
            fmtSpreadRatio: 'W/H ≥ {v}',
            secAutoRhythm: 'Continuity & Auto-Play',
            lblInfiniteNext: 'Seamless Auto-Next Chapter',
            subInfiniteNext: 'Preload and append the next chapter near the end',
            lblAutoScrollSpeed: 'Sub-Pixel Auto-Scroll Speed',
            fmtSpeedLevel: 'Lv. {v}',
            lblPauseOnWheel: 'Pause Auto-Scroll on Upward Wheel',
            subPauseOnWheel: 'Stop auto-scrolling immediately when scrolling back up',
            lblAutoFlipSec: 'Auto Page-Turn Interval',
            fmtSecPerPage: '{v}s / page',

            // Optics Tab
            secSharpenTone: 'Sharpening & Scan Enhancement',
            lblSharpenKernel: 'Ink Line Sharpening (SVG 3×3 Kernel)',
            sharpenOff: 'Off',
            sharpenSoft: 'Soft',
            sharpenCrisp: 'Crisp',
            sharpenUltra: 'Ultra',
            lblTonePresets: 'Eye-Care Color Presets',
            toneOriginal: 'Original',
            toneInk: 'Crisp Ink',
            tonePaper: 'Warm Paper',
            toneSepia: 'Sepia',
            toneNight: 'Soft Night',
            toneOledInvert: 'OLED Invert',
            secFineColor: 'Fine Color Adjustments',
            btnResetZero: 'Reset',
            lblBrightness: 'Brightness',
            lblContrast: 'Ink Contrast',
            lblSaturation: 'Saturation',
            lblWarmth: 'Paper Warmth',
            secAmbientTheme: 'Ambient Glow & Theme',
            lblAmbientGlow: 'Dual-Layer Ambient Glow Frame',
            subAmbientGlow: 'Extract current page tones and cross-fade smoothly',
            lblAmbientIntensity: 'Ambient Glow Brightness',
            lblBackdropTheme: 'Canvas Backdrop',
            lblAccentTheme: 'Accent Color',

            // Engine Tab
            secTelemetry: 'Live Engine Telemetry',
            statLoaded: 'Loaded',
            statLoading: 'In Flight',
            statFailed: 'Failed',
            statEvicted: 'Reclaimed',
            statChapters: 'Chapters',
            statConcurrency: 'Workers',
            btnRetryFailed: 'Retry Failed',
            btnRefreshToken: 'Refresh Token',
            toastTokenRefreshing: 'Refreshing chapter anti-hotlink token...',
            toastTokenRefreshed: 'Token refreshed for upcoming images',
            toastTokenUnchanged: 'No new token returned (may still be valid)',
            secCdnRouter: 'CDN Latency & Circuit Breaker',
            cdnAutoRoute: 'Smart Auto-Routing (Recommended)',
            cdnAutoBadge: 'AUTO',
            toastCdnAuto: 'Switched to smart auto-routed CDN',
            cdnCooldown: 'Cooldown {sec}s',
            cdnLatencyStats: '{ms}ms · {ok}✓/{fail}✗',
            toastCdnPinned: 'Pinned primary CDN node: {host}',
            secPreloadMem: 'Preloader & Memory Guard',
            lblPreloadAhead: 'High-Priority Preload Window',
            fmtPages: '{v} pages',
            lblConcurrency: 'Concurrent Image Workers',
            fmtThreads: '{v} workers',
            lblMemReclaim: 'Auto-Reclaim Distant Bitmaps',
            subMemReclaim: 'Lock placeholder height and unload distant pages over 90+ pages',
            secOfflineExport: 'Lossless Offline Export',
            badgeLossless: 'STORE',
            lblArchiveExt: 'Archive Format',
            optZip: '.zip Std',
            optCbz: '.cbz Comic',
            btnExportChapter: 'Export Chapter',
            btnSaveCurrentPage: 'Save Page',

            // System / Controls Tab & Language Switcher
            secLanguage: 'Interface Language',
            langAuto: 'Auto',
            langSystemBadge: 'System · {lang}',
            langAutoResolved: 'Auto ({lang})',
            subLanguage: 'Follows your OS/browser default language and syncs across tabs.',
            toastLangChanged: 'Language switched: {lang}',
            secUiControls: 'Interface & Controls',
            lblLeftMinimap: 'Left Page Rail',
            subLeftMinimap: 'Show page jump rail with live load indicators in Scroll mode',
            lblAutoHideHud: 'Auto-Hide Topbar & Capsule HUD',
            subAutoHideHud: 'Fade UI while idle; move pointer or hover edge to wake',
            lblPageActions: 'Hover Page Corner Quick Actions',
            subPageActions: 'Quick bookmark, rotate 90°, spread toggle, and save page',
            lblClickZones: 'Left / Right Click Zones to Turn Page',
            subClickZones: 'Click outer 32% edges in Single/Double mode following reading direction',
            lblSpaNav: 'Zero-Refresh SPA Chapter Switching',
            subSpaNav: 'Decode and swap chapters in-place without full page reload',
            lblLoupeZoom: 'Default Loupe Zoom (Hold Z)',
            secShortcuts: 'Keyboard Shortcuts',
            kbdPalette: 'Palette',
            kbdModes: 'Modes',
            kbdPageTurn: 'Turn Page',
            kbdChapTurn: 'Chapters',
            kbdLoupe: 'Loupe',
            kbdHoldZ: 'Hold Z',
            kbdCoverOffset: 'Cover Offset',
            kbdCatalog: 'Catalog',
            kbdLibrary: 'Bookshelf',
            kbdOverview: 'Overview',
            kbdAutoPlay: 'Auto-Play',
            kbdPSpace: 'P / Space',
            kbdZoomReset: 'Zoom / Reset',
            kbdRotate: 'Rotate Page',
            kbdZen: 'Zen Mode',
            kbdFullSettings: 'Full / Studio',
            secDataMgmt: 'Backup & Data Management',
            btnExportBackup: 'Export Backup',
            btnImportBackup: 'Import Backup',
            toastBackupExported: 'Exported settings, bookshelf & bookmarks backup',
            toastImportSuccess: 'Settings & bookshelf data imported losslessly',
            toastImportFailed: 'Import failed: {err}',
            btnResetConfig: 'Reset Settings',
            toastConfigReset: 'Reset to factory default settings',
            btnExitNative: 'Exit to Original',

            // Catalog Drawer
            catalogTitle: 'Chapter Catalog',
            tipToggleSort: 'Toggle ascending / descending order',
            tipRefreshCatalog: 'Force refresh catalog',
            toastRefreshingCatalog: 'Refreshing comic catalog...',
            catalogLoading: 'Fetching full chapter catalog (auto-decrypting restricted lists)...',
            catalogError: 'Failed to parse catalog — retry or open the comic homepage',
            btnOpenComicHome: 'Open Comic Page',
            btnInBookshelf: 'In Bookshelf',
            btnAddBookshelf: 'Add to Bookshelf',
            catalogAuthor: 'Author: {author}',
            catalogStatusDefault: 'Ongoing',
            catalogTotalChapters: '{n} chapters',
            catalogSearchPlaceholder: 'Search chapter title or number (e.g. 108, Extra)...',
            catalogEmptyMatch: 'No matching chapters',

            // Library Modal
            libraryTitle: 'Manga Study & Cross-Domain Sync',
            libTabFavorites: 'Bookshelf',
            libTabHistory: 'History',
            libTabBookmarks: 'Bookmarks',
            libSearchPlaceholder: 'Filter comics, chapters, or bookmark notes...',
            libEmptyBookmarks: 'No bookmarks yet — click the capsule or page corner bookmark icon to save a page',
            libPageProgress: 'P.{page} / {total}',
            libBookmarkNote: 'Note: {note}',
            btnJumpTo: 'Jump',
            tipDeleteBookmark: 'Delete bookmark',
            libEmptyFavorites: 'Your bookshelf is empty — click the star icon in the top bar to follow a comic',
            libEmptyHistory: 'No reading history yet',
            libNotStarted: 'Not started',
            btnContinue: 'Resume',
            tipRemoveBookshelf: 'Remove from Bookshelf',
            tipAddBookshelf: 'Add to Bookshelf',
            tipRemoveRecord: 'Remove record',
            libStatsToday: 'Today: {pages} pages · {dur}',
            libStatsTotal: 'Total: {pages} pages · {dur} · {bms} bookmarks',

            // Overview Modal
            overviewTitleDefault: 'Thumbnail Overview',
            overviewTitleChapter: '{cname} · Thumbnail Overview ({n} pages)',
            ovLoadFailed: 'Failed',
            ovPageLabel: 'Page {page}',
            ovBadgeSpread: 'Spread',
            ovCardPage: 'P.{pad}',

            // Command Palette
            palettePlaceholder: 'Type a command, theme, mode, or page # (e.g. #12)...',
            paletteEmpty: 'No matching commands or chapters',
            cmdModeVertical: 'Switch Mode: Vertical Webtoon',
            cmdModeSingle: 'Switch Mode: Single Page',
            cmdModeDoubleRtl: 'Switch Mode: Double Page (RTL)',
            cmdModeDoubleLtr: 'Switch Mode: Double Page (LTR)',
            cmdCoverOffset: 'Toggle Double-Page Cover Offset',
            cmdOpenCatalog: 'Open Chapter Catalog Drawer',
            cmdOpenOverview: 'Open Page Thumbnail Overview',
            cmdOpenLibrary: 'Open Bookshelf / History / Bookmarks',
            cmdOpenStudio: 'Open Reader Studio Settings',
            cmdToggleAutoPlay: 'Start / Pause Auto-Scroll or Auto-Turn',
            cmdToggleLoupe: 'Toggle Optical Magnifier Loupe',
            cmdToggleBookmark: 'Bookmark / Unbookmark Current Page',
            cmdRotatePage: 'Rotate Current Page 90° CW',
            cmdExportArchive: 'Download Full Chapter Archive (.{ext})',
            cmdSavePage: 'Save Current Page Original HD Image',
            cmdToneInk: 'Color Preset: Crisp Ink (De-Gray Scans)',
            cmdTonePaper: 'Color Preset: Warm Tankobon Paper',
            cmdToneInvert: 'Color Preset: OLED Dark Invert (B&W)',
            cmdToneOriginal: 'Color Preset: Restore Original Colors',
            toastToneInk: 'Applied preset: Crisp Ink',
            toastTonePaper: 'Applied preset: Warm Paper',
            toastToneInvert: 'Applied preset: OLED Invert',
            toastToneOriginal: 'Restored original colors',
            cmdToggleZen: 'Toggle Zen Mode (Hide All Floating UI)',
            cmdToggleFullscreen: 'Toggle Browser Fullscreen',
            cmdPrevChapter: 'Go to Previous Chapter',
            cmdNextChapter: 'Go to Next Chapter',
            cmdRetryFailed: 'Retry All Failed Images',
            cmdLangAuto: 'Interface Language: Auto (Follow System)',
            cmdLangEn: 'Interface Language: English',
            cmdLangZh: 'Interface Language: 简体中文',
            cmdExitReader: 'Exit Reader & Return to Original Page',
            cmdJumpChapter: 'Jump to Chapter: {title}',
            kbdSpa: 'SPA',
            cmdJumpPage: 'Jump to Page {page}',
            cmdJumpPageSub: '{cname} ({total} pages)',
            kbdEnter: 'Enter',

            // High-frequency Toasts & Reenter Entry
            toastFavAdded: 'Added "{name}" to Bookshelf',
            toastFavRemoved: 'Removed "{name}" from Bookshelf',
            toastCoverOffsetOn: 'Cover offset: ON (Page 1 solo)',
            toastCoverOffsetOff: 'Cover offset: OFF (Paired from page 1)',
            toastAlreadyFirstChapter: 'Already on the first chapter',
            toastAlreadyLatestChapter: 'Already on the latest chapter',
            toastZenOn: 'Zen Mode enabled (Press H or Esc to restore UI)',
            toastZenOff: 'Zen Mode exited',
            btnReenterReader: 'Enter Immersive Reader',
            btnNativeEntry: '⚡ Immersive Reader',

            // Tampermonkey Menu Commands
            menuOpenStudio: '🎛 Open Reader Studio (G)',
            menuOpenLibrary: '📚 Open Bookshelf & Bookmarks (B)',
            menuOpenCatalog: '📑 Open Chapter Catalog (C)',
            menuOpenPalette: '🔎 Open Command Palette (Ctrl/⌘+K)',
            menuTogglePure: '⚡ Toggle Immersive Reader / Original Page',
            menuCheckUpdates: '🔄 Check for Updates',
            updateChecking: 'Checking GitHub for updates...',
            updateUpToDate: 'Already up to date (v{ver})',
            updateAvailable: 'New version v{latest} available (current v{current})',
            updateActionNow: 'Update Now',
            updateActionGitHub: 'GitHub',
            updateConfirmInstall: 'New version v{latest} is available (current: v{current}).\n\nOpen GitHub script URL to update now?',
            updateFailed: 'Update check failed (network error or timeout)',
            updateUnsupportedConfirm: 'Your userscript manager does not support online update checks.\n\nOpen GitHub repository to check manually?'
        }),
        zh: Object.freeze({
            // Themes
            themeBackdropObsidian: '黑曜石',
            themeBackdropOled: '纯黑护眼',
            themeBackdropSlate: '深空石板',
            themeBackdropCharcoal: '暖暗炭灰',
            themeBackdropParchment: '宣纸护眼',
            themeBackdropStudioLight: '极简白昼',
            themeAccentEmerald: '翡翠绿',
            themeAccentCobalt: '极光蓝',
            themeAccentAmber: '琥珀金',
            themeAccentRose: '绯樱粉',
            themeAccentViolet: '幻夜紫',

            // Time & Duration & Defaults
            timeJustNow: '刚刚',
            timeMinAgo: '{n}分钟前',
            timeHourAgo: '{n}小时前',
            timeDayAgo: '{n}天前',
            durHoursMins: '{h}小时{m}分',
            durMins: '{m}分钟',
            durSecs: '{s}秒',
            defaultFilename: '漫画柜',
            unknownComic: '未知漫画',
            currentChapter: '当前章节',
            catalogFallbackGroup: '列表 {n}',
            catalogFallbackChapter: '第 {cid} 话',
            filePageSuffix: '第{pad}页',
            backupFilenamePrefix: '漫画柜阅读器备份',

            // Errors
            errInvalidBackupJson: '无效的 JSON 备份格式',
            errInvalidFormat: '格式无效',
            errNoGmXhr: '当前油猴环境未启用 GM_xmlhttpRequest',
            errHttpStatus: '请求失败 (状态码 {status})',
            errNetwork: '网络异常',
            errTimeout: '请求超时',
            errAllNodesFailed: '所有节点拉取失败',

            // Modes
            modeShortVertical: '瀑布流',
            modeShortSingle: '单页',
            modeShortDoubleRtl: '双页右开',
            modeShortDoubleLtr: '双页左开',
            modeLabelVertical: '条漫瀑布流模式',
            modeLabelSingle: '日式单页精读模式',
            modeLabelDoubleRtl: '日漫双页 · 右开模式',
            modeLabelDoubleLtr: '双页 · 左开模式',
            toastModeSwitched: '已切换：{mode}',

            // Stage, Pages & Overlays
            chapterPageCount: '共 {n} 页',
            pageLoadingLabel: '{cname} · 第 {page} / {total} 页',
            pageLoadingSpread: '正在加载 {cname} · 第 {page} 页...',
            pageLoadFailedShort: '第 {page} 页加载失败',
            pageLoadFailedAllNodes: '第 {page} 页加载失败（已轮询全节点）',
            pageRetrying: '正在重试第 {page} 页...',
            btnReloadPage: '重新加载本页',
            pageTagSpread: '第 {page} 页 · 跨页宽幅',
            pageTagNormal: '第 {page} / {total} 页',
            tipRemoveBookmark: '取消名场面书签',
            tipAddBookmark: '收藏本页书签',
            tipRotate90: '顺时针旋转 90° (R)',
            tipToggleSpread: '切换本页跨页/单页识别',
            tipSaveOriginalPage: '保存本页高清原图',
            tipReloadSwitchCdn: '切换节点重载本页',

            // Bottom Nav & Continuity Hints
            btnPrevChapter: '上一话',
            btnFullCatalog: '全话目录',
            btnComicHome: '作品主页',
            btnNextChapter: '下一话',
            hintInfiniteReady: '无限续章已就绪 · 滑近底部自动无缝拼接下一话',
            hintEndOfChapter: '已到达本话末尾',
            hintLatestChapter: '已是最新一话',
            hintPreloadingNext: '正在后台无缝预载下一话...',
            hintNextParseLimited: '下一话解析受限，请点击上方按钮手动切换',
            hintNextNetError: '续章网络异常，请点击“下一话”按钮手动跳转',

            // Core Toasts & Actions
            toastWheelPauseScroll: '检测到向上回看，已暂停自动下滑',
            toastWidthPercent: '画面栏宽 {n}%',
            toastPagedZoom: '画面缩放 {pct}%（双击还原）',
            toastZoomReset: '已还原 100% 原始视图',
            toastLoupeOn: '光学放大镜已开启（滚轮调节倍率，按 Z 关闭）',
            toastLoupeOff: '光学放大镜已关闭',
            toastChapterAppended: '已无缝载入：{cname}（共 {total} 页）',
            toastPageRotated: '第 {page} 页已旋转至 {deg}°',
            toastLockedSpread: '第 {page} 页已锁定为跨页宽图',
            toastLockedSingle: '第 {page} 页已锁定为标准单页',
            toastBookmarkAdded: '已收藏书签：{cname} · 第 {page} 页',
            toastBookmarkRemoved: '已移除第 {page} 页书签',
            toastFirstPageOfChapter: '已是本话第 1 页',
            actPrevChapter: '跳至上一话',
            toastAlreadyFirstPage: '已经是第一页了',
            toastLoadingNextChapter: '正在无缝载入下一话...',
            toastLastPageOfChapter: '已到本话最后一页',
            actNextChapterArrow: '下一话 →',
            toastReachedLatestEnd: '已阅读至最新一话末尾',
            toastTokenAutoRenewed: '{cname} 防盗链签名已自动续期，正在重试...',
            toastNoFailedPages: '当前没有加载失败的页面',
            toastRetryingFailed: '正在重试 {n} 张失败图片...',
            toastJumpedTo: '已跳转：{cname} · 第 {page} 页',
            toastSpaLoadingChapter: '正在零刷新载入章节...',
            toastResumePage: '上次读到第 {page} 页',
            actResumeReading: '继续阅读',
            toastAutoFlipOn: '定时自动翻页已开启 · 每 {sec} 秒翻页',
            toastAutoScrollBottom: '已滑至本话底部，自动下滑已结束',
            toastAutoScrollOn: '自动下滑中 · 速度 {speed}（空格暂停）',
            toastAutoPlayPaused: '已暂停自动播放',
            toastScrollSpeed: '下滑速度档位：{speed}',

            // Download & Archive Export
            toastSaveNeedsXhr: '保存图片需授权 GM_xmlhttpRequest',
            toastFetchingPage: '正在提取第 {page} 页原图...',
            toastPageSaved: '已保存第 {page} 页原图 (.{ext})',
            toastPageSaveFailed: '第 {page} 页下载失败：{err}',
            toastExportBusy: '已有章节打包任务正在进行中',
            toastExportNeedsXhr: '章节打包下载需要油猴 GM_xmlhttpRequest 权限',
            exportPreparing: '准备拉取图片...',
            exportProgress: '正在拉取 {done} / {total} 页 ({mb} MB)',
            exportPacking: '正在无损封装 ZIP/CBZ...',
            toastExportCancelled: '已取消章节打包任务',
            toastExportFailedEmpty: '章节图片拉取失败，无法生成归档',
            toastExportPartial: '导出完成（成功 {ok} 页，失败 {fail} 页）',
            toastExportDone: '已导出完整章节：{filename}',
            toastExportPackError: '归档封装失败：{err}',
            dlPillTitle: '打包：{title}',
            btnCancel: '取消',

            // Topbar, Edge Nav, Left Dock & Bottom HUD
            tipOpenCatalog: '打开全话目录 (C)',
            tipToggleFavorite: '加入 / 移出追更书架',
            tipPrevChapter: '上一话 ([)',
            tipNextChapter: '下一话 (])',
            tipModeShortcut: '{label} (快捷键 {key})',
            tipCoverOffset: '封面独立偏移校正，用于对齐双页跨图 (O)',
            btnCoverSolo: '封面独立',
            btnCoverPaired: '双页直拼',
            tipPalette: '全局指令面板 (Cmd/Ctrl + K)',
            tipOverview: '本话缩略图总览 (M)',
            tipLibrary: '追更书架 / 历史 / 书签 (B)',
            tipExportArchive: '打包下载本话全部高清图 (ZIP/CBZ)',
            tipFullscreen: '切换全屏 (F)',
            tipExitReader: '退出纯净阅读器，返回原版网页',
            tipNextPageLeft: '下一页 (← / A)',
            tipPrevPageRight: '上一页 (→ / D)',
            tipPrevPageLeft: '上一页 (← / A)',
            tipNextPageRight: '下一页 (→ / D)',
            tipMinimapJump: '点击页码精准直达',
            tipHudOverview: '点击打开缩略图总览 (M)',
            hudPageSingle: '{page} / {total} 页',
            hudPageSpread: '第 {p1}-{p2} / {total} 页',
            tipHudScrubber: '拖动快速定位页码',
            tipHudBookmark: '收藏/取消本页书签',
            tipHudAuto: '自动滚屏 / 自动翻页 (P 或 瀑布流按空格)',
            hudAutoIdle: '自动',
            hudAutoCountdown: '{sec}秒',
            tipHudLoupe: '光学细节放大镜（长按 Z 临时启用 / Shift+Z 锁定）',
            tipHudRetryFailed: '一键重试全部加载失败页',
            tipHudZen: '禅模式隐藏全部悬浮窗 (H)',
            tipHudSettings: '阅读工作室设置 (G)',

            // Inspector Drawer (Reader Studio)
            studioTitle: '阅读工作室',
            tipCloseEsc: '关闭 (Esc)',
            tabLayout: '排版',
            tabOptics: '画质',
            tabEngine: '引擎',
            tabControls: '系统',

            // Scope Selector
            scopeSectionLabel: '配置生效范围',
            btnClearComicOverrides: '清空本漫 {n} 项覆盖',
            toastRestoredGlobal: '已恢复为全局默认方案',
            scopePerComicBadge: '支持单漫记忆',
            scopeGlobal: '全局默认方案',
            scopeComic: '仅本漫专属',
            scopeComicCount: '仅本漫专属 ({n})',

            // Layout Tab
            secReadingEngine: '四合一阅读引擎',
            secVerticalSizing: '瀑布流画面比例',
            hintAltWheel: 'Alt+滚轮',
            presetWidth48: '精读 48%',
            presetWidth58: '黄金 58%',
            presetWidth72: '巨幕 72%',
            presetWidth88: '满屏 88%',
            lblAnchorWidth: '视觉锚点无极栏宽',
            lblSpreadExpand: '跨页双图智能横展',
            subSpreadExpand: '自动检测横向双页大图并突破栏宽铺展',
            lblSpreadFactor: '跨页宽图横展倍率',
            lblSeamless: '条漫 0 间距无缝拼接',
            subSeamless: '适合韩漫/国漫长条竖屏，消除页缝与圆角',
            lblPageGap: '普通页间距',
            secPagedFit: '单页 / 双页视图适配',
            fitHeight: '适应屏高',
            fitContain: '完整适配',
            fitWidth: '适应屏宽',
            fitOriginal: '原图 1:1',
            btnZoomOut: '缩小 -',
            btnZoomReset: '还原 100%',
            btnZoomIn: '放大 +',
            lblCoverOffset: '封面独立单页偏移 (O)',
            subCoverOffset: '第 1 页单独展示，使 2-3、4-5 跨页精准成对',
            lblGutterShadow: '仿真实体书中缝光影',
            subGutterShadow: '在左右两页内侧接缝叠加柔和折痕阴影',
            lblSpreadRatio: '宽图自动独享判定阈值',
            fmtSpreadRatio: '宽/高 ≥ {v}',
            secAutoRhythm: '续章与自动节奏',
            lblInfiniteNext: '滑至末尾自动无缝续章',
            subInfiniteNext: '后台预载下一话并平滑衔接',
            lblAutoScrollSpeed: '瀑布流亚像素自动下滑速度',
            fmtSpeedLevel: '档位 {v}',
            lblPauseOnWheel: '向上回滚时自动暂停自滚',
            subPauseOnWheel: '回看台词不与自动滚屏打架',
            lblAutoFlipSec: '单页/双页定时自动翻页间隔',
            fmtSecPerPage: '{v} 秒/页',

            // Optics Tab
            secSharpenTone: '卷积锐化与扫图增强',
            lblSharpenKernel: '墨线超清锐化（SVG 3×3 卷积核）',
            sharpenOff: '关闭',
            sharpenSoft: '柔和',
            sharpenCrisp: '印刷超清',
            sharpenUltra: '极致线稿',
            lblTonePresets: '专业护眼调色预设',
            toneOriginal: '原图',
            toneInk: '黑白去灰',
            tonePaper: '实体暖纸',
            toneSepia: '复古羊皮',
            toneNight: '深夜柔光',
            toneOledInvert: '暗夜反色',
            secFineColor: '精细色彩微调',
            btnResetZero: '归零',
            lblBrightness: '画面亮度',
            lblContrast: '墨线对比度',
            lblSaturation: '色彩饱和度',
            lblWarmth: '纸张暖色温',
            secAmbientTheme: '流光氛围与界面配色',
            lblAmbientGlow: '双层流光毛玻璃画框',
            subAmbientGlow: '实时提取当前页色温平滑交叉淡化',
            lblAmbientIntensity: '流光背景亮度',
            lblBackdropTheme: '纯色底板（含昼间护眼）',
            lblAccentTheme: '界面强调色',

            // Engine Tab
            secTelemetry: '实时引擎遥测',
            statLoaded: '已加载页',
            statLoading: '并发传输中',
            statFailed: '失败页数',
            statEvicted: '内存已回收',
            statChapters: '已衔接话数',
            statConcurrency: '并发通道',
            btnRetryFailed: '重试失败页',
            btnRefreshToken: '刷新防盗链签名',
            toastTokenRefreshing: '正在强制刷新本话防盗链签名...',
            toastTokenRefreshed: '签名已刷新，后续图片将使用新令牌',
            toastTokenUnchanged: '刷新未获取新签名（可能无需更新）',
            secCdnRouter: '图床线路测速与熔断调度',
            cdnAutoRoute: '智能测速自动路由（推荐）',
            cdnAutoBadge: '智能优选',
            toastCdnAuto: '已切换为图床线路智能测速优选',
            cdnCooldown: '熔断 {sec}秒',
            cdnLatencyStats: '{ms}毫秒 · {ok}✓/{fail}✗',
            toastCdnPinned: '已优先锁定线路节点：{host}',
            secPreloadMem: '预加载与长会话内存保护',
            lblPreloadAhead: '视口前方高优预加载窗口',
            fmtPages: '{v} 页',
            lblConcurrency: '图片并发连接数（防风控）',
            fmtThreads: '{v} 路',
            lblMemReclaim: '远距位图内存自动回收',
            subMemReclaim: '连看多话超 90 页时锁定占位高度并卸载远距位图',
            secOfflineExport: '无损本地归档导出',
            badgeLossless: '无损封装',
            lblArchiveExt: '章节归档扩展名',
            optZip: '.zip 标准',
            optCbz: '.cbz 漫画书',
            btnExportChapter: '打包下载本话',
            btnSaveCurrentPage: '保存当前页',

            // System / Controls Tab & Language Switcher
            secLanguage: '界面语言',
            langAuto: '跟随系统',
            langSystemBadge: '系统 · {lang}',
            langAutoResolved: '跟随系统（{lang}）',
            subLanguage: '默认跟随系统与浏览器语言，修改后立即生效并跨标签同步',
            toastLangChanged: '界面语言已切换：{lang}',
            secUiControls: '界面与操控习惯',
            lblLeftMinimap: '左侧页码导览舱',
            subLeftMinimap: '瀑布流左侧显示带状态灯的页码导览条',
            lblAutoHideHud: '阅读时自动淡隐顶栏与胶囊',
            subAutoHideHud: '鼠标静止后渐隐干扰元素，移动或悬停边缘立即唤醒',
            lblPageActions: '悬停页面角落快捷操作栏',
            subPageActions: '快速书签、旋转 90°、锁定跨页、单页保存',
            lblClickZones: '单页/双页左右点击热区翻页',
            subClickZones: '点击画面左侧或右侧 32% 区域顺应阅读方向翻页',
            lblSpaNav: '目录切换零刷新跳章',
            subSpaNav: '直接后台解包并原地切换，告别整页白屏重绘',
            lblLoupeZoom: '光学放大镜默认倍率 (长按 Z)',
            secShortcuts: '全键盘快捷操控速查',
            kbdPalette: '指令面板',
            kbdModes: '四模式切换',
            kbdPageTurn: '上 / 下一页',
            kbdChapTurn: '上 / 下一话',
            kbdLoupe: '光学放大镜',
            kbdHoldZ: '长按 Z',
            kbdCoverOffset: '封面偏移',
            kbdCatalog: '全话目录',
            kbdLibrary: '书架与书签',
            kbdOverview: '缩略图总览',
            kbdAutoPlay: '自动播放',
            kbdPSpace: 'P / 空格',
            kbdZoomReset: '缩放 / 还原',
            kbdRotate: '旋转当前页',
            kbdZen: '禅模式',
            kbdFullSettings: '全屏 / 设置',
            secDataMgmt: '配置与书架数据管理',
            btnExportBackup: '导出数据备份',
            btnImportBackup: '导入数据备份',
            toastBackupExported: '已导出完整配置、书架与书签备份',
            toastImportSuccess: '配置与书架数据已无损导入',
            toastImportFailed: '导入失败：{err}',
            btnResetConfig: '重置全局配置',
            toastConfigReset: '已重置为出厂黄金默认设置',
            btnExitNative: '退出回原版网页',

            // Catalog Drawer
            catalogTitle: '全话章节目录',
            tipToggleSort: '切换正序 / 倒序',
            tipRefreshCatalog: '强制刷新目录',
            toastRefreshingCatalog: '正在刷新作品目录...',
            catalogLoading: '正在拉取作品全话目录（含加密目录自动解密）...',
            catalogError: '未能解析作品目录，请点击重试或访问作品主页',
            btnOpenComicHome: '打开作品主页',
            btnInBookshelf: '已在追更书架',
            btnAddBookshelf: '加入追更书架',
            catalogAuthor: '作者：{author}',
            catalogStatusDefault: '连载',
            catalogTotalChapters: '共 {n} 话',
            catalogSearchPlaceholder: '搜索章节名称或话号（如 108、番外）...',
            catalogEmptyMatch: '没有匹配的章节',

            // Library Modal
            libraryTitle: '个人漫画书房与跨子域同步库',
            libTabFavorites: '追更书架',
            libTabHistory: '阅读历史',
            libTabBookmarks: '名场面书签',
            libSearchPlaceholder: '筛选漫画名、章节或书签备注...',
            libEmptyBookmarks: '暂无名场面书签 · 点击胶囊书签按钮或页面右上角书签即可收藏',
            libPageProgress: '第 {page} / {total} 页',
            libBookmarkNote: '备注：{note}',
            btnJumpTo: '直达',
            tipDeleteBookmark: '删除书签',
            libEmptyFavorites: '追更书架还是空的 · 点击顶栏星标即可加入追更',
            libEmptyHistory: '暂无阅读历史记录',
            libNotStarted: '未开始',
            btnContinue: '续读',
            tipRemoveBookshelf: '移出书架',
            tipAddBookshelf: '加入书架',
            tipRemoveRecord: '移除记录',
            libStatsToday: '今日阅读：{pages} 页 · {dur}',
            libStatsTotal: '累计：{pages} 页 · {dur} · 书签 {bms}',

            // Overview Modal
            overviewTitleDefault: '本话缩略图总览',
            overviewTitleChapter: '{cname} · 缩略图平铺总览（共 {n} 页）',
            ovLoadFailed: '加载失败',
            ovPageLabel: '第 {page} 页',
            ovBadgeSpread: '跨页',
            ovCardPage: '第 {pad} 页',

            // Command Palette
            palettePlaceholder: '输入指令、主题、模式，或输入页码（如 #12）直达...',
            paletteEmpty: '未找到匹配的指令或章节',
            cmdModeVertical: '切换到：条漫瀑布流模式',
            cmdModeSingle: '切换到：日式单页精读模式',
            cmdModeDoubleRtl: '切换到：日漫双页 · 右开模式',
            cmdModeDoubleLtr: '切换到：双页 · 左开模式',
            cmdCoverOffset: '双页封面偏移校正（对齐跨页）',
            cmdOpenCatalog: '打开全话章节目录抽屉',
            cmdOpenOverview: '打开本话缩略图平铺总览',
            cmdOpenLibrary: '打开个人追更书架 / 历史 / 书签',
            cmdOpenStudio: '打开阅读工作室设置面板',
            cmdToggleAutoPlay: '开启 / 暂停自动下滑或定时翻页',
            cmdToggleLoupe: '开启 / 关闭光学细节放大镜',
            cmdToggleBookmark: '收藏 / 取消当前页名场面书签',
            cmdRotatePage: '将当前页顺时针旋转 90°',
            cmdExportArchive: '打包下载当前话全部高清图 (.{ext})',
            cmdSavePage: '保存当前页高清原图到本地',
            cmdToneInk: '调色预设：黑白扫图去灰增强',
            cmdTonePaper: '调色预设：实体单行本暖纸护眼',
            cmdToneInvert: '调色预设：暗夜反色黑白漫模式',
            cmdToneOriginal: '调色预设：还原原图直出',
            toastToneInk: '已应用：黑白去灰增强',
            toastTonePaper: '已应用：实体暖纸',
            toastToneInvert: '已应用：暗夜反色黑白漫',
            toastToneOriginal: '已恢复原图直出',
            cmdToggleZen: '进入 / 退出禅模式（隐藏全部悬浮窗）',
            cmdToggleFullscreen: '切换浏览器全屏沉浸视图',
            cmdPrevChapter: '跳至上一话',
            cmdNextChapter: '跳至下一话',
            cmdRetryFailed: '重试全部加载失败图片',
            cmdLangAuto: '界面语言：跟随系统 (Auto)',
            cmdLangEn: '界面语言：English',
            cmdLangZh: '界面语言：简体中文',
            cmdExitReader: '退出纯净阅读器，返回漫画柜原版页面',
            cmdJumpChapter: '跳转章节：{title}',
            kbdSpa: '零刷新',
            cmdJumpPage: '直达本话第 {page} 页',
            cmdJumpPageSub: '{cname} (共 {total} 页)',
            kbdEnter: '回车',

            // High-frequency Toasts & Reenter Entry
            toastFavAdded: '已将《{name}》加入追更书架',
            toastFavRemoved: '已将《{name}》移出追更书架',
            toastCoverOffsetOn: '封面独立偏移：已开启（第1页单排）',
            toastCoverOffsetOff: '封面独立偏移：已关闭（从第1页直接双拼）',
            toastAlreadyFirstChapter: '已经是第一话了',
            toastAlreadyLatestChapter: '已经是最新一话了',
            toastZenOn: '已进入纯净禅模式（按 H 或 Esc 恢复界面）',
            toastZenOff: '已退出禅模式',
            btnReenterReader: '进入漫画柜大屏沉浸阅读',
            btnNativeEntry: '⚡ 大屏沉浸阅读',

            // Tampermonkey Menu Commands
            menuOpenStudio: '🎛 打开阅读工作室设置 (G)',
            menuOpenLibrary: '📚 打开追更书架与书签 (B)',
            menuOpenCatalog: '📑 打开全话章节目录 (C)',
            menuOpenPalette: '🔎 打开全局指令面板 (Ctrl/⌘+K)',
            menuTogglePure: '⚡ 切换纯净沉浸模式 / 原版网页',
            menuCheckUpdates: '🔄 检查更新',
            updateChecking: '正在检查 GitHub 最新版本…',
            updateUpToDate: '当前已是最新版本（v{ver}）',
            updateAvailable: '发现新版本 v{latest}（当前 v{current}）',
            updateActionNow: '立即更新',
            updateActionGitHub: '打开 GitHub',
            updateConfirmInstall: '发现新版本 v{latest}（当前版本 v{current}）。\n\n是否立即打开 GitHub 脚本链接更新？',
            updateFailed: '检查更新失败（网络异常或超时）',
            updateUnsupportedConfirm: '当前脚本管理器不支持在线检查更新。\n\n是否打开 GitHub 仓库手动查看？'
        })
    });

    function detectSystemLocale() {
        const langs = (Array.isArray(navigator.languages) && navigator.languages.length)
            ? navigator.languages
            : [navigator.language || navigator.userLanguage || ''];
        for (const raw of langs) {
            const tag = String(raw || '').trim().toLowerCase();
            if (!tag) continue;
            return tag.startsWith('zh') ? 'zh' : 'en';
        }
        return 'en';
    }

    function resolveUiLocale() {
        const pref = StoreRef && StoreRef.config ? StoreRef.config.uiLang : 'auto';
        if (pref === 'en' || pref === 'zh') return pref;
        return detectSystemLocale();
    }

    function t(key, vars = null) {
        const locale = resolveUiLocale();
        const dict = I18N[locale] || I18N.en;
        let str = Object.prototype.hasOwnProperty.call(dict, key)
            ? dict[key]
            : (Object.prototype.hasOwnProperty.call(I18N.en, key) ? I18N.en[key] : String(key));
        if (vars && typeof vars === 'object') {
            for (const [k, v] of Object.entries(vars)) {
                str = str.replaceAll(`{${k}}`, String(v));
            }
        }
        return str;
    }

    const BACKDROP_THEMES = Object.freeze({
        obsidian:       { nameKey: 'themeBackdropObsidian',    bg: '#0d0e12', light: false },
        oled:           { nameKey: 'themeBackdropOled',        bg: '#000000', light: false },
        slate:          { nameKey: 'themeBackdropSlate',       bg: '#161923', light: false },
        charcoal:       { nameKey: 'themeBackdropCharcoal',    bg: '#1a1715', light: false },
        parchment:      { nameKey: 'themeBackdropParchment',   bg: '#eae4d7', light: true  },
        'studio-light': { nameKey: 'themeBackdropStudioLight', bg: '#f3f4f7', light: true  }
    });

    const ACCENT_THEMES = Object.freeze({
        emerald: { nameKey: 'themeAccentEmerald', hex: '#10b981', soft: 'rgba(16, 185, 129, 0.16)', glow: 'rgba(16, 185, 129, 0.36)', fg: '#03170f' },
        cobalt:  { nameKey: 'themeAccentCobalt',  hex: '#3b82f6', soft: 'rgba(59, 130, 246, 0.16)', glow: 'rgba(59, 130, 246, 0.38)', fg: '#eff6ff' },
        amber:   { nameKey: 'themeAccentAmber',   hex: '#f59e0b', soft: 'rgba(245, 158, 11, 0.16)', glow: 'rgba(245, 158, 11, 0.36)', fg: '#1c1102' },
        rose:    { nameKey: 'themeAccentRose',    hex: '#f43f5e', soft: 'rgba(244, 63, 94, 0.16)',  glow: 'rgba(244, 63, 94, 0.36)',  fg: '#fff1f2' },
        violet:  { nameKey: 'themeAccentViolet',  hex: '#8b5cf6', soft: 'rgba(139, 92, 246, 0.16)', glow: 'rgba(139, 92, 246, 0.38)', fg: '#f5f3ff' }
    });

    const DEFAULT_CDN_NODES = Object.freeze([
        'https://i.hamreus.com',
        'https://eu.hamreus.com',
        'https://us.hamreus.com',
        'https://tw.hamreus.com'
    ]);

    // Data-URI 卷积锐化滤镜（彻底免疫 Shadow DOM url(#id) 作用域差异）
    const SHARPEN_FILTER_URI = Object.freeze({
        off: '',
        soft: `url("data:image/svg+xml;utf8,${encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg"><filter id="s"><feConvolveMatrix order="3 3" preserveAlpha="true" kernelMatrix="0 -0.15 0 -0.15 1.60 -0.15 0 -0.15 0"/></filter></svg>'
        )}#s")`,
        crisp: `url("data:image/svg+xml;utf8,${encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg"><filter id="s"><feConvolveMatrix order="3 3" preserveAlpha="true" kernelMatrix="0 -0.25 0 -0.25 2.00 -0.25 0 -0.25 0"/></filter></svg>'
        )}#s")`,
        ultra: `url("data:image/svg+xml;utf8,${encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg"><filter id="s"><feConvolveMatrix order="3 3" preserveAlpha="true" kernelMatrix="0 -0.35 0 -0.35 2.40 -0.35 0 -0.35 0"/></filter></svg>'
        )}#s")`
    });

    const SVG_NS = 'http://www.w3.org/2000/svg';

    // 统一 Lucide 风格纯净矢量图标库
    const ICONS = Object.freeze({
        bookOpen: ['M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z', 'M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z'],
        scrollVert: [{ tag: 'rect', x: 5, y: 2, width: 14, height: 20, rx: 2 }, 'M9 7h6', 'M9 12h6', 'M9 17h4'],
        singlePage: [{ tag: 'rect', x: 4, y: 3, width: 16, height: 18, rx: 2 }, 'M8 8h8', 'M8 12h8'],
        doublePage: [{ tag: 'rect', x: 2, y: 4, width: 20, height: 16, rx: 2 }, 'M12 4v16'],
        list: ['M8 6h13', 'M8 12h13', 'M8 18h13', 'M3 6h.01', 'M3 12h.01', 'M3 18h.01'],
        grid: [
            { tag: 'rect', x: 3, y: 3, width: 7, height: 7, rx: 1 },
            { tag: 'rect', x: 14, y: 3, width: 7, height: 7, rx: 1 },
            { tag: 'rect', x: 14, y: 14, width: 7, height: 7, rx: 1 },
            { tag: 'rect', x: 3, y: 14, width: 7, height: 7, rx: 1 }
        ],
        bookmark: ['M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z'],
        star: ['M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'],
        library: ['M4 19.5A2.5 2.5 0 0 1 6.5 17H20', 'M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z'],
        sliders: ['M4 21v-7', 'M4 10V3', 'M12 21v-9', 'M12 8V3', 'M20 21v-5', 'M20 12V3', 'M1 14h6', 'M9 8h6', 'M17 16h6'],
        settings: [
            { tag: 'circle', cx: 12, cy: 12, r: 3 },
            'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'
        ],
        play: ['M6 4l14 8-14 8V4z'],
        pause: [{ tag: 'rect', x: 6, y: 4, width: 4, height: 16, rx: 1 }, { tag: 'rect', x: 14, y: 4, width: 4, height: 16, rx: 1 }],
        eye: ['M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z', { tag: 'circle', cx: 12, cy: 12, r: 3 }],
        eyeOff: ['M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94', 'M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19', 'M1 1l22 22'],
        search: [{ tag: 'circle', cx: 11, cy: 11, r: 8 }, 'M21 21l-4.35-4.35'],
        zoomIn: [{ tag: 'circle', cx: 11, cy: 11, r: 8 }, 'M21 21l-4.35-4.35', 'M11 8v6', 'M8 11h6'],
        zoomOut: [{ tag: 'circle', cx: 11, cy: 11, r: 8 }, 'M21 21l-4.35-4.35', 'M8 11h6'],
        maximize: ['M8 3H5a2 2 0 0 0-2 2v3', 'M21 8V5a2 2 0 0 0-2-2h-3', 'M3 16v3a2 2 0 0 0 2 2h3', 'M16 21h3a2 2 0 0 0 2-2v-3'],
        minimize: ['M8 3v3a2 2 0 0 1-2 2H3', 'M21 8h-3a2 2 0 0 1-2-2V3', 'M3 16h3a2 2 0 0 1 2 2v3', 'M16 21v-3a2 2 0 0 1 2-2h3'],
        download: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5', 'M12 15V3'],
        upload: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M17 8l-5-5-5 5', 'M12 3v12'],
        rotateCw: ['M23 4v6h-6', 'M20.49 15a9 9 0 1 1-2.12-9.36L23 10'],
        rotateCcw: ['M1 4v6h6', 'M3.51 15a9 9 0 1 0 2.13-9.36L1 10'],
        refresh: ['M23 4v6h-6', 'M1 20v-6h6', 'M3.51 9a9 9 0 0 1 14.85-3.36L23 10', 'M1 14l4.64 4.36A9 9 0 0 0 20.49 15'],
        chevronLeft: ['M15 18l-6-6 6-6'],
        chevronRight: ['M9 18l6-6-6-6'],
        chevronsLeft: ['M11 17l-5-5 5-5', 'M18 17l-5-5 5-5'],
        chevronsRight: ['M13 17l5-5-5-5', 'M6 17l5-5-5-5'],
        arrowUpDown: ['M7 15l5 5 5-5', 'M7 9l5-5 5 5'],
        command: ['M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z'],
        sparkles: ['M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z'],
        activity: ['M22 12h-4l-3 9L9 3l-3 9H2'],
        keyboard: [{ tag: 'rect', x: 2, y: 4, width: 20, height: 16, rx: 2 }, 'M6 8h.01', 'M10 8h.01', 'M14 8h.01', 'M18 8h.01', 'M8 12h.01', 'M12 12h.01', 'M16 12h.01', 'M7 16h10'],
        x: ['M18 6L6 18', 'M6 6l12 12'],
        check: ['M20 6L9 17l-5-5'],
        trash: ['M3 6h18', 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'],
        logOut: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
        zap: ['M13 2L3 14h9l-1 8 10-12h-9l1-8z'],
        columns: [{ tag: 'rect', x: 3, y: 3, width: 18, height: 18, rx: 2 }, 'M12 3v18'],
        clock: [{ tag: 'circle', cx: 12, cy: 12, r: 10 }, 'M12 6v6l4 2'],
        archive: [{ tag: 'rect', x: 2, y: 4, width: 20, height: 5, rx: 1 }, 'M4 9v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9', 'M10 13h4'],
        alertTriangle: ['M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z', 'M12 9v4', 'M12 17h.01'],
        externalLink: ['M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6', 'M15 3h6v6', 'M10 14L21 3'],
        globe: [{ tag: 'circle', cx: 12, cy: 12, r: 10 }, 'M2 12h20', 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z']
    });

    function svgIcon(name, size = 16, strokeWidth = 1.9, filled = false) {
        const specs = ICONS[name] || ICONS.bookOpen;
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', String(size));
        svg.setAttribute('height', String(size));
        svg.setAttribute('fill', filled ? 'currentColor' : 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', String(strokeWidth));
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.setAttribute('aria-hidden', 'true');
        for (const item of specs) {
            if (typeof item === 'string') {
                const p = document.createElementNS(SVG_NS, 'path');
                p.setAttribute('d', item);
                svg.appendChild(p);
            } else {
                const node = document.createElementNS(SVG_NS, item.tag);
                for (const [k, v] of Object.entries(item)) {
                    if (k !== 'tag') node.setAttribute(k, String(v));
                }
                svg.appendChild(node);
            }
        }
        return svg;
    }

    function el(tag, attrs, ...children) {
        const node = document.createElement(tag);
        if (attrs) {
            for (const [k, v] of Object.entries(attrs)) {
                if (v === undefined || v === null || v === false) continue;
                if (k === 'className') node.className = v;
                else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
                else if (k === 'dataset' && typeof v === 'object') {
                    for (const [dk, dv] of Object.entries(v)) {
                        if (dv !== undefined && dv !== null) node.dataset[dk] = String(dv);
                    }
                } else if (k.startsWith('on') && typeof v === 'function') {
                    node.addEventListener(k.slice(2).toLowerCase(), v);
                } else if (k === 'text') {
                    node.textContent = String(v);
                } else if (k === 'value') {
                    node.value = String(v);
                } else if (v === true) {
                    node.setAttribute(k, '');
                } else {
                    node.setAttribute(k, String(v));
                }
            }
        }
        for (const child of children) {
            if (child === null || child === undefined || child === false) continue;
            if (Array.isArray(child)) {
                for (const sub of child) {
                    if (sub !== null && sub !== undefined && sub !== false) {
                        node.appendChild(typeof sub === 'string' || typeof sub === 'number'
                            ? document.createTextNode(String(sub))
                            : sub);
                    }
                }
            } else {
                node.appendChild(typeof child === 'string' || typeof child === 'number'
                    ? document.createTextNode(String(child))
                    : child);
            }
        }
        return node;
    }

    function clearNode(node) {
        while (node && node.firstChild) node.removeChild(node.firstChild);
    }

    function clamp(n, min, max) {
        const v = Number(n);
        if (!Number.isFinite(v)) return min;
        return Math.max(min, Math.min(max, v));
    }

    function todayKey() {
        const d = new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    function formatRelativeTime(ts) {
        const diff = Math.max(0, Date.now() - (Number(ts) || 0));
        const sec = Math.floor(diff / 1000);
        if (sec < 60) return t('timeJustNow');
        const min = Math.floor(sec / 60);
        if (min < 60) return t('timeMinAgo', { n: min });
        const hr = Math.floor(min / 60);
        if (hr < 24) return t('timeHourAgo', { n: hr });
        const day = Math.floor(hr / 24);
        if (day < 30) return t('timeDayAgo', { n: day });
        const d = new Date(ts);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    function formatDuration(totalSec) {
        const s = Math.max(0, Math.floor(Number(totalSec) || 0));
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        if (h > 0) return t('durHoursMins', { h, m });
        if (m > 0) return t('durMins', { m });
        return t('durSecs', { s });
    }

    function sanitizeFilename(name) {
        const fallback = t('defaultFilename');
        return String(name || fallback)
            .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 120) || fallback;
    }

    function safeDecodeSeg(seg) {
        try { return decodeURIComponent(seg); } catch (_) { return seg; }
    }

    function encodeImagePath(rawPath) {
        return String(rawPath || '')
            .split('/')
            .map(seg => (seg ? encodeURIComponent(safeDecodeSeg(seg)) : ''))
            .join('/');
    }

    function safeSameOriginUrl(href) {
        if (!href) return null;
        try {
            const u = new URL(href, location.origin);
            if (!/^https?:$/.test(u.protocol)) return null;
            return u.pathname + u.search + u.hash;
        } catch (_) {
            return null;
        }
    }

    function normalizeMediaUrl(src) {
        if (!src) return '';
        const s = String(src).trim();
        if (s.startsWith('//')) return 'https:' + s;
        if (/^https?:\/\//i.test(s)) return s;
        try { return new URL(s, location.origin).href; } catch (_) { return ''; }
    }

    /* =========================================================================
     * 2. 纯 JS 独立 LZString 解密器 + 零 eval p,a,c,k,e,r 解包器 + 目录解析器
     * ========================================================================= */
    const LZ_B64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
    const LZ_B64_REV = Object.create(null);
    for (let i = 0; i < LZ_B64_ALPHABET.length; i++) {
        LZ_B64_REV[LZ_B64_ALPHABET.charAt(i)] = i;
    }

    function lzDecompressBase64(input) {
        if (!input || typeof input !== 'string') return '';
        return _lzDecompress(input.length, 32, (idx) => LZ_B64_REV[input.charAt(idx)]);
    }

    function _lzDecompress(length, resetValue, getNextValue) {
        const dictionary = [0, 1, 2];
        let enlargeIn = 4;
        let dictSize = 4;
        let numBits = 3;
        let entry = '';
        const result = [];
        let w;
        let c;

        const data = { val: getNextValue(0), position: resetValue, index: 1 };

        function readBits(n) {
            let bits = 0;
            const maxpower = Math.pow(2, n);
            let power = 1;
            while (power !== maxpower) {
                const resb = data.val & data.position;
                data.position >>= 1;
                if (data.position === 0) {
                    data.position = resetValue;
                    data.val = getNextValue(data.index++);
                }
                bits |= (resb > 0 ? 1 : 0) * power;
                power <<= 1;
            }
            return bits;
        }

        const first = readBits(2);
        if (first === 0) c = String.fromCharCode(readBits(8));
        else if (first === 1) c = String.fromCharCode(readBits(16));
        else if (first === 2) return '';
        else return '';

        dictionary[3] = c;
        w = c;
        result.push(c);

        while (true) {
            if (data.index > length) return '';
            const cc = readBits(numBits);
            c = cc;
            if (c === 0) {
                dictionary[dictSize++] = String.fromCharCode(readBits(8));
                c = dictSize - 1;
                enlargeIn--;
            } else if (c === 1) {
                dictionary[dictSize++] = String.fromCharCode(readBits(16));
                c = dictSize - 1;
                enlargeIn--;
            } else if (c === 2) {
                return result.join('');
            }

            if (enlargeIn === 0) {
                enlargeIn = Math.pow(2, numBits);
                numBits++;
            }

            if (c < dictSize && dictionary[c] !== undefined) {
                entry = dictionary[c];
            } else if (c === dictSize) {
                entry = w + w.charAt(0);
            } else {
                return '';
            }
            result.push(entry);
            dictionary[dictSize++] = w + entry.charAt(0);
            enlargeIn--;
            w = entry;
            if (enlargeIn === 0) {
                enlargeIn = Math.pow(2, numBits);
                numBits++;
            }
        }
    }

    // 词法解析 JS 字符串字面量（零 eval，完整支持 \', \", \\, \n, \r, \t, \xHH, \uHHHH）
    function readJsStringLiteral(src, startIdx) {
        const len = src.length;
        let i = startIdx;
        while (i < len && /\s/.test(src[i])) i++;
        if (i >= len) return null;
        const quote = src[i];
        if (quote !== "'" && quote !== '"') return null;
        i++;
        let out = '';
        while (i < len) {
            const ch = src[i++];
            if (ch === quote) return { value: out, nextIdx: i };
            if (ch === '\\' && i < len) {
                const esc = src[i++];
                if (esc === 'n') out += '\n';
                else if (esc === 'r') out += '\r';
                else if (esc === 't') out += '\t';
                else if (esc === 'b') out += '\b';
                else if (esc === 'f') out += '\f';
                else if (esc === '0') out += '\0';
                else if (esc === 'x' && i + 2 <= len) {
                    const hex = src.slice(i, i + 2);
                    if (/^[0-9a-fA-F]{2}$/.test(hex)) {
                        out += String.fromCharCode(parseInt(hex, 16));
                        i += 2;
                    } else out += 'x';
                } else if (esc === 'u' && i + 4 <= len) {
                    const hex = src.slice(i, i + 4);
                    if (/^[0-9a-fA-F]{4}$/.test(hex)) {
                        out += String.fromCharCode(parseInt(hex, 16));
                        i += 4;
                    } else out += 'u';
                } else if (esc === '\r') {
                    if (src[i] === '\n') i++;
                } else if (esc === '\n') {
                    // line continuation
                } else {
                    out += esc;
                }
            } else {
                out += ch;
            }
        }
        return null;
    }

    function skipWsAndChar(src, idx, expectedChar) {
        let i = idx;
        while (i < src.length && /\s/.test(src[i])) i++;
        if (expectedChar) {
            if (src[i] !== expectedChar) return -1;
            i++;
            while (i < src.length && /\s/.test(src[i])) i++;
        }
        return i;
    }

    function readIntegerLiteral(src, startIdx) {
        let i = skipWsAndChar(src, startIdx);
        let start = i;
        while (i < src.length && src[i] >= '0' && src[i] <= '9') i++;
        if (i === start) return null;
        return { value: parseInt(src.slice(start, i), 10), nextIdx: i };
    }

    function encodePackerBase(c, a) {
        return (c < a ? '' : encodePackerBase(Math.floor(c / a), a)) +
            ((c = c % a) > 35 ? String.fromCharCode(c + 29) : c.toString(36));
    }

    // 策略 A：100% 纯 JS 零 eval 解包 Dean Edwards p,a,c,k,e,r (+ LZString .splic / .split)
    function unpackPackerZeroEval(scriptText) {
        if (!scriptText || typeof scriptText !== 'string') return null;
        const anchorRe = /return\s+p\s*;?\s*\}\s*\(/g;
        let match;
        while ((match = anchorRe.exec(scriptText)) !== null) {
            let idx = match.index + match[0].length;
            const pLit = readJsStringLiteral(scriptText, idx);
            if (!pLit) continue;

            idx = skipWsAndChar(scriptText, pLit.nextIdx, ',');
            if (idx < 0) continue;
            const aLit = readIntegerLiteral(scriptText, idx);
            if (!aLit || aLit.value < 2 || aLit.value > 62) continue;

            idx = skipWsAndChar(scriptText, aLit.nextIdx, ',');
            if (idx < 0) continue;
            const cLit = readIntegerLiteral(scriptText, idx);
            if (!cLit || cLit.value < 0) continue;

            idx = skipWsAndChar(scriptText, cLit.nextIdx, ',');
            if (idx < 0) continue;
            const kLit = readJsStringLiteral(scriptText, idx);
            if (!kLit) continue;

            idx = skipWsAndChar(scriptText, kLit.nextIdx);
            let methodName = '';
            if (scriptText[idx] === '.') {
                idx++;
                const mStart = idx;
                while (idx < scriptText.length && /[A-Za-z0-9_$]/.test(scriptText[idx])) idx++;
                methodName = scriptText.slice(mStart, idx);
            } else if (scriptText[idx] === '[') {
                const mLit = readJsStringLiteral(scriptText, idx + 1);
                if (!mLit) continue;
                idx = skipWsAndChar(scriptText, mLit.nextIdx, ']');
                if (idx < 0) continue;
                methodName = mLit.value;
            } else {
                continue;
            }

            idx = skipWsAndChar(scriptText, idx, '(');
            if (idx < 0) continue;
            const sepLit = readJsStringLiteral(scriptText, idx);
            if (!sepLit) continue;

            const isLZ = methodName === 'splic';
            const dictStr = isLZ ? lzDecompressBase64(kLit.value) : kLit.value;
            if (!dictStr) continue;
            const kArr = dictStr.split(sepLit.value);

            const dictMap = Object.create(null);
            for (let ci = cLit.value - 1; ci >= 0; ci--) {
                const token = encodePackerBase(ci, aLit.value);
                dictMap[token] = kArr[ci] || token;
            }

            return pLit.value.replace(/\b\w+\b/g, (word) =>
                Object.prototype.hasOwnProperty.call(dictMap, word) ? dictMap[word] : word
            );
        }
        return null;
    }

    // 括号平衡提取 JSON 对象（比非贪婪正则更稳健，不怕标题/文件名里包含 })）
    function extractBalancedJson(text, anchorRe) {
        if (!text) return null;
        const m = text.match(anchorRe);
        if (!m) return null;
        let i = m.index + m[0].length;
        while (i < text.length && text[i] !== '{') i++;
        if (i >= text.length) return null;

        const start = i;
        let depth = 0;
        let inStr = false;
        let strQuote = '';
        for (; i < text.length; i++) {
            const ch = text[i];
            if (inStr) {
                if (ch === '\\') { i++; continue; }
                if (ch === strQuote) inStr = false;
            } else {
                if (ch === '"' || ch === "'") {
                    inStr = true;
                    strQuote = ch;
                } else if (ch === '{') {
                    depth++;
                } else if (ch === '}') {
                    depth--;
                    if (depth === 0) {
                        const rawJson = text.slice(start, i + 1);
                        try {
                            return JSON.parse(rawJson);
                        } catch (_) {
                            return null;
                        }
                    }
                }
            }
        }
        return null;
    }

    function normalizeChapterData(raw) {
        if (!raw || typeof raw !== 'object') return null;
        if (!Array.isArray(raw.files) || raw.files.length === 0) return null;
        return {
            bid: Number(raw.bid) || 0,
            cid: Number(raw.cid) || 0,
            bname: String(raw.bname || t('unknownComic')).trim(),
            cname: String(raw.cname || t('currentChapter')).trim(),
            bpic: String(raw.bpic || ''),
            files: raw.files.map(f => String(f)),
            path: String(raw.path || ''),
            sl: (raw.sl && typeof raw.sl === 'object') ? Object.assign({}, raw.sl) : {},
            prevId: Number(raw.prevId) || 0,
            nextId: Number(raw.nextId) || 0,
            len: Number(raw.len) || raw.files.length,
            finished: Boolean(raw.finished)
        };
    }

    // 多重策略提取章节数据：1) 零eval纯解包 2) 直接SMH.imgData 3) 兜底隔离解包
    function extractChapterData(docRoot = document) {
        const scripts = docRoot.querySelectorAll('script:not([src])');
        for (const s of scripts) {
            const text = s.textContent || '';
            if (!text) continue;

            // 策略 A：直接未加密的 SMH.imgData(...)
            if (text.includes('SMH.imgData')) {
                const direct = normalizeChapterData(extractBalancedJson(text, /SMH\.imgData\s*\(/));
                if (direct) return direct;
            }

            // 策略 B：纯 JS 零 eval 解包 p,a,c,k,e,r + LZString
            if (
                text.includes('p,a,c,k,e,') ||
                text.includes('\\x73\\x70\\x6c\\x69\\x63') ||
                text.includes('.splic(')
            ) {
                try {
                    const unpacked = unpackPackerZeroEval(text);
                    if (unpacked) {
                        const parsed = normalizeChapterData(extractBalancedJson(unpacked, /SMH\.imgData\s*\(/));
                        if (parsed) return parsed;
                    }
                } catch (e) {
                    console.warn('[Manhuagui Reader] Zero-eval unpacker error:', e);
                }

                // 策略 C：极端变体兜底（仅在前两步均失败时尝试）
                try {
                    if (!String.prototype.splic) {
                        Object.defineProperty(String.prototype, 'splic', {
                            value: function (sep) { return lzDecompressBase64(String(this)).split(sep); },
                            configurable: true,
                            writable: true
                        });
                    }
                    const transformed = text
                        .replace(/window\s*\[\s*["']\\x65\\x76\\x61\\x6c["']\s*\]/g, '(function(__r){return __r;})')
                        .replace(/window\s*\[\s*["']eval["']\s*\]/g, '(function(__r){return __r;})');
                    const unpacked = (0, eval)(transformed);
                    if (typeof unpacked === 'string') {
                        const parsed = normalizeChapterData(extractBalancedJson(unpacked, /SMH\.imgData\s*\(/));
                        if (parsed) return parsed;
                    }
                } catch (_) { /* ignore */ }
            }
        }
        return null;
    }

    // 解析漫画柜作品详情页 /comic/{bid}/（完整支持常规目录 + #__VIEWSTATE 加密隐藏目录）
    function parseCatalogHtml(html, bid) {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const coverImg = doc.querySelector('.book-cover img, .hcover img, .cover img');
        const titleEl = doc.querySelector('.book-title h1, h1');
        const introEl = doc.querySelector('#intro-all, #intro-cut, .book-intro');

        let author = '';
        let status = '';
        let updated = '';
        doc.querySelectorAll('.detail-list li, .book-detail li').forEach((li) => {
            const txt = (li.textContent || '').replace(/\s+/g, ' ').trim();
            if (/作者/.test(txt)) {
                const a = li.querySelector('a');
                author = a ? a.textContent.trim() : txt.replace(/^.*?[：:]\s*/, '');
            } else if (/[状狀][态態]/.test(txt)) {
                const red = li.querySelector('.red, .dgreen, span');
                status = red ? red.textContent.trim() : txt.replace(/^.*?[：:]\s*/, '');
            } else if (/更新[于於]|最近更新/.test(txt)) {
                const m = txt.match(/\d{4}-\d{2}-\d{2}/);
                if (m) updated = m[0];
            }
        });

        let chapterRoot = doc;
        const viewStateEl = doc.querySelector('#__VIEWSTATE');
        const viewStateVal = viewStateEl ? (viewStateEl.getAttribute('value') || viewStateEl.value || '') : '';
        if (viewStateVal) {
            try {
                const decodedHtml = lzDecompressBase64(viewStateVal.trim());
                if (decodedHtml && decodedHtml.includes('chapter-list')) {
                    chapterRoot = new DOMParser().parseFromString(decodedHtml, 'text/html');
                }
            } catch (e) {
                console.warn('[Manhuagui Reader] Encrypted catalog decryption failed:', e);
            }
        }

        const groups = [];
        const seenCids = new Set();
        const lists = chapterRoot.querySelectorAll('.chapter-list');

        lists.forEach((listEl, listIdx) => {
            // 寻找分组标题 h4
            let groupTitle = t('catalogFallbackGroup', { n: listIdx + 1 });
            let prev = listEl.previousElementSibling;
            while (prev) {
                if (prev.tagName === 'H4') {
                    const span = prev.querySelector('span');
                    groupTitle = (span ? span.textContent : prev.textContent).trim() || groupTitle;
                    break;
                }
                if (prev.classList.contains('chapter-list')) break;
                prev = prev.previousElementSibling;
            }

            const items = [];
            const uls = listEl.querySelectorAll('ul');
            // 漫画柜网页结构中，每个 ul 内的章节常按倒序排列，而多个 ul 之间有时按升序/降序分页
            const sourceContainers = uls.length > 0 ? Array.from(uls) : [listEl];
            sourceContainers.forEach((ul) => {
                const anchors = Array.from(ul.querySelectorAll('a[href*="/comic/"]'));
                anchors.forEach((a) => {
                    const href = a.getAttribute('href') || '';
                    const m = href.match(/\/comic\/(\d+)\/(\d+)\.html/i);
                    if (!m) return;
                    const cBid = Number(m[1]);
                    const cid = Number(m[2]);
                    if (bid && cBid !== Number(bid)) return;
                    if (seenCids.has(cid)) return;
                    seenCids.add(cid);

                    const pageNode = a.querySelector('i');
                    const pagesText = pageNode ? pageNode.textContent.trim() : '';
                    const isNew = Boolean(a.querySelector('em.new, .new'));
                    const rawTitle = a.getAttribute('title')
                        || (a.querySelector('span') ? a.querySelector('span').textContent : a.textContent)
                        || t('catalogFallbackChapter', { cid });
                    const cleanTitle = rawTitle.replace(pagesText, '').replace(/\s+/g, ' ').trim();

                    items.push({
                        bid: cBid,
                        cid,
                        title: cleanTitle,
                        pagesText,
                        isNew,
                        url: `/comic/${cBid}/${cid}.html`,
                        group: groupTitle
                    });
                });
            });

            if (items.length > 0) {
                groups.push({ title: groupTitle, chapters: items });
            }
        });

        return {
            bid: Number(bid) || 0,
            title: titleEl ? titleEl.textContent.trim() : '',
            cover: coverImg ? normalizeMediaUrl(coverImg.getAttribute('src') || coverImg.getAttribute('data-src')) : '',
            author,
            status,
            updated,
            intro: introEl ? introEl.textContent.replace(/\s+/g, ' ').trim().slice(0, 260) : '',
            groups,
            totalChapters: seenCids.size,
            fetchedAt: Date.now()
        };
    }

    /* =========================================================================
     * 3. 零依赖纯手写 ZIP/CBZ 打包引擎 (PKWARE Store Mode + CRC32 + UTF-8)
     * ========================================================================= */
    const CRC32_TABLE = (() => {
        const tbl = new Uint32Array(256);
        for (let i = 0; i < 256; i++) {
            let c = i;
            for (let k = 0; k < 8; k++) {
                c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
            }
            tbl[i] = c >>> 0;
        }
        return tbl;
    })();

    function crc32Bytes(u8) {
        let c = 0xFFFFFFFF;
        for (let i = 0; i < u8.length; i++) {
            c = CRC32_TABLE[(c ^ u8[i]) & 0xFF] ^ (c >>> 8);
        }
        return (c ^ 0xFFFFFFFF) >>> 0;
    }

    function createStoreZip(entries) {
        // entries: Array<{ name: string, data: Uint8Array }>
        const encoder = new TextEncoder();
        const now = new Date();
        const dosTime = ((now.getHours() & 0x1F) << 11)
            | ((now.getMinutes() & 0x3F) << 5)
            | ((now.getSeconds() >> 1) & 0x1F);
        const dosDate = (((Math.max(1980, now.getFullYear()) - 1980) & 0x7F) << 9)
            | (((now.getMonth() + 1) & 0x0F) << 5)
            | (now.getDate() & 0x1F);

        const localParts = [];
        const centralParts = [];
        let offset = 0;

        for (const item of entries) {
            const nameBytes = encoder.encode(item.name);
            const dataBytes = item.data instanceof Uint8Array ? item.data : new Uint8Array(item.data);
            const crc = crc32Bytes(dataBytes);
            const size = dataBytes.length;

            // Local File Header (30 bytes + filename)
            const lh = new Uint8Array(30 + nameBytes.length);
            const lv = new DataView(lh.buffer);
            lv.setUint32(0, 0x04034B50, true);  // Signature
            lv.setUint16(4, 20, true);          // Version needed (2.0)
            lv.setUint16(6, 0x0800, true);      // General purpose bit 11: UTF-8 filename
            lv.setUint16(8, 0, true);           // Compression: 0 (Store)
            lv.setUint16(10, dosTime, true);
            lv.setUint16(12, dosDate, true);
            lv.setUint32(14, crc, true);
            lv.setUint32(18, size, true);       // Compressed size
            lv.setUint32(22, size, true);       // Uncompressed size
            lv.setUint16(26, nameBytes.length, true);
            lv.setUint16(28, 0, true);          // Extra length
            lh.set(nameBytes, 30);

            localParts.push(lh, dataBytes);

            // Central Directory Header (46 bytes + filename)
            const ch = new Uint8Array(46 + nameBytes.length);
            const cv = new DataView(ch.buffer);
            cv.setUint32(0, 0x02014B50, true);  // Signature
            cv.setUint16(4, 20, true);          // Version made by
            cv.setUint16(6, 20, true);          // Version needed
            cv.setUint16(8, 0x0800, true);      // UTF-8 flag
            cv.setUint16(10, 0, true);          // Store
            cv.setUint16(12, dosTime, true);
            cv.setUint16(14, dosDate, true);
            cv.setUint32(16, crc, true);
            cv.setUint32(20, size, true);
            cv.setUint32(24, size, true);
            cv.setUint16(28, nameBytes.length, true);
            cv.setUint16(30, 0, true);          // Extra length
            cv.setUint16(32, 0, true);          // Comment length
            cv.setUint16(34, 0, true);          // Disk start
            cv.setUint16(36, 0, true);          // Internal attrs
            cv.setUint32(38, 0, true);          // External attrs
            cv.setUint32(42, offset, true);     // Relative offset of local header
            ch.set(nameBytes, 46);

            centralParts.push(ch);
            offset += lh.length + size;
        }

        let centralSize = 0;
        for (const c of centralParts) centralSize += c.length;

        // End of Central Directory Record (22 bytes)
        const eocd = new Uint8Array(22);
        const ev = new DataView(eocd.buffer);
        ev.setUint32(0, 0x06054B50, true);
        ev.setUint16(4, 0, true);
        ev.setUint16(6, 0, true);
        ev.setUint16(8, entries.length, true);
        ev.setUint16(10, entries.length, true);
        ev.setUint32(12, centralSize, true);
        ev.setUint32(16, offset, true);
        ev.setUint16(20, 0, true);

        return new Blob([...localParts, ...centralParts, eocd], { type: 'application/zip' });
    }

    function inferImageExt(filename, contentType) {
        const clean = String(filename || '').split('?')[0].toLowerCase();
        if (clean.endsWith('.webp')) return 'webp';
        if (clean.endsWith('.png')) return 'png';
        if (clean.endsWith('.gif')) return 'gif';
        if (clean.endsWith('.avif')) return 'avif';
        if (clean.endsWith('.jpeg') || clean.endsWith('.jpg')) return 'jpg';
        const ct = String(contentType || '').toLowerCase();
        if (ct.includes('webp')) return 'webp';
        if (ct.includes('png')) return 'png';
        if (ct.includes('gif')) return 'gif';
        return 'jpg';
    }

    /* =========================================================================
     * 4. 跨子域 GM 存储引擎、配置校验、单漫专属方案与 v4 无损迁移
     * ========================================================================= */
    const hasGMGet = typeof GM_getValue === 'function';
    const hasGMSet = typeof GM_setValue === 'function';
    const hasGMListen = typeof GM_addValueChangeListener === 'function';
    const hasGMMenu = typeof GM_registerMenuCommand === 'function';
    const hasGMUnregisterMenu = typeof GM_unregisterMenuCommand === 'function';
    const hasGMXhr = typeof GM_xmlhttpRequest === 'function';

    function storeGet(key, fallback) {
        try {
            if (hasGMGet) {
                const v = GM_getValue(key, STORAGE_MISSING);
                if (v !== STORAGE_MISSING && v !== undefined) return v;
            }
        } catch (_) { /* ignore */ }
        try {
            const raw = localStorage.getItem(key);
            if (raw !== null) return JSON.parse(raw);
        } catch (_) { /* ignore */ }
        return fallback;
    }

    function storeSet(key, val) {
        try {
            if (hasGMSet) {
                GM_setValue(key, val);
                return true;
            }
        } catch (_) { /* ignore */ }
        try {
            localStorage.setItem(key, JSON.stringify(val));
            return true;
        } catch (_) {
            return false;
        }
    }

    function sanitizeConfig(raw) {
        const src = (raw && typeof raw === 'object') ? raw : {};
        const cfg = Object.assign({}, DEFAULT_CONFIG);

        cfg.enabled = typeof src.enabled === 'boolean' ? src.enabled : DEFAULT_CONFIG.enabled;
        cfg.uiLang = VALID_UI_LANGS.has(src.uiLang) ? src.uiLang : DEFAULT_CONFIG.uiLang;
        cfg.mode = VALID_MODES.has(src.mode) ? src.mode : DEFAULT_CONFIG.mode;
        cfg.widthPercent = Math.round(clamp(src.widthPercent ?? DEFAULT_CONFIG.widthPercent, 30, 100));
        cfg.fitMode = VALID_FITS.has(src.fitMode) ? src.fitMode : DEFAULT_CONFIG.fitMode;
        cfg.spreadExpand = typeof src.spreadExpand === 'boolean' ? src.spreadExpand : DEFAULT_CONFIG.spreadExpand;
        cfg.spreadExpandFactor = Number(clamp(src.spreadExpandFactor ?? DEFAULT_CONFIG.spreadExpandFactor, 1.15, 1.85).toFixed(2));
        cfg.spreadRatio = Number(clamp(src.spreadRatio ?? DEFAULT_CONFIG.spreadRatio, 1.05, 1.50).toFixed(2));
        cfg.coverOffset = typeof src.coverOffset === 'boolean' ? src.coverOffset : DEFAULT_CONFIG.coverOffset;
        cfg.bookGutterShadow = typeof src.bookGutterShadow === 'boolean' ? src.bookGutterShadow : DEFAULT_CONFIG.bookGutterShadow;
        cfg.seamless = typeof src.seamless === 'boolean' ? src.seamless : DEFAULT_CONFIG.seamless;
        cfg.pageGap = Math.round(clamp(src.pageGap ?? DEFAULT_CONFIG.pageGap, 0, 48));
        cfg.sharpenLevel = VALID_SHARPEN.has(src.sharpenLevel) ? src.sharpenLevel : DEFAULT_CONFIG.sharpenLevel;
        cfg.tonePreset = VALID_TONES.has(src.tonePreset) ? src.tonePreset : DEFAULT_CONFIG.tonePreset;
        cfg.brightness = Math.round(clamp(src.brightness ?? DEFAULT_CONFIG.brightness, 50, 140));
        cfg.contrast = Math.round(clamp(src.contrast ?? DEFAULT_CONFIG.contrast, 70, 160));
        cfg.saturation = Math.round(clamp(src.saturation ?? DEFAULT_CONFIG.saturation, 0, 160));
        cfg.warmth = Math.round(clamp(src.warmth ?? DEFAULT_CONFIG.warmth, 0, 45));
        cfg.ambientGlow = typeof src.ambientGlow === 'boolean' ? src.ambientGlow : DEFAULT_CONFIG.ambientGlow;
        cfg.ambientIntensity = Math.round(clamp(src.ambientIntensity ?? DEFAULT_CONFIG.ambientIntensity, 15, 60));
        cfg.backdropTheme = VALID_BACKDROPS.has(src.backdropTheme) ? src.backdropTheme : DEFAULT_CONFIG.backdropTheme;
        cfg.accentTheme = VALID_ACCENTS.has(src.accentTheme) ? src.accentTheme : DEFAULT_CONFIG.accentTheme;
        cfg.leftMinimap = typeof src.leftMinimap === 'boolean' ? src.leftMinimap : DEFAULT_CONFIG.leftMinimap;
        cfg.autoHideHud = typeof src.autoHideHud === 'boolean' ? src.autoHideHud : DEFAULT_CONFIG.autoHideHud;
        cfg.showPageActions = typeof src.showPageActions === 'boolean' ? src.showPageActions : DEFAULT_CONFIG.showPageActions;
        cfg.clickZones = typeof src.clickZones === 'boolean' ? src.clickZones : DEFAULT_CONFIG.clickZones;
        cfg.spaNavigation = typeof src.spaNavigation === 'boolean' ? src.spaNavigation : DEFAULT_CONFIG.spaNavigation;
        cfg.infiniteNext = typeof src.infiniteNext === 'boolean' ? src.infiniteNext : DEFAULT_CONFIG.infiniteNext;
        cfg.preloadAhead = Math.round(clamp(src.preloadAhead ?? DEFAULT_CONFIG.preloadAhead, 3, 20));
        cfg.concurrency = Math.round(clamp(src.concurrency ?? DEFAULT_CONFIG.concurrency, 1, 6));
        cfg.cdnMode = typeof src.cdnMode === 'string' && src.cdnMode ? src.cdnMode : 'auto';
        cfg.memoryReclaim = typeof src.memoryReclaim === 'boolean' ? src.memoryReclaim : DEFAULT_CONFIG.memoryReclaim;
        cfg.autoScrollSpeed = Math.round(clamp(src.autoScrollSpeed ?? DEFAULT_CONFIG.autoScrollSpeed, 1, 20));
        cfg.autoFlipSec = Math.round(clamp(src.autoFlipSec ?? DEFAULT_CONFIG.autoFlipSec, 3, 30));
        cfg.pauseScrollOnWheel = typeof src.pauseScrollOnWheel === 'boolean' ? src.pauseScrollOnWheel : DEFAULT_CONFIG.pauseScrollOnWheel;
        cfg.loupeZoom = Number(clamp(src.loupeZoom ?? DEFAULT_CONFIG.loupeZoom, 1.8, 5.0).toFixed(1));
        cfg.archiveExt = VALID_ARCHIVE_EXT.has(src.archiveExt) ? src.archiveExt : DEFAULT_CONFIG.archiveExt;
        cfg.zenMode = typeof src.zenMode === 'boolean' ? src.zenMode : DEFAULT_CONFIG.zenMode;

        return cfg;
    }

    function migrateFromV4IfNeeded() {
        if (storeGet(KEYS.MIGRATED_V4, false)) return;
        let didMigrate = false;
        try {
            const rawV4Cfg = localStorage.getItem(KEYS.LEGACY_V4_CFG);
            if (rawV4Cfg) {
                const v4 = JSON.parse(rawV4Cfg);
                const mapped = {};
                if (typeof v4.enabled === 'boolean') mapped.enabled = v4.enabled;
                if (typeof v4.widthPercent === 'number') mapped.widthPercent = v4.widthPercent;
                if (typeof v4.spreadExpand === 'boolean') mapped.spreadExpand = v4.spreadExpand;
                if (typeof v4.ambientGlow === 'boolean') mapped.ambientGlow = v4.ambientGlow;
                if (v4.bgTheme === 'obsidian' || v4.bgTheme === 'oled' || v4.bgTheme === 'slate') mapped.backdropTheme = v4.bgTheme;
                if (v4.bgTheme === 'warm') mapped.backdropTheme = 'charcoal';
                if (VALID_SHARPEN.has(v4.sharpenLevel)) mapped.sharpenLevel = v4.sharpenLevel;
                if (v4.tonePreset === 'warm') mapped.tonePreset = 'paper';
                else if (VALID_TONES.has(v4.tonePreset)) mapped.tonePreset = v4.tonePreset;
                if (typeof v4.leftMinimap === 'boolean') mapped.leftMinimap = v4.leftMinimap;
                if (typeof v4.seamless === 'boolean') mapped.seamless = v4.seamless;
                if (typeof v4.infiniteNext === 'boolean') mapped.infiniteNext = v4.infiniteNext;
                if (typeof v4.preloadAhead === 'number') mapped.preloadAhead = v4.preloadAhead;
                if (typeof v4.autoScrollSpeed === 'number') mapped.autoScrollSpeed = v4.autoScrollSpeed;
                if (typeof v4.zenMode === 'boolean') mapped.zenMode = v4.zenMode;

                const existing = storeGet(KEYS.CONFIG, null);
                if (!existing) {
                    storeSet(KEYS.CONFIG, sanitizeConfig(mapped));
                    didMigrate = true;
                }
            }
        } catch (_) { /* ignore */ }
        storeSet(KEYS.MIGRATED_V4, true);
        if (didMigrate) {
            console.info('[Manhuagui Reader] Losslessly migrated v4.0 reading configuration');
        }
    }

    migrateFromV4IfNeeded();

    const Store = {
        config: sanitizeConfig(storeGet(KEYS.CONFIG, null)),
        profiles: (() => {
            const p = storeGet(KEYS.PROFILES, {});
            return (p && typeof p === 'object' && !Array.isArray(p)) ? p : {};
        })(),
        history: (() => {
            const h = storeGet(KEYS.HISTORY, {});
            return (h && typeof h === 'object' && !Array.isArray(h)) ? h : {};
        })(),
        bookmarks: (() => {
            const b = storeGet(KEYS.BOOKMARKS, []);
            return Array.isArray(b) ? b : [];
        })(),
        stats: (() => {
            const s = storeGet(KEYS.STATS, null);
            if (s && typeof s === 'object') {
                return {
                    totalPagesRead: Number(s.totalPagesRead) || 0,
                    totalSeconds: Number(s.totalSeconds) || 0,
                    daily: (s.daily && typeof s.daily === 'object') ? s.daily : {}
                };
            }
            return { totalPagesRead: 0, totalSeconds: 0, daily: {} };
        })(),

        saveConfig() {
            this.config = sanitizeConfig(this.config);
            storeSet(KEYS.CONFIG, this.config);
        },

        getComicProfile(bid) {
            const key = String(bid || '');
            return key && this.profiles[key] ? this.profiles[key] : null;
        },

        getEffective(key, bid) {
            if (PROFILE_OVERRIDABLE_KEYS.has(key) && bid) {
                const prof = this.profiles[String(bid)];
                if (prof && Object.prototype.hasOwnProperty.call(prof, key)) {
                    return prof[key];
                }
            }
            return this.config[key];
        },

        setSetting(key, val, scopeBid = null) {
            if (scopeBid && PROFILE_OVERRIDABLE_KEYS.has(key)) {
                const bk = String(scopeBid);
                if (!this.profiles[bk]) this.profiles[bk] = { _ts: Date.now() };
                this.profiles[bk][key] = val;
                this.profiles[bk]._ts = Date.now();
                this._trimProfiles();
                storeSet(KEYS.PROFILES, this.profiles);
            } else {
                this.config[key] = val;
                this.saveConfig();
            }
        },

        clearComicProfile(bid) {
            const bk = String(bid || '');
            if (bk && this.profiles[bk]) {
                delete this.profiles[bk];
                storeSet(KEYS.PROFILES, this.profiles);
            }
        },

        countProfileOverrides(bid) {
            const prof = this.getComicProfile(bid);
            if (!prof) return 0;
            return Object.keys(prof).filter(k => PROFILE_OVERRIDABLE_KEYS.has(k)).length;
        },

        _trimProfiles() {
            const keys = Object.keys(this.profiles);
            if (keys.length <= MAX_PROFILES) return;
            keys.sort((a, b) => (this.profiles[a]._ts || 0) - (this.profiles[b]._ts || 0));
            keys.slice(0, keys.length - MAX_PROFILES).forEach(k => delete this.profiles[k]);
        },

        // 兼容旧版 v4 localStorage 断点页码 + 新版跨子域历史
        getSavedChapterPage(bid, cid) {
            const bk = String(bid || '');
            const ck = String(cid || '');
            const entry = this.history[bk];
            if (entry && entry.chapterPages && entry.chapterPages[ck]) {
                return Number(entry.chapterPages[ck]) || 1;
            }
            if (entry && String(entry.lastCid) === ck && entry.page > 1) {
                return Number(entry.page) || 1;
            }
            try {
                const legacy = JSON.parse(localStorage.getItem(KEYS.LEGACY_V4_PROG) || '{}');
                if (legacy[ck] && legacy[ck].page > 1) return Number(legacy[ck].page) || 1;
            } catch (_) { /* ignore */ }
            return 1;
        },

        recordProgress({ bid, bname, cid, cname, url, page, totalPages, cover }) {
            if (!bid || !cid) return;
            const bk = String(bid);
            const ck = String(cid);
            const prev = this.history[bk] || {
                bid: Number(bid),
                bname: bname || t('unknownComic'),
                cover: '',
                favorited: false,
                readCids: [],
                chapterPages: {}
            };

            prev.bname = bname || prev.bname;
            if (cover) prev.cover = cover;
            prev.lastCid = Number(cid);
            prev.lastCname = cname || prev.lastCname || '';
            prev.lastUrl = url || `/comic/${bid}/${cid}.html`;
            prev.page = Math.max(1, Number(page) || 1);
            prev.totalPages = Math.max(1, Number(totalPages) || 1);
            prev.updatedAt = Date.now();

            if (!prev.chapterPages || typeof prev.chapterPages !== 'object') prev.chapterPages = {};
            prev.chapterPages[ck] = prev.page;
            const cpKeys = Object.keys(prev.chapterPages);
            if (cpKeys.length > 80) {
                cpKeys.slice(0, cpKeys.length - 80).forEach(k => delete prev.chapterPages[k]);
            }

            if (!Array.isArray(prev.readCids)) prev.readCids = [];
            if (!prev.readCids.includes(ck)) {
                prev.readCids.push(ck);
                if (prev.readCids.length > MAX_READ_CIDS_PER_COMIC) {
                    prev.readCids = prev.readCids.slice(-MAX_READ_CIDS_PER_COMIC);
                }
            }

            this.history[bk] = prev;
            const hKeys = Object.keys(this.history);
            if (hKeys.length > MAX_HISTORY) {
                // 优先淘汰未收藏的旧历史
                hKeys.sort((a, b) => {
                    const fa = this.history[a].favorited ? 1 : 0;
                    const fb = this.history[b].favorited ? 1 : 0;
                    if (fa !== fb) return fa - fb;
                    return (this.history[a].updatedAt || 0) - (this.history[b].updatedAt || 0);
                });
                hKeys.slice(0, hKeys.length - MAX_HISTORY).forEach(k => delete this.history[k]);
            }
            storeSet(KEYS.HISTORY, this.history);
        },

        toggleFavoriteComic(bid, meta = {}) {
            const bk = String(bid || '');
            if (!bk) return false;
            if (!this.history[bk]) {
                this.history[bk] = {
                    bid: Number(bid),
                    bname: meta.bname || t('unknownComic'),
                    cover: meta.cover || '',
                    lastCid: Number(meta.cid) || 0,
                    lastCname: meta.cname || '',
                    lastUrl: meta.url || `/comic/${bid}/`,
                    page: Number(meta.page) || 1,
                    totalPages: Number(meta.totalPages) || 1,
                    updatedAt: Date.now(),
                    favorited: false,
                    readCids: [],
                    chapterPages: {}
                };
            }
            this.history[bk].favorited = !this.history[bk].favorited;
            if (meta.cover && !this.history[bk].cover) this.history[bk].cover = meta.cover;
            storeSet(KEYS.HISTORY, this.history);
            return this.history[bk].favorited;
        },

        isComicFavorited(bid) {
            return Boolean(this.history[String(bid)]?.favorited);
        },

        isChapterRead(bid, cid) {
            const entry = this.history[String(bid)];
            return Boolean(entry && Array.isArray(entry.readCids) && entry.readCids.includes(String(cid)));
        },

        removeHistoryItem(bid) {
            delete this.history[String(bid)];
            storeSet(KEYS.HISTORY, this.history);
        },

        findBookmark(bid, cid, page) {
            return this.bookmarks.find(b =>
                Number(b.bid) === Number(bid) &&
                Number(b.cid) === Number(cid) &&
                Number(b.page) === Number(page)
            ) || null;
        },

        togglePageBookmark({ bid, bname, cid, cname, url, page, totalPages, note = '' }) {
            const existingIdx = this.bookmarks.findIndex(b =>
                Number(b.bid) === Number(bid) &&
                Number(b.cid) === Number(cid) &&
                Number(b.page) === Number(page)
            );
            if (existingIdx >= 0) {
                this.bookmarks.splice(existingIdx, 1);
                storeSet(KEYS.BOOKMARKS, this.bookmarks);
                return { added: false };
            }
            const item = {
                id: `bm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
                bid: Number(bid),
                bname: String(bname || ''),
                cid: Number(cid),
                cname: String(cname || ''),
                url: url || `/comic/${bid}/${cid}.html`,
                page: Number(page),
                totalPages: Number(totalPages) || 1,
                note: String(note || '').slice(0, 120),
                createdAt: Date.now()
            };
            this.bookmarks.unshift(item);
            if (this.bookmarks.length > MAX_BOOKMARKS) {
                this.bookmarks.length = MAX_BOOKMARKS;
            }
            storeSet(KEYS.BOOKMARKS, this.bookmarks);
            return { added: true, item };
        },

        removeBookmarkById(id) {
            this.bookmarks = this.bookmarks.filter(b => b.id !== id);
            storeSet(KEYS.BOOKMARKS, this.bookmarks);
        },

        updateBookmarkNote(id, note) {
            const bm = this.bookmarks.find(b => b.id === id);
            if (bm) {
                bm.note = String(note || '').slice(0, 120);
                storeSet(KEYS.BOOKMARKS, this.bookmarks);
            }
        },

        recordStatTick(pagesDelta = 0, secondsDelta = 0) {
            const day = todayKey();
            if (!this.stats.daily[day]) this.stats.daily[day] = { pages: 0, seconds: 0 };
            this.stats.totalPagesRead += pagesDelta;
            this.stats.totalSeconds += secondsDelta;
            this.stats.daily[day].pages += pagesDelta;
            this.stats.daily[day].seconds += secondsDelta;

            const days = Object.keys(this.stats.daily).sort();
            if (days.length > STATS_RETENTION_DAYS) {
                days.slice(0, days.length - STATS_RETENTION_DAYS).forEach(k => delete this.stats.daily[k]);
            }
            storeSet(KEYS.STATS, this.stats);
        },

        exportAllData() {
            return JSON.stringify({
                app: 'ManhuaguiUltimateReader',
                version: VERSION,
                exportedAt: new Date().toISOString(),
                config: this.config,
                profiles: this.profiles,
                history: this.history,
                bookmarks: this.bookmarks,
                stats: this.stats
            }, null, 2);
        },

        importAllData(jsonText) {
            const data = JSON.parse(jsonText);
            if (!data || typeof data !== 'object') throw new Error(t('errInvalidBackupJson'));
            if (data.config) {
                this.config = sanitizeConfig(data.config);
                storeSet(KEYS.CONFIG, this.config);
            }
            if (data.profiles && typeof data.profiles === 'object' && !Array.isArray(data.profiles)) {
                this.profiles = Object.assign({}, this.profiles, data.profiles);
                this._trimProfiles();
                storeSet(KEYS.PROFILES, this.profiles);
            }
            if (data.history && typeof data.history === 'object' && !Array.isArray(data.history)) {
                this.history = Object.assign({}, this.history, data.history);
                storeSet(KEYS.HISTORY, this.history);
            }
            if (Array.isArray(data.bookmarks)) {
                const existingIds = new Set(this.bookmarks.map(b => `${b.bid}:${b.cid}:${b.page}`));
                for (const bm of data.bookmarks) {
                    const key = `${bm.bid}:${bm.cid}:${bm.page}`;
                    if (!existingIds.has(key) && bm.bid && bm.cid && bm.page) {
                        this.bookmarks.push(bm);
                        existingIds.add(key);
                    }
                }
                if (this.bookmarks.length > MAX_BOOKMARKS) this.bookmarks.length = MAX_BOOKMARKS;
                storeSet(KEYS.BOOKMARKS, this.bookmarks);
            }
            return true;
        }
    };

    StoreRef = Store;

    /* =========================================================================
     * 5. 智能 CDN 测速路由器（EMA 延迟评分 + 熔断冷却 + GM_xhr Referer 兜底）
     * ========================================================================= */
    class SmartCdnRouter {
        constructor(primaryOrigin = '') {
            this.nodes = [];
            const origins = [];
            if (primaryOrigin && /^https?:\/\//.test(primaryOrigin)) origins.push(primaryOrigin);
            for (const o of DEFAULT_CDN_NODES) {
                if (!origins.includes(o)) origins.push(o);
            }
            origins.forEach((origin, idx) => {
                this.nodes.push({
                    origin,
                    baseRank: idx,
                    emaLatencyMs: 320 + idx * 35,
                    successes: 0,
                    failures: 0,
                    consecutiveFailures: 0,
                    cooldownUntil: 0
                });
            });
            this.lastUsedOrigin = origins[0] || DEFAULT_CDN_NODES[0];
        }

        getRankedOrigins(pinnedMode = 'auto') {
            const now = Date.now();
            if (pinnedMode && pinnedMode !== 'auto') {
                const pinned = this.nodes.find(n => n.origin === pinnedMode);
                if (pinned) {
                    const others = this.nodes.filter(n => n.origin !== pinnedMode).map(n => n.origin);
                    return [pinned.origin, ...others];
                }
            }
            const healthy = [];
            const cooled = [];
            for (const n of this.nodes) {
                if (n.cooldownUntil > now) cooled.push(n);
                else healthy.push(n);
            }
            healthy.sort((a, b) => (a.emaLatencyMs - b.emaLatencyMs) || (a.baseRank - b.baseRank));
            cooled.sort((a, b) => a.cooldownUntil - b.cooldownUntil);
            return [...healthy, ...cooled].map(n => n.origin);
        }

        pickOrigin(attemptIdx, pinnedMode = 'auto') {
            const ranked = this.getRankedOrigins(pinnedMode);
            const chosen = ranked[attemptIdx % ranked.length] || DEFAULT_CDN_NODES[0];
            this.lastUsedOrigin = chosen;
            return chosen;
        }

        reportSuccess(origin, latencyMs) {
            const node = this.nodes.find(n => n.origin === origin);
            if (!node) return;
            const ms = clamp(latencyMs, 20, 15000);
            node.successes++;
            node.consecutiveFailures = 0;
            node.cooldownUntil = 0;
            node.emaLatencyMs = node.successes === 1 ? ms : Math.round(node.emaLatencyMs * 0.72 + ms * 0.28);
        }

        reportFailure(origin) {
            const node = this.nodes.find(n => n.origin === origin);
            if (!node) return;
            node.failures++;
            node.consecutiveFailures++;
            node.emaLatencyMs = Math.min(12000, Math.round(node.emaLatencyMs * 1.35 + 250));
            if (node.consecutiveFailures >= 3) {
                const backoff = Math.min(60000, 8000 * Math.pow(2, node.consecutiveFailures - 3));
                node.cooldownUntil = Date.now() + backoff;
            }
        }

        getStats() {
            const now = Date.now();
            return this.nodes.map(n => ({
                origin: n.origin,
                host: n.origin.replace(/^https?:\/\//, ''),
                emaLatencyMs: Math.round(n.emaLatencyMs),
                successes: n.successes,
                failures: n.failures,
                inCooldown: n.cooldownUntil > now,
                cooldownLeftSec: n.cooldownUntil > now ? Math.ceil((n.cooldownUntil - now) / 1000) : 0
            }));
        }
    }

    // 带防盗链 Referer 的二进制拉取（用于单页保存、章节 ZIP 打包及极难节点兜底）
    function fetchBinaryWithReferer(url, timeoutMs = 15000) {
        return new Promise((resolve, reject) => {
            if (!hasGMXhr) {
                reject(new Error(t('errNoGmXhr')));
                return;
            }
            GM_xmlhttpRequest({
                method: 'GET',
                url,
                responseType: 'arraybuffer',
                timeout: timeoutMs,
                headers: {
                    Referer: `${location.origin}/`,
                    Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8'
                },
                onload: (res) => {
                    if (res.status >= 200 && res.status < 300 && res.response && res.response.byteLength > 128) {
                        const ctMatch = String(res.responseHeaders || '').match(/content-type:\s*([^\r\n;]+)/i);
                        resolve({
                            buffer: res.response,
                            contentType: ctMatch ? ctMatch[1].trim() : 'image/webp'
                        });
                    } else {
                        reject(new Error(t('errHttpStatus', { status: res.status || 0 })));
                    }
                },
                onerror: () => reject(new Error(t('errNetwork'))),
                ontimeout: () => reject(new Error(t('errTimeout')))
            });
        });
    }

    /* =========================================================================
     * 6. 双页跨开智能配对算法（按章节隔离 + 自动宽图独享 + 封面独立偏移校正）
     * ========================================================================= */
    function isRecordWideSpread(rec, spreadRatio) {
        if (rec.spreadOverride === 'spread') return true;
        if (rec.spreadOverride === 'single') return false;
        const rot = ((rec.rotation || 0) % 360 + 360) % 360;
        const w = (rot === 90 || rot === 270) ? rec.naturalHeight : rec.naturalWidth;
        const h = (rot === 90 || rot === 270) ? rec.naturalWidth : rec.naturalHeight;
        if (w > 0 && h > 0) {
            return (w / h) >= spreadRatio;
        }
        return false;
    }

    function computeSpreadsForAllRecords(allRecords, coverOffset, spreadRatio) {
        const spreads = [];
        let i = 0;
        while (i < allRecords.length) {
            const chapterCid = allRecords[i].cid;
            let chEnd = i + 1;
            while (chEnd < allRecords.length && allRecords[chEnd].cid === chapterCid) chEnd++;

            let cur = i;
            if (coverOffset && cur < chEnd) {
                const first = allRecords[cur];
                spreads.push({
                    pages: [first],
                    isCover: true,
                    isWide: isRecordWideSpread(first, spreadRatio),
                    cid: chapterCid
                });
                cur++;
            }

            while (cur < chEnd) {
                const a = allRecords[cur];
                const aWide = isRecordWideSpread(a, spreadRatio);
                if (aWide) {
                    spreads.push({ pages: [a], isCover: false, isWide: true, cid: chapterCid });
                    cur++;
                    continue;
                }
                if (cur + 1 < chEnd) {
                    const b = allRecords[cur + 1];
                    if (!isRecordWideSpread(b, spreadRatio)) {
                        spreads.push({ pages: [a, b], isCover: false, isWide: false, cid: chapterCid });
                        cur += 2;
                        continue;
                    }
                }
                spreads.push({ pages: [a], isCover: false, isWide: false, cid: chapterCid });
                cur++;
            }
            i = chEnd;
        }
        return spreads;
    }

    /* =========================================================================
     * 7. 0ms 零闪烁启动遮罩与 SMH.imgData 非侵入实时钩子
     * ========================================================================= */
    let hookedChapterData = null;

    function installSmhHook() {
        try {
            let currentSmh = win.SMH;
            const wrapSmh = (obj) => {
                if (!obj || typeof obj !== 'object' || obj.__mhgUltHooked) return obj;
                if (typeof obj.imgData === 'function') {
                    const origImgData = obj.imgData;
                    obj.imgData = function (data) {
                        const normalized = normalizeChapterData(data);
                        if (normalized && !hookedChapterData) hookedChapterData = normalized;
                        return origImgData.apply(this, arguments);
                    };
                    obj.__mhgUltHooked = true;
                }
                return obj;
            };
            if (currentSmh) {
                wrapSmh(currentSmh);
                return;
            }
            Object.defineProperty(win, 'SMH', {
                configurable: true,
                enumerable: true,
                get() { return currentSmh; },
                set(val) {
                    currentSmh = wrapSmh(val);
                }
            });
        } catch (_) {
            // 某些环境不允许定义 SMH 属性，安全退回零 eval 解析器
        }
    }

    installSmhHook();

    const PRECLOAK_STYLE_ID = 'mhg-ult5-precloak-style';

    function ensureActiveStyle() {
        if (document.getElementById(PRECLOAK_STYLE_ID)) return;
        const theme = BACKDROP_THEMES[Store.config.backdropTheme] || BACKDROP_THEMES.obsidian;
        const st = document.createElement('style');
        st.id = PRECLOAK_STYLE_ID;
        st.textContent = `
            html.mhg-ult-cloak {
                background: ${theme.bg} !important;
                overflow: hidden !important;
            }
            html.mhg-ult-cloak body > *:not(#mhg-ult-app-host):not(#mhg-ult-reenter-host) {
                visibility: hidden !important;
                pointer-events: none !important;
            }
            html.mhg-ult-active, html.mhg-ult-active body {
                background: ${theme.bg} !important;
                overflow: hidden !important;
                margin: 0 !important;
                padding: 0 !important;
            }
            html.mhg-ult-active body > *:not(#mhg-ult-app-host):not(#mhg-ult-reenter-host) {
                display: none !important;
            }
        `;
        (document.head || document.documentElement).appendChild(st);
    }

    function injectPrecloak() {
        if (!Store.config.enabled) return;
        ensureActiveStyle();
        document.documentElement.classList.add('mhg-ult-cloak');
    }

    function removePrecloak() {
        document.documentElement.classList.remove('mhg-ult-cloak');
    }

    injectPrecloak();

    /* =========================================================================
     * 8. Shadow DOM 全隔离旗舰级设计系统与样式表
     * ========================================================================= */
    function buildShadowCss() {
        return `
            :host {
                position: fixed !important;
                inset: 0 !important;
                z-index: 2147483640 !important;
                display: block !important;
                width: 100vw !important;
                height: 100vh !important;
                margin: 0 !important;
                padding: 0 !important;
                font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
                -webkit-font-smoothing: antialiased;
                text-rendering: optimizeLegibility;
                color-scheme: dark;

                --bg: #0d0e12;
                --surface: rgba(20, 22, 29, 0.84);
                --surface-strong: rgba(16, 18, 24, 0.94);
                --surface-elevated: rgba(28, 31, 41, 0.92);
                --surface-hover: rgba(255, 255, 255, 0.08);
                --surface-subtle: rgba(255, 255, 255, 0.045);
                --border: rgba(255, 255, 255, 0.09);
                --border-strong: rgba(255, 255, 255, 0.16);
                --text: #f4f4f6;
                --text-sec: #a8adb8;
                --text-muted: #717684;
                --shadow-lg: 0 24px 64px rgba(0, 0, 0, 0.65);
                --shadow-md: 0 12px 32px rgba(0, 0, 0, 0.48);
                --shadow-page: 0 22px 58px rgba(0, 0, 0, 0.68), 0 0 0 1px rgba(255, 255, 255, 0.06);

                --accent: #10b981;
                --accent-soft: rgba(16, 185, 129, 0.16);
                --accent-glow: rgba(16, 185, 129, 0.36);
                --accent-fg: #03170f;
                --danger: #ef4444;
                --warning: #f59e0b;

                --col-width: 58%;
                --spread-factor: 1.48;
                --page-gap: 16px;
                --page-radius: 6px;
                --img-filter: none;
                --ambient-brightness: 0.34;
            }

            :host([data-light="true"]) {
                color-scheme: light;
                --surface: rgba(250, 249, 246, 0.88);
                --surface-strong: rgba(255, 255, 255, 0.95);
                --surface-elevated: rgba(244, 242, 237, 0.96);
                --surface-hover: rgba(15, 23, 42, 0.07);
                --surface-subtle: rgba(15, 23, 42, 0.04);
                --border: rgba(15, 23, 42, 0.10);
                --border-strong: rgba(15, 23, 42, 0.18);
                --text: #181a20;
                --text-sec: #4b5262;
                --text-muted: #7a8191;
                --shadow-lg: 0 24px 60px rgba(15, 23, 42, 0.18);
                --shadow-md: 0 10px 28px rgba(15, 23, 42, 0.12);
                --shadow-page: 0 14px 40px rgba(15, 23, 42, 0.16), 0 0 0 1px rgba(15, 23, 42, 0.08);
            }

            :host([hidden]) { display: none !important; }

            *, *::before, *::after { box-sizing: border-box; }

            button, input, select {
                font-family: inherit;
                color: inherit;
            }
            button { cursor: pointer; }
            button:focus-visible, input:focus-visible {
                outline: 2px solid var(--accent);
                outline-offset: 2px;
            }

            .mono {
                font-family: ui-monospace, "SF Mono", SFMono-Regular, Menlo, Monaco, Consolas, monospace;
                font-variant-numeric: tabular-nums;
            }

            /* === 应用外壳 === */
            #app {
                position: relative;
                width: 100%;
                height: 100%;
                background: var(--bg);
                color: var(--text);
                overflow: hidden;
                user-select: none;
            }

            /* === 双层流光毛玻璃舞台 === */
            #ambient-stage {
                position: fixed;
                inset: 0;
                z-index: 0;
                pointer-events: none;
                overflow: hidden;
                opacity: 0;
                transition: opacity 0.45s ease;
            }
            #app.ambient-on #ambient-stage { opacity: 1; }
            .ambient-layer {
                position: absolute;
                inset: -14%;
                background-size: cover;
                background-position: center;
                filter: blur(54px) brightness(var(--ambient-brightness)) saturate(1.36);
                transform: scale(1.14) translateZ(0);
                opacity: 0;
                transition: opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1);
                will-change: opacity;
            }
            .ambient-layer.active { opacity: 1; }
            #ambient-vignette {
                position: absolute;
                inset: 0;
                background: radial-gradient(ellipse at center, transparent 18%, rgba(8, 9, 13, 0.78) 100%);
            }
            :host([data-light="true"]) #ambient-vignette {
                background: radial-gradient(ellipse at center, rgba(255, 255, 255, 0.25) 18%, rgba(236, 232, 224, 0.82) 100%);
            }

            /* === 顶部极细进度线 === */
            #top-progress {
                position: fixed;
                top: 0;
                left: 0;
                height: 2.5px;
                width: 0%;
                background: linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--accent) 65%, white));
                box-shadow: 0 0 12px var(--accent-glow);
                z-index: 90;
                transition: width 0.22s ease, opacity 0.25s ease;
                pointer-events: none;
            }

            /* === 主滚动视口 === */
            #viewport {
                position: relative;
                z-index: 1;
                width: 100%;
                height: 100%;
                overflow-y: auto;
                overflow-x: hidden;
                overflow-anchor: auto;
                outline: none;
                scrollbar-width: thin;
                scrollbar-color: rgba(148, 163, 184, 0.25) transparent;
            }
            #viewport::-webkit-scrollbar { width: 7px; }
            #viewport::-webkit-scrollbar-track { background: transparent; }
            #viewport::-webkit-scrollbar-thumb {
                background: rgba(148, 163, 184, 0.22);
                border-radius: 999px;
            }
            #viewport::-webkit-scrollbar-thumb:hover { background: rgba(148, 163, 184, 0.42); }

            /* === 1) 瀑布流舞台 === */
            #vertical-stage {
                display: flex;
                flex-direction: column;
                align-items: center;
                width: 100%;
                min-height: 100%;
                padding: 58px 0 140px 0;
            }
            #app:not([data-mode="vertical"]) #vertical-stage { display: none; }

            #chapters-container {
                width: 100%;
                display: flex;
                flex-direction: column;
                align-items: center;
            }
            .chapter-section {
                width: 100%;
                display: flex;
                flex-direction: column;
                align-items: center;
                margin-bottom: 42px;
            }
            .chapter-divider {
                width: var(--col-width);
                max-width: 94vw;
                margin: 20px 0 16px 0;
                padding: 12px 18px;
                background: var(--surface);
                backdrop-filter: blur(16px);
                border: 1px solid var(--border);
                border-left: 3.5px solid var(--accent);
                border-radius: 10px;
                box-shadow: var(--shadow-md);
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
            }
            .chapter-divider-title {
                font-size: 14px;
                font-weight: 600;
                color: var(--text);
                letter-spacing: 0.15px;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
            .chapter-divider-right {
                display: flex;
                align-items: center;
                gap: 8px;
                flex-shrink: 0;
            }
            .chapter-pill-meta {
                font-size: 11.5px;
                font-weight: 600;
                color: var(--accent);
                background: var(--accent-soft);
                padding: 2px 9px;
                border-radius: 999px;
            }
            .chapter-list {
                width: 100%;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: var(--page-gap);
            }
            #app.seamless-on .chapter-list { gap: 0; }
            #app.seamless-on .page-wrap { border-radius: 0; box-shadow: none; }

            .page-wrap {
                width: var(--col-width);
                max-width: 96vw;
                position: relative;
                background: rgba(24, 26, 34, 0.56);
                min-height: 440px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: var(--page-radius);
                box-shadow: var(--shadow-page);
                overflow: hidden;
                content-visibility: auto;
                contain-intrinsic-size: auto 1160px;
            }
            :host([data-light="true"]) .page-wrap { background: rgba(255, 255, 255, 0.72); }
            .page-wrap.loaded { min-height: auto; background: transparent; }
            .page-wrap.evicted { min-height: auto; }
            #app.spread-expand-on .page-wrap.is-spread {
                width: min(95vw, calc(var(--col-width) * var(--spread-factor)));
            }

            .page-img {
                width: 100%;
                height: auto;
                display: block;
                filter: var(--img-filter);
                transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
            }
            .page-wrap[data-rot="90"] .page-img,
            .page-wrap[data-rot="270"] .page-img {
                max-width: none;
                flex-shrink: 0;
            }

            /* 页角轻量操作悬浮条 */
            .page-hover-bar {
                position: absolute;
                top: 10px;
                right: 10px;
                display: flex;
                align-items: center;
                gap: 5px;
                padding: 4px 6px;
                background: rgba(14, 16, 22, 0.74);
                backdrop-filter: blur(12px);
                border: 1px solid rgba(255, 255, 255, 0.14);
                border-radius: 999px;
                color: #f3f4f6;
                opacity: 0;
                transform: translateY(-4px);
                transition: opacity 0.18s ease, transform 0.18s ease;
                z-index: 4;
            }
            .page-wrap:hover .page-hover-bar,
            .paged-slot:hover .page-hover-bar {
                opacity: 1;
                transform: translateY(0);
            }
            #app:not(.page-actions-on) .page-hover-bar,
            #app.zen-on .page-hover-bar { display: none; }

            .page-tag-badge {
                position: absolute;
                top: 10px;
                left: 10px;
                display: flex;
                align-items: center;
                gap: 5px;
                padding: 3px 9px;
                font-size: 11px;
                font-weight: 600;
                background: rgba(14, 16, 22, 0.68);
                backdrop-filter: blur(10px);
                border: 1px solid rgba(255, 255, 255, 0.14);
                border-radius: 999px;
                color: #f4f4f6;
                pointer-events: none;
                opacity: 0;
                transition: opacity 0.18s ease;
                z-index: 4;
            }
            .page-wrap:hover .page-tag-badge,
            .paged-slot:hover .page-tag-badge { opacity: 1; }
            #app.zen-on .page-tag-badge { display: none; }

            .mini-act-btn {
                width: 26px;
                height: 26px;
                border-radius: 50%;
                border: none;
                background: transparent;
                color: #e4e4e7;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                padding: 0;
                transition: background 0.14s, color 0.14s;
            }
            .mini-act-btn:hover { background: rgba(255, 255, 255, 0.16); color: #fff; }
            .mini-act-btn.active { color: var(--accent); }
            .mini-act-btn.gold { color: #fbbf24; }

            .page-placeholder {
                color: var(--text-muted);
                font-size: 13px;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: 10px;
                padding: 110px 24px;
                text-align: center;
            }
            .spinner {
                width: 22px;
                height: 22px;
                border: 2.5px solid var(--border-strong);
                border-top-color: var(--accent);
                border-radius: 50%;
                animation: mhg-spin 0.75s linear infinite;
            }
            @keyframes mhg-spin { to { transform: rotate(360deg); } }

            .retry-btn {
                color: #fca5a5;
                background: rgba(239, 68, 68, 0.12);
                border: 1px solid rgba(239, 68, 68, 0.36);
                padding: 8px 16px;
                border-radius: 8px;
                font-size: 12.5px;
                font-weight: 600;
                transition: all 0.15s;
            }
            .retry-btn:hover { background: rgba(239, 68, 68, 0.24); color: #fff; }

            /* === 2) 单页 & 双页仿真阅读舞台 === */
            #paged-stage {
                display: none;
                position: relative;
                width: 100%;
                min-height: 100%;
                align-items: center;
                justify-content: center;
                padding: 18px 24px 28px 24px;
                overflow: hidden;
            }
            #app[data-mode="single"] #paged-stage,
            #app[data-mode="double-rtl"] #paged-stage,
            #app[data-mode="double-ltr"] #paged-stage {
                display: flex;
            }
            #app[data-mode="single"][data-fit="height"] #viewport,
            #app[data-mode="double-rtl"][data-fit="height"] #viewport,
            #app[data-mode="double-ltr"][data-fit="height"] #viewport,
            #app[data-mode="single"][data-fit="contain"] #viewport,
            #app[data-mode="double-rtl"][data-fit="contain"] #viewport,
            #app[data-mode="double-ltr"][data-fit="contain"] #viewport {
                overflow: hidden;
            }
            #paged-canvas {
                display: flex;
                align-items: center;
                justify-content: center;
                transform-origin: center center;
                will-change: transform;
                max-width: 100%;
            }
            #paged-stage.zoomed { cursor: grab; }
            #paged-stage.zoomed.panning { cursor: grabbing; }

            .paged-spread {
                display: flex;
                align-items: center;
                justify-content: center;
                position: relative;
                border-radius: 6px;
                overflow: hidden;
                box-shadow: var(--shadow-page);
                background: rgba(16, 18, 24, 0.45);
            }
            .paged-spread.is-pair { gap: 0; }
            .paged-slot {
                position: relative;
                display: flex;
                align-items: center;
                justify-content: center;
                overflow: hidden;
            }
            .paged-slot.is-rotated { overflow: visible; }
            .paged-slot img {
                display: block;
                filter: var(--img-filter);
                user-select: none;
                -webkit-user-drag: none;
            }

            /* 仿真书籍中缝光影 */
            #app.gutter-shadow-on .paged-spread.is-pair .paged-slot:first-child::after {
                content: '';
                position: absolute;
                top: 0; right: 0; bottom: 0;
                width: 28px;
                background: linear-gradient(to left, rgba(0, 0, 0, 0.34), rgba(0, 0, 0, 0.08) 45%, transparent);
                pointer-events: none;
                z-index: 2;
            }
            #app.gutter-shadow-on .paged-spread.is-pair .paged-slot:last-child::after {
                content: '';
                position: absolute;
                top: 0; left: 0; bottom: 0;
                width: 28px;
                background: linear-gradient(to right, rgba(0, 0, 0, 0.34), rgba(0, 0, 0, 0.08) 45%, transparent);
                pointer-events: none;
                z-index: 2;
            }

            /* Fit 模式精确尺寸控制 */
            #app[data-fit="height"] .paged-slot img {
                height: calc(100vh - 34px);
                width: auto;
                max-width: 96vw;
                object-fit: contain;
            }
            #app[data-fit="height"] .paged-spread.is-pair .paged-slot img {
                max-width: 48vw;
            }
            #app[data-fit="contain"] .paged-slot img {
                max-height: calc(100vh - 44px);
                max-width: 94vw;
                width: auto;
                height: auto;
                object-fit: contain;
            }
            #app[data-fit="contain"] .paged-spread.is-pair .paged-slot img {
                max-width: 47vw;
            }
            #app[data-fit="width"] .paged-spread {
                max-width: min(96vw, 1500px);
            }
            #app[data-fit="width"] .paged-slot img {
                width: min(92vw, 1180px);
                height: auto;
            }
            #app[data-fit="width"] .paged-spread.is-pair .paged-slot img {
                width: 47vw;
                height: auto;
            }
            #app[data-fit="original"] .paged-slot img {
                width: auto;
                height: auto;
                max-width: none;
                max-height: none;
            }

            /* 单页/双页点击翻页热区视觉微提示 */
            .paged-nav-hint {
                position: fixed;
                top: 50%;
                transform: translateY(-50%);
                width: 46px;
                height: 74px;
                border-radius: 14px;
                background: var(--surface);
                backdrop-filter: blur(14px);
                border: 1px solid var(--border);
                color: var(--text);
                display: none;
                align-items: center;
                justify-content: center;
                opacity: 0;
                transition: opacity 0.2s ease, transform 0.2s ease, border-color 0.2s;
                z-index: 25;
                box-shadow: var(--shadow-md);
            }
            #app[data-mode="single"] .paged-nav-hint,
            #app[data-mode="double-rtl"] .paged-nav-hint,
            #app[data-mode="double-ltr"] .paged-nav-hint { display: flex; }
            #app.zen-on .paged-nav-hint { opacity: 0 !important; pointer-events: none; }
            .paged-nav-hint.left { left: 22px; }
            .paged-nav-hint.right { right: 22px; }
            .paged-nav-hint:hover {
                opacity: 0.96 !important;
                border-color: var(--accent);
                color: var(--accent);
            }
            #app.hud-awake .paged-nav-hint { opacity: 0.42; }

            /* === 底部章节衔接栏（瀑布流） === */
            #bottom-bar {
                margin-top: 12px;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 14px;
            }
            .nav-btn-row { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
            .nav-btn {
                display: inline-flex;
                align-items: center;
                gap: 7px;
                padding: 10px 20px;
                font-size: 13px;
                font-weight: 600;
                background: var(--surface);
                backdrop-filter: blur(14px);
                color: var(--text);
                border: 1px solid var(--border);
                border-radius: 10px;
                text-decoration: none;
                transition: all 0.16s ease;
            }
            .nav-btn:hover {
                background: var(--accent);
                color: var(--accent-fg);
                border-color: var(--accent);
                transform: translateY(-1px);
            }
            #infinite-hint { color: var(--text-muted); font-size: 12.5px; }

            /* === 顶部智能悬浮指挥栏 === */
            #topbar {
                position: fixed;
                top: 12px;
                left: 50%;
                transform: translateX(-50%) translateY(0);
                width: min(1160px, calc(100vw - 32px));
                height: 46px;
                z-index: 60;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                padding: 0 12px;
                background: var(--surface);
                backdrop-filter: blur(22px) saturate(140%);
                border: 1px solid var(--border);
                border-radius: 14px;
                box-shadow: var(--shadow-md);
                opacity: 1;
                transition: opacity 0.24s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
            }
            #app.hud-sleeping #topbar {
                opacity: 0;
                transform: translateX(-50%) translateY(-14px);
                pointer-events: none;
            }
            #app.zen-on #topbar {
                opacity: 0 !important;
                transform: translateX(-50%) translateY(-18px) !important;
                pointer-events: none !important;
            }
            #topbar-hover-zone {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                height: 24px;
                z-index: 55;
            }

            .tb-left, .tb-center, .tb-right {
                display: flex;
                align-items: center;
                gap: 6px;
                min-width: 0;
            }
            .tb-left { flex: 1 1 0; }
            .tb-right { flex: 1 1 0; justify-content: flex-end; }
            .tb-title-btn {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                background: transparent;
                border: 1px solid transparent;
                border-radius: 9px;
                padding: 5px 10px;
                max-width: 340px;
                min-width: 0;
                transition: background 0.14s, border-color 0.14s;
            }
            .tb-title-btn:hover { background: var(--surface-hover); border-color: var(--border); }
            .tb-book {
                font-size: 13px;
                font-weight: 700;
                color: var(--text);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .tb-sep { color: var(--text-muted); font-size: 12px; }
            .tb-chap {
                font-size: 12.5px;
                color: var(--accent);
                font-weight: 600;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .icon-btn {
                width: 32px;
                height: 32px;
                border-radius: 9px;
                border: 1px solid transparent;
                background: transparent;
                color: var(--text-sec);
                display: inline-flex;
                align-items: center;
                justify-content: center;
                padding: 0;
                flex-shrink: 0;
                transition: all 0.14s ease;
            }
            .icon-btn:hover {
                background: var(--surface-hover);
                color: var(--text);
                border-color: var(--border);
            }
            .icon-btn.active {
                background: var(--accent);
                color: var(--accent-fg);
                border-color: var(--accent);
            }
            .icon-btn.gold { color: #fbbf24; }
            .icon-btn.danger:hover {
                background: rgba(239, 68, 68, 0.16);
                border-color: rgba(239, 68, 68, 0.4);
                color: #fca5a5;
            }

            .mode-seg {
                display: inline-flex;
                align-items: center;
                background: var(--surface-subtle);
                border: 1px solid var(--border);
                padding: 3px;
                border-radius: 10px;
                gap: 2px;
            }
            .mode-seg-btn {
                display: inline-flex;
                align-items: center;
                gap: 5px;
                border: none;
                background: transparent;
                color: var(--text-sec);
                font-size: 11.5px;
                font-weight: 600;
                padding: 4px 9px;
                border-radius: 7px;
                white-space: nowrap;
                transition: all 0.14s ease;
            }
            .mode-seg-btn:hover { color: var(--text); }
            .mode-seg-btn.active {
                background: var(--accent);
                color: var(--accent-fg);
                box-shadow: 0 2px 8px var(--accent-glow);
            }

            /* === 左侧页码导览舱 === */
            #left-dock {
                position: fixed;
                left: 16px;
                top: 50%;
                transform: translateY(-50%);
                z-index: 50;
                background: var(--surface);
                backdrop-filter: blur(18px);
                border: 1px solid var(--border);
                border-radius: 14px;
                padding: 9px 6px;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 6px;
                max-height: 74vh;
                opacity: 0.24;
                box-shadow: var(--shadow-md);
                transition: opacity 0.22s ease, transform 0.22s ease;
            }
            #left-dock:hover { opacity: 1; }
            #app:not(.minimap-on) #left-dock,
            #app.zen-on #left-dock,
            #app:not([data-mode="vertical"]) #left-dock {
                opacity: 0;
                pointer-events: none;
                transform: translate(-18px, -50%);
            }
            .dock-head {
                font-size: 11px;
                font-weight: 700;
                color: var(--accent);
                padding-bottom: 5px;
                border-bottom: 1px solid var(--border);
                width: 100%;
                text-align: center;
            }
            #dock-pages {
                display: flex;
                flex-direction: column;
                gap: 2px;
                overflow-y: auto;
                max-height: 62vh;
                padding: 2px;
                scrollbar-width: none;
            }
            #dock-pages::-webkit-scrollbar { display: none; }
            .dock-dot {
                position: relative;
                width: 36px;
                height: 21px;
                border-radius: 6px;
                font-size: 11px;
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--text-muted);
                cursor: pointer;
                flex-shrink: 0;
                border: none;
                background: transparent;
                transition: background 0.14s, color 0.14s;
            }
            .dock-dot::after {
                content: '';
                position: absolute;
                right: 3px;
                width: 4px;
                height: 4px;
                border-radius: 50%;
                background: transparent;
            }
            .dock-dot.st-loaded { color: var(--text-sec); }
            .dock-dot.st-loaded::after { background: var(--accent); opacity: 0.72; }
            .dock-dot.st-loading::after { background: var(--warning); }
            .dock-dot.st-error { color: #fca5a5; }
            .dock-dot.st-error::after { background: var(--danger); }
            .dock-dot.is-bookmarked::before {
                content: '';
                position: absolute;
                left: 3px;
                width: 4px;
                height: 4px;
                border-radius: 50%;
                background: #fbbf24;
            }
            .dock-dot:hover { background: var(--surface-hover); color: var(--text); }
            .dock-dot.current {
                background: var(--accent);
                color: var(--accent-fg);
                font-weight: 700;
            }
            .dock-dot.current::after { background: var(--accent-fg); }

            /* === 底部灵动胶囊 HUD === */
            #hud-pill {
                position: fixed;
                left: 50%;
                bottom: 20px;
                transform: translateX(-50%) translateY(0);
                z-index: 62;
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 6px 10px 6px 14px;
                background: var(--surface-strong);
                backdrop-filter: blur(22px) saturate(145%);
                border: 1px solid var(--border);
                border-radius: 999px;
                box-shadow: var(--shadow-lg);
                color: var(--text);
                font-size: 12.5px;
                opacity: 0.96;
                transition: opacity 0.24s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.2s;
            }
            #app.hud-sleeping #hud-pill:not(.pinned) {
                opacity: 0.24;
                transform: translateX(-50%) translateY(4px);
            }
            #hud-pill:hover { opacity: 1 !important; transform: translateX(-50%) translateY(0) !important; border-color: var(--accent); }
            #app.zen-on #hud-pill {
                opacity: 0 !important;
                pointer-events: none !important;
                transform: translateX(-50%) translateY(20px) !important;
            }
            .hud-scrubber-wrap {
                display: flex;
                align-items: center;
                gap: 9px;
            }
            #hud-page-badge {
                font-weight: 700;
                font-size: 12px;
                color: var(--accent);
                background: var(--accent-soft);
                padding: 3px 10px;
                border-radius: 999px;
                white-space: nowrap;
                cursor: pointer;
                border: none;
            }
            #hud-scrubber {
                width: 130px;
                accent-color: var(--accent);
                cursor: pointer;
                height: 4px;
            }
            .hud-divider {
                width: 1px;
                height: 18px;
                background: var(--border);
            }
            .hud-chip-btn {
                display: inline-flex;
                align-items: center;
                gap: 5px;
                height: 30px;
                padding: 0 10px;
                border-radius: 999px;
                border: 1px solid var(--border);
                background: var(--surface-subtle);
                color: var(--text-sec);
                font-size: 11.5px;
                font-weight: 600;
                white-space: nowrap;
                transition: all 0.14s ease;
            }
            .hud-chip-btn:hover { background: var(--surface-hover); color: var(--text); border-color: var(--accent); }
            .hud-chip-btn.active { background: var(--accent); color: var(--accent-fg); border-color: var(--accent); }
            .hud-chip-btn.danger {
                background: rgba(239, 68, 68, 0.16);
                border-color: rgba(239, 68, 68, 0.45);
                color: #fca5a5;
            }
            .hud-chip-btn[hidden] { display: none; }

            /* === 侧边抽屉通用架构（右侧设置工作室 & 左侧全话目录） === */
            .drawer {
                position: fixed;
                top: 14px;
                bottom: 14px;
                width: 376px;
                max-width: calc(100vw - 28px);
                z-index: 75;
                background: var(--surface-strong);
                backdrop-filter: blur(26px) saturate(150%);
                border: 1px solid var(--border-strong);
                border-radius: 18px;
                box-shadow: var(--shadow-lg);
                display: flex;
                flex-direction: column;
                overflow: hidden;
                opacity: 0;
                pointer-events: none;
                transition: opacity 0.22s ease, transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);
            }
            .drawer.right { right: 14px; transform: translateX(28px); }
            .drawer.left { left: 14px; transform: translateX(-28px); width: 396px; }
            .drawer.open { opacity: 1; transform: translateX(0); pointer-events: auto; }

            .drawer-head {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
                padding: 15px 16px 12px 16px;
                border-bottom: 1px solid var(--border);
                flex-shrink: 0;
            }
            .drawer-title-group {
                display: flex;
                align-items: center;
                gap: 8px;
                min-width: 0;
            }
            .drawer-title {
                font-size: 14.5px;
                font-weight: 700;
                color: var(--text);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .ver-badge {
                font-size: 10px;
                font-weight: 800;
                color: var(--accent-fg);
                background: var(--accent);
                padding: 2px 7px;
                border-radius: 6px;
                letter-spacing: 0.4px;
                flex-shrink: 0;
            }

            .tab-strip {
                display: flex;
                gap: 4px;
                padding: 8px 14px;
                border-bottom: 1px solid var(--border);
                background: var(--surface-subtle);
                flex-shrink: 0;
            }
            .tab-btn {
                flex: 1;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 5px;
                padding: 6px 8px;
                border: 1px solid transparent;
                background: transparent;
                border-radius: 8px;
                font-size: 12px;
                font-weight: 600;
                color: var(--text-sec);
                transition: all 0.14s;
            }
            .tab-btn:hover { color: var(--text); background: var(--surface-hover); }
            .tab-btn.active {
                background: var(--surface-elevated);
                color: var(--accent);
                border-color: var(--border-strong);
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
            }

            .drawer-body {
                flex: 1;
                overflow-y: auto;
                padding: 14px 16px 20px 16px;
                display: flex;
                flex-direction: column;
                gap: 16px;
                scrollbar-width: thin;
                scrollbar-color: rgba(148, 163, 184, 0.25) transparent;
            }

            /* 表单控件组件 */
            .section-card {
                display: flex;
                flex-direction: column;
                gap: 11px;
                padding: 12px;
                background: var(--surface-subtle);
                border: 1px solid var(--border);
                border-radius: 12px;
            }
            .section-label {
                display: flex;
                align-items: center;
                justify-content: space-between;
                font-size: 11px;
                font-weight: 700;
                color: var(--text-muted);
                text-transform: uppercase;
                letter-spacing: 0.7px;
            }
            .ctrl-row {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
                font-size: 12.5px;
                color: var(--text);
            }
            .ctrl-col {
                display: flex;
                flex-direction: column;
                gap: 7px;
                font-size: 12.5px;
            }
            .ctrl-sub {
                font-size: 11px;
                color: var(--text-muted);
                line-height: 1.4;
            }
            .val-chip {
                font-size: 11.5px;
                font-weight: 700;
                color: var(--accent);
            }

            .seg {
                display: flex;
                background: rgba(0, 0, 0, 0.22);
                padding: 3px;
                border-radius: 9px;
                border: 1px solid var(--border);
                gap: 2px;
                flex-wrap: wrap;
            }
            :host([data-light="true"]) .seg { background: rgba(15, 23, 42, 0.06); }
            .seg-btn {
                flex: 1;
                border: none;
                background: transparent;
                color: var(--text-sec);
                font-size: 11.5px;
                font-weight: 600;
                padding: 5px 8px;
                border-radius: 6px;
                white-space: nowrap;
                transition: all 0.14s;
            }
            .seg-btn:hover { color: var(--text); }
            .seg-btn.active {
                background: var(--accent);
                color: var(--accent-fg);
            }

            .switch {
                position: relative;
                width: 38px;
                height: 21px;
                border-radius: 999px;
                background: rgba(148, 163, 184, 0.28);
                border: none;
                flex-shrink: 0;
                transition: background 0.18s;
            }
            .switch::after {
                content: '';
                position: absolute;
                top: 2.5px;
                left: 2.5px;
                width: 16px;
                height: 16px;
                border-radius: 50%;
                background: #fff;
                box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
                transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
            }
            .switch.on { background: var(--accent); }
            .switch.on::after { transform: translateX(17px); }

            .range {
                width: 100%;
                accent-color: var(--accent);
                cursor: pointer;
                height: 4px;
            }
            .swatch-row { display: flex; gap: 8px; flex-wrap: wrap; }
            .swatch {
                width: 24px;
                height: 24px;
                border-radius: 50%;
                border: 2px solid var(--border-strong);
                cursor: pointer;
                transition: transform 0.14s, border-color 0.14s, box-shadow 0.14s;
            }
            .swatch:hover { transform: scale(1.12); }
            .swatch.active {
                border-color: var(--accent);
                box-shadow: 0 0 0 2.5px var(--accent-glow);
            }

            .btn-primary, .btn-secondary, .btn-danger {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 7px;
                padding: 8px 13px;
                border-radius: 9px;
                font-size: 12.5px;
                font-weight: 600;
                border: 1px solid var(--border);
                transition: all 0.15s ease;
            }
            .btn-primary {
                background: var(--accent);
                color: var(--accent-fg);
                border-color: var(--accent);
            }
            .btn-primary:hover { filter: brightness(1.08); }
            .btn-secondary {
                background: var(--surface-subtle);
                color: var(--text);
            }
            .btn-secondary:hover { background: var(--surface-hover); border-color: var(--accent); }
            .btn-danger {
                background: rgba(239, 68, 68, 0.12);
                color: #fca5a5;
                border-color: rgba(239, 68, 68, 0.34);
            }
            .btn-danger:hover { background: rgba(239, 68, 68, 0.24); color: #fff; }
            .btn-sm { padding: 5px 10px; font-size: 11.5px; border-radius: 7px; }
            .btn-row { display: flex; gap: 8px; flex-wrap: wrap; }
            .btn-row > * { flex: 1; }

            /* 遥测数据网格 */
            .stat-grid {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 8px;
            }
            .stat-box {
                background: var(--surface-elevated);
                border: 1px solid var(--border);
                border-radius: 10px;
                padding: 9px 10px;
                display: flex;
                flex-direction: column;
                gap: 3px;
            }
            .stat-num { font-size: 15px; font-weight: 700; color: var(--text); }
            .stat-lbl { font-size: 10.5px; color: var(--text-muted); }

            .cdn-list { display: flex; flex-direction: column; gap: 6px; }
            .cdn-item {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 8px 10px;
                border-radius: 9px;
                border: 1px solid var(--border);
                background: var(--surface-elevated);
                font-size: 12px;
                cursor: pointer;
                transition: border-color 0.14s, background 0.14s;
            }
            .cdn-item:hover { border-color: var(--accent); }
            .cdn-item.active { border-color: var(--accent); background: var(--accent-soft); }
            .cdn-dot {
                width: 8px;
                height: 8px;
                border-radius: 50%;
                display: inline-block;
                margin-right: 7px;
            }
            .cdn-dot.ok { background: #10b981; }
            .cdn-dot.warn { background: #f59e0b; }
            .cdn-dot.bad { background: #ef4444; }

            .kbd-list {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 6px 10px;
                font-size: 11.5px;
                color: var(--text-sec);
            }
            .kbd-item { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
            kbd {
                font-family: ui-monospace, SFMono-Regular, monospace;
                font-size: 10.5px;
                padding: 2px 6px;
                border-radius: 5px;
                background: var(--surface-elevated);
                border: 1px solid var(--border-strong);
                color: var(--text);
                white-space: nowrap;
            }

            /* === 目录抽屉 === */
            .catalog-hero {
                display: flex;
                gap: 12px;
                padding: 12px;
                background: var(--surface-subtle);
                border: 1px solid var(--border);
                border-radius: 12px;
            }
            .catalog-cover {
                width: 68px;
                height: 92px;
                border-radius: 8px;
                object-fit: cover;
                background: var(--surface-elevated);
                flex-shrink: 0;
                border: 1px solid var(--border);
            }
            .catalog-meta {
                flex: 1;
                min-width: 0;
                display: flex;
                flex-direction: column;
                gap: 4px;
            }
            .catalog-name {
                font-size: 14px;
                font-weight: 700;
                color: var(--text);
                line-height: 1.3;
            }
            .catalog-sub { font-size: 11.5px; color: var(--text-sec); }
            .search-input {
                width: 100%;
                padding: 8px 12px;
                border-radius: 9px;
                border: 1px solid var(--border-strong);
                background: var(--surface-elevated);
                color: var(--text);
                font-size: 12.5px;
            }
            .search-input::placeholder { color: var(--text-muted); }

            .chip-bar { display: flex; gap: 6px; flex-wrap: wrap; }
            .chip {
                padding: 4px 10px;
                border-radius: 999px;
                font-size: 11.5px;
                font-weight: 600;
                border: 1px solid var(--border);
                background: var(--surface-subtle);
                color: var(--text-sec);
            }
            .chip.active { background: var(--accent); color: var(--accent-fg); border-color: var(--accent); }

            .chapter-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 6px;
            }
            .chap-card {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 6px;
                padding: 8px 10px;
                border-radius: 9px;
                border: 1px solid var(--border);
                background: var(--surface-subtle);
                color: var(--text);
                font-size: 12px;
                text-align: left;
                transition: all 0.14s ease;
                min-width: 0;
            }
            .chap-card:hover { border-color: var(--accent); background: var(--surface-hover); }
            .chap-card.read { opacity: 0.62; }
            .chap-card.current {
                opacity: 1;
                border-color: var(--accent);
                background: var(--accent-soft);
                color: var(--accent);
                font-weight: 700;
            }
            .chap-card-title {
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                min-width: 0;
            }
            .chap-card-pages { font-size: 10.5px; color: var(--text-muted); flex-shrink: 0; }

            /* === 模态对话框（书架/历史/书签、缩略图平铺总览、Cmd+K 指令面板） === */
            .modal-backdrop {
                position: fixed;
                inset: 0;
                z-index: 85;
                background: rgba(5, 7, 12, 0.68);
                backdrop-filter: blur(8px);
                display: none;
                align-items: center;
                justify-content: center;
                padding: 20px;
            }
            .modal-backdrop.open { display: flex; }
            .modal-panel {
                width: min(820px, 94vw);
                max-height: 84vh;
                background: var(--surface-strong);
                border: 1px solid var(--border-strong);
                border-radius: 18px;
                box-shadow: var(--shadow-lg);
                display: flex;
                flex-direction: column;
                overflow: hidden;
            }
            .modal-panel.wide { width: min(1160px, 96vw); max-height: 88vh; }
            .modal-panel.palette {
                width: min(580px, 92vw);
                max-height: 70vh;
                align-self: flex-start;
                margin-top: 10vh;
            }

            .library-list {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
                gap: 10px;
            }
            .lib-card {
                display: flex;
                gap: 10px;
                padding: 10px;
                border-radius: 12px;
                border: 1px solid var(--border);
                background: var(--surface-subtle);
                transition: border-color 0.14s, background 0.14s;
            }
            .lib-card:hover { border-color: var(--accent); background: var(--surface-hover); }
            .lib-thumb {
                width: 48px;
                height: 64px;
                border-radius: 7px;
                object-fit: cover;
                background: var(--surface-elevated);
                flex-shrink: 0;
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--text-muted);
            }
            .lib-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
            .lib-title {
                font-size: 13px;
                font-weight: 700;
                color: var(--text);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .lib-sub { font-size: 11.5px; color: var(--text-sec); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
            .lib-foot {
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-top: auto;
                font-size: 11px;
                color: var(--text-muted);
            }
            .lib-progress-bar {
                height: 3px;
                width: 100%;
                background: var(--border);
                border-radius: 999px;
                overflow: hidden;
            }
            .lib-progress-fill { height: 100%; background: var(--accent); }

            /* 缩略图平铺总览 */
            .overview-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(146px, 1fr));
                gap: 12px;
            }
            .ov-card {
                position: relative;
                aspect-ratio: 0.72;
                border-radius: 10px;
                overflow: hidden;
                border: 2px solid var(--border);
                background: var(--surface-elevated);
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: transform 0.15s, border-color 0.15s;
            }
            .ov-card:hover { transform: translateY(-2px); border-color: var(--accent); }
            .ov-card.current { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-glow); }
            .ov-card img { width: 100%; height: 100%; object-fit: cover; display: block; }
            .ov-label {
                position: absolute;
                bottom: 6px;
                left: 6px;
                right: 6px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 3px 8px;
                border-radius: 7px;
                background: rgba(12, 14, 20, 0.78);
                backdrop-filter: blur(8px);
                color: #f4f4f6;
                font-size: 11px;
                font-weight: 700;
            }

            /* 指令面板 */
            .palette-head {
                display: flex;
                align-items: center;
                gap: 10px;
                padding: 13px 16px;
                border-bottom: 1px solid var(--border);
            }
            .palette-input {
                flex: 1;
                background: transparent;
                border: none;
                outline: none;
                font-size: 14.5px;
                color: var(--text);
            }
            .palette-list {
                overflow-y: auto;
                padding: 8px;
                display: flex;
                flex-direction: column;
                gap: 3px;
            }
            .palette-item {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
                padding: 9px 12px;
                border-radius: 9px;
                border: none;
                background: transparent;
                color: var(--text);
                font-size: 13px;
                text-align: left;
            }
            .palette-item:hover, .palette-item.selected {
                background: var(--accent-soft);
                color: var(--accent);
            }
            .palette-item-left { display: flex; align-items: center; gap: 9px; min-width: 0; }
            .palette-item-sub { font-size: 11.5px; color: var(--text-muted); }

            /* === 光学细节放大镜 (Hold Z) === */
            #loupe-lens {
                position: fixed;
                top: 0;
                left: 0;
                width: 268px;
                height: 268px;
                border-radius: 50%;
                border: 2.5px solid var(--accent);
                box-shadow: 0 20px 56px rgba(0, 0, 0, 0.75), inset 0 0 0 1px rgba(255, 255, 255, 0.22);
                background-color: #0b0c10;
                background-repeat: no-repeat;
                pointer-events: none;
                z-index: 95;
                opacity: 0;
                transform: translate3d(-9999px, -9999px, 0);
                transition: opacity 0.12s ease;
                overflow: hidden;
                filter: var(--img-filter);
            }
            #loupe-lens.active { opacity: 1; }
            #loupe-badge {
                position: absolute;
                bottom: 12px;
                left: 50%;
                transform: translateX(-50%);
                padding: 2px 8px;
                border-radius: 999px;
                background: rgba(12, 14, 20, 0.82);
                color: #fff;
                font-size: 11px;
                font-weight: 700;
            }

            /* === ZIP 下载进度胶囊 === */
            #download-pill {
                position: fixed;
                right: 22px;
                bottom: 78px;
                z-index: 80;
                width: 290px;
                padding: 12px 14px;
                background: var(--surface-strong);
                backdrop-filter: blur(20px);
                border: 1px solid var(--accent);
                border-radius: 14px;
                box-shadow: var(--shadow-lg);
                display: none;
                flex-direction: column;
                gap: 8px;
            }
            #download-pill.show { display: flex; }
            .dl-bar-track {
                height: 5px;
                border-radius: 999px;
                background: var(--border-strong);
                overflow: hidden;
            }
            .dl-bar-fill {
                height: 100%;
                width: 0%;
                background: var(--accent);
                transition: width 0.18s ease;
            }

            /* === Toast 通知条 === */
            #toast {
                position: fixed;
                left: 50%;
                bottom: 76px;
                transform: translate(-50%, 14px);
                z-index: 98;
                background: var(--surface-strong);
                backdrop-filter: blur(20px);
                border: 1px solid var(--accent);
                color: var(--text);
                padding: 9px 15px;
                border-radius: 999px;
                font-size: 12.5px;
                font-weight: 500;
                box-shadow: var(--shadow-lg);
                display: flex;
                align-items: center;
                gap: 10px;
                opacity: 0;
                pointer-events: none;
                transition: opacity 0.2s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
            }
            #toast.show { opacity: 1; transform: translate(-50%, 0); pointer-events: auto; }
            #toast-action {
                background: var(--accent);
                color: var(--accent-fg);
                border: none;
                border-radius: 999px;
                padding: 3px 11px;
                font-size: 11.5px;
                font-weight: 700;
            }
            #toast-action[hidden] { display: none; }

            /* 隐藏文件选择器 */
            #import-file-input { display: none; }
        `;
    }

    /* =========================================================================
     * 9. 核心阅读引擎 (ReaderCore)：四模式舞台、智能预加载、光学放大镜、SPA跳章与导出
     * ========================================================================= */
    class ReaderCore {
        constructor(initialChapter, initialUrl) {
            this.initialChapter = initialChapter;
            this.currentBid = initialChapter.bid;
            this.primaryOrigin = this._detectInitialCdnOrigin();
            this.cdnRouter = new SmartCdnRouter(this.primaryOrigin);

            // 章节与页面状态机
            this.chaptersByCid = new Map();
            this.loadedChapterIds = new Set();
            this.pageRecords = [];
            this.spreads = [];
            this.activeGlobalIdx = 0;
            this.activeSpreadIdx = 0;
            this.lastAppendedChapter = null;
            this.isFetchingNextChapter = false;
            this.catalogCache = new Map(); // bid -> catalogData

            // 预加载调度状态与 SPA 切章代际令牌（防旧章节异步回包污染新画布）
            this.stageEpoch = 0;
            this.activeWorkers = 0;
            this.blobUrls = new Set();

            // 双层流光状态
            this.ambientSlot = 'a';
            this.currentAmbientSrc = '';

            // Paged 模式缩放平移状态
            this.pagedZoom = 1;
            this.panX = 0;
            this.panY = 0;
            this.isPanning = false;
            this.panStartX = 0;
            this.panStartY = 0;
            this.panMoved = false;

            // 自动滚屏 / 自动翻页状态
            this.autoScrollRaf = null;
            this.lastAutoFrameTs = 0;
            this.scrollRemainder = 0;
            this.autoFlipTimer = null;
            this.autoFlipCountdown = 0;

            // 光学放大镜状态
            this.loupeKeyHeld = false;
            this.loupePinned = false;
            this.lastPointerX = -999;
            this.lastPointerY = -999;

            // ZIP 导出取消控制
            this.exportCancelFlag = false;
            this.isExporting = false;

            // 统计计时与进度防抖
            this.seenPageKeys = new Set();
            this.progressSaveTimer = null;
            this.evictTimer = null;
            this.statTickInterval = null;
            this.lastActiveTickTs = Date.now();

            // 回调钩子（由 ReaderUI 挂接）
            this.hooks = {
                onStateChange: () => {},
                onToast: () => {},
                onMinimapUpdate: () => {},
                onTelemetryChange: () => {},
                onExportProgress: () => {},
                onOpenCatalog: () => {},
                onCatalogLoaded: () => {}
            };

            // 挂载 Shadow DOM 应用壳
            this._mountShadowShell();
            this._initObservers();
            this._initStatsHeartbeat();
            this.applyVisualSettings();

            // 注入首话
            this.appendChapter(initialChapter, initialUrl || location.pathname, true);
        }

        _detectInitialCdnOrigin() {
            const img = document.querySelector('#mangaFile');
            if (img && img.src) {
                try { return new URL(img.src).origin; } catch (_) {}
            }
            return DEFAULT_CDN_NODES[0];
        }

        getEff(key) {
            return Store.getEffective(key, this.currentBid);
        }

        isPagedMode() {
            const m = this.getEff('mode');
            return m === 'single' || m === 'double-rtl' || m === 'double-ltr';
        }

        isDoubleMode() {
            const m = this.getEff('mode');
            return m === 'double-rtl' || m === 'double-ltr';
        }

        isRtlMode() {
            return this.getEff('mode') === 'double-rtl';
        }

        _mountShadowShell() {
            // 移除可能残留的旧宿主
            const old = document.getElementById('mhg-ult-app-host');
            if (old) old.remove();

            this.host = document.createElement('div');
            this.host.id = 'mhg-ult-app-host';
            this.shadow = this.host.attachShadow({ mode: 'open' });

            const styleEl = document.createElement('style');
            styleEl.textContent = buildShadowCss();
            this.shadow.appendChild(styleEl);

            // 根应用容器
            this.appEl = el('div', { id: 'app', dataset: { mode: this.getEff('mode'), fit: this.getEff('fitMode') } });

            // 1. 双层流光毛玻璃舞台
            this.ambientA = el('div', { className: 'ambient-layer active', id: 'ambient-a' });
            this.ambientB = el('div', { className: 'ambient-layer', id: 'ambient-b' });
            this.ambientStage = el('div', { id: 'ambient-stage' },
                this.ambientA,
                this.ambientB,
                el('div', { id: 'ambient-vignette' })
            );

            // 2. 顶部极细进度线
            this.topProgressEl = el('div', { id: 'top-progress' });

            // 3. 主滚动视口
            this.viewportEl = el('div', { id: 'viewport', tabindex: '-1' });

            // 3a. 瀑布流舞台
            this.chaptersContainer = el('div', { id: 'chapters-container' });
            this.manualNavEl = el('div', { className: 'nav-btn-row', id: 'manual-nav' });
            this.infiniteHintEl = el('div', { id: 'infinite-hint' });
            this.bottomBarEl = el('div', { id: 'bottom-bar' }, this.manualNavEl, this.infiniteHintEl);
            this.verticalStageEl = el('div', { id: 'vertical-stage' }, this.chaptersContainer, this.bottomBarEl);

            // 3b. 单页/双页舞台
            this.pagedCanvasEl = el('div', { id: 'paged-canvas' });
            this.pagedStageEl = el('div', { id: 'paged-stage' }, this.pagedCanvasEl);

            this.viewportEl.appendChild(this.verticalStageEl);
            this.viewportEl.appendChild(this.pagedStageEl);

            // 4. 光学细节放大镜
            this.loupeBadgeEl = el('div', { id: 'loupe-badge', className: 'mono' }, `${Store.config.loupeZoom.toFixed(1)}x`);
            this.loupeEl = el('div', { id: 'loupe-lens' }, this.loupeBadgeEl);

            this.appEl.appendChild(this.ambientStage);
            this.appEl.appendChild(this.topProgressEl);
            this.appEl.appendChild(this.viewportEl);
            this.appEl.appendChild(this.loupeEl);
            this.shadow.appendChild(this.appEl);

            (document.body || document.documentElement).appendChild(this.host);

            // 绑定舞台交互事件
            this._bindStageInteractions();
        }

        _initObservers() {
            this.intersectingSet = new Set();
            this.pageObserver = new IntersectionObserver((entries) => {
                if (this.isPagedMode()) return;
                for (const entry of entries) {
                    const idx = Number(entry.target.dataset.globalIdx);
                    if (entry.isIntersecting) this.intersectingSet.add(idx);
                    else this.intersectingSet.delete(idx);
                }
                if (this.intersectingSet.size > 0) {
                    const vpRect = this.viewportEl.getBoundingClientRect();
                    const centerY = vpRect.top + vpRect.height * 0.45;
                    let bestIdx = this.activeGlobalIdx;
                    let bestDist = Infinity;
                    this.intersectingSet.forEach((idx) => {
                        const rec = this.pageRecords[idx];
                        if (!rec || !rec.wrapEl) return;
                        const rect = rec.wrapEl.getBoundingClientRect();
                        const mid = (rect.top + rect.bottom) * 0.5;
                        const dist = Math.abs(mid - centerY);
                        if (dist < bestDist) {
                            bestDist = dist;
                            bestIdx = idx;
                        }
                    });
                    if (bestIdx !== this.activeGlobalIdx) {
                        this._setActiveIndex(bestIdx);
                    }
                }
            }, {
                root: this.viewportEl,
                rootMargin: '-40% 0px -40% 0px',
                threshold: 0
            });
        }

        _initStatsHeartbeat() {
            this.statTickInterval = setInterval(() => {
                if (!Store.config.enabled || document.hidden) return;
                const now = Date.now();
                if (now - this.lastActiveTickTs < 65000) {
                    Store.recordStatTick(0, 15);
                }
            }, 15000);
        }

        markUserActivity() {
            this.lastActiveTickTs = Date.now();
        }

        _bindStageInteractions() {
            // 瀑布流无限续章监听
            this.viewportEl.addEventListener('scroll', () => {
                this.markUserActivity();
                if (!Store.config.enabled || this.isPagedMode() || !Store.config.infiniteNext) return;
                const distToBottom = this.viewportEl.scrollHeight - (this.viewportEl.clientHeight + this.viewportEl.scrollTop);
                if (distToBottom < Math.max(2200, this.viewportEl.clientHeight * 2.2)) {
                    this.fetchAndAppendNextChapter();
                }
            }, { passive: true });

            // 双击瀑布流空白/画布切换自动滚屏
            this.chaptersContainer.addEventListener('dblclick', (e) => {
                const path = e.composedPath();
                if (path.some(n => n && n.tagName && (n.tagName === 'BUTTON' || n.tagName === 'A'))) return;
                if (!this.isPagedMode()) this.toggleAutoPlay();
            });

            // 单页/双页点击热区翻页与拖拽平移
            this.pagedStageEl.addEventListener('mousedown', (e) => {
                if (!this.isPagedMode() || e.button !== 0) return;
                const path = e.composedPath();
                if (path.some(n => n && n.tagName && (n.tagName === 'BUTTON' || n.tagName === 'A'))) return;
                if (this.pagedZoom > 1.01) {
                    this.isPanning = true;
                    this.panMoved = false;
                    this.panStartX = e.clientX - this.panX;
                    this.panStartY = e.clientY - this.panY;
                    this.pagedStageEl.classList.add('panning');
                    e.preventDefault();
                }
            });

            window.addEventListener('mousemove', (e) => {
                this.lastPointerX = e.clientX;
                this.lastPointerY = e.clientY;
                if (this.isPanning) {
                    const nx = e.clientX - this.panStartX;
                    const ny = e.clientY - this.panStartY;
                    if (Math.abs(nx - this.panX) > 3 || Math.abs(ny - this.panY) > 3) this.panMoved = true;
                    this.panX = nx;
                    this.panY = ny;
                    this._applyPagedTransform();
                }
                if (this.isLoupeActive()) {
                    this._updateLoupeAt(e.clientX, e.clientY);
                }
            });

            window.addEventListener('mouseup', () => {
                if (this.isPanning) {
                    this.isPanning = false;
                    this.pagedStageEl.classList.remove('panning');
                }
            });

            this.pagedStageEl.addEventListener('click', (e) => {
                if (!this.isPagedMode() || !Store.config.clickZones) return;
                if (this.panMoved) { this.panMoved = false; return; }
                const path = e.composedPath();
                if (path.some(n => n && n.tagName && (n.tagName === 'BUTTON' || n.tagName === 'A'))) return;
                if (this.pagedZoom > 1.01) return;

                const rect = this.pagedStageEl.getBoundingClientRect();
                const ratioX = (e.clientX - rect.left) / Math.max(1, rect.width);
                if (ratioX < 0.32) {
                    // 左侧点击：RTL 模式是下一页，LTR/单页是上一页
                    if (this.isRtlMode()) this.stepForward();
                    else this.stepBackward();
                } else if (ratioX > 0.68) {
                    // 右侧点击：RTL 模式是上一页，LTR/单页是下一页
                    if (this.isRtlMode()) this.stepBackward();
                    else this.stepForward();
                }
            });

            this.pagedStageEl.addEventListener('dblclick', (e) => {
                if (!this.isPagedMode()) return;
                const path = e.composedPath();
                if (path.some(n => n && n.tagName && (n.tagName === 'BUTTON' || n.tagName === 'A'))) return;
                if (this.pagedZoom > 1.05) {
                    this.resetPagedZoom(true);
                } else {
                    this.setPagedZoom(2.0, e.clientX, e.clientY, true);
                }
            });

            // 滚轮交互：Alt+滚轮缩放 / 放大镜倍率调节 / 反向滚轮自动暂停自滚 / Paged 模式下滚轮翻页
            let wheelFlipLock = 0;
            this.viewportEl.addEventListener('wheel', (e) => {
                if (!Store.config.enabled) return;
                this.markUserActivity();

                // 1) 放大镜开启时，滚轮微调放大倍率
                if (this.isLoupeActive()) {
                    e.preventDefault();
                    const delta = e.deltaY < 0 ? 0.25 : -0.25;
                    const next = Number(clamp(Store.config.loupeZoom + delta, 1.8, 5.0).toFixed(2));
                    Store.config.loupeZoom = next;
                    Store.saveConfig();
                    this._updateLoupeAt(this.lastPointerX, this.lastPointerY);
                    return;
                }

                // 2) Alt + 滚轮缩放
                if (e.altKey) {
                    e.preventDefault();
                    if (this.isPagedMode()) {
                        const factor = e.deltaY < 0 ? 1.15 : (1 / 1.15);
                        this.setPagedZoom(this.pagedZoom * factor, e.clientX, e.clientY, true);
                    } else {
                        const curW = this.getEff('widthPercent');
                        this.setWidthPercent(curW + (e.deltaY < 0 ? 3 : -3), true);
                    }
                    return;
                }

                // 3) 瀑布流反向滚轮自动暂停自动滚屏
                if (!this.isPagedMode() && this.autoScrollRaf && Store.config.pauseScrollOnWheel && e.deltaY < -18) {
                    this.stopAutoPlay(false, t('toastWheelPauseScroll'));
                    return;
                }

                // 4) 单页/双页在 fit-height/contain 且未放大时，滚轮顺滑翻页（带防抖）
                if (this.isPagedMode() && this.pagedZoom <= 1.02) {
                    const fit = this.getEff('fitMode');
                    if (fit === 'height' || fit === 'contain') {
                        e.preventDefault();
                        const now = Date.now();
                        if (now - wheelFlipLock < 190) return;
                        if (Math.abs(e.deltaY) < 12) return;
                        wheelFlipLock = now;
                        if (e.deltaY > 0) this.stepForward();
                        else this.stepBackward();
                    }
                }
            }, { passive: false });
        }

        /* ----- 视觉滤镜与主题同步 ----- */
        computeImageFilter() {
            const parts = [];
            const sharpen = this.getEff('sharpenLevel');
            if (sharpen && sharpen !== 'off' && SHARPEN_FILTER_URI[sharpen]) {
                parts.push(SHARPEN_FILTER_URI[sharpen]);
            }

            const tone = this.getEff('tonePreset');
            let bMul = 1;
            let cMul = 1;
            let sMul = 1;
            let sepiaAdd = 0;

            if (tone === 'ink') { cMul *= 1.14; bMul *= 1.04; sMul *= 1.02; }
            else if (tone === 'paper') { sepiaAdd += 16; bMul *= 0.95; cMul *= 1.04; }
            else if (tone === 'sepia') { sepiaAdd += 32; bMul *= 0.91; cMul *= 1.05; }
            else if (tone === 'night') { bMul *= 0.78; cMul *= 1.08; }
            else if (tone === 'oled-invert') {
                parts.push('invert(0.92) hue-rotate(180deg)');
                cMul *= 1.08;
            }

            const finalB = Math.round(this.getEff('brightness') * bMul);
            const finalC = Math.round(this.getEff('contrast') * cMul);
            const finalS = Math.round(this.getEff('saturation') * sMul);
            const finalW = Math.min(80, Math.round(this.getEff('warmth') + sepiaAdd));

            if (finalB !== 100) parts.push(`brightness(${(finalB / 100).toFixed(2)})`);
            if (finalC !== 100) parts.push(`contrast(${(finalC / 100).toFixed(2)})`);
            if (finalS !== 100) parts.push(`saturate(${(finalS / 100).toFixed(2)})`);
            if (finalW > 0) parts.push(`sepia(${(finalW / 100).toFixed(2)})`);

            return parts.length ? parts.join(' ') : 'none';
        }

        applyVisualSettings() {
            const cfg = Store.config;
            const backdrop = BACKDROP_THEMES[cfg.backdropTheme] || BACKDROP_THEMES.obsidian;
            const accent = ACCENT_THEMES[cfg.accentTheme] || ACCENT_THEMES.emerald;

            this.host.setAttribute('data-light', backdrop.light ? 'true' : 'false');
            this.host.style.setProperty('--bg', backdrop.bg);
            this.host.style.setProperty('--accent', accent.hex);
            this.host.style.setProperty('--accent-soft', accent.soft);
            this.host.style.setProperty('--accent-glow', accent.glow);
            this.host.style.setProperty('--accent-fg', accent.fg);

            const mode = this.getEff('mode');
            const fit = this.getEff('fitMode');
            const width = this.getEff('widthPercent');
            const spreadFactor = this.getEff('spreadExpandFactor');
            const pageGap = this.getEff('pageGap');

            this.appEl.dataset.mode = mode;
            this.appEl.dataset.fit = fit;
            this.appEl.classList.toggle('ambient-on', Boolean(cfg.ambientGlow));
            this.appEl.classList.toggle('spread-expand-on', Boolean(this.getEff('spreadExpand')));
            this.appEl.classList.toggle('seamless-on', Boolean(this.getEff('seamless')));
            this.appEl.classList.toggle('gutter-shadow-on', Boolean(this.getEff('bookGutterShadow')));
            this.appEl.classList.toggle('minimap-on', Boolean(cfg.leftMinimap));
            this.appEl.classList.toggle('page-actions-on', Boolean(cfg.showPageActions));
            this.appEl.classList.toggle('zen-on', Boolean(cfg.zenMode));

            this.host.style.setProperty('--col-width', `${width}%`);
            this.host.style.setProperty('--spread-factor', String(spreadFactor));
            this.host.style.setProperty('--page-gap', `${pageGap}px`);
            this.host.style.setProperty('--img-filter', this.computeImageFilter());
            this.host.style.setProperty('--ambient-brightness', (cfg.ambientIntensity / 100).toFixed(2));

            if (document.documentElement.classList.contains('mhg-ult-active')) {
                document.documentElement.style.background = backdrop.bg;
            }
        }

        setAmbientImage(src) {
            if (!src || src === this.currentAmbientSrc) return;
            this.currentAmbientSrc = src;
            const incoming = this.ambientSlot === 'a' ? this.ambientB : this.ambientA;
            const outgoing = this.ambientSlot === 'a' ? this.ambientA : this.ambientB;
            incoming.style.backgroundImage = `url("${src}")`;
            requestAnimationFrame(() => {
                incoming.classList.add('active');
                outgoing.classList.remove('active');
            });
            this.ambientSlot = this.ambientSlot === 'a' ? 'b' : 'a';
        }

        /* ----- 四模式无缝热切换 ----- */
        setReadingMode(newMode, scopeBid = null) {
            if (!VALID_MODES.has(newMode)) return;
            const prevMode = this.getEff('mode');
            if (prevMode === newMode) return;

            const savedIdx = this.activeGlobalIdx;
            this.stopAutoPlay(true);
            this.resetPagedZoom(false);

            Store.setSetting('mode', newMode, scopeBid);
            this.applyVisualSettings();

            if (this.isPagedMode()) {
                this.recomputeSpreads(savedIdx);
                this.renderCurrentSpread();
            } else {
                // 回到瀑布流，精准滚动回当前阅读页
                requestAnimationFrame(() => {
                    this.jumpToGlobalIndex(savedIdx, false);
                });
            }

            this.pumpPreloadQueue();
            this.hooks.onStateChange();

            const labels = {
                vertical: t('modeLabelVertical'),
                single: t('modeLabelSingle'),
                'double-rtl': t('modeLabelDoubleRtl'),
                'double-ltr': t('modeLabelDoubleLtr')
            };
            this.hooks.onToast(t('toastModeSwitched', { mode: labels[newMode] || newMode }));
        }

        /* ----- 同帧视觉锚点缩放（瀑布流） & 光标锚点缩放（单/双页） ----- */
        setWidthPercent(newVal, notify = false, scopeBid = null) {
            const clamped = Math.round(clamp(newVal, 30, 100));
            const cur = this.getEff('widthPercent');
            if (clamped === cur && !notify) return;

            const vpRect = this.viewportEl.getBoundingClientRect();
            const anchorY = vpRect.top + vpRect.height * 0.4;
            const anchorRec = this.pageRecords[this.activeGlobalIdx];
            let relRatio = null;
            if (!this.isPagedMode() && anchorRec && anchorRec.wrapEl) {
                const rect = anchorRec.wrapEl.getBoundingClientRect();
                if (rect.height > 0) relRatio = (anchorY - rect.top) / rect.height;
            }

            Store.setSetting('widthPercent', clamped, scopeBid);
            this.applyVisualSettings();

            if (!this.isPagedMode() && anchorRec && relRatio !== null) {
                const newRect = anchorRec.wrapEl.getBoundingClientRect();
                const deltaY = (newRect.top + relRatio * newRect.height) - anchorY;
                if (Math.abs(deltaY) > 1) this.viewportEl.scrollTop += deltaY;
            }

            this.hooks.onStateChange();
            if (notify) this.hooks.onToast(t('toastWidthPercent', { n: clamped }), null, null, 1100);
        }

        setPagedZoom(newZoom, clientX = null, clientY = null, notify = false) {
            const clamped = Number(clamp(newZoom, 1.0, 4.0).toFixed(2));
            if (clamped <= 1.02) {
                this.resetPagedZoom(notify);
                return;
            }
            const oldZoom = this.pagedZoom;
            if (clientX !== null && clientY !== null) {
                const rect = this.pagedStageEl.getBoundingClientRect();
                const cx = rect.left + rect.width * 0.5;
                const cy = rect.top + rect.height * 0.5;
                const dx = clientX - cx - this.panX;
                const dy = clientY - cy - this.panY;
                const ratio = clamped / oldZoom;
                this.panX -= dx * (ratio - 1);
                this.panY -= dy * (ratio - 1);
            }
            this.pagedZoom = clamped;
            this._applyPagedTransform();
            if (notify) this.hooks.onToast(t('toastPagedZoom', { pct: Math.round(clamped * 100) }), null, null, 1100);
        }

        resetPagedZoom(notify = false) {
            this.pagedZoom = 1;
            this.panX = 0;
            this.panY = 0;
            this._applyPagedTransform();
            if (notify) this.hooks.onToast(t('toastZoomReset'), null, null, 1000);
        }

        _applyPagedTransform() {
            const zoomed = this.pagedZoom > 1.01;
            this.pagedStageEl.classList.toggle('zoomed', zoomed);
            if (!zoomed) {
                this.pagedCanvasEl.style.transform = '';
            } else {
                this.pagedCanvasEl.style.transform = `translate3d(${this.panX.toFixed(1)}px, ${this.panY.toFixed(1)}px, 0) scale(${this.pagedZoom})`;
            }
        }

        /* ----- 光学细节放大镜 (Hold Z / 开关) ----- */
        isLoupeActive() {
            return Store.config.enabled && (this.loupeKeyHeld || this.loupePinned);
        }

        setLoupeKeyHeld(held) {
            if (this.loupeKeyHeld === held) return;
            this.loupeKeyHeld = held;
            if (this.isLoupeActive()) {
                this._updateLoupeAt(this.lastPointerX, this.lastPointerY);
            } else {
                this.loupeEl.classList.remove('active');
            }
        }

        toggleLoupePinned() {
            this.loupePinned = !this.loupePinned;
            if (this.isLoupeActive()) {
                this._updateLoupeAt(this.lastPointerX, this.lastPointerY);
                this.hooks.onToast(t('toastLoupeOn'), null, null, 1800);
            } else {
                this.loupeEl.classList.remove('active');
                this.hooks.onToast(t('toastLoupeOff'), null, null, 1100);
            }
            this.hooks.onStateChange();
        }

        _updateLoupeAt(clientX, clientY) {
            if (clientX < 0 || clientY < 0) {
                this.loupeEl.classList.remove('active');
                return;
            }
            const hit = this.shadow.elementFromPoint(clientX, clientY);
            const img = hit && hit.tagName === 'IMG' && (hit.classList.contains('page-img') || hit.classList.contains('paged-img'))
                ? hit
                : null;
            if (!img || !img.src || !img.complete) {
                this.loupeEl.classList.remove('active');
                return;
            }
            const rect = img.getBoundingClientRect();
            if (rect.width < 10 || rect.height < 10) return;

            const zoom = Store.config.loupeZoom;
            const lensSize = 268;
            const half = lensSize / 2;
            const relX = clamp(clientX - rect.left, 0, rect.width);
            const relY = clamp(clientY - rect.top, 0, rect.height);

            const bgW = rect.width * zoom;
            const bgH = rect.height * zoom;
            const bgPosX = -(relX * zoom - half);
            const bgPosY = -(relY * zoom - half);

            this.loupeEl.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
            this.loupeEl.style.backgroundSize = `${bgW.toFixed(1)}px ${bgH.toFixed(1)}px`;
            this.loupeEl.style.backgroundPosition = `${bgPosX.toFixed(1)}px ${bgPosY.toFixed(1)}px`;
            this.loupeEl.style.transform = `translate3d(${(clientX - half).toFixed(1)}px, ${(clientY - half).toFixed(1)}px, 0)`;
            this.loupeBadgeEl.textContent = `${zoom.toFixed(1)}x`;
            this.loupeEl.classList.add('active');
        }

        /* ----- 章节挂载、状态更新与瀑布流 DOM 构建 ----- */
        appendChapter(cInfo, chapterUrl, isFirstChapter = false) {
            if (!cInfo || this.loadedChapterIds.has(cInfo.cid)) return;
            this.loadedChapterIds.add(cInfo.cid);
            this.lastAppendedChapter = cInfo;

            const chapterState = {
                bid: cInfo.bid,
                cid: cInfo.cid,
                bname: cInfo.bname,
                cname: cInfo.cname,
                path: cInfo.path,
                sl: Object.assign({}, cInfo.sl || {}),
                files: cInfo.files.slice(),
                prevId: cInfo.prevId,
                nextId: cInfo.nextId,
                chapterUrl: safeSameOriginUrl(chapterUrl) || `/comic/${cInfo.bid}/${cInfo.cid}.html`,
                lastRefreshTs: 0,
                refreshPromise: null
            };
            this.chaptersByCid.set(String(cInfo.cid), chapterState);

            const section = el('section', {
                className: 'chapter-section',
                dataset: { cid: cInfo.cid, cname: cInfo.cname, total: cInfo.files.length }
            });

            const divider = el('div', { className: 'chapter-divider' },
                el('span', { className: 'chapter-divider-title', text: `${cInfo.bname} · ${cInfo.cname}` }),
                el('div', { className: 'chapter-divider-right' },
                    el('span', { className: 'chapter-pill-meta mono', text: t('chapterPageCount', { n: cInfo.files.length }) })
                )
            );
            section.appendChild(divider);

            const list = el('div', { className: 'chapter-list' });
            section.appendChild(list);
            this.chaptersContainer.appendChild(section);

            const total = cInfo.files.length;
            for (let i = 0; i < total; i++) {
                const globalIdx = this.pageRecords.length;
                const wrap = el('div', {
                    className: 'page-wrap',
                    dataset: { globalIdx, cid: cInfo.cid, pageNum: i + 1 }
                });
                wrap.appendChild(this._buildPlaceholder(t('pageLoadingLabel', { cname: cInfo.cname, page: i + 1, total })));
                list.appendChild(wrap);

                const filePath = encodeImagePath(cInfo.path + cInfo.files[i]);
                const rec = {
                    globalIdx,
                    bid: cInfo.bid,
                    cid: String(cInfo.cid),
                    bname: cInfo.bname,
                    cname: cInfo.cname,
                    chapterState,
                    filename: cInfo.files[i],
                    filePath,
                    pageNum: i + 1,
                    totalPages: total,
                    sectionEl: section,
                    wrapEl: wrap,
                    dotEl: null,
                    status: 'idle', // idle | loading | loaded | error | evicted
                    loadedSrc: null,
                    isBlobUrl: false,
                    naturalWidth: 0,
                    naturalHeight: 0,
                    isSpread: false,
                    spreadOverride: null, // null | 'spread' | 'single'
                    rotation: 0,
                    buildUrl: (origin) => {
                        const qs = new URLSearchParams(chapterState.sl || {}).toString();
                        return `${origin}${filePath}${qs ? '?' + qs : ''}`;
                    }
                };

                this.pageRecords.push(rec);
                this.pageObserver.observe(wrap);
            }

            this.updateBottomNav(cInfo);
            this.recomputeSpreads(this.activeGlobalIdx);
            if (isFirstChapter) {
                this._setActiveIndex(0, true);
                if (this.isPagedMode()) this.renderCurrentSpread();
            } else {
                this.hooks.onToast(t('toastChapterAppended', { cname: cInfo.cname, total }));
                this.hooks.onStateChange();
            }
            this.pumpPreloadQueue();
        }

        _buildPlaceholder(labelText, isError = false, onRetry = null) {
            if (isError) {
                const btn = el('button', { className: 'retry-btn', type: 'button', text: t('btnReloadPage') });
                if (onRetry) btn.addEventListener('click', onRetry);
                return el('div', { className: 'page-placeholder' },
                    svgIcon('alertTriangle', 22),
                    el('span', { text: labelText }),
                    btn
                );
            }
            return el('div', { className: 'page-placeholder' },
                el('div', { className: 'spinner' }),
                el('span', { text: labelText })
            );
        }

        _buildPageOverlayControls(rec) {
            const frag = document.createDocumentFragment();

            // 左上标签（页码 + 跨页提示）
            const tagText = rec.isSpread
                ? t('pageTagSpread', { page: rec.pageNum })
                : t('pageTagNormal', { page: rec.pageNum, total: rec.totalPages });
            frag.appendChild(el('div', { className: 'page-tag-badge mono', text: tagText }));

            // 右上轻量快捷动作栏
            const isBm = Boolean(Store.findBookmark(rec.bid, rec.cid, rec.pageNum));
            const bmBtn = el('button', {
                className: `mini-act-btn${isBm ? ' gold' : ''}`,
                type: 'button',
                title: isBm ? t('tipRemoveBookmark') : t('tipAddBookmark'),
                onClick: (e) => {
                    e.stopPropagation();
                    this.toggleBookmarkForRecord(rec);
                }
            }, svgIcon('bookmark', 14, 2, isBm));

            const rotBtn = el('button', {
                className: 'mini-act-btn',
                type: 'button',
                title: t('tipRotate90'),
                onClick: (e) => {
                    e.stopPropagation();
                    this.rotateRecord(rec, 90);
                }
            }, svgIcon('rotateCw', 14));

            const spreadBtn = el('button', {
                className: `mini-act-btn${rec.isSpread ? ' active' : ''}`,
                type: 'button',
                title: t('tipToggleSpread'),
                onClick: (e) => {
                    e.stopPropagation();
                    this.toggleRecordSpreadOverride(rec);
                }
            }, svgIcon('columns', 14));

            const saveBtn = el('button', {
                className: 'mini-act-btn',
                type: 'button',
                title: t('tipSaveOriginalPage'),
                onClick: (e) => {
                    e.stopPropagation();
                    this.downloadSinglePage(rec);
                }
            }, svgIcon('download', 14));

            const reloadBtn = el('button', {
                className: 'mini-act-btn',
                type: 'button',
                title: t('tipReloadSwitchCdn'),
                onClick: (e) => {
                    e.stopPropagation();
                    this.retrySingleRecord(rec, true);
                }
            }, svgIcon('refresh', 14));

            frag.appendChild(el('div', { className: 'page-hover-bar' }, bmBtn, rotBtn, spreadBtn, saveBtn, reloadBtn));
            return frag;
        }

        refreshLocalizedDom() {
            this.chaptersContainer.querySelectorAll('.chapter-section').forEach((sec) => {
                const metaEl = sec.querySelector('.chapter-pill-meta');
                if (metaEl && sec.dataset.total) {
                    metaEl.textContent = t('chapterPageCount', { n: sec.dataset.total });
                }
            });
            for (const rec of this.pageRecords) {
                if (!rec.wrapEl) continue;
                if (rec.status === 'loaded') {
                    rec.wrapEl.querySelectorAll('.page-tag-badge, .page-hover-bar').forEach(n => n.remove());
                    rec.wrapEl.appendChild(this._buildPageOverlayControls(rec));
                } else if (rec.status === 'error') {
                    clearNode(rec.wrapEl);
                    rec.wrapEl.appendChild(this._buildPlaceholder(
                        t('pageLoadFailedAllNodes', { page: rec.pageNum }),
                        true,
                        () => this.retrySingleRecord(rec, true)
                    ));
                } else if (rec.status === 'idle' || rec.status === 'loading') {
                    clearNode(rec.wrapEl);
                    rec.wrapEl.appendChild(this._buildPlaceholder(
                        t('pageLoadingLabel', { cname: rec.cname, page: rec.pageNum, total: rec.totalPages })
                    ));
                }
            }
            if (this.isPagedMode()) {
                this.renderCurrentSpread();
            }
            if (this.lastAppendedChapter) {
                this.updateBottomNav(this.lastAppendedChapter);
            }
        }

        _mountLoadedImageIntoVerticalWrap(rec) {
            if (!rec.wrapEl || !rec.loadedSrc) return;
            const img = document.createElement('img');
            img.className = 'page-img';
            img.decoding = 'async';
            img.alt = `${rec.cname} P${rec.pageNum}`;
            img.src = rec.loadedSrc;

            clearNode(rec.wrapEl);
            const rot = ((rec.rotation || 0) % 360 + 360) % 360;
            if ((rot === 90 || rot === 270) && rec.naturalWidth > 0 && rec.naturalHeight > 0) {
                rec.wrapEl.style.aspectRatio = `${rec.naturalHeight} / ${rec.naturalWidth}`;
                img.style.width = `${((rec.naturalWidth / rec.naturalHeight) * 100).toFixed(4)}%`;
                img.style.transform = `rotate(${rot}deg)`;
            } else {
                rec.wrapEl.style.aspectRatio = '';
                img.style.width = '';
                if (rot !== 0) img.style.transform = `rotate(${rot}deg)`;
            }
            rec.wrapEl.classList.remove('evicted');
            rec.wrapEl.classList.add('loaded');
            rec.wrapEl.classList.toggle('is-spread', rec.isSpread);
            rec.wrapEl.dataset.rot = String(rot);
            rec.wrapEl.appendChild(img);
            rec.wrapEl.appendChild(this._buildPageOverlayControls(rec));
        }

        rotateRecord(rec, deltaDeg = 90) {
            if (!rec) return;
            rec.rotation = ((rec.rotation || 0) + deltaDeg + 360) % 360;
            rec.isSpread = isRecordWideSpread(rec, this.getEff('spreadRatio'));
            if (rec.status === 'loaded') {
                this._mountLoadedImageIntoVerticalWrap(rec);
            }
            if (this.isPagedMode()) {
                this.recomputeSpreads(this.activeGlobalIdx);
                this.renderCurrentSpread();
            }
            this.hooks.onToast(t('toastPageRotated', { page: rec.pageNum, deg: rec.rotation }), null, null, 1100);
        }

        toggleRecordSpreadOverride(rec) {
            if (!rec) return;
            const currentlyWide = isRecordWideSpread(rec, this.getEff('spreadRatio'));
            rec.spreadOverride = currentlyWide ? 'single' : 'spread';
            rec.isSpread = !currentlyWide;
            if (rec.wrapEl) {
                rec.wrapEl.classList.toggle('is-spread', rec.isSpread);
                if (rec.status === 'loaded') this._mountLoadedImageIntoVerticalWrap(rec);
            }
            if (this.isPagedMode()) {
                this.recomputeSpreads(this.activeGlobalIdx);
                this.renderCurrentSpread();
            }
            this.hooks.onToast(
                rec.isSpread ? t('toastLockedSpread', { page: rec.pageNum }) : t('toastLockedSingle', { page: rec.pageNum }),
                null,
                null,
                1400
            );
        }

        toggleBookmarkForRecord(rec) {
            if (!rec) return;
            const res = Store.togglePageBookmark({
                bid: rec.bid,
                bname: rec.bname,
                cid: rec.cid,
                cname: rec.cname,
                url: rec.chapterState.chapterUrl,
                page: rec.pageNum,
                totalPages: rec.totalPages
            });
            if (rec.status === 'loaded') this._mountLoadedImageIntoVerticalWrap(rec);
            if (this.isPagedMode()) this.renderCurrentSpread();
            this.hooks.onMinimapUpdate();
            this.hooks.onStateChange();
            this.hooks.onToast(
                res.added
                    ? t('toastBookmarkAdded', { cname: rec.cname, page: rec.pageNum })
                    : t('toastBookmarkRemoved', { page: rec.pageNum }),
                null,
                null,
                1600
            );
        }

        /* ----- 双页/单页配对与舞台渲染 ----- */
        recomputeSpreads(preserveGlobalIdx = this.activeGlobalIdx) {
            const coverOffset = Boolean(this.getEff('coverOffset'));
            const spreadRatio = Number(this.getEff('spreadRatio')) || 1.12;
            if (this.getEff('mode') === 'single') {
                this.spreads = this.pageRecords.map(r => ({
                    pages: [r],
                    isCover: false,
                    isWide: isRecordWideSpread(r, spreadRatio),
                    cid: r.cid
                }));
            } else {
                this.spreads = computeSpreadsForAllRecords(this.pageRecords, coverOffset, spreadRatio);
            }
            const found = this.spreads.findIndex(sp => sp.pages.some(p => p.globalIdx === preserveGlobalIdx));
            this.activeSpreadIdx = found >= 0 ? found : 0;
        }

        renderCurrentSpread() {
            if (!this.isPagedMode()) return;
            clearNode(this.pagedCanvasEl);
            const sp = this.spreads[this.activeSpreadIdx];
            if (!sp) return;

            const isPair = sp.pages.length === 2;
            const orderedPages = (isPair && this.isRtlMode())
                ? [sp.pages[1], sp.pages[0]] // 日漫右开：页码较大的在左侧，较小的在右侧
                : sp.pages.slice();

            const spreadEl = el('div', { className: `paged-spread${isPair ? ' is-pair' : ''}` });

            for (const rec of orderedPages) {
                const slot = el('div', { className: 'paged-slot' });
                if (rec.status === 'loaded' && rec.loadedSrc) {
                    const img = document.createElement('img');
                    img.className = 'paged-img';
                    img.decoding = 'async';
                    img.alt = `${rec.cname} P${rec.pageNum}`;
                    img.src = rec.loadedSrc;
                    const rot = ((rec.rotation || 0) % 360 + 360) % 360;
                    if (rot !== 0) {
                        slot.classList.add('is-rotated');
                        img.style.transform = `rotate(${rot}deg)`;
                    }
                    slot.appendChild(img);
                    slot.appendChild(this._buildPageOverlayControls(rec));
                } else if (rec.status === 'error') {
                    slot.appendChild(this._buildPlaceholder(t('pageLoadFailedShort', { page: rec.pageNum }), true, () => this.retrySingleRecord(rec, true)));
                } else {
                    slot.appendChild(this._buildPlaceholder(t('pageLoadingSpread', { cname: rec.cname, page: rec.pageNum })));
                    if (rec.status === 'idle' || rec.status === 'evicted') {
                        this.pumpPreloadQueue();
                    }
                }
                spreadEl.appendChild(slot);
            }

            this.pagedCanvasEl.appendChild(spreadEl);
            this._applyPagedTransform();
            this.viewportEl.scrollTop = 0;

            // 更新流光背景
            const lead = sp.pages.find(p => p.loadedSrc);
            if (lead) this.setAmbientImage(lead.loadedSrc);
        }

        goToSpread(spreadIdx) {
            if (!this.isPagedMode()) return;
            if (spreadIdx < 0) {
                const curRec = this.pageRecords[this.activeGlobalIdx];
                if (curRec && curRec.chapterState.prevId > 0) {
                    this.hooks.onToast(t('toastFirstPageOfChapter'), t('actPrevChapter'), () => {
                        this.navigateToChapter(`/comic/${curRec.bid}/${curRec.chapterState.prevId}.html`);
                    }, 3200);
                } else {
                    this.hooks.onToast(t('toastAlreadyFirstPage'), null, null, 1200);
                }
                return;
            }
            if (spreadIdx >= this.spreads.length) {
                if (Store.config.infiniteNext && this.lastAppendedChapter && this.lastAppendedChapter.nextId > 0) {
                    this.hooks.onToast(t('toastLoadingNextChapter'), null, null, 1800);
                    this.fetchAndAppendNextChapter().then((appended) => {
                        if (appended && spreadIdx < this.spreads.length) {
                            this.goToSpread(spreadIdx);
                        }
                    });
                } else if (this.lastAppendedChapter && this.lastAppendedChapter.nextId > 0) {
                    this.hooks.onToast(t('toastLastPageOfChapter'), t('actNextChapterArrow'), () => {
                        this.navigateToChapter(`/comic/${this.lastAppendedChapter.bid}/${this.lastAppendedChapter.nextId}.html`);
                    }, 3600);
                } else {
                    this.stopAutoPlay(true);
                    this.hooks.onToast(t('toastReachedLatestEnd'), null, null, 1800);
                }
                return;
            }

            this.resetPagedZoom(false);
            this.activeSpreadIdx = spreadIdx;
            const sp = this.spreads[spreadIdx];
            if (sp && sp.pages[0]) {
                this._setActiveIndex(sp.pages[0].globalIdx);
            }
            this.renderCurrentSpread();

            // 临近末尾提前预取下一话
            if (Store.config.infiniteNext && spreadIdx >= this.spreads.length - 3) {
                this.fetchAndAppendNextChapter();
            }
        }

        stepForward() {
            this.markUserActivity();
            if (this.isPagedMode()) {
                this.goToSpread(this.activeSpreadIdx + 1);
            } else {
                this.jumpToGlobalIndex(this.activeGlobalIdx + 1, true);
            }
        }

        stepBackward() {
            this.markUserActivity();
            if (this.isPagedMode()) {
                this.goToSpread(this.activeSpreadIdx - 1);
            } else {
                this.jumpToGlobalIndex(this.activeGlobalIdx - 1, true);
            }
        }

        jumpToGlobalIndex(idx, smooth = true) {
            if (!this.pageRecords.length) return;
            const clamped = clamp(Math.round(idx), 0, this.pageRecords.length - 1);
            this._setActiveIndex(clamped);

            if (this.isPagedMode()) {
                const spIdx = this.spreads.findIndex(sp => sp.pages.some(p => p.globalIdx === clamped));
                if (spIdx >= 0) {
                    this.activeSpreadIdx = spIdx;
                    this.resetPagedZoom(false);
                    this.renderCurrentSpread();
                }
            } else {
                const rec = this.pageRecords[clamped];
                if (rec && rec.wrapEl) {
                    rec.wrapEl.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
                }
            }
        }

        jumpToCurrentChapterPage(pageNum, smooth = true) {
            const cur = this.pageRecords[this.activeGlobalIdx];
            if (!cur) return;
            const target = this.pageRecords.find(r => r.cid === cur.cid && r.pageNum === Number(pageNum));
            if (target) this.jumpToGlobalIndex(target.globalIdx, smooth);
        }

        _setActiveIndex(newIdx, force = false) {
            const clamped = clamp(newIdx, 0, Math.max(0, this.pageRecords.length - 1));
            if (!force && clamped === this.activeGlobalIdx && this.pageRecords.length > 0) return;
            this.activeGlobalIdx = clamped;

            const cur = this.pageRecords[clamped];
            if (!cur) return;

            this.currentBid = cur.bid;

            // 阅读统计去重计数
            const pageKey = `${cur.cid}:${cur.pageNum}`;
            if (!this.seenPageKeys.has(pageKey)) {
                this.seenPageKeys.add(pageKey);
                Store.recordStatTick(1, 0);
            }

            // 顶部极细进度条
            const pct = Math.round((cur.pageNum / Math.max(1, cur.totalPages)) * 100);
            this.topProgressEl.style.width = `${pct}%`;

            // 流光背景同步
            if (cur.loadedSrc) this.setAmbientImage(cur.loadedSrc);

            // 地址栏与标题同步
            if (cur.chapterState.chapterUrl && location.pathname !== cur.chapterState.chapterUrl) {
                try { history.replaceState({ mhgUltCid: cur.cid }, '', cur.chapterState.chapterUrl); } catch (_) {}
            }
            const nextTitle = `${cur.bname} - ${cur.cname} (${cur.pageNum}/${cur.totalPages})`;
            if (document.title !== nextTitle) document.title = nextTitle;

            // 防抖持久化阅读进度
            clearTimeout(this.progressSaveTimer);
            this.progressSaveTimer = setTimeout(() => {
                const cat = this.catalogCache.get(cur.bid);
                Store.recordProgress({
                    bid: cur.bid,
                    bname: cur.bname,
                    cid: cur.cid,
                    cname: cur.cname,
                    url: cur.chapterState.chapterUrl,
                    page: cur.pageNum,
                    totalPages: cur.totalPages,
                    cover: cat ? cat.cover : ''
                });
            }, 350);

            this.pumpPreloadQueue();
            this._scheduleMemoryReclaim();
            this.hooks.onMinimapUpdate();
            this.hooks.onStateChange();
        }

        /* ----- 滑动窗口防风控预加载 + Token 过期自动续期 + 远距内存回收 ----- */
        _pickNextPreloadRecord() {
            const total = this.pageRecords.length;
            if (!total) return null;

            const ahead = Store.config.preloadAhead;
            const order = [];

            // P0: 当前页（以及双页模式下同跨页搭档）
            order.push(this.activeGlobalIdx);
            if (this.isDoubleMode()) {
                const sp = this.spreads[this.activeSpreadIdx];
                if (sp) sp.pages.forEach(p => { if (!order.includes(p.globalIdx)) order.push(p.globalIdx); });
            }

            // P1: 前方高优窗口
            for (let d = 1; d <= ahead; d++) {
                const idx = this.activeGlobalIdx + d;
                if (idx < total) order.push(idx);
            }
            // P2: 后方 2 页回看缓存
            for (let d = 1; d <= 2; d++) {
                const idx = this.activeGlobalIdx - d;
                if (idx >= 0) order.push(idx);
            }
            // P3: 适度远景预热（最多 +8 页，杜绝拉爆 CDN）
            for (let d = ahead + 1; d <= ahead + 8; d++) {
                const idx = this.activeGlobalIdx + d;
                if (idx < total) order.push(idx);
            }

            for (const idx of order) {
                const r = this.pageRecords[idx];
                if (r && (r.status === 'idle' || r.status === 'evicted')) return r;
            }
            return null;
        }

        pumpPreloadQueue() {
            const maxConc = Store.config.concurrency;
            const myEpoch = this.stageEpoch;
            while (this.activeWorkers < maxConc) {
                const rec = this._pickNextPreloadRecord();
                if (!rec) break;
                rec.status = 'loading';
                this.hooks.onMinimapUpdate();
                this.activeWorkers++;
                this._loadRecordWithSmartRouting(rec, 0, myEpoch).finally(() => {
                    if (myEpoch !== this.stageEpoch) return;
                    this.activeWorkers = Math.max(0, this.activeWorkers - 1);
                    this.hooks.onTelemetryChange();
                    this.pumpPreloadQueue();
                });
            }
        }

        async refreshChapterToken(chapterState, force = false) {
            if (!chapterState || !chapterState.chapterUrl) return false;
            const now = Date.now();
            if (!force && now - chapterState.lastRefreshTs < 20000) return false;
            if (chapterState.refreshPromise) return chapterState.refreshPromise;

            chapterState.lastRefreshTs = now;
            chapterState.refreshPromise = (async () => {
                try {
                    const resp = await fetch(chapterState.chapterUrl, { credentials: 'same-origin' });
                    if (!resp.ok) return false;
                    const html = await resp.text();
                    const doc = new DOMParser().parseFromString(html, 'text/html');
                    const fresh = extractChapterData(doc);
                    if (fresh && fresh.sl && Object.keys(fresh.sl).length > 0) {
                        chapterState.sl = Object.assign({}, fresh.sl);
                        return true;
                    }
                } catch (e) {
                    console.warn('[Manhuagui Reader] Chapter token renewal failed:', e);
                } finally {
                    chapterState.refreshPromise = null;
                }
                return false;
            })();
            return chapterState.refreshPromise;
        }

        async _loadRecordWithSmartRouting(rec, attemptIdx, epoch = this.stageEpoch) {
            if (epoch !== this.stageEpoch) return;
            const ch = rec.chapterState;
            // 检测签名时间戳 sl.e 是否即将过期，提前静默续期
            const expSec = Number(ch.sl && ch.sl.e);
            if (expSec > 1000000000 && (Date.now() / 1000) > (expSec - 45)) {
                await this.refreshChapterToken(ch, false);
                if (epoch !== this.stageEpoch) return;
            }

            const totalCdnCount = this.cdnRouter.nodes.length;
            const maxImgAttempts = totalCdnCount * 2;
            const origin = this.cdnRouter.pickOrigin(attemptIdx, Store.config.cdnMode);
            const targetUrl = rec.buildUrl(origin);
            const startTs = performance.now();

            return new Promise((resolve) => {
                if (epoch !== this.stageEpoch) { resolve(); return; }
                const img = new Image();
                img.decoding = 'async';

                let settled = false;
                const finishSuccess = (finalSrc, isBlob = false, natW = 0, natH = 0) => {
                    if (settled) return;
                    settled = true;
                    if (epoch !== this.stageEpoch) {
                        if (isBlob && finalSrc) {
                            try { URL.revokeObjectURL(finalSrc); } catch (_) {}
                            this.blobUrls.delete(finalSrc);
                        }
                        resolve();
                        return;
                    }
                    this.cdnRouter.reportSuccess(origin, performance.now() - startTs);

                    rec.naturalWidth = natW || img.naturalWidth || rec.naturalWidth;
                    rec.naturalHeight = natH || img.naturalHeight || rec.naturalHeight;
                    const prevWide = rec.isSpread;
                    rec.isSpread = isRecordWideSpread(rec, this.getEff('spreadRatio'));
                    rec.loadedSrc = finalSrc;
                    rec.isBlobUrl = isBlob;
                    rec.status = 'loaded';

                    this._mountLoadedImageIntoVerticalWrap(rec);

                    if (this.isPagedMode()) {
                        if (prevWide !== rec.isSpread) {
                            this.recomputeSpreads(this.activeGlobalIdx);
                        }
                        const curSpread = this.spreads[this.activeSpreadIdx];
                        if (curSpread && curSpread.pages.some(p => p.globalIdx === rec.globalIdx)) {
                            this.renderCurrentSpread();
                        }
                    }

                    if (rec.globalIdx === this.activeGlobalIdx || (!this.currentAmbientSrc && rec.globalIdx === 0)) {
                        this.setAmbientImage(finalSrc);
                    }

                    this.hooks.onMinimapUpdate();
                    this.hooks.onStateChange();
                    resolve();
                };

                const handleFailure = async () => {
                    if (settled) return;
                    settled = true;
                    if (epoch !== this.stageEpoch) { resolve(); return; }
                    this.cdnRouter.reportFailure(origin);

                    // 在首轮所有节点都失败后，自动尝试刷新本话防盗链签名一次
                    if (attemptIdx === totalCdnCount - 1) {
                        const refreshed = await this.refreshChapterToken(ch, false);
                        if (epoch !== this.stageEpoch) { resolve(); return; }
                        if (refreshed) {
                            this.hooks.onToast(t('toastTokenAutoRenewed', { cname: ch.cname }), null, null, 2000);
                        }
                    }

                    if (attemptIdx + 1 < maxImgAttempts) {
                        setTimeout(() => {
                            if (epoch !== this.stageEpoch) { resolve(); return; }
                            this._loadRecordWithSmartRouting(rec, attemptIdx + 1, epoch).then(resolve);
                        }, 240 + attemptIdx * 130);
                        return;
                    }

                    // 最终兜底：尝试通过 GM_xmlhttpRequest 显式携带 Referer 拉取 Blob（免疫浏览器隐私插件剥离 Referer）
                    if (hasGMXhr) {
                        try {
                            const fallbackOrigin = this.cdnRouter.pickOrigin(0, Store.config.cdnMode);
                            const { buffer, contentType } = await fetchBinaryWithReferer(rec.buildUrl(fallbackOrigin), 12000);
                            if (epoch !== this.stageEpoch) { resolve(); return; }
                            const blob = new Blob([buffer], { type: contentType });
                            const objUrl = URL.createObjectURL(blob);
                            this.blobUrls.add(objUrl);
                            const probe = new Image();
                            probe.onload = () => {
                                settled = false;
                                finishSuccess(objUrl, true, probe.naturalWidth, probe.naturalHeight);
                            };
                            probe.onerror = () => {
                                URL.revokeObjectURL(objUrl);
                                this.blobUrls.delete(objUrl);
                                if (epoch === this.stageEpoch) this._markRecordError(rec);
                                resolve();
                            };
                            probe.src = objUrl;
                            return;
                        } catch (_) {
                            // 兜底也失败，标记错误态
                        }
                    }

                    if (epoch === this.stageEpoch) this._markRecordError(rec);
                    resolve();
                };

                img.onload = () => {
                    if (typeof img.decode === 'function') {
                        img.decode()
                            .then(() => finishSuccess(targetUrl, false, img.naturalWidth, img.naturalHeight))
                            .catch(() => finishSuccess(targetUrl, false, img.naturalWidth, img.naturalHeight));
                    } else {
                        finishSuccess(targetUrl, false, img.naturalWidth, img.naturalHeight);
                    }
                };
                img.onerror = handleFailure;
                img.src = targetUrl;
            });
        }

        _markRecordError(rec) {
            rec.status = 'error';
            clearNode(rec.wrapEl);
            rec.wrapEl.appendChild(this._buildPlaceholder(
                t('pageLoadFailedAllNodes', { page: rec.pageNum }),
                true,
                () => this.retrySingleRecord(rec, true)
            ));
            if (this.isPagedMode()) {
                const sp = this.spreads[this.activeSpreadIdx];
                if (sp && sp.pages.some(p => p.globalIdx === rec.globalIdx)) {
                    this.renderCurrentSpread();
                }
            }
            this.hooks.onMinimapUpdate();
            this.hooks.onStateChange();
        }

        retrySingleRecord(rec, rotateCdn = false) {
            if (!rec || rec.status === 'loading') return;
            if (rec.isBlobUrl && rec.loadedSrc) {
                try { URL.revokeObjectURL(rec.loadedSrc); } catch (_) {}
                this.blobUrls.delete(rec.loadedSrc);
                rec.loadedSrc = null;
                rec.isBlobUrl = false;
            }
            const myEpoch = this.stageEpoch;
            rec.status = 'loading';
            clearNode(rec.wrapEl);
            rec.wrapEl.classList.remove('loaded');
            rec.wrapEl.appendChild(this._buildPlaceholder(t('pageRetrying', { page: rec.pageNum })));
            if (this.isPagedMode()) this.renderCurrentSpread();
            this.hooks.onMinimapUpdate();
            this.hooks.onStateChange();
            const startAttempt = rotateCdn ? 1 : 0;
            this._loadRecordWithSmartRouting(rec, startAttempt, myEpoch).finally(() => {
                if (myEpoch === this.stageEpoch) this.hooks.onTelemetryChange();
            });
        }

        retryAllFailed() {
            const failed = this.pageRecords.filter(r => r.status === 'error');
            if (!failed.length) {
                this.hooks.onToast(t('toastNoFailedPages'));
                return;
            }
            failed.forEach(r => this.retrySingleRecord(r, true));
            this.hooks.onToast(t('toastRetryingFailed', { n: failed.length }));
        }

        _scheduleMemoryReclaim() {
            if (!Store.config.memoryReclaim || this.pageRecords.length < MEMORY_EVICT_THRESHOLD) return;
            clearTimeout(this.evictTimer);
            const myEpoch = this.stageEpoch;
            this.evictTimer = setTimeout(() => {
                if (myEpoch !== this.stageEpoch) return;
                let evictedCount = 0;
                for (const rec of this.pageRecords) {
                    if (rec.status !== 'loaded') continue;
                    if (Math.abs(rec.globalIdx - this.activeGlobalIdx) <= MEMORY_EVICT_DISTANCE) continue;
                    if (rec.naturalWidth > 0 && rec.naturalHeight > 0 && rec.wrapEl) {
                        const rot = ((rec.rotation || 0) % 360 + 360) % 360;
                        const w = (rot === 90 || rot === 270) ? rec.naturalHeight : rec.naturalWidth;
                        const h = (rot === 90 || rot === 270) ? rec.naturalWidth : rec.naturalHeight;
                        rec.wrapEl.style.aspectRatio = `${w} / ${h}`;
                        clearNode(rec.wrapEl);
                        rec.wrapEl.classList.remove('loaded');
                        rec.wrapEl.classList.add('evicted');
                        if (rec.isBlobUrl && rec.loadedSrc) {
                            URL.revokeObjectURL(rec.loadedSrc);
                            this.blobUrls.delete(rec.loadedSrc);
                            rec.loadedSrc = null;
                            rec.isBlobUrl = false;
                        }
                        rec.status = 'evicted';
                        evictedCount++;
                    }
                }
                if (evictedCount > 0) this.hooks.onTelemetryChange();
            }, 900);
        }

        /* ----- 无限续章 & 零刷新 SPA 跳章 & 目录拉取 ----- */
        async fetchAndAppendNextChapter() {
            if (this.isFetchingNextChapter || !this.lastAppendedChapter || !(this.lastAppendedChapter.nextId > 0)) {
                return false;
            }
            const nextCid = this.lastAppendedChapter.nextId;
            if (this.loadedChapterIds.has(nextCid)) return true;

            const myEpoch = this.stageEpoch;
            this.isFetchingNextChapter = true;
            const nextUrl = `/comic/${this.lastAppendedChapter.bid}/${nextCid}.html`;
            this.infiniteHintEl.textContent = t('hintPreloadingNext');

            try {
                const resp = await fetch(nextUrl, { credentials: 'same-origin' });
                if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
                const html = await resp.text();
                if (myEpoch !== this.stageEpoch) return false;
                const doc = new DOMParser().parseFromString(html, 'text/html');
                const nextData = extractChapterData(doc);
                if (nextData && nextData.files.length > 0) {
                    this.appendChapter(nextData, nextUrl, false);
                    return true;
                }
                this.infiniteHintEl.textContent = t('hintNextParseLimited');
                return false;
            } catch (e) {
                console.warn('[Manhuagui Reader] Seamless next chapter fetch failed:', e);
                if (myEpoch === this.stageEpoch) {
                    this.infiniteHintEl.textContent = t('hintNextNetError');
                }
                return false;
            } finally {
                if (myEpoch === this.stageEpoch) this.isFetchingNextChapter = false;
            }
        }

        async navigateToChapter(rawUrl, targetPage = 1, pushHistory = true) {
            const safeUrl = safeSameOriginUrl(rawUrl);
            if (!safeUrl) return;

            // 如果目标章节已在当前画布中，直接丝滑直达
            const cidMatch = safeUrl.match(/\/comic\/\d+\/(\d+)\.html/i);
            if (cidMatch) {
                const existing = this.pageRecords.find(r => r.cid === cidMatch[1] && r.pageNum === Math.max(1, Number(targetPage) || 1));
                if (existing) {
                    this.jumpToGlobalIndex(existing.globalIdx, false);
                    this.hooks.onToast(t('toastJumpedTo', { cname: existing.cname, page: existing.pageNum }));
                    return;
                }
            }

            if (!Store.config.spaNavigation) {
                location.href = safeUrl;
                return;
            }

            this.hooks.onToast(t('toastSpaLoadingChapter'), null, null, 2000);
            try {
                const resp = await fetch(safeUrl, { credentials: 'same-origin' });
                if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
                const html = await resp.text();
                const doc = new DOMParser().parseFromString(html, 'text/html');
                const nextData = extractChapterData(doc);
                if (!nextData || !nextData.files.length) {
                    location.href = safeUrl;
                    return;
                }
                this._resetStageForNewChapter(nextData, safeUrl, targetPage, pushHistory);
            } catch (e) {
                console.warn('[Manhuagui Reader] SPA chapter navigation failed, falling back to full navigation:', e);
                location.href = safeUrl;
            }
        }

        _resetStageForNewChapter(chapterData, chapterUrl, targetPage = 1, pushHistory = true) {
            this.stageEpoch++;
            this.activeWorkers = 0;
            this.isFetchingNextChapter = false;
            clearTimeout(this.evictTimer);
            this.stopAutoPlay(true);
            this.resetPagedZoom(false);
            this.pageObserver.disconnect();
            this.intersectingSet.clear();

            for (const url of this.blobUrls) {
                try { URL.revokeObjectURL(url); } catch (_) {}
            }
            this.blobUrls.clear();

            this.chaptersByCid.clear();
            this.loadedChapterIds.clear();
            this.pageRecords = [];
            this.spreads = [];
            this.activeGlobalIdx = 0;
            this.activeSpreadIdx = 0;
            this.lastAppendedChapter = null;
            this.currentAmbientSrc = '';
            clearNode(this.chaptersContainer);
            clearNode(this.pagedCanvasEl);

            this.currentBid = chapterData.bid;
            this.applyVisualSettings();
            if (pushHistory) {
                try { history.pushState({ mhgUltCid: chapterData.cid }, '', chapterUrl); } catch (_) {}
            }

            this.appendChapter(chapterData, chapterUrl, true);
            this.viewportEl.scrollTop = 0;

            const savedPage = targetPage > 1
                ? targetPage
                : Store.getSavedChapterPage(chapterData.bid, chapterData.cid);

            if (targetPage > 1 && targetPage <= chapterData.files.length) {
                requestAnimationFrame(() => this.jumpToGlobalIndex(targetPage - 1, false));
            } else if (savedPage > 1 && savedPage <= chapterData.files.length) {
                setTimeout(() => {
                    this.hooks.onToast(
                        t('toastResumePage', { page: savedPage }),
                        t('actResumeReading'),
                        () => this.jumpToGlobalIndex(savedPage - 1, false),
                        6000
                    );
                }, 400);
            }
        }

        async fetchCatalog(bid = this.currentBid, forceRefresh = false) {
            const numBid = Number(bid);
            if (!numBid) return null;
            if (!forceRefresh && this.catalogCache.has(numBid)) {
                return this.catalogCache.get(numBid);
            }
            try {
                const resp = await fetch(`/comic/${numBid}/`, { credentials: 'same-origin' });
                if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
                const html = await resp.text();
                const parsed = parseCatalogHtml(html, numBid);
                this.catalogCache.set(numBid, parsed);
                // 同步封面图到本地历史库
                if (parsed.cover && Store.history[String(numBid)]) {
                    Store.history[String(numBid)].cover = parsed.cover;
                    storeSet(KEYS.HISTORY, Store.history);
                }
                this.hooks.onCatalogLoaded(parsed);
                return parsed;
            } catch (e) {
                console.warn('[Manhuagui Reader] Catalog fetch failed:', e);
                return null;
            }
        }

        updateBottomNav(cInfo) {
            clearNode(this.manualNavEl);
            const prevUrl = cInfo.prevId > 0 ? `/comic/${cInfo.bid}/${cInfo.prevId}.html` : null;
            const nextUrl = cInfo.nextId > 0 ? `/comic/${cInfo.bid}/${cInfo.nextId}.html` : null;
            const catalogUrl = `/comic/${cInfo.bid}/`;

            if (prevUrl) {
                const btn = el('button', {
                    className: 'nav-btn',
                    type: 'button',
                    onClick: () => this.navigateToChapter(prevUrl)
                }, svgIcon('chevronLeft', 15), t('btnPrevChapter'));
                this.manualNavEl.appendChild(btn);
            }
            this.manualNavEl.appendChild(el('button', {
                className: 'nav-btn',
                type: 'button',
                onClick: () => this.hooks.onOpenCatalog()
            }, svgIcon('list', 15), t('btnFullCatalog')));
            this.manualNavEl.appendChild(el('a', {
                className: 'nav-btn',
                href: catalogUrl
            }, svgIcon('externalLink', 14), t('btnComicHome')));

            if (nextUrl) {
                const btn = el('button', {
                    className: 'nav-btn',
                    type: 'button',
                    onClick: () => this.navigateToChapter(nextUrl)
                }, t('btnNextChapter'), svgIcon('chevronRight', 15));
                this.manualNavEl.appendChild(btn);
            }

            this.infiniteHintEl.textContent = nextUrl
                ? (Store.config.infiniteNext ? t('hintInfiniteReady') : t('hintEndOfChapter'))
                : t('hintLatestChapter');
        }

        /* ----- Delta-Time 亚像素自动滚屏 + 单页/双页定时自动翻页 ----- */
        isAutoPlaying() {
            return Boolean(this.autoScrollRaf || this.autoFlipTimer);
        }

        toggleAutoPlay() {
            if (this.isAutoPlaying()) {
                this.stopAutoPlay(false);
            } else {
                this.startAutoPlay();
            }
        }

        startAutoPlay() {
            this.stopAutoPlay(true);
            if (this.isPagedMode()) {
                const sec = Store.config.autoFlipSec;
                this.autoFlipCountdown = sec;
                this.autoFlipTimer = setInterval(() => {
                    this.autoFlipCountdown--;
                    if (this.autoFlipCountdown <= 0) {
                        this.autoFlipCountdown = Store.config.autoFlipSec;
                        this.stepForward();
                    }
                    this.hooks.onStateChange();
                }, 1000);
                this.hooks.onToast(t('toastAutoFlipOn', { sec }), null, null, 1400);
            } else {
                this.lastAutoFrameTs = 0;
                this.scrollRemainder = 0;
                const tick = (now) => {
                    if (!this.autoScrollRaf) return;
                    if (!this.lastAutoFrameTs) this.lastAutoFrameTs = now;
                    const dt = Math.min(0.05, (now - this.lastAutoFrameTs) / 1000);
                    this.lastAutoFrameTs = now;
                    // 档位 1 (~36px/s) -> 档位 20 (~620px/s)
                    const pxPerSec = 36 + (Store.config.autoScrollSpeed - 1) * 31;
                    this.scrollRemainder += pxPerSec * dt;
                    if (this.scrollRemainder >= 1) {
                        const step = Math.floor(this.scrollRemainder);
                        this.scrollRemainder -= step;
                        this.viewportEl.scrollTop += step;
                        // 到底部且无法续章时自动停止
                        if (
                            !Store.config.infiniteNext &&
                            this.viewportEl.scrollTop + this.viewportEl.clientHeight >= this.viewportEl.scrollHeight - 2
                        ) {
                            this.stopAutoPlay(false, t('toastAutoScrollBottom'));
                            return;
                        }
                    }
                    this.autoScrollRaf = requestAnimationFrame(tick);
                };
                this.autoScrollRaf = requestAnimationFrame(tick);
                this.hooks.onToast(t('toastAutoScrollOn', { speed: Store.config.autoScrollSpeed }), null, null, 1300);
            }
            this.hooks.onStateChange();
        }

        stopAutoPlay(silent = false, customMsg = null) {
            const wasRunning = this.isAutoPlaying();
            if (this.autoScrollRaf) {
                cancelAnimationFrame(this.autoScrollRaf);
                this.autoScrollRaf = null;
            }
            if (this.autoFlipTimer) {
                clearInterval(this.autoFlipTimer);
                this.autoFlipTimer = null;
            }
            this.lastAutoFrameTs = 0;
            this.scrollRemainder = 0;
            if (wasRunning) {
                this.hooks.onStateChange();
                if (!silent) this.hooks.onToast(customMsg || t('toastAutoPlayPaused'), null, null, 1100);
            }
        }

        /* ----- 单页高清保存 & 全章无损 ZIP/CBZ 批量打包导出 ----- */
        async _fetchRecordBytes(rec) {
            const origins = this.cdnRouter.getRankedOrigins(Store.config.cdnMode);
            let lastErr = null;
            for (let i = 0; i < origins.length; i++) {
                try {
                    return await fetchBinaryWithReferer(rec.buildUrl(origins[i]), 16000);
                } catch (e) {
                    lastErr = e;
                }
            }
            throw lastErr || new Error(t('errAllNodesFailed'));
        }

        _triggerBlobDownload(blob, filename) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            setTimeout(() => {
                a.remove();
                URL.revokeObjectURL(url);
            }, 3000);
        }

        async downloadSinglePage(rec = this.pageRecords[this.activeGlobalIdx]) {
            if (!rec) return;
            if (!hasGMXhr) {
                this.hooks.onToast(t('toastSaveNeedsXhr'));
                return;
            }
            this.hooks.onToast(t('toastFetchingPage', { page: rec.pageNum }), null, null, 1600);
            try {
                const { buffer, contentType } = await this._fetchRecordBytes(rec);
                const ext = inferImageExt(rec.filename, contentType);
                const pad = String(rec.pageNum).padStart(3, '0');
                const fname = `${sanitizeFilename(rec.bname)} - ${sanitizeFilename(rec.cname)} - ${t('filePageSuffix', { pad })}.${ext}`;
                this._triggerBlobDownload(new Blob([buffer], { type: contentType }), fname);
                this.hooks.onToast(t('toastPageSaved', { page: rec.pageNum, ext }), null, null, 1800);
            } catch (e) {
                this.hooks.onToast(t('toastPageSaveFailed', { page: rec.pageNum, err: e.message || t('errNetwork') }));
            }
        }

        async exportCurrentChapterArchive() {
            if (this.isExporting) {
                this.hooks.onToast(t('toastExportBusy'));
                return;
            }
            if (!hasGMXhr) {
                this.hooks.onToast(t('toastExportNeedsXhr'));
                return;
            }
            const cur = this.pageRecords[this.activeGlobalIdx];
            if (!cur) return;

            const chapterRecs = this.pageRecords.filter(r => r.cid === cur.cid);
            if (!chapterRecs.length) return;

            this.isExporting = true;
            this.exportCancelFlag = false;
            const total = chapterRecs.length;
            const results = new Array(total);
            let doneCount = 0;
            let failCount = 0;
            let totalBytes = 0;
            let cursor = 0;

            const notify = (label) => {
                this.hooks.onExportProgress({
                    active: true,
                    title: `${cur.cname}`,
                    done: doneCount,
                    total,
                    failed: failCount,
                    bytes: totalBytes,
                    label
                });
            };
            notify(t('exportPreparing'));

            const worker = async () => {
                while (cursor < total && !this.exportCancelFlag) {
                    const idx = cursor++;
                    const rec = chapterRecs[idx];
                    try {
                        const { buffer, contentType } = await this._fetchRecordBytes(rec);
                        const ext = inferImageExt(rec.filename, contentType);
                        const pad = String(rec.pageNum).padStart(3, '0');
                        results[idx] = { name: `${pad}.${ext}`, data: new Uint8Array(buffer) };
                        totalBytes += buffer.byteLength;
                    } catch (_) {
                        failCount++;
                    } finally {
                        doneCount++;
                        notify(t('exportProgress', { done: doneCount, total, mb: (totalBytes / 1048576).toFixed(1) }));
                    }
                }
            };

            const workers = [];
            for (let w = 0; w < Math.min(3, total); w++) workers.push(worker());
            await Promise.all(workers);

            if (this.exportCancelFlag) {
                this.isExporting = false;
                this.hooks.onExportProgress({ active: false });
                this.hooks.onToast(t('toastExportCancelled'));
                return;
            }

            const validEntries = results.filter(Boolean);
            if (!validEntries.length) {
                this.isExporting = false;
                this.hooks.onExportProgress({ active: false });
                this.hooks.onToast(t('toastExportFailedEmpty'));
                return;
            }

            notify(t('exportPacking'));
            try {
                const zipBlob = createStoreZip(validEntries);
                const ext = Store.config.archiveExt || 'zip';
                const filename = `${sanitizeFilename(cur.bname)} - ${sanitizeFilename(cur.cname)}.${ext}`;
                this._triggerBlobDownload(zipBlob, filename);
                this.hooks.onToast(
                    failCount > 0
                        ? t('toastExportPartial', { ok: validEntries.length, fail: failCount })
                        : t('toastExportDone', { filename }),
                    null,
                    null,
                    3200
                );
            } catch (e) {
                this.hooks.onToast(t('toastExportPackError', { err: e.message || e }));
            } finally {
                this.isExporting = false;
                this.hooks.onExportProgress({ active: false });
            }
        }

        cancelExport() {
            if (this.isExporting) this.exportCancelFlag = true;
        }

        getTelemetrySnapshot() {
            let loaded = 0;
            let loading = 0;
            let failed = 0;
            let evicted = 0;
            for (const r of this.pageRecords) {
                if (r.status === 'loaded') loaded++;
                else if (r.status === 'loading') loading++;
                else if (r.status === 'error') failed++;
                else if (r.status === 'evicted') evicted++;
            }
            return {
                totalPages: this.pageRecords.length,
                loaded,
                loading,
                failed,
                evicted,
                chaptersInDom: this.loadedChapterIds.size,
                cdnStats: this.cdnRouter.getStats(),
                activeCdn: this.cdnRouter.lastUsedOrigin.replace(/^https?:\/\//, '')
            };
        }

        getActiveRecord() {
            return this.pageRecords[this.activeGlobalIdx] || null;
        }
    }

    /* =========================================================================
     * 10. 纯 DOM 旗舰级交互界面层 (ReaderUI)：零 innerHTML、全隔离组件、指令面板与快捷键
     * ========================================================================= */
    function isEditableEventTarget(e) {
        const target = (typeof e.composedPath === 'function' && e.composedPath()[0]) || e.target;
        if (!target || target.nodeType !== 1) return false;
        const tag = target.tagName;
        return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(target.isContentEditable);
    }

    class ReaderUI {
        constructor(core) {
            this.core = core;
            this.inspectorOpen = false;
            this.inspectorTab = 'layout'; // layout | optics | engine | controls
            this.inspectorScope = 'global'; // global | comic
            this.catalogOpen = false;
            this.catalogSearch = '';
            this.catalogSortAsc = false;
            this.catalogGroupIdx = 0;
            this.libraryOpen = false;
            this.libraryTab = 'favorites'; // favorites | history | bookmarks
            this.librarySearch = '';
            this.overviewOpen = false;
            this.paletteOpen = false;
            this.paletteSelectedIdx = 0;
            this.paletteItems = [];

            this.toastTimer = null;
            this.hudSleepTimer = null;
            this.lastMinimapCid = '';
            this.menuCommandIds = [];
            this.lastResolvedLocale = resolveUiLocale();

            this._bindCoreHooks();
            this._buildChrome();
            this._buildReenterPill();
            this._bindGlobalInput();
            this._bindCrossTabSync();
            this._registerMenuCommands();

            // 初始同步与断点续读提示
            this.togglePureMode(Store.config.enabled, true);
            this.refreshAllUi();
            this._checkResumeSavedPage();
            this._scheduleHudSleep();

            // 后台静默预热目录数据，便于书架封面与 Cmd+K 搜章节
            setTimeout(() => {
                if (Store.config.enabled) this.core.fetchCatalog(this.core.currentBid);
            }, 1400);
        }

        _bindCoreHooks() {
            this.core.hooks.onStateChange = () => this.refreshAllUi();
            this.core.hooks.onToast = (msg, act, fn, dur) => this.showToast(msg, act, fn, dur);
            this.core.hooks.onMinimapUpdate = () => this.syncMinimap();
            this.core.hooks.onTelemetryChange = () => {
                this._updateHudFailedChip();
                if (this.inspectorOpen && this.inspectorTab === 'engine') {
                    this.renderInspectorBody();
                }
            };
            this.core.hooks.onExportProgress = (info) => this._updateExportPill(info);
            this.core.hooks.onOpenCatalog = () => this.setCatalogOpen(true);
            this.core.hooks.onCatalogLoaded = () => {
                if (this.catalogOpen) this.renderCatalogBody();
            };
        }

        _buildChrome() {
            const app = this.core.appEl;

            // 1. 顶部唤醒热区 + 智能悬浮顶栏
            const wakeZone = el('div', { id: 'topbar-hover-zone' });
            wakeZone.addEventListener('mouseenter', () => this.wakeHud());
            app.appendChild(wakeZone);

            this.tbBookEl = el('span', { className: 'tb-book' });
            this.tbChapEl = el('span', { className: 'tb-chap' });
            this.tbTitleBtn = el('button', {
                className: 'tb-title-btn',
                type: 'button',
                title: t('tipOpenCatalog'),
                onClick: () => this.setCatalogOpen(!this.catalogOpen)
            }, svgIcon('list', 15), this.tbBookEl, el('span', { className: 'tb-sep', text: '/' }), this.tbChapEl);

            this.tbFavBtn = el('button', {
                className: 'icon-btn',
                type: 'button',
                title: t('tipToggleFavorite'),
                onClick: () => this._toggleFavoriteCurrentComic()
            }, svgIcon('star', 15));

            this.tbPrevChapBtn = el('button', {
                className: 'icon-btn',
                type: 'button',
                title: t('tipPrevChapter'),
                onClick: () => this._jumpPrevChapter()
            }, svgIcon('chevronsLeft', 16));

            this.tbNextChapBtn = el('button', {
                className: 'icon-btn',
                type: 'button',
                title: t('tipNextChapter'),
                onClick: () => this._jumpNextChapter()
            }, svgIcon('chevronsRight', 16));

            // 中央四模式切换
            this.modeBtns = new Map();
            this.modeBtnEntries = [];
            const modeDefs = [
                { id: 'vertical', labelKey: 'modeShortVertical', icon: 'scrollVert', key: '1' },
                { id: 'single', labelKey: 'modeShortSingle', icon: 'singlePage', key: '2' },
                { id: 'double-rtl', labelKey: 'modeShortDoubleRtl', icon: 'doublePage', key: '3' },
                { id: 'double-ltr', labelKey: 'modeShortDoubleLtr', icon: 'bookOpen', key: '4' }
            ];
            const modeSeg = el('div', { className: 'mode-seg' });
            modeDefs.forEach((m) => {
                const labelText = t(m.labelKey);
                const labelEl = el('span', { text: labelText });
                const btn = el('button', {
                    className: 'mode-seg-btn',
                    type: 'button',
                    title: t('tipModeShortcut', { label: labelText, key: m.key }),
                    onClick: () => this.core.setReadingMode(m.id, this._getActiveScopeBid())
                }, svgIcon(m.icon, 13), labelEl);
                this.modeBtns.set(m.id, btn);
                this.modeBtnEntries.push({ id: m.id, btn, labelEl, labelKey: m.labelKey, key: m.key });
                modeSeg.appendChild(btn);
            });

            this.tbOffsetBtn = el('button', {
                className: 'hud-chip-btn',
                type: 'button',
                title: t('tipCoverOffset'),
                onClick: () => this._toggleCoverOffset()
            }, t('btnCoverSolo'));

            // 顶栏右侧动作区
            this.tbPaletteBtn = el('button', {
                className: 'icon-btn',
                type: 'button',
                title: t('tipPalette'),
                onClick: () => this.setPaletteOpen(true)
            }, svgIcon('command', 15));

            this.tbOverviewBtn = el('button', {
                className: 'icon-btn',
                type: 'button',
                title: t('tipOverview'),
                onClick: () => this.setOverviewOpen(!this.overviewOpen)
            }, svgIcon('grid', 15));

            this.tbLibraryBtn = el('button', {
                className: 'icon-btn',
                type: 'button',
                title: t('tipLibrary'),
                onClick: () => this.setLibraryOpen(true)
            }, svgIcon('library', 15));

            this.tbArchiveBtn = el('button', {
                className: 'icon-btn',
                type: 'button',
                title: t('tipExportArchive'),
                onClick: () => this.core.exportCurrentChapterArchive()
            }, svgIcon('archive', 15));

            this.tbFullBtn = el('button', {
                className: 'icon-btn',
                type: 'button',
                title: t('tipFullscreen'),
                onClick: () => this.toggleFullscreen()
            }, svgIcon('maximize', 15));

            this.tbExitBtn = el('button', {
                className: 'icon-btn danger',
                type: 'button',
                title: t('tipExitReader'),
                onClick: () => this.togglePureMode(false)
            }, svgIcon('logOut', 15));

            this.topbarEl = el('header', { id: 'topbar' },
                el('div', { className: 'tb-left' }, this.tbTitleBtn, this.tbFavBtn, this.tbPrevChapBtn, this.tbNextChapBtn),
                el('div', { className: 'tb-center' }, modeSeg, this.tbOffsetBtn),
                el('div', { className: 'tb-right' },
                    this.tbPaletteBtn, this.tbOverviewBtn, this.tbLibraryBtn,
                    this.tbArchiveBtn, this.tbFullBtn, this.tbExitBtn
                )
            );
            this.topbarEl.addEventListener('mouseenter', () => this.wakeHud());
            app.appendChild(this.topbarEl);

            // 2. 单页/双页左右边缘翻页提示按钮
            this.pagedLeftBtn = el('button', {
                className: 'paged-nav-hint left',
                type: 'button',
                onClick: () => {
                    if (this.core.isRtlMode()) this.core.stepForward();
                    else this.core.stepBackward();
                }
            }, svgIcon('chevronLeft', 22));
            this.pagedRightBtn = el('button', {
                className: 'paged-nav-hint right',
                type: 'button',
                onClick: () => {
                    if (this.core.isRtlMode()) this.core.stepBackward();
                    else this.core.stepForward();
                }
            }, svgIcon('chevronRight', 22));
            app.appendChild(this.pagedLeftBtn);
            app.appendChild(this.pagedRightBtn);

            // 3. 左侧页码导览舱
            this.dockProgressEl = el('div', { className: 'dock-head mono', text: '1/1' });
            this.dockPagesEl = el('div', { id: 'dock-pages' });
            this.leftDockEl = el('aside', { id: 'left-dock', title: t('tipMinimapJump') },
                this.dockProgressEl,
                this.dockPagesEl
            );
            app.appendChild(this.leftDockEl);

            // 4. 底部灵动胶囊 HUD
            this.hudPageBadgeEl = el('button', {
                id: 'hud-page-badge',
                className: 'mono',
                type: 'button',
                title: t('tipHudOverview'),
                onClick: () => this.setOverviewOpen(!this.overviewOpen)
            }, '1 / 1');

            this.hudScrubberEl = el('input', {
                id: 'hud-scrubber',
                type: 'range',
                min: '1',
                max: '1',
                value: '1',
                title: t('tipHudScrubber')
            });
            this.hudScrubberEl.addEventListener('input', (e) => {
                const p = Number(e.target.value);
                if (Number.isFinite(p)) this.core.jumpToCurrentChapterPage(p, false);
            });

            this.hudBookmarkBtn = el('button', {
                className: 'icon-btn',
                type: 'button',
                title: t('tipHudBookmark'),
                onClick: () => this.core.toggleBookmarkForRecord(this.core.getActiveRecord())
            }, svgIcon('bookmark', 15));

            this.hudAutoBtn = el('button', {
                className: 'hud-chip-btn',
                type: 'button',
                title: t('tipHudAuto'),
                onClick: () => this.core.toggleAutoPlay()
            }, svgIcon('play', 13), el('span', { text: t('hudAutoIdle') }));

            this.hudLoupeBtn = el('button', {
                className: 'icon-btn',
                type: 'button',
                title: t('tipHudLoupe'),
                onClick: () => this.core.toggleLoupePinned()
            }, svgIcon('zoomIn', 15));

            this.hudFailedCountEl = el('span', { className: 'mono', text: '0' });
            this.hudFailedChip = el('button', {
                className: 'hud-chip-btn danger',
                type: 'button',
                hidden: true,
                title: t('tipHudRetryFailed'),
                onClick: () => this.core.retryAllFailed()
            }, svgIcon('refresh', 13), this.hudFailedCountEl);

            this.hudZenBtn = el('button', {
                className: 'icon-btn',
                type: 'button',
                title: t('tipHudZen'),
                onClick: () => this.toggleZenMode()
            }, svgIcon('eyeOff', 15));

            this.hudGearBtn = el('button', {
                className: 'icon-btn',
                type: 'button',
                title: t('tipHudSettings'),
                onClick: () => this.setInspectorOpen(!this.inspectorOpen)
            }, svgIcon('sliders', 15));

            this.hudPillEl = el('div', { id: 'hud-pill' },
                el('div', { className: 'hud-scrubber-wrap' }, this.hudPageBadgeEl, this.hudScrubberEl),
                el('div', { className: 'hud-divider' }),
                this.hudBookmarkBtn,
                this.hudAutoBtn,
                this.hudLoupeBtn,
                this.hudFailedChip,
                this.hudZenBtn,
                this.hudGearBtn
            );
            this.hudPillEl.addEventListener('mouseenter', () => this.wakeHud());
            app.appendChild(this.hudPillEl);

            // 5. 右侧 4 标签阅读工作室抽屉
            this._buildInspectorDrawer(app);

            // 6. 左侧全话目录抽屉
            this._buildCatalogDrawer(app);

            // 7. 书架 / 历史 / 书签中心模态
            this._buildLibraryModal(app);

            // 8. 缩略图平铺总览模态
            this._buildOverviewModal(app);

            // 9. Cmd+K 指令面板模态
            this._buildCommandPalette(app);

            // 10. ZIP/CBZ 下载进度胶囊
            this.dlTitleEl = el('div', { style: { fontSize: '12.5px', fontWeight: '700' } });
            this.dlStatusEl = el('div', { className: 'mono', style: { fontSize: '11px', color: 'var(--text-sec)' } });
            this.dlFillEl = el('div', { className: 'dl-bar-fill' });
            this.dlCancelBtn = el('button', {
                className: 'btn-danger btn-sm',
                type: 'button',
                text: t('btnCancel'),
                onClick: () => this.core.cancelExport()
            });
            this.dlPillEl = el('div', { id: 'download-pill' },
                el('div', { className: 'ctrl-row' },
                    this.dlTitleEl,
                    this.dlCancelBtn
                ),
                el('div', { className: 'dl-bar-track' }, this.dlFillEl),
                this.dlStatusEl
            );
            app.appendChild(this.dlPillEl);

            // 11. Actionable Toast
            this.toastMsgEl = el('span');
            this.toastActBtn = el('button', { id: 'toast-action', type: 'button', hidden: true });
            this.toastEl = el('div', { id: 'toast' }, this.toastMsgEl, this.toastActBtn);
            app.appendChild(this.toastEl);

            // 12. 隐藏 JSON 导入文件输入框
            this.importInputEl = el('input', { id: 'import-file-input', type: 'file', accept: '.json,application/json' });
            this.importInputEl.addEventListener('change', (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                    try {
                        Store.importAllData(String(reader.result || ''));
                        this.core.applyVisualSettings();
                        this.applyLanguageChange(false);
                        this.showToast(t('toastImportSuccess'));
                    } catch (err) {
                        this.showToast(t('toastImportFailed', { err: err.message || t('errInvalidFormat') }));
                    } finally {
                        this.importInputEl.value = '';
                    }
                };
                reader.readAsText(file);
            });
            app.appendChild(this.importInputEl);

            // 点击舞台空白处关闭已展开的抽屉
            this.core.viewportEl.addEventListener('mousedown', () => {
                if (this.inspectorOpen) this.setInspectorOpen(false);
                if (this.catalogOpen) this.setCatalogOpen(false);
            });
        }

        /* ----- 右侧 4 标签阅读设置工作室 ----- */
        _buildInspectorDrawer(app) {
            this.inspectorTitleEl = el('div', { className: 'drawer-title', text: t('studioTitle') });
            this.inspectorCloseBtn = el('button', {
                className: 'icon-btn',
                type: 'button',
                title: t('tipCloseEsc'),
                onClick: () => this.setInspectorOpen(false)
            }, svgIcon('x', 16));

            const head = el('div', { className: 'drawer-head' },
                el('div', { className: 'drawer-title-group' },
                    this.inspectorTitleEl,
                    el('span', { className: 'ver-badge mono', text: `v${VERSION}` })
                ),
                this.inspectorCloseBtn
            );

            this.inspectorTabBtns = new Map();
            this.inspectorTabEntries = [];
            const tabDefs = [
                { id: 'layout', labelKey: 'tabLayout', icon: 'columns' },
                { id: 'optics', labelKey: 'tabOptics', icon: 'sparkles' },
                { id: 'engine', labelKey: 'tabEngine', icon: 'activity' },
                { id: 'controls', labelKey: 'tabControls', icon: 'settings' }
            ];
            const tabStrip = el('div', { className: 'tab-strip' });
            tabDefs.forEach((tab) => {
                const labelEl = el('span', { text: t(tab.labelKey) });
                const btn = el('button', {
                    className: 'tab-btn',
                    type: 'button',
                    onClick: () => {
                        this.inspectorTab = tab.id;
                        this._syncInspectorTabs();
                        this.renderInspectorBody();
                    }
                }, svgIcon(tab.icon, 13), labelEl);
                this.inspectorTabBtns.set(tab.id, btn);
                this.inspectorTabEntries.push({ id: tab.id, btn, labelEl, labelKey: tab.labelKey });
                tabStrip.appendChild(btn);
            });

            this.inspectorBodyEl = el('div', { className: 'drawer-body' });
            this.inspectorDrawerEl = el('aside', { className: 'drawer right', id: 'inspector-drawer' },
                head, tabStrip, this.inspectorBodyEl
            );
            app.appendChild(this.inspectorDrawerEl);
            this._syncInspectorTabs();
        }

        _syncInspectorTabs() {
            this.inspectorTabBtns.forEach((btn, id) => {
                btn.classList.toggle('active', id === this.inspectorTab);
            });
        }

        _getActiveScopeBid() {
            return this.inspectorScope === 'comic' ? this.core.currentBid : null;
        }

        setInspectorOpen(open) {
            this.inspectorOpen = open;
            if (open) {
                this.setCatalogOpen(false);
                if (Store.config.zenMode) this.toggleZenMode(false);
                this.renderInspectorBody();
                this.wakeHud();
            }
            this.inspectorDrawerEl.classList.toggle('open', open);
            this.hudGearBtn.classList.toggle('active', open);
            this.hudPillEl.classList.toggle('pinned', open || this.core.isAutoPlaying());
            if (!open) this._scheduleHudSleep();
        }

        _makeSwitchRow(label, subText, checked, onToggle) {
            const sw = el('button', {
                className: `switch${checked ? ' on' : ''}`,
                type: 'button',
                role: 'switch',
                'aria-checked': String(Boolean(checked)),
                onClick: () => {
                    const next = !sw.classList.contains('on');
                    sw.classList.toggle('on', next);
                    sw.setAttribute('aria-checked', String(next));
                    onToggle(next);
                }
            });
            const left = subText
                ? el('div', {}, el('div', { text: label }), el('div', { className: 'ctrl-sub', text: subText }))
                : el('span', { text: label });
            return el('div', { className: 'ctrl-row' }, left, sw);
        }

        _makeRangeControl(label, min, max, step, value, formatFn, onInput) {
            const valEl = el('span', { className: 'val-chip mono', text: formatFn(value) });
            const range = el('input', {
                className: 'range',
                type: 'range',
                min: String(min),
                max: String(max),
                step: String(step),
                value: String(value)
            });
            range.addEventListener('input', (e) => {
                const v = Number(e.target.value);
                valEl.textContent = formatFn(v);
                onInput(v);
            });
            return el('div', { className: 'ctrl-col' },
                el('div', { className: 'ctrl-row' }, el('span', { text: label }), valEl),
                range
            );
        }

        _makeSegControl(options, activeId, onSelect) {
            const seg = el('div', { className: 'seg' });
            options.forEach((opt) => {
                const btn = el('button', {
                    className: `seg-btn${opt.id === activeId ? ' active' : ''}`,
                    type: 'button',
                    text: opt.label,
                    onClick: () => {
                        seg.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
                        btn.classList.add('active');
                        onSelect(opt.id);
                    }
                });
                seg.appendChild(btn);
            });
            return seg;
        }

        renderInspectorBody() {
            const body = this.inspectorBodyEl;
            clearNode(body);

            const bid = this.core.currentBid;
            const scopeBid = this._getActiveScopeBid();
            const overrideCount = Store.countProfileOverrides(bid);

            // 作用域切换栏（仅在排版/画质页展示）
            if (this.inspectorTab === 'layout' || this.inspectorTab === 'optics') {
                const scopeCard = el('div', { className: 'section-card' },
                    el('div', { className: 'section-label' },
                        el('span', { text: t('scopeSectionLabel') }),
                        overrideCount > 0
                            ? el('button', {
                                className: 'btn-secondary btn-sm',
                                type: 'button',
                                text: t('btnClearComicOverrides', { n: overrideCount }),
                                onClick: () => {
                                    Store.clearComicProfile(bid);
                                    this.core.applyVisualSettings();
                                    this.core.recomputeSpreads(this.core.activeGlobalIdx);
                                    if (this.core.isPagedMode()) this.core.renderCurrentSpread();
                                    this.renderInspectorBody();
                                    this.refreshAllUi();
                                    this.showToast(t('toastRestoredGlobal'));
                                }
                            })
                            : el('span', { className: 'mono', text: t('scopePerComicBadge') })
                    ),
                    this._makeSegControl([
                        { id: 'global', label: t('scopeGlobal') },
                        { id: 'comic', label: overrideCount > 0 ? t('scopeComicCount', { n: overrideCount }) : t('scopeComic') }
                    ], this.inspectorScope, (id) => {
                        this.inspectorScope = id;
                        this.renderInspectorBody();
                    })
                );
                body.appendChild(scopeCard);
            }

            if (this.inspectorTab === 'layout') {
                this._renderLayoutTab(body, scopeBid);
            } else if (this.inspectorTab === 'optics') {
                this._renderOpticsTab(body, scopeBid);
            } else if (this.inspectorTab === 'engine') {
                this._renderEngineTab(body);
            } else {
                this._renderControlsTab(body);
            }
        }

        _renderLayoutTab(body, scopeBid) {
            const mode = this.core.getEff('mode');
            const isPaged = this.core.isPagedMode();
            const isDouble = this.core.isDoubleMode();

            // 1. 阅读引擎模式
            body.appendChild(el('div', { className: 'section-card' },
                el('div', { className: 'section-label' }, el('span', { text: t('secReadingEngine') }), el('span', { className: 'mono', text: '1 / 2 / 3 / 4' })),
                this._makeSegControl([
                    { id: 'vertical', label: t('modeShortVertical') },
                    { id: 'single', label: t('modeShortSingle') },
                    { id: 'double-rtl', label: t('modeShortDoubleRtl') },
                    { id: 'double-ltr', label: t('modeShortDoubleLtr') }
                ], mode, (id) => {
                    this.core.setReadingMode(id, scopeBid);
                    this.renderInspectorBody();
                })
            ));

            // 2. 尺寸与适配
            if (!isPaged) {
                const curW = this.core.getEff('widthPercent');
                body.appendChild(el('div', { className: 'section-card' },
                    el('div', { className: 'section-label' }, el('span', { text: t('secVerticalSizing') }), el('span', { className: 'mono', text: t('hintAltWheel') })),
                    this._makeSegControl([
                        { id: 48, label: t('presetWidth48') },
                        { id: 58, label: t('presetWidth58') },
                        { id: 72, label: t('presetWidth72') },
                        { id: 88, label: t('presetWidth88') }
                    ], curW, (v) => {
                        this.core.setWidthPercent(v, true, scopeBid);
                        this.renderInspectorBody();
                    }),
                    this._makeRangeControl(t('lblAnchorWidth'), 30, 100, 1, curW, v => `${v}%`, (v) => {
                        this.core.setWidthPercent(v, false, scopeBid);
                    }),
                    this._makeSwitchRow(t('lblSpreadExpand'), t('subSpreadExpand'), this.core.getEff('spreadExpand'), (v) => {
                        Store.setSetting('spreadExpand', v, scopeBid);
                        this.core.applyVisualSettings();
                    }),
                    this._makeRangeControl(t('lblSpreadFactor'), 1.15, 1.85, 0.05, this.core.getEff('spreadExpandFactor'), v => `${v.toFixed(2)}x`, (v) => {
                        Store.setSetting('spreadExpandFactor', v, scopeBid);
                        this.core.applyVisualSettings();
                    }),
                    this._makeSwitchRow(t('lblSeamless'), t('subSeamless'), this.core.getEff('seamless'), (v) => {
                        Store.setSetting('seamless', v, scopeBid);
                        this.core.applyVisualSettings();
                    }),
                    this._makeRangeControl(t('lblPageGap'), 0, 48, 2, this.core.getEff('pageGap'), v => `${v}px`, (v) => {
                        Store.setSetting('pageGap', v, scopeBid);
                        this.core.applyVisualSettings();
                    })
                ));
            } else {
                body.appendChild(el('div', { className: 'section-card' },
                    el('div', { className: 'section-label' }, el('span', { text: t('secPagedFit') })),
                    this._makeSegControl([
                        { id: 'height', label: t('fitHeight') },
                        { id: 'contain', label: t('fitContain') },
                        { id: 'width', label: t('fitWidth') },
                        { id: 'original', label: t('fitOriginal') }
                    ], this.core.getEff('fitMode'), (id) => {
                        Store.setSetting('fitMode', id, scopeBid);
                        this.core.resetPagedZoom(false);
                        this.core.applyVisualSettings();
                    }),
                    el('div', { className: 'btn-row' },
                        el('button', { className: 'btn-secondary btn-sm', type: 'button', text: t('btnZoomOut'), onClick: () => this.core.setPagedZoom(this.core.pagedZoom / 1.2, null, null, true) }),
                        el('button', { className: 'btn-secondary btn-sm', type: 'button', text: t('btnZoomReset'), onClick: () => this.core.resetPagedZoom(true) }),
                        el('button', { className: 'btn-secondary btn-sm', type: 'button', text: t('btnZoomIn'), onClick: () => this.core.setPagedZoom(this.core.pagedZoom * 1.2, null, null, true) })
                    ),
                    isDouble ? this._makeSwitchRow(t('lblCoverOffset'), t('subCoverOffset'), this.core.getEff('coverOffset'), (v) => {
                        Store.setSetting('coverOffset', v, scopeBid);
                        this.core.recomputeSpreads(this.core.activeGlobalIdx);
                        this.core.renderCurrentSpread();
                        this.refreshAllUi();
                    }) : null,
                    isDouble ? this._makeSwitchRow(t('lblGutterShadow'), t('subGutterShadow'), this.core.getEff('bookGutterShadow'), (v) => {
                        Store.setSetting('bookGutterShadow', v, scopeBid);
                        this.core.applyVisualSettings();
                    }) : null,
                    this._makeRangeControl(t('lblSpreadRatio'), 1.05, 1.50, 0.02, this.core.getEff('spreadRatio'), v => t('fmtSpreadRatio', { v: v.toFixed(2) }), (v) => {
                        Store.setSetting('spreadRatio', v, scopeBid);
                        this.core.pageRecords.forEach(r => { r.isSpread = isRecordWideSpread(r, v); });
                        this.core.recomputeSpreads(this.core.activeGlobalIdx);
                        this.core.renderCurrentSpread();
                    })
                ));
            }

            // 3. 自动化阅读节奏
            body.appendChild(el('div', { className: 'section-card' },
                el('div', { className: 'section-label' }, el('span', { text: t('secAutoRhythm') })),
                this._makeSwitchRow(t('lblInfiniteNext'), t('subInfiniteNext'), Store.config.infiniteNext, (v) => {
                    Store.config.infiniteNext = v;
                    Store.saveConfig();
                    if (this.core.lastAppendedChapter) this.core.updateBottomNav(this.core.lastAppendedChapter);
                }),
                this._makeRangeControl(t('lblAutoScrollSpeed'), 1, 20, 1, Store.config.autoScrollSpeed, v => t('fmtSpeedLevel', { v }), (v) => {
                    Store.config.autoScrollSpeed = v;
                    Store.saveConfig();
                }),
                this._makeSwitchRow(t('lblPauseOnWheel'), t('subPauseOnWheel'), Store.config.pauseScrollOnWheel, (v) => {
                    Store.config.pauseScrollOnWheel = v;
                    Store.saveConfig();
                }),
                this._makeRangeControl(t('lblAutoFlipSec'), 3, 30, 1, Store.config.autoFlipSec, v => t('fmtSecPerPage', { v }), (v) => {
                    Store.config.autoFlipSec = v;
                    Store.saveConfig();
                })
            ));
        }

        _renderOpticsTab(body, scopeBid) {
            // 1. 锐化与调色预设
            body.appendChild(el('div', { className: 'section-card' },
                el('div', { className: 'section-label' }, el('span', { text: t('secSharpenTone') })),
                el('div', { className: 'ctrl-col' },
                    el('span', { text: t('lblSharpenKernel') }),
                    this._makeSegControl([
                        { id: 'off', label: t('sharpenOff') },
                        { id: 'soft', label: t('sharpenSoft') },
                        { id: 'crisp', label: t('sharpenCrisp') },
                        { id: 'ultra', label: t('sharpenUltra') }
                    ], this.core.getEff('sharpenLevel'), (id) => {
                        Store.setSetting('sharpenLevel', id, scopeBid);
                        this.core.applyVisualSettings();
                    })
                ),
                el('div', { className: 'ctrl-col' },
                    el('span', { text: t('lblTonePresets') }),
                    this._makeSegControl([
                        { id: 'original', label: t('toneOriginal') },
                        { id: 'ink', label: t('toneInk') },
                        { id: 'paper', label: t('tonePaper') }
                    ], this.core.getEff('tonePreset'), (id) => {
                        Store.setSetting('tonePreset', id, scopeBid);
                        this.core.applyVisualSettings();
                        this.renderInspectorBody();
                    }),
                    this._makeSegControl([
                        { id: 'sepia', label: t('toneSepia') },
                        { id: 'night', label: t('toneNight') },
                        { id: 'oled-invert', label: t('toneOledInvert') }
                    ], this.core.getEff('tonePreset'), (id) => {
                        Store.setSetting('tonePreset', id, scopeBid);
                        this.core.applyVisualSettings();
                        this.renderInspectorBody();
                    })
                )
            ));

            // 2. 自定义光学微调
            body.appendChild(el('div', { className: 'section-card' },
                el('div', { className: 'section-label' },
                    el('span', { text: t('secFineColor') }),
                    el('button', {
                        className: 'btn-secondary btn-sm',
                        type: 'button',
                        text: t('btnResetZero'),
                        onClick: () => {
                            Store.setSetting('brightness', 100, scopeBid);
                            Store.setSetting('contrast', 100, scopeBid);
                            Store.setSetting('saturation', 100, scopeBid);
                            Store.setSetting('warmth', 0, scopeBid);
                            this.core.applyVisualSettings();
                            this.renderInspectorBody();
                        }
                    })
                ),
                this._makeRangeControl(t('lblBrightness'), 50, 140, 1, this.core.getEff('brightness'), v => `${v}%`, (v) => {
                    Store.setSetting('brightness', v, scopeBid);
                    this.core.applyVisualSettings();
                }),
                this._makeRangeControl(t('lblContrast'), 70, 160, 1, this.core.getEff('contrast'), v => `${v}%`, (v) => {
                    Store.setSetting('contrast', v, scopeBid);
                    this.core.applyVisualSettings();
                }),
                this._makeRangeControl(t('lblSaturation'), 0, 160, 2, this.core.getEff('saturation'), v => `${v}%`, (v) => {
                    Store.setSetting('saturation', v, scopeBid);
                    this.core.applyVisualSettings();
                }),
                this._makeRangeControl(t('lblWarmth'), 0, 45, 1, this.core.getEff('warmth'), v => `${v}%`, (v) => {
                    Store.setSetting('warmth', v, scopeBid);
                    this.core.applyVisualSettings();
                })
            ));

            // 3. 氛围背景与主题色板
            const bgSwatches = el('div', { className: 'swatch-row' });
            Object.entries(BACKDROP_THEMES).forEach(([key, info]) => {
                const sw = el('button', {
                    className: `swatch${Store.config.backdropTheme === key ? ' active' : ''}`,
                    type: 'button',
                    title: t(info.nameKey),
                    style: { backgroundColor: info.bg },
                    onClick: () => {
                        Store.config.backdropTheme = key;
                        Store.saveConfig();
                        this.core.applyVisualSettings();
                        this.renderInspectorBody();
                    }
                });
                bgSwatches.appendChild(sw);
            });

            const accentSwatches = el('div', { className: 'swatch-row' });
            Object.entries(ACCENT_THEMES).forEach(([key, info]) => {
                const sw = el('button', {
                    className: `swatch${Store.config.accentTheme === key ? ' active' : ''}`,
                    type: 'button',
                    title: t(info.nameKey),
                    style: { backgroundColor: info.hex },
                    onClick: () => {
                        Store.config.accentTheme = key;
                        Store.saveConfig();
                        this.core.applyVisualSettings();
                        this.renderInspectorBody();
                    }
                });
                accentSwatches.appendChild(sw);
            });

            body.appendChild(el('div', { className: 'section-card' },
                el('div', { className: 'section-label' }, el('span', { text: t('secAmbientTheme') })),
                this._makeSwitchRow(t('lblAmbientGlow'), t('subAmbientGlow'), Store.config.ambientGlow, (v) => {
                    Store.config.ambientGlow = v;
                    Store.saveConfig();
                    this.core.applyVisualSettings();
                }),
                this._makeRangeControl(t('lblAmbientIntensity'), 15, 60, 1, Store.config.ambientIntensity, v => `${v}%`, (v) => {
                    Store.config.ambientIntensity = v;
                    Store.saveConfig();
                    this.core.applyVisualSettings();
                }),
                el('div', { className: 'ctrl-row' }, el('span', { text: t('lblBackdropTheme') }), bgSwatches),
                el('div', { className: 'ctrl-row' }, el('span', { text: t('lblAccentTheme') }), accentSwatches)
            ));
        }

        _renderEngineTab(body) {
            const snap = this.core.getTelemetrySnapshot();

            // 1. 实时引擎遥测
            body.appendChild(el('div', { className: 'section-card' },
                el('div', { className: 'section-label' }, el('span', { text: t('secTelemetry') }), el('span', { className: 'mono', text: snap.activeCdn })),
                el('div', { className: 'stat-grid' },
                    el('div', { className: 'stat-box' }, el('div', { className: 'stat-num mono', text: `${snap.loaded}/${snap.totalPages}` }), el('div', { className: 'stat-lbl', text: t('statLoaded') })),
                    el('div', { className: 'stat-box' }, el('div', { className: 'stat-num mono', text: String(snap.loading) }), el('div', { className: 'stat-lbl', text: t('statLoading') })),
                    el('div', { className: 'stat-box' }, el('div', { className: 'stat-num mono', style: { color: snap.failed ? 'var(--danger)' : 'var(--accent)' }, text: String(snap.failed) }), el('div', { className: 'stat-lbl', text: t('statFailed') })),
                    el('div', { className: 'stat-box' }, el('div', { className: 'stat-num mono', text: String(snap.evicted) }), el('div', { className: 'stat-lbl', text: t('statEvicted') })),
                    el('div', { className: 'stat-box' }, el('div', { className: 'stat-num mono', text: String(snap.chaptersInDom) }), el('div', { className: 'stat-lbl', text: t('statChapters') })),
                    el('div', { className: 'stat-box' }, el('div', { className: 'stat-num mono', text: `${Store.config.concurrency}×` }), el('div', { className: 'stat-lbl', text: t('statConcurrency') }))
                ),
                el('div', { className: 'btn-row' },
                    el('button', {
                        className: 'btn-secondary btn-sm',
                        type: 'button',
                        onClick: () => this.core.retryAllFailed()
                    }, svgIcon('refresh', 13), t('btnRetryFailed')),
                    el('button', {
                        className: 'btn-secondary btn-sm',
                        type: 'button',
                        onClick: async () => {
                            const cur = this.core.getActiveRecord();
                            if (!cur) return;
                            this.showToast(t('toastTokenRefreshing'));
                            const ok = await this.core.refreshChapterToken(cur.chapterState, true);
                            this.showToast(ok ? t('toastTokenRefreshed') : t('toastTokenUnchanged'));
                        }
                    }, svgIcon('zap', 13), t('btnRefreshToken'))
                )
            ));

            // 2. 智能图床线路监控与手动锁定
            const cdnList = el('div', { className: 'cdn-list' });
            const autoItem = el('div', {
                className: `cdn-item${Store.config.cdnMode === 'auto' ? ' active' : ''}`,
                onClick: () => {
                    Store.config.cdnMode = 'auto';
                    Store.saveConfig();
                    this.renderInspectorBody();
                    this.showToast(t('toastCdnAuto'));
                }
            },
                el('span', {}, el('span', { className: 'cdn-dot ok' }), t('cdnAutoRoute')),
                el('span', { className: 'mono', style: { color: 'var(--accent)', fontSize: '11px' }, text: t('cdnAutoBadge') })
            );
            cdnList.appendChild(autoItem);

            snap.cdnStats.forEach((n) => {
                const dotCls = n.inCooldown ? 'bad' : (n.emaLatencyMs > 1200 ? 'warn' : 'ok');
                const rightTxt = n.inCooldown
                    ? t('cdnCooldown', { sec: n.cooldownLeftSec })
                    : t('cdnLatencyStats', { ms: n.emaLatencyMs, ok: n.successes, fail: n.failures });
                cdnList.appendChild(el('div', {
                    className: `cdn-item${Store.config.cdnMode === n.origin ? ' active' : ''}`,
                    onClick: () => {
                        Store.config.cdnMode = n.origin;
                        Store.saveConfig();
                        this.renderInspectorBody();
                        this.showToast(t('toastCdnPinned', { host: n.host }));
                    }
                },
                    el('span', { className: 'mono' }, el('span', { className: `cdn-dot ${dotCls}` }), n.host),
                    el('span', { className: 'mono', style: { color: 'var(--text-muted)', fontSize: '11px' }, text: rightTxt })
                ));
            });

            body.appendChild(el('div', { className: 'section-card' },
                el('div', { className: 'section-label' }, el('span', { text: t('secCdnRouter') })),
                cdnList
            ));

            // 3. 滑动窗口预加载与内存管理
            body.appendChild(el('div', { className: 'section-card' },
                el('div', { className: 'section-label' }, el('span', { text: t('secPreloadMem') })),
                this._makeRangeControl(t('lblPreloadAhead'), 3, 20, 1, Store.config.preloadAhead, v => t('fmtPages', { v }), (v) => {
                    Store.config.preloadAhead = v;
                    Store.saveConfig();
                    this.core.pumpPreloadQueue();
                }),
                this._makeRangeControl(t('lblConcurrency'), 1, 6, 1, Store.config.concurrency, v => t('fmtThreads', { v }), (v) => {
                    Store.config.concurrency = v;
                    Store.saveConfig();
                    this.core.pumpPreloadQueue();
                }),
                this._makeSwitchRow(t('lblMemReclaim'), t('subMemReclaim'), Store.config.memoryReclaim, (v) => {
                    Store.config.memoryReclaim = v;
                    Store.saveConfig();
                })
            ));

            // 4. 离线归档打包中心
            body.appendChild(el('div', { className: 'section-card' },
                el('div', { className: 'section-label' }, el('span', { text: t('secOfflineExport') }), el('span', { className: 'mono', text: t('badgeLossless') })),
                el('div', { className: 'ctrl-row' },
                    el('span', { text: t('lblArchiveExt') }),
                    this._makeSegControl([
                        { id: 'zip', label: t('optZip') },
                        { id: 'cbz', label: t('optCbz') }
                    ], Store.config.archiveExt, (id) => {
                        Store.config.archiveExt = id;
                        Store.saveConfig();
                    })
                ),
                el('div', { className: 'btn-row' },
                    el('button', {
                        className: 'btn-primary btn-sm',
                        type: 'button',
                        onClick: () => this.core.exportCurrentChapterArchive()
                    }, svgIcon('archive', 14), t('btnExportChapter')),
                    el('button', {
                        className: 'btn-secondary btn-sm',
                        type: 'button',
                        onClick: () => this.core.downloadSinglePage()
                    }, svgIcon('download', 14), t('btnSaveCurrentPage'))
                )
            ));
        }

        _renderControlsTab(body) {
            // 0. 界面语言切换器（自动跟随系统 / English / 简体中文）
            const resolvedLocale = resolveUiLocale();
            const langBadge = Store.config.uiLang === 'auto'
                ? t('langSystemBadge', { lang: resolvedLocale === 'zh' ? 'ZH' : 'EN' })
                : (resolvedLocale === 'zh' ? 'ZH' : 'EN');
            body.appendChild(el('div', { className: 'section-card' },
                el('div', { className: 'section-label' },
                    el('span', { text: t('secLanguage') }),
                    el('span', { className: 'mono', text: langBadge })
                ),
                this._makeSegControl([
                    { id: 'auto', label: t('langAuto') },
                    { id: 'en', label: 'English' },
                    { id: 'zh', label: '简体中文' }
                ], Store.config.uiLang, (id) => {
                    this.setUiLang(id);
                }),
                el('div', { className: 'ctrl-sub', text: t('subLanguage') })
            ));

            body.appendChild(el('div', { className: 'section-card' },
                el('div', { className: 'section-label' }, el('span', { text: t('secUiControls') })),
                this._makeSwitchRow(t('lblLeftMinimap'), t('subLeftMinimap'), Store.config.leftMinimap, (v) => {
                    Store.config.leftMinimap = v;
                    Store.saveConfig();
                    this.core.applyVisualSettings();
                }),
                this._makeSwitchRow(t('lblAutoHideHud'), t('subAutoHideHud'), Store.config.autoHideHud, (v) => {
                    Store.config.autoHideHud = v;
                    Store.saveConfig();
                    if (!v) this.wakeHud(true);
                    else this._scheduleHudSleep();
                }),
                this._makeSwitchRow(t('lblPageActions'), t('subPageActions'), Store.config.showPageActions, (v) => {
                    Store.config.showPageActions = v;
                    Store.saveConfig();
                    this.core.applyVisualSettings();
                }),
                this._makeSwitchRow(t('lblClickZones'), t('subClickZones'), Store.config.clickZones, (v) => {
                    Store.config.clickZones = v;
                    Store.saveConfig();
                }),
                this._makeSwitchRow(t('lblSpaNav'), t('subSpaNav'), Store.config.spaNavigation, (v) => {
                    Store.config.spaNavigation = v;
                    Store.saveConfig();
                }),
                this._makeRangeControl(t('lblLoupeZoom'), 1.8, 5.0, 0.2, Store.config.loupeZoom, v => `${v.toFixed(1)}x`, (v) => {
                    Store.config.loupeZoom = v;
                    Store.saveConfig();
                })
            ));

            // 快捷键速查表
            const shortcuts = [
                [t('kbdPalette'), 'Ctrl/⌘+K'],
                [t('kbdModes'), '1 / 2 / 3 / 4'],
                [t('kbdPageTurn'), '← / → / A / D'],
                [t('kbdChapTurn'), '[ / ]'],
                [t('kbdLoupe'), t('kbdHoldZ')],
                [t('kbdCoverOffset'), 'O'],
                [t('kbdCatalog'), 'C'],
                [t('kbdLibrary'), 'B'],
                [t('kbdOverview'), 'M'],
                [t('kbdAutoPlay'), t('kbdPSpace')],
                [t('kbdZoomReset'), '+ / - / 0'],
                [t('kbdRotate'), 'R'],
                [t('kbdZen'), 'H'],
                [t('kbdFullSettings'), 'F / G']
            ];
            const kbdGrid = el('div', { className: 'kbd-list' });
            shortcuts.forEach(([desc, key]) => {
                kbdGrid.appendChild(el('div', { className: 'kbd-item' }, el('span', { text: desc }), el('kbd', { text: key })));
            });
            body.appendChild(el('div', { className: 'section-card' },
                el('div', { className: 'section-label' }, el('span', { text: t('secShortcuts') })),
                kbdGrid
            ));

            // 数据导入导出与退出
            body.appendChild(el('div', { className: 'section-card' },
                el('div', { className: 'section-label' }, el('span', { text: t('secDataMgmt') })),
                el('div', { className: 'btn-row' },
                    el('button', {
                        className: 'btn-secondary btn-sm',
                        type: 'button',
                        onClick: () => {
                            const blob = new Blob([Store.exportAllData()], { type: 'application/json;charset=utf-8' });
                            this.core._triggerBlobDownload(blob, `${t('backupFilenamePrefix')}-${todayKey()}.json`);
                            this.showToast(t('toastBackupExported'));
                        }
                    }, svgIcon('download', 13), t('btnExportBackup')),
                    el('button', {
                        className: 'btn-secondary btn-sm',
                        type: 'button',
                        onClick: () => this.importInputEl.click()
                    }, svgIcon('upload', 13), t('btnImportBackup'))
                ),
                el('div', { className: 'btn-row' },
                    el('button', {
                        className: 'btn-secondary btn-sm',
                        type: 'button',
                        onClick: () => {
                            Store.config = sanitizeConfig(DEFAULT_CONFIG);
                            Store.saveConfig();
                            this.core.applyVisualSettings();
                            this.applyLanguageChange(false);
                            this.showToast(t('toastConfigReset'));
                        }
                    }, svgIcon('rotateCcw', 13), t('btnResetConfig')),
                    el('button', {
                        className: 'btn-danger btn-sm',
                        type: 'button',
                        onClick: () => this.togglePureMode(false)
                    }, svgIcon('logOut', 13), t('btnExitNative'))
                )
            ));
        }

        /* ----- 左侧全话目录抽屉 (C) ----- */
        _buildCatalogDrawer(app) {
            this.catalogTitleEl = el('div', { className: 'drawer-title', text: t('catalogTitle') });
            this.catalogSortBtn = el('button', {
                className: 'icon-btn',
                type: 'button',
                title: t('tipToggleSort'),
                onClick: () => {
                    this.catalogSortAsc = !this.catalogSortAsc;
                    this.renderCatalogBody();
                }
            }, svgIcon('arrowUpDown', 15));
            this.catalogRefreshBtn = el('button', {
                className: 'icon-btn',
                type: 'button',
                title: t('tipRefreshCatalog'),
                onClick: async () => {
                    this.showToast(t('toastRefreshingCatalog'));
                    await this.core.fetchCatalog(this.core.currentBid, true);
                    this.renderCatalogBody();
                }
            }, svgIcon('refresh', 15));
            this.catalogCloseBtn = el('button', {
                className: 'icon-btn',
                type: 'button',
                title: t('tipCloseEsc'),
                onClick: () => this.setCatalogOpen(false)
            }, svgIcon('x', 16));

            const head = el('div', { className: 'drawer-head' },
                el('div', { className: 'drawer-title-group' },
                    svgIcon('list', 16),
                    this.catalogTitleEl
                ),
                el('div', { style: { display: 'flex', gap: '4px' } },
                    this.catalogSortBtn,
                    this.catalogRefreshBtn,
                    this.catalogCloseBtn
                )
            );
            this.catalogBodyEl = el('div', { className: 'drawer-body' });
            this.catalogDrawerEl = el('aside', { className: 'drawer left', id: 'catalog-drawer' }, head, this.catalogBodyEl);
            app.appendChild(this.catalogDrawerEl);
        }

        async setCatalogOpen(open) {
            this.catalogOpen = open;
            if (open) {
                this.setInspectorOpen(false);
                if (Store.config.zenMode) this.toggleZenMode(false);
                this.wakeHud();
            }
            this.catalogDrawerEl.classList.toggle('open', open);
            if (open) {
                const cached = this.core.catalogCache.get(this.core.currentBid);
                if (!cached) {
                    clearNode(this.catalogBodyEl);
                    this.catalogBodyEl.appendChild(el('div', { className: 'page-placeholder' },
                        el('div', { className: 'spinner' }),
                        el('span', { text: t('catalogLoading') })
                    ));
                    await this.core.fetchCatalog(this.core.currentBid);
                }
                this.renderCatalogBody();
                requestAnimationFrame(() => {
                    const curBtn = this.catalogBodyEl.querySelector('.chap-card.current');
                    if (curBtn) curBtn.scrollIntoView({ block: 'center', behavior: 'auto' });
                });
            } else {
                this._scheduleHudSleep();
            }
        }

        renderCatalogBody() {
            const body = this.catalogBodyEl;
            clearNode(body);

            const bid = this.core.currentBid;
            const curRec = this.core.getActiveRecord();
            const curCid = curRec ? Number(curRec.cid) : 0;
            const cat = this.core.catalogCache.get(bid);

            if (!cat) {
                body.appendChild(el('div', { className: 'page-placeholder' },
                    svgIcon('alertTriangle', 22),
                    el('span', { text: t('catalogError') }),
                    el('a', { className: 'btn-primary btn-sm', href: `/comic/${bid}/`, text: t('btnOpenComicHome') })
                ));
                return;
            }

            // 作品卡片
            const isFav = Store.isComicFavorited(bid);
            const coverEl = cat.cover
                ? el('img', { className: 'catalog-cover', src: cat.cover, alt: cat.title })
                : el('div', { className: 'catalog-cover', style: { display: 'flex', alignItems: 'center', justifyContent: 'center' } }, svgIcon('bookOpen', 22));

            const favBtn = el('button', {
                className: isFav ? 'btn-primary btn-sm' : 'btn-secondary btn-sm',
                type: 'button',
                style: { marginTop: 'auto', alignSelf: 'flex-start' },
                onClick: () => {
                    this._toggleFavoriteCurrentComic();
                    this.renderCatalogBody();
                }
            }, svgIcon('star', 13, 2, isFav), isFav ? t('btnInBookshelf') : t('btnAddBookshelf'));

            body.appendChild(el('div', { className: 'catalog-hero' },
                coverEl,
                el('div', { className: 'catalog-meta' },
                    el('div', { className: 'catalog-name', text: cat.title || (curRec ? curRec.bname : '') }),
                    cat.author ? el('div', { className: 'catalog-sub', text: t('catalogAuthor', { author: cat.author }) }) : null,
                    el('div', {
                        className: 'catalog-sub',
                        text: `${cat.status || t('catalogStatusDefault')} · ${t('catalogTotalChapters', { n: cat.totalChapters })}${cat.updated ? ` · ${cat.updated}` : ''}`
                    }),
                    favBtn
                )
            ));

            // 搜索框
            const searchInput = el('input', {
                className: 'search-input',
                type: 'search',
                placeholder: t('catalogSearchPlaceholder'),
                value: this.catalogSearch
            });
            searchInput.addEventListener('input', (e) => {
                this.catalogSearch = e.target.value;
                renderGridOnly();
            });
            body.appendChild(searchInput);

            // 分组芯片
            if (cat.groups.length > 1) {
                if (this.catalogGroupIdx >= cat.groups.length) this.catalogGroupIdx = 0;
                const chipBar = el('div', { className: 'chip-bar' });
                cat.groups.forEach((g, idx) => {
                    chipBar.appendChild(el('button', {
                        className: `chip${idx === this.catalogGroupIdx ? ' active' : ''}`,
                        type: 'button',
                        text: `${g.title} (${g.chapters.length})`,
                        onClick: () => {
                            this.catalogGroupIdx = idx;
                            this.renderCatalogBody();
                        }
                    }));
                });
                body.appendChild(chipBar);
            }

            const gridWrap = el('div', { className: 'chapter-grid' });
            body.appendChild(gridWrap);

            const renderGridOnly = () => {
                clearNode(gridWrap);
                const group = cat.groups[this.catalogGroupIdx] || cat.groups[0];
                if (!group) return;
                let list = group.chapters.slice();
                if (this.catalogSortAsc) list.reverse();

                const q = this.catalogSearch.trim().toLowerCase();
                if (q) {
                    list = list.filter(c => c.title.toLowerCase().includes(q) || String(c.cid).includes(q));
                }

                if (!list.length) {
                    gridWrap.appendChild(el('div', {
                        style: { gridColumn: '1 / -1', textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '12.5px' },
                        text: t('catalogEmptyMatch')
                    }));
                    return;
                }

                for (const ch of list) {
                    const isCur = ch.cid === curCid;
                    const isRead = Store.isChapterRead(bid, ch.cid);
                    const btn = el('button', {
                        className: `chap-card${isCur ? ' current' : (isRead ? ' read' : '')}`,
                        type: 'button',
                        title: `${ch.title} ${ch.pagesText}`,
                        onClick: () => {
                            this.setCatalogOpen(false);
                            this.core.navigateToChapter(ch.url);
                        }
                    },
                        el('span', { className: 'chap-card-title', text: ch.title }),
                        ch.pagesText ? el('span', { className: 'chap-card-pages mono', text: ch.pagesText }) : null
                    );
                    gridWrap.appendChild(btn);
                }
            };
            renderGridOnly();
        }

        /* ----- 书架 / 阅读历史 / 名场面书签中心 (B) ----- */
        _buildLibraryModal(app) {
            this.libTabBtns = new Map();
            this.libTabEntries = [];
            const tabDefs = [
                { id: 'favorites', labelKey: 'libTabFavorites', icon: 'star' },
                { id: 'history', labelKey: 'libTabHistory', icon: 'clock' },
                { id: 'bookmarks', labelKey: 'libTabBookmarks', icon: 'bookmark' }
            ];
            const tabStrip = el('div', { className: 'tab-strip' });
            tabDefs.forEach((tab) => {
                const labelEl = el('span', { text: t(tab.labelKey) });
                const btn = el('button', {
                    className: 'tab-btn',
                    type: 'button',
                    onClick: () => {
                        this.libraryTab = tab.id;
                        this._syncLibraryTabs();
                        this.renderLibraryBody();
                    }
                }, svgIcon(tab.icon, 14), labelEl);
                this.libTabBtns.set(tab.id, btn);
                this.libTabEntries.push({ id: tab.id, btn, labelEl, labelKey: tab.labelKey });
                tabStrip.appendChild(btn);
            });

            this.libBodyEl = el('div', { className: 'drawer-body' });
            this.libStatsBarEl = el('div', {
                className: 'ctrl-row mono',
                style: {
                    padding: '10px 16px',
                    borderTop: '1px solid var(--border)',
                    background: 'var(--surface-subtle)',
                    fontSize: '11.5px',
                    color: 'var(--text-sec)'
                }
            });

            this.libTitleEl = el('div', { className: 'drawer-title', text: t('libraryTitle') });
            this.libCloseBtn = el('button', {
                className: 'icon-btn',
                type: 'button',
                title: t('tipCloseEsc'),
                onClick: () => this.setLibraryOpen(false)
            }, svgIcon('x', 16));

            const panel = el('div', { className: 'modal-panel' },
                el('div', { className: 'drawer-head' },
                    el('div', { className: 'drawer-title-group' }, svgIcon('library', 17), this.libTitleEl),
                    this.libCloseBtn
                ),
                tabStrip,
                this.libBodyEl,
                this.libStatsBarEl
            );

            this.libraryModalEl = el('div', { className: 'modal-backdrop', id: 'library-modal' }, panel);
            this.libraryModalEl.addEventListener('mousedown', (e) => {
                if (e.target === this.libraryModalEl) this.setLibraryOpen(false);
            });
            app.appendChild(this.libraryModalEl);
            this._syncLibraryTabs();
        }

        _syncLibraryTabs() {
            this.libTabBtns.forEach((b, id) => b.classList.toggle('active', id === this.libraryTab));
        }

        setLibraryOpen(open) {
            this.libraryOpen = open;
            if (open) {
                this.setInspectorOpen(false);
                this.setCatalogOpen(false);
                this.setOverviewOpen(false);
                this.renderLibraryBody();
            }
            this.libraryModalEl.classList.toggle('open', open);
        }

        renderLibraryBody() {
            const body = this.libBodyEl;
            clearNode(body);

            const search = el('input', {
                className: 'search-input',
                type: 'search',
                placeholder: t('libSearchPlaceholder'),
                value: this.librarySearch
            });
            search.addEventListener('input', (e) => {
                this.librarySearch = e.target.value;
                renderItems();
            });
            body.appendChild(search);

            const listEl = el('div', { className: 'library-list' });
            body.appendChild(listEl);

            const renderItems = () => {
                clearNode(listEl);
                const q = this.librarySearch.trim().toLowerCase();

                if (this.libraryTab === 'bookmarks') {
                    let bms = Store.bookmarks.slice();
                    if (q) {
                        bms = bms.filter(b =>
                            b.bname.toLowerCase().includes(q) ||
                            b.cname.toLowerCase().includes(q) ||
                            (b.note || '').toLowerCase().includes(q)
                        );
                    }
                    if (!bms.length) {
                        listEl.appendChild(el('div', {
                            style: { gridColumn: '1 / -1', textAlign: 'center', padding: '42px', color: 'var(--text-muted)' },
                            text: t('libEmptyBookmarks')
                        }));
                        return;
                    }
                    bms.forEach((bm) => {
                        const card = el('div', { className: 'lib-card' },
                            el('div', { className: 'lib-thumb', style: { color: '#fbbf24' } }, svgIcon('bookmark', 20, 2, true)),
                            el('div', { className: 'lib-info' },
                                el('div', { className: 'lib-title', text: bm.bname }),
                                el('div', { className: 'lib-sub mono', text: `${bm.cname} · ${t('libPageProgress', { page: bm.page, total: bm.totalPages })}` }),
                                bm.note ? el('div', { className: 'ctrl-sub', text: t('libBookmarkNote', { note: bm.note }) }) : null,
                                el('div', { className: 'lib-foot' },
                                    el('span', { text: formatRelativeTime(bm.createdAt) }),
                                    el('div', { style: { display: 'flex', gap: '4px' } },
                                        el('button', {
                                            className: 'btn-primary btn-sm',
                                            type: 'button',
                                            text: t('btnJumpTo'),
                                            onClick: () => {
                                                this.setLibraryOpen(false);
                                                this.core.navigateToChapter(bm.url, bm.page);
                                            }
                                        }),
                                        el('button', {
                                            className: 'icon-btn danger',
                                            type: 'button',
                                            style: { width: '26px', height: '26px' },
                                            title: t('tipDeleteBookmark'),
                                            onClick: () => {
                                                Store.removeBookmarkById(bm.id);
                                                renderItems();
                                                this.refreshAllUi();
                                            }
                                        }, svgIcon('trash', 13))
                                    )
                                )
                            )
                        );
                        listEl.appendChild(card);
                    });
                    return;
                }

                let entries = Object.values(Store.history);
                if (this.libraryTab === 'favorites') {
                    entries = entries.filter(e => e.favorited);
                }
                entries.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
                if (q) {
                    entries = entries.filter(e =>
                        (e.bname || '').toLowerCase().includes(q) ||
                        (e.lastCname || '').toLowerCase().includes(q)
                    );
                }

                if (!entries.length) {
                    listEl.appendChild(el('div', {
                        style: { gridColumn: '1 / -1', textAlign: 'center', padding: '42px', color: 'var(--text-muted)' },
                        text: this.libraryTab === 'favorites' ? t('libEmptyFavorites') : t('libEmptyHistory')
                    }));
                    return;
                }

                entries.forEach((item) => {
                    const pct = Math.min(100, Math.round(((item.page || 1) / Math.max(1, item.totalPages || 1)) * 100));
                    const thumb = item.cover
                        ? el('img', { className: 'lib-thumb', src: item.cover, alt: item.bname })
                        : el('div', { className: 'lib-thumb' }, svgIcon('bookOpen', 19));

                    const card = el('div', { className: 'lib-card' },
                        thumb,
                        el('div', { className: 'lib-info' },
                            el('div', { className: 'lib-title', text: item.bname, title: item.bname }),
                            el('div', { className: 'lib-sub', text: `${item.lastCname || t('libNotStarted')} · ${t('libPageProgress', { page: item.page, total: item.totalPages })}` }),
                            el('div', { className: 'lib-progress-bar' }, el('div', { className: 'lib-progress-fill', style: { width: `${pct}%` } })),
                            el('div', { className: 'lib-foot' },
                                el('span', { text: formatRelativeTime(item.updatedAt) }),
                                el('div', { style: { display: 'flex', gap: '4px' } },
                                    el('button', {
                                        className: 'btn-primary btn-sm',
                                        type: 'button',
                                        text: t('btnContinue'),
                                        onClick: () => {
                                            this.setLibraryOpen(false);
                                            this.core.navigateToChapter(item.lastUrl, item.page);
                                        }
                                    }),
                                    el('button', {
                                        className: `icon-btn${item.favorited ? ' gold' : ''}`,
                                        type: 'button',
                                        style: { width: '26px', height: '26px' },
                                        title: item.favorited ? t('tipRemoveBookshelf') : t('tipAddBookshelf'),
                                        onClick: () => {
                                            Store.toggleFavoriteComic(item.bid);
                                            renderItems();
                                            this.refreshAllUi();
                                        }
                                    }, svgIcon('star', 13, 2, item.favorited)),
                                    el('button', {
                                        className: 'icon-btn danger',
                                        type: 'button',
                                        style: { width: '26px', height: '26px' },
                                        title: t('tipRemoveRecord'),
                                        onClick: () => {
                                            Store.removeHistoryItem(item.bid);
                                            renderItems();
                                        }
                                    }, svgIcon('trash', 13))
                                )
                            )
                        )
                    );
                    listEl.appendChild(card);
                });
            };
            renderItems();

            // 底部阅读统计栏
            const today = Store.stats.daily[todayKey()] || { pages: 0, seconds: 0 };
            clearNode(this.libStatsBarEl);
            this.libStatsBarEl.appendChild(el('span', {
                text: t('libStatsToday', { pages: today.pages, dur: formatDuration(today.seconds) })
            }));
            this.libStatsBarEl.appendChild(el('span', {
                text: t('libStatsTotal', {
                    pages: Store.stats.totalPagesRead,
                    dur: formatDuration(Store.stats.totalSeconds),
                    bms: Store.bookmarks.length
                })
            }));
        }

        /* ----- 缩略图平铺总览模态 (M) ----- */
        _buildOverviewModal(app) {
            this.overviewTitleEl = el('div', { className: 'drawer-title', text: t('overviewTitleDefault') });
            this.overviewCloseBtn = el('button', {
                className: 'icon-btn',
                type: 'button',
                title: t('tipCloseEsc'),
                onClick: () => this.setOverviewOpen(false)
            }, svgIcon('x', 16));
            this.overviewBodyEl = el('div', { className: 'drawer-body' });
            const panel = el('div', { className: 'modal-panel wide' },
                el('div', { className: 'drawer-head' },
                    el('div', { className: 'drawer-title-group' }, svgIcon('grid', 17), this.overviewTitleEl),
                    this.overviewCloseBtn
                ),
                this.overviewBodyEl
            );
            this.overviewModalEl = el('div', { className: 'modal-backdrop', id: 'overview-modal' }, panel);
            this.overviewModalEl.addEventListener('mousedown', (e) => {
                if (e.target === this.overviewModalEl) this.setOverviewOpen(false);
            });
            app.appendChild(this.overviewModalEl);
        }

        setOverviewOpen(open) {
            this.overviewOpen = open;
            if (open) {
                this.setInspectorOpen(false);
                this.setCatalogOpen(false);
                this.setLibraryOpen(false);
                this.renderOverviewBody();
            }
            this.overviewModalEl.classList.toggle('open', open);
        }

        renderOverviewBody() {
            clearNode(this.overviewBodyEl);
            const cur = this.core.getActiveRecord();
            if (!cur) return;
            const chapterRecs = this.core.pageRecords.filter(r => r.cid === cur.cid);
            this.overviewTitleEl.textContent = t('overviewTitleChapter', { cname: cur.cname, n: chapterRecs.length });

            const grid = el('div', { className: 'overview-grid' });
            chapterRecs.forEach((rec) => {
                const isCur = rec.globalIdx === this.core.activeGlobalIdx;
                const isBm = Boolean(Store.findBookmark(rec.bid, rec.cid, rec.pageNum));
                const card = el('div', {
                    className: `ov-card${isCur ? ' current' : ''}`,
                    onClick: () => {
                        this.setOverviewOpen(false);
                        this.core.jumpToGlobalIndex(rec.globalIdx, false);
                    }
                });

                if (rec.loadedSrc) {
                    card.appendChild(el('img', { src: rec.loadedSrc, alt: `P${rec.pageNum}`, loading: 'lazy' }));
                } else {
                    card.appendChild(el('div', {
                        className: 'mono',
                        style: { color: 'var(--text-muted)', fontSize: '12px' },
                        text: rec.status === 'error' ? t('ovLoadFailed') : t('ovPageLabel', { page: rec.pageNum })
                    }));
                }

                const badges = [];
                if (rec.isSpread) badges.push(t('ovBadgeSpread'));
                if (isBm) badges.push('★');
                card.appendChild(el('div', { className: 'ov-label mono' },
                    el('span', { text: t('ovCardPage', { pad: String(rec.pageNum).padStart(2, '0') }) }),
                    el('span', { style: { color: isBm ? '#fbbf24' : 'var(--accent)' }, text: badges.join(' ') })
                ));
                grid.appendChild(card);
            });
            this.overviewBodyEl.appendChild(grid);
        }

        /* ----- Linear 风格全局指令面板 (Cmd/Ctrl + K) ----- */
        _buildCommandPalette(app) {
            this.paletteInputEl = el('input', {
                className: 'palette-input',
                type: 'text',
                placeholder: t('palettePlaceholder')
            });
            this.paletteInputEl.addEventListener('input', () => {
                this.paletteSelectedIdx = 0;
                this._renderPaletteList();
            });
            this.paletteInputEl.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    if (this.paletteItems.length) {
                        this.paletteSelectedIdx = (this.paletteSelectedIdx + 1) % this.paletteItems.length;
                        this._syncPaletteSelection();
                    }
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    if (this.paletteItems.length) {
                        this.paletteSelectedIdx = (this.paletteSelectedIdx - 1 + this.paletteItems.length) % this.paletteItems.length;
                        this._syncPaletteSelection();
                    }
                } else if (e.key === 'Enter') {
                    e.preventDefault();
                    const picked = this.paletteItems[this.paletteSelectedIdx];
                    if (picked) {
                        this.setPaletteOpen(false);
                        picked.run();
                    }
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    this.setPaletteOpen(false);
                }
            });

            this.paletteListEl = el('div', { className: 'palette-list' });
            const panel = el('div', { className: 'modal-panel palette' },
                el('div', { className: 'palette-head' },
                    svgIcon('search', 17),
                    this.paletteInputEl,
                    el('kbd', { text: 'Esc' })
                ),
                this.paletteListEl
            );
            this.paletteModalEl = el('div', { className: 'modal-backdrop', id: 'palette-modal' }, panel);
            this.paletteModalEl.addEventListener('mousedown', (e) => {
                if (e.target === this.paletteModalEl) this.setPaletteOpen(false);
            });
            app.appendChild(this.paletteModalEl);
        }

        setPaletteOpen(open) {
            this.paletteOpen = open;
            this.paletteModalEl.classList.toggle('open', open);
            if (open) {
                this.paletteInputEl.value = '';
                this.paletteSelectedIdx = 0;
                this._renderPaletteList();
                requestAnimationFrame(() => this.paletteInputEl.focus());
            } else {
                this.core.viewportEl.focus({ preventScroll: true });
            }
        }

        _buildPaletteCatalog() {
            const cur = this.core.getActiveRecord();
            const actions = [
                { icon: 'scrollVert', title: t('cmdModeVertical'), kbd: '1', kw: 'vertical scroll pubuliu webtoon 条漫 瀑布流', run: () => this.core.setReadingMode('vertical') },
                { icon: 'singlePage', title: t('cmdModeSingle'), kbd: '2', kw: 'single page danye 单页', run: () => this.core.setReadingMode('single') },
                { icon: 'doublePage', title: t('cmdModeDoubleRtl'), kbd: '3', kw: 'double rtl shuangye rimang youkai 双页 右开', run: () => this.core.setReadingMode('double-rtl') },
                { icon: 'bookOpen', title: t('cmdModeDoubleLtr'), kbd: '4', kw: 'double ltr shuangye zuokai 双页 左开', run: () => this.core.setReadingMode('double-ltr') },
                { icon: 'columns', title: t('cmdCoverOffset'), kbd: 'O', kw: 'cover offset fengmian 封面 偏移', run: () => this._toggleCoverOffset() },
                { icon: 'list', title: t('cmdOpenCatalog'), kbd: 'C', kw: 'catalog chapter mulu 目录 章节', run: () => this.setCatalogOpen(true) },
                { icon: 'grid', title: t('cmdOpenOverview'), kbd: 'M', kw: 'overview grid suoluetu 缩略图 总览', run: () => this.setOverviewOpen(true) },
                { icon: 'library', title: t('cmdOpenLibrary'), kbd: 'B', kw: 'bookshelf history bookmark shujia 书架 历史 书签', run: () => this.setLibraryOpen(true) },
                { icon: 'sliders', title: t('cmdOpenStudio'), kbd: 'G', kw: 'settings inspector studio shezhi 设置 工作室', run: () => this.setInspectorOpen(true) },
                { icon: 'play', title: t('cmdToggleAutoPlay'), kbd: 'P', kw: 'autoplay scroll zidong 自动 翻页', run: () => this.core.toggleAutoPlay() },
                { icon: 'zoomIn', title: t('cmdToggleLoupe'), kbd: 'Shift+Z', kw: 'loupe magnifier fangdajing 放大镜', run: () => this.core.toggleLoupePinned() },
                { icon: 'bookmark', title: t('cmdToggleBookmark'), kbd: '', kw: 'bookmark shuqian 书签 收藏', run: () => this.core.toggleBookmarkForRecord(cur) },
                { icon: 'rotateCw', title: t('cmdRotatePage'), kbd: 'R', kw: 'rotate xuanzhuan 旋转', run: () => this.core.rotateRecord(cur, 90) },
                { icon: 'archive', title: t('cmdExportArchive', { ext: Store.config.archiveExt }), kbd: '', kw: 'download zip cbz xiazai 打包 下载', run: () => this.core.exportCurrentChapterArchive() },
                { icon: 'download', title: t('cmdSavePage'), kbd: '', kw: 'save image baocun 保存 原图', run: () => this.core.downloadSinglePage(cur) },
                { icon: 'sparkles', title: t('cmdToneInk'), kbd: '', kw: 'tone ink quhui 去灰 黑白', run: () => { Store.config.tonePreset = 'ink'; Store.saveConfig(); this.core.applyVisualSettings(); this.showToast(t('toastToneInk')); } },
                { icon: 'sparkles', title: t('cmdTonePaper'), kbd: '', kw: 'tone paper nuanzhi 暖纸 护眼', run: () => { Store.config.tonePreset = 'paper'; Store.saveConfig(); this.core.applyVisualSettings(); this.showToast(t('toastTonePaper')); } },
                { icon: 'sparkles', title: t('cmdToneInvert'), kbd: '', kw: 'tone invert fanse 反色 暗夜', run: () => { Store.config.tonePreset = 'oled-invert'; Store.saveConfig(); this.core.applyVisualSettings(); this.showToast(t('toastToneInvert')); } },
                { icon: 'sparkles', title: t('cmdToneOriginal'), kbd: '', kw: 'tone original yuantu 原图 还原', run: () => { Store.config.tonePreset = 'original'; Store.saveConfig(); this.core.applyVisualSettings(); this.showToast(t('toastToneOriginal')); } },
                { icon: 'eyeOff', title: t('cmdToggleZen'), kbd: 'H', kw: 'zen hide chan 禅模式', run: () => this.toggleZenMode() },
                { icon: 'maximize', title: t('cmdToggleFullscreen'), kbd: 'F', kw: 'fullscreen quanping 全屏', run: () => this.toggleFullscreen() },
                { icon: 'chevronsLeft', title: t('cmdPrevChapter'), kbd: '[', kw: 'prev chapter shangyihua 上一话', run: () => this._jumpPrevChapter() },
                { icon: 'chevronsRight', title: t('cmdNextChapter'), kbd: ']', kw: 'next chapter xiayihua 下一话', run: () => this._jumpNextChapter() },
                { icon: 'refresh', title: t('cmdRetryFailed'), kbd: '', kw: 'retry failed chongshi 重试 失败', run: () => this.core.retryAllFailed() },
                { icon: 'settings', title: t('cmdLangAuto'), kbd: '', kw: 'language lang auto system yuyan 语言 自动 系统', run: () => this.setUiLang('auto') },
                { icon: 'settings', title: t('cmdLangEn'), kbd: '', kw: 'language lang english yingwen 英文 语言', run: () => this.setUiLang('en') },
                { icon: 'settings', title: t('cmdLangZh'), kbd: '', kw: 'language lang chinese zhongwen 中文 语言', run: () => this.setUiLang('zh') },
                { icon: 'logOut', title: t('cmdExitReader'), kbd: '', kw: 'exit native tuichu 退出 原版', run: () => this.togglePureMode(false) }
            ];

            // 合并已缓存目录中的章节以便直接搜索跳转
            const cat = this.core.catalogCache.get(this.core.currentBid);
            if (cat && cat.groups) {
                for (const g of cat.groups) {
                    for (const ch of g.chapters) {
                        actions.push({
                            icon: 'bookOpen',
                            title: t('cmdJumpChapter', { title: ch.title }),
                            sub: `${g.title} ${ch.pagesText}`,
                            kbd: t('kbdSpa'),
                            kw: `${ch.title} ${ch.cid} chapter zhangjie`,
                            run: () => this.core.navigateToChapter(ch.url)
                        });
                    }
                }
            }
            return actions;
        }

        _renderPaletteList() {
            clearNode(this.paletteListEl);
            const rawQ = this.paletteInputEl.value.trim();
            const q = rawQ.toLowerCase();
            const items = [];

            // 智能页码直达：支持 "12" / "#12" / "p12"
            const pageMatch = rawQ.match(/^[#pP]?\s*(\d+)$/);
            const cur = this.core.getActiveRecord();
            if (pageMatch && cur) {
                const targetP = clamp(parseInt(pageMatch[1], 10), 1, cur.totalPages);
                items.push({
                    icon: 'zap',
                    title: t('cmdJumpPage', { page: targetP }),
                    sub: t('cmdJumpPageSub', { cname: cur.cname, total: cur.totalPages }),
                    kbd: t('kbdEnter'),
                    run: () => this.core.jumpToCurrentChapterPage(targetP, false)
                });
            }

            const all = this._buildPaletteCatalog();
            const matched = q
                ? all.filter(a => a.title.toLowerCase().includes(q) || (a.kw && a.kw.toLowerCase().includes(q)))
                : all.slice(0, 14);

            items.push(...matched.slice(0, 22));
            this.paletteItems = items;

            if (!items.length) {
                this.paletteListEl.appendChild(el('div', {
                    style: { padding: '26px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' },
                    text: t('paletteEmpty')
                }));
                return;
            }

            items.forEach((item, idx) => {
                const btn = el('button', {
                    className: `palette-item${idx === this.paletteSelectedIdx ? ' selected' : ''}`,
                    type: 'button',
                    onMouseenter: () => {
                        this.paletteSelectedIdx = idx;
                        this._syncPaletteSelection();
                    },
                    onClick: () => {
                        this.setPaletteOpen(false);
                        item.run();
                    }
                },
                    el('div', { className: 'palette-item-left' },
                        svgIcon(item.icon || 'zap', 15),
                        el('span', { text: item.title }),
                        item.sub ? el('span', { className: 'palette-item-sub', text: item.sub }) : null
                    ),
                    item.kbd ? el('kbd', { text: item.kbd }) : null
                );
                this.paletteListEl.appendChild(btn);
            });
        }

        _syncPaletteSelection() {
            const nodes = this.paletteListEl.querySelectorAll('.palette-item');
            nodes.forEach((n, idx) => {
                const sel = idx === this.paletteSelectedIdx;
                n.classList.toggle('selected', sel);
                if (sel) n.scrollIntoView({ block: 'nearest' });
            });
        }

        /* ----- 左侧导览舱同步、HUD 刷新与自动隐身 ----- */
        syncMinimap() {
            const cur = this.core.getActiveRecord();
            if (!cur) return;
            const chapterRecs = this.core.pageRecords.filter(r => r.cid === cur.cid);
            if (this.lastMinimapCid !== cur.cid || this.dockPagesEl.childElementCount !== chapterRecs.length) {
                this.lastMinimapCid = cur.cid;
                clearNode(this.dockPagesEl);
                chapterRecs.forEach((rec) => {
                    const dot = el('button', {
                        className: 'dock-dot mono',
                        type: 'button',
                        text: String(rec.pageNum).padStart(2, '0'),
                        onClick: () => this.core.jumpToGlobalIndex(rec.globalIdx, true)
                    });
                    rec.dotEl = dot;
                    this.dockPagesEl.appendChild(dot);
                });
            }

            this.dockProgressEl.textContent = `${cur.pageNum}/${cur.totalPages}`;
            chapterRecs.forEach((rec) => {
                const dot = rec.dotEl;
                if (!dot) return;
                const isCur = rec.globalIdx === this.core.activeGlobalIdx;
                const isBm = Boolean(Store.findBookmark(rec.bid, rec.cid, rec.pageNum));
                dot.classList.toggle('st-loaded', rec.status === 'loaded');
                dot.classList.toggle('st-loading', rec.status === 'loading');
                dot.classList.toggle('st-error', rec.status === 'error');
                dot.classList.toggle('is-bookmarked', isBm);
                dot.classList.toggle('current', isCur);
                if (isCur) dot.scrollIntoView({ block: 'nearest' });
            });
        }

        _updateHudFailedChip() {
            const failCount = this.core.pageRecords.filter(r => r.status === 'error').length;
            this.hudFailedCountEl.textContent = String(failCount);
            this.hudFailedChip.hidden = failCount === 0;
        }

        refreshAllUi() {
            const cur = this.core.getActiveRecord();
            if (!cur) return;

            this.tbBookEl.textContent = cur.bname;
            this.tbChapEl.textContent = cur.cname;

            // 追更书架星标
            const isFav = Store.isComicFavorited(cur.bid);
            this.tbFavBtn.classList.toggle('gold', isFav);
            clearNode(this.tbFavBtn);
            this.tbFavBtn.appendChild(svgIcon('star', 15, 2, isFav));

            // 模式按钮高亮
            const mode = this.core.getEff('mode');
            this.modeBtns.forEach((btn, id) => btn.classList.toggle('active', id === mode));

            // 双页封面偏移按钮
            const isDouble = this.core.isDoubleMode();
            this.tbOffsetBtn.hidden = !isDouble;
            const offsetOn = Boolean(this.core.getEff('coverOffset'));
            this.tbOffsetBtn.classList.toggle('active', offsetOn);
            this.tbOffsetBtn.textContent = offsetOn ? t('btnCoverSolo') : t('btnCoverPaired');

            // 页码显示
            let pageLabel = t('hudPageSingle', { page: cur.pageNum, total: cur.totalPages });
            if (isDouble) {
                const sp = this.core.spreads[this.core.activeSpreadIdx];
                if (sp && sp.pages.length === 2) {
                    pageLabel = t('hudPageSpread', { p1: sp.pages[0].pageNum, p2: sp.pages[1].pageNum, total: cur.totalPages });
                }
            }
            this.hudPageBadgeEl.textContent = pageLabel;
            this.hudScrubberEl.max = String(cur.totalPages);
            this.hudScrubberEl.value = String(cur.pageNum);

            // 书签状态
            const isBm = Boolean(Store.findBookmark(cur.bid, cur.cid, cur.pageNum));
            this.hudBookmarkBtn.classList.toggle('gold', isBm);
            clearNode(this.hudBookmarkBtn);
            this.hudBookmarkBtn.appendChild(svgIcon('bookmark', 15, 2, isBm));

            // 自动播放按钮状态
            const playing = this.core.isAutoPlaying();
            this.hudAutoBtn.classList.toggle('active', playing);
            clearNode(this.hudAutoBtn);
            this.hudAutoBtn.appendChild(svgIcon(playing ? 'pause' : 'play', 13));
            const autoTxt = playing
                ? (this.core.isPagedMode() ? t('hudAutoCountdown', { sec: this.core.autoFlipCountdown }) : `×${Store.config.autoScrollSpeed}`)
                : t('hudAutoIdle');
            this.hudAutoBtn.appendChild(el('span', { className: 'mono', text: autoTxt }));

            // 放大镜与禅模式
            this.hudLoupeBtn.classList.toggle('active', this.core.loupePinned);
            this.hudZenBtn.classList.toggle('active', Store.config.zenMode);
            this.hudPillEl.classList.toggle('pinned', this.inspectorOpen || playing);

            // 全屏按钮图标
            clearNode(this.tbFullBtn);
            this.tbFullBtn.appendChild(svgIcon(document.fullscreenElement ? 'minimize' : 'maximize', 15));

            // 单页/双页左右箭头提示文案
            if (this.core.isRtlMode()) {
                this.pagedLeftBtn.title = t('tipNextPageLeft');
                this.pagedRightBtn.title = t('tipPrevPageRight');
            } else {
                this.pagedLeftBtn.title = t('tipPrevPageLeft');
                this.pagedRightBtn.title = t('tipNextPageRight');
            }

            this._updateHudFailedChip();
            this.syncMinimap();
        }

        setUiLang(langId) {
            const next = VALID_UI_LANGS.has(langId) ? langId : 'auto';
            Store.config.uiLang = next;
            Store.saveConfig();
            this.applyLanguageChange(true);
        }

        applyLanguageChange(showNotice = false) {
            this.lastResolvedLocale = resolveUiLocale();

            // 1. 顶部栏、模式段按钮、底栏与固定标题/提示更新
            this.tbTitleBtn.title = t('tipOpenCatalog');
            this.tbFavBtn.title = t('tipToggleFavorite');
            this.tbPrevChapBtn.title = t('tipPrevChapter');
            this.tbNextChapBtn.title = t('tipNextChapter');
            this.tbOffsetBtn.title = t('tipCoverOffset');
            this.tbPaletteBtn.title = t('tipPalette');
            this.tbOverviewBtn.title = t('tipOverview');
            this.tbLibraryBtn.title = t('tipLibrary');
            this.tbArchiveBtn.title = t('tipExportArchive');
            this.tbFullBtn.title = t('tipFullscreen');
            this.tbExitBtn.title = t('tipExitReader');

            for (const entry of this.modeBtnEntries) {
                const labelText = t(entry.labelKey);
                entry.labelEl.textContent = labelText;
                entry.btn.title = t('tipModeShortcut', { label: labelText, key: entry.key });
            }

            this.leftDockEl.title = t('tipMinimapJump');
            this.hudPageBadgeEl.title = t('tipHudOverview');
            this.hudScrubberEl.title = t('tipHudScrubber');
            this.hudBookmarkBtn.title = t('tipHudBookmark');
            this.hudAutoBtn.title = t('tipHudAuto');
            this.hudLoupeBtn.title = t('tipHudLoupe');
            this.hudFailedChip.title = t('tipHudRetryFailed');
            this.hudZenBtn.title = t('tipHudZen');
            this.hudGearBtn.title = t('tipHudSettings');
            this.dlCancelBtn.textContent = t('btnCancel');

            // 2. 各抽屉与模态框头部/标签
            this.inspectorTitleEl.textContent = t('studioTitle');
            this.inspectorCloseBtn.title = t('tipCloseEsc');
            for (const entry of this.inspectorTabEntries) {
                entry.labelEl.textContent = t(entry.labelKey);
            }

            this.catalogTitleEl.textContent = t('catalogTitle');
            this.catalogSortBtn.title = t('tipToggleSort');
            this.catalogRefreshBtn.title = t('tipRefreshCatalog');
            this.catalogCloseBtn.title = t('tipCloseEsc');

            this.libTitleEl.textContent = t('libraryTitle');
            this.libCloseBtn.title = t('tipCloseEsc');
            for (const entry of this.libTabEntries) {
                entry.labelEl.textContent = t(entry.labelKey);
            }

            this.overviewTitleEl.textContent = t('overviewTitleDefault');
            this.overviewCloseBtn.title = t('tipCloseEsc');
            this.paletteInputEl.placeholder = t('palettePlaceholder');

            if (this.reenterLabelEl) this.reenterLabelEl.textContent = t('btnReenterReader');
            if (this.nativeEntryEl) this.nativeEntryEl.textContent = t('btnNativeEntry');

            // 3. 刷新核心阅读舞台 DOM 与动态打开的面板
            this.core.refreshLocalizedDom();
            this.refreshAllUi();
            if (this.inspectorOpen) this.renderInspectorBody();
            if (this.catalogOpen) this.renderCatalogBody();
            if (this.libraryOpen) this.renderLibraryBody();
            if (this.overviewOpen) this.renderOverviewBody();
            if (this.paletteOpen) this._renderPaletteList();

            // 4. 热更新油猴右键菜单
            this._registerMenuCommands();

            if (showNotice) {
                const resolvedName = this.lastResolvedLocale === 'zh' ? '简体中文' : 'English';
                const display = Store.config.uiLang === 'auto'
                    ? t('langAutoResolved', { lang: resolvedName })
                    : resolvedName;
                this.showToast(t('toastLangChanged', { lang: display }));
            }
        }

        _updateExportPill(info) {
            if (!info || !info.active) {
                this.dlPillEl.classList.remove('show');
                return;
            }
            this.dlPillEl.classList.add('show');
            this.dlTitleEl.textContent = t('dlPillTitle', { title: info.title });
            const pct = info.total > 0 ? Math.round((info.done / info.total) * 100) : 0;
            this.dlFillEl.style.width = `${pct}%`;
            this.dlStatusEl.textContent = info.label || `${pct}%`;
        }

        showToast(message, actionText = null, actionFn = null, duration = 2200) {
            clearTimeout(this.toastTimer);
            this.toastMsgEl.textContent = String(message || '');
            if (actionText && typeof actionFn === 'function') {
                this.toastActBtn.textContent = actionText;
                this.toastActBtn.hidden = false;
                this.toastActBtn.onclick = () => {
                    this.toastEl.classList.remove('show');
                    actionFn();
                };
            } else {
                this.toastActBtn.hidden = true;
                this.toastActBtn.onclick = null;
            }
            this.toastEl.classList.add('show');
            this.toastTimer = setTimeout(() => this.toastEl.classList.remove('show'), duration);
        }

        wakeHud(stayAwake = false) {
            this.core.appEl.classList.remove('hud-sleeping');
            this.core.appEl.classList.add('hud-awake');
            clearTimeout(this.hudSleepTimer);
            if (!stayAwake) this._scheduleHudSleep();
        }

        _scheduleHudSleep() {
            clearTimeout(this.hudSleepTimer);
            if (!Store.config.autoHideHud) return;
            if (this.inspectorOpen || this.catalogOpen || this.libraryOpen || this.overviewOpen || this.paletteOpen) return;
            this.hudSleepTimer = setTimeout(() => {
                if (this.inspectorOpen || this.catalogOpen || this.libraryOpen || this.overviewOpen || this.paletteOpen) return;
                this.core.appEl.classList.add('hud-sleeping');
                this.core.appEl.classList.remove('hud-awake');
            }, 2600);
        }

        /* ----- 高频快捷动作封装 ----- */
        _toggleFavoriteCurrentComic() {
            const cur = this.core.getActiveRecord();
            if (!cur) return;
            const cat = this.core.catalogCache.get(cur.bid);
            const nowFav = Store.toggleFavoriteComic(cur.bid, {
                bname: cur.bname,
                cid: cur.cid,
                cname: cur.cname,
                url: cur.chapterState.chapterUrl,
                page: cur.pageNum,
                totalPages: cur.totalPages,
                cover: cat ? cat.cover : ''
            });
            this.refreshAllUi();
            this.showToast(nowFav ? t('toastFavAdded', { name: cur.bname }) : t('toastFavRemoved', { name: cur.bname }));
        }

        _toggleCoverOffset() {
            const next = !this.core.getEff('coverOffset');
            Store.setSetting('coverOffset', next, this._getActiveScopeBid());
            this.core.recomputeSpreads(this.core.activeGlobalIdx);
            if (this.core.isPagedMode()) this.core.renderCurrentSpread();
            this.refreshAllUi();
            if (this.inspectorOpen && this.inspectorTab === 'layout') this.renderInspectorBody();
            this.showToast(next ? t('toastCoverOffsetOn') : t('toastCoverOffsetOff'));
        }

        _jumpPrevChapter() {
            const cur = this.core.getActiveRecord();
            if (cur && cur.chapterState.prevId > 0) {
                this.core.navigateToChapter(`/comic/${cur.bid}/${cur.chapterState.prevId}.html`);
            } else {
                this.showToast(t('toastAlreadyFirstChapter'));
            }
        }

        _jumpNextChapter() {
            const cur = this.core.getActiveRecord();
            const ch = (cur && cur.chapterState.nextId > 0) ? cur.chapterState : this.core.lastAppendedChapter;
            if (ch && ch.nextId > 0) {
                this.core.navigateToChapter(`/comic/${ch.bid}/${ch.nextId}.html`);
            } else {
                this.showToast(t('toastAlreadyLatestChapter'));
            }
        }

        toggleZenMode(forceVal = null) {
            const next = forceVal === null ? !Store.config.zenMode : Boolean(forceVal);
            Store.config.zenMode = next;
            Store.saveConfig();
            if (next) {
                this.setInspectorOpen(false);
                this.setCatalogOpen(false);
            }
            this.core.applyVisualSettings();
            this.refreshAllUi();
            this.showToast(next ? t('toastZenOn') : t('toastZenOff'), null, null, 1800);
        }

        toggleFullscreen() {
            if (!document.fullscreenElement) {
                (this.core.host.requestFullscreen
                    ? this.core.host.requestFullscreen()
                    : document.documentElement.requestFullscreen()
                ).catch(() => {});
            } else {
                document.exitFullscreen().catch(() => {});
            }
        }

        /* ----- 退回原版后的悬浮重入按钮 + 原站工具条集成 ----- */
        _buildReenterPill() {
            const old = document.getElementById('mhg-ult-reenter-host');
            if (old) old.remove();

            this.reenterHost = document.createElement('div');
            this.reenterHost.id = 'mhg-ult-reenter-host';
            const sh = this.reenterHost.attachShadow({ mode: 'open' });
            const st = document.createElement('style');
            st.textContent = `
                :host { position: fixed; right: 24px; bottom: 24px; z-index: 2147483635; }
                :host([hidden]) { display: none !important; }
                button {
                    display: inline-flex; align-items: center; gap: 8px;
                    padding: 10px 18px; border-radius: 999px; border: none;
                    background: #10b981; color: #03170f; font-weight: 700; font-size: 13px;
                    font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
                    box-shadow: 0 12px 30px rgba(16, 185, 129, 0.42);
                    cursor: pointer; transition: transform 0.15s ease, filter 0.15s ease;
                }
                button:hover { transform: translateY(-2px); filter: brightness(1.06); }
            `;
            sh.appendChild(st);
            this.reenterLabelEl = el('span', { text: t('btnReenterReader') });
            sh.appendChild(el('button', {
                type: 'button',
                onClick: () => this.togglePureMode(true)
            }, svgIcon('zap', 15), this.reenterLabelEl));
            (document.body || document.documentElement).appendChild(this.reenterHost);

            // 在漫画柜原生按钮栏也植入入口
            const nativeBar = document.querySelector('.main-btn');
            if (nativeBar) {
                let entry = nativeBar.querySelector('.mhg-ult-native-entry');
                if (!entry) {
                    entry = el('a', {
                        className: 'mhg-ult-native-entry',
                        href: 'javascript:;',
                        text: t('btnNativeEntry'),
                        style: {
                            background: '#10b981',
                            color: '#03170f',
                            fontWeight: '700',
                            borderColor: '#10b981'
                        },
                        onClick: (e) => {
                            e.preventDefault();
                            this.togglePureMode(true);
                        }
                    });
                    nativeBar.appendChild(entry);
                }
                this.nativeEntryEl = entry;
            }
        }

        togglePureMode(active, isInit = false) {
            Store.config.enabled = active;
            if (!isInit) Store.saveConfig();

            removePrecloak();
            if (active) ensureActiveStyle();
            document.documentElement.classList.toggle('mhg-ult-active', active);
            this.core.host.hidden = !active;
            if (this.reenterHost) this.reenterHost.hidden = active;

            if (active) {
                this.core.applyVisualSettings();
                requestAnimationFrame(() => this.core.viewportEl.focus({ preventScroll: true }));
            } else {
                this.setInspectorOpen(false);
                this.setCatalogOpen(false);
                this.setLibraryOpen(false);
                this.setOverviewOpen(false);
                this.setPaletteOpen(false);
                this.core.stopAutoPlay(true);
                document.documentElement.style.background = '';
            }
        }

        _checkResumeSavedPage() {
            const first = this.core.initialChapter;
            if (!first) return;
            const savedPage = Store.getSavedChapterPage(first.bid, first.cid);
            if (savedPage > 1 && savedPage <= first.files.length) {
                setTimeout(() => {
                    this.showToast(
                        t('toastResumePage', { page: savedPage }),
                        t('actResumeReading'),
                        () => this.core.jumpToGlobalIndex(savedPage - 1, false),
                        6500
                    );
                }, 550);
            }
        }

        /* ----- 全局键盘、指针唤醒、历史后退与跨标签同步 ----- */
        _bindGlobalInput() {
            // 鼠标移动唤醒自动淡隐 HUD
            let lastMoveWake = 0;
            this.core.appEl.addEventListener('mousemove', () => {
                const now = Date.now();
                if (now - lastMoveWake > 240) {
                    lastMoveWake = now;
                    this.wakeHud();
                }
            }, { passive: true });

            document.addEventListener('fullscreenchange', () => this.refreshAllUi());

            // 浏览器系统语言动态变化时，若当前为自动跟随模式则实时刷新
            window.addEventListener('languagechange', () => {
                if (Store.config.uiLang === 'auto' && resolveUiLocale() !== this.lastResolvedLocale) {
                    this.applyLanguageChange(false);
                }
            });

            // 浏览器前进/后退同步 SPA 章节
            window.addEventListener('popstate', () => {
                if (Store.config.enabled && /\/comic\/\d+\/\d+\.html/i.test(location.pathname)) {
                    this.core.navigateToChapter(location.pathname, 1, false);
                }
            });

            // 捕获阶段全局键盘引擎（Shadow DOM composedPath 精准隔离输入框）
            window.addEventListener('keydown', (e) => {
                if (!Store.config.enabled) return;

                // Cmd/Ctrl + K 随时呼出全局指令面板
                if ((e.metaKey || e.ctrlKey) && e.code === 'KeyK') {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    this.setPaletteOpen(!this.paletteOpen);
                    return;
                }

                if (isEditableEventTarget(e)) return;
                if (e.ctrlKey || e.metaKey || e.altKey) return;

                // 长按 Z 启动光学放大镜 / Shift+Z 锁定开关
                if (e.code === 'KeyZ') {
                    e.preventDefault();
                    if (e.shiftKey) {
                        if (!e.repeat) this.core.toggleLoupePinned();
                    } else if (!e.repeat) {
                        this.core.setLoupeKeyHeld(true);
                    }
                    return;
                }

                // 模态开启时仅响应 Escape
                if (this.paletteOpen || this.libraryOpen || this.overviewOpen) {
                    if (e.code === 'Escape') {
                        e.preventDefault();
                        this.setPaletteOpen(false);
                        this.setLibraryOpen(false);
                        this.setOverviewOpen(false);
                    }
                    return;
                }

                switch (e.code) {
                    case 'Digit1':
                        e.preventDefault();
                        this.core.setReadingMode('vertical', this._getActiveScopeBid());
                        break;
                    case 'Digit2':
                        e.preventDefault();
                        this.core.setReadingMode('single', this._getActiveScopeBid());
                        break;
                    case 'Digit3':
                        e.preventDefault();
                        this.core.setReadingMode('double-rtl', this._getActiveScopeBid());
                        break;
                    case 'Digit4':
                        e.preventDefault();
                        this.core.setReadingMode('double-ltr', this._getActiveScopeBid());
                        break;
                    case 'Space':
                        e.preventDefault();
                        e.stopImmediatePropagation();
                        if (this.core.isPagedMode()) {
                            if (e.shiftKey) this.core.stepBackward();
                            else this.core.stepForward();
                        } else {
                            this.core.toggleAutoPlay();
                        }
                        break;
                    case 'KeyP':
                        e.preventDefault();
                        this.core.toggleAutoPlay();
                        break;
                    case 'ArrowLeft':
                    case 'KeyA':
                        e.preventDefault();
                        e.stopImmediatePropagation();
                        if (this.core.isRtlMode()) this.core.stepForward();
                        else this.core.stepBackward();
                        break;
                    case 'ArrowRight':
                    case 'KeyD':
                        e.preventDefault();
                        e.stopImmediatePropagation();
                        if (this.core.isRtlMode()) this.core.stepBackward();
                        else this.core.stepForward();
                        break;
                    case 'ArrowUp':
                    case 'KeyW':
                        if (!this.core.isPagedMode()) {
                            e.preventDefault();
                            if (this.core.autoScrollRaf) {
                                Store.config.autoScrollSpeed = clamp(Store.config.autoScrollSpeed - 1, 1, 20);
                                Store.saveConfig();
                                this.refreshAllUi();
                                this.showToast(t('toastScrollSpeed', { speed: Store.config.autoScrollSpeed }), null, null, 900);
                            } else {
                                this.core.viewportEl.scrollBy({ top: -180, behavior: 'smooth' });
                            }
                        }
                        break;
                    case 'ArrowDown':
                    case 'KeyS':
                        if (!this.core.isPagedMode()) {
                            e.preventDefault();
                            if (this.core.autoScrollRaf) {
                                Store.config.autoScrollSpeed = clamp(Store.config.autoScrollSpeed + 1, 1, 20);
                                Store.saveConfig();
                                this.refreshAllUi();
                                this.showToast(t('toastScrollSpeed', { speed: Store.config.autoScrollSpeed }), null, null, 900);
                            } else {
                                this.core.viewportEl.scrollBy({ top: 180, behavior: 'smooth' });
                            }
                        }
                        break;
                    case 'PageDown':
                        if (!this.core.isPagedMode()) {
                            e.preventDefault();
                            this.core.viewportEl.scrollBy({ top: Math.round(this.core.viewportEl.clientHeight * 0.86), behavior: 'smooth' });
                        } else {
                            e.preventDefault();
                            this.core.stepForward();
                        }
                        break;
                    case 'PageUp':
                        if (!this.core.isPagedMode()) {
                            e.preventDefault();
                            this.core.viewportEl.scrollBy({ top: -Math.round(this.core.viewportEl.clientHeight * 0.86), behavior: 'smooth' });
                        } else {
                            e.preventDefault();
                            this.core.stepBackward();
                        }
                        break;
                    case 'Home':
                        e.preventDefault();
                        this.core.jumpToCurrentChapterPage(1, true);
                        break;
                    case 'End': {
                        e.preventDefault();
                        const cur = this.core.getActiveRecord();
                        if (cur) this.core.jumpToCurrentChapterPage(cur.totalPages, true);
                        break;
                    }
                    case 'Equal':
                    case 'NumpadAdd':
                        e.preventDefault();
                        if (this.core.isPagedMode()) this.core.setPagedZoom(this.core.pagedZoom * 1.18, null, null, true);
                        else this.core.setWidthPercent(this.core.getEff('widthPercent') + 4, true, this._getActiveScopeBid());
                        break;
                    case 'Minus':
                    case 'NumpadSubtract':
                        e.preventDefault();
                        if (this.core.isPagedMode()) this.core.setPagedZoom(this.core.pagedZoom / 1.18, null, null, true);
                        else this.core.setWidthPercent(this.core.getEff('widthPercent') - 4, true, this._getActiveScopeBid());
                        break;
                    case 'Digit0':
                    case 'Numpad0':
                        e.preventDefault();
                        if (this.core.isPagedMode()) this.core.resetPagedZoom(true);
                        else this.core.setWidthPercent(58, true, this._getActiveScopeBid());
                        break;
                    case 'BracketLeft':
                        e.preventDefault();
                        e.stopImmediatePropagation();
                        this._jumpPrevChapter();
                        break;
                    case 'BracketRight':
                        e.preventDefault();
                        e.stopImmediatePropagation();
                        this._jumpNextChapter();
                        break;
                    case 'KeyO':
                        e.preventDefault();
                        this._toggleCoverOffset();
                        break;
                    case 'KeyR':
                        e.preventDefault();
                        this.core.rotateRecord(this.core.getActiveRecord(), 90);
                        break;
                    case 'KeyC':
                        e.preventDefault();
                        this.setCatalogOpen(!this.catalogOpen);
                        break;
                    case 'KeyB':
                        e.preventDefault();
                        this.setLibraryOpen(!this.libraryOpen);
                        break;
                    case 'KeyM':
                        e.preventDefault();
                        this.setOverviewOpen(!this.overviewOpen);
                        break;
                    case 'KeyG':
                        e.preventDefault();
                        this.setInspectorOpen(!this.inspectorOpen);
                        break;
                    case 'KeyH':
                        e.preventDefault();
                        this.toggleZenMode();
                        break;
                    case 'KeyF':
                        e.preventDefault();
                        this.toggleFullscreen();
                        break;
                    case 'Escape':
                        if (this.inspectorOpen) this.setInspectorOpen(false);
                        else if (this.catalogOpen) this.setCatalogOpen(false);
                        else if (this.core.loupePinned) this.core.toggleLoupePinned();
                        else if (Store.config.zenMode) this.toggleZenMode(false);
                        else if (this.core.isPagedMode() && this.core.pagedZoom > 1.02) this.core.resetPagedZoom(true);
                        break;
                }
            }, true);

            window.addEventListener('keyup', (e) => {
                if (e.code === 'KeyZ') this.core.setLoupeKeyHeld(false);
            }, true);

            window.addEventListener('blur', () => {
                this.core.setLoupeKeyHeld(false);
            });
        }

        _bindCrossTabSync() {
            if (!hasGMListen) return;
            try {
                GM_addValueChangeListener(KEYS.CONFIG, (_name, _oldVal, newVal, remote) => {
                    if (!remote || !newVal) return;
                    const prevUiLang = Store.config.uiLang;
                    const prevLocale = this.lastResolvedLocale;
                    Store.config = sanitizeConfig(newVal);
                    this.core.applyVisualSettings();
                    this.core.recomputeSpreads(this.core.activeGlobalIdx);
                    if (this.core.isPagedMode()) this.core.renderCurrentSpread();
                    if (prevUiLang !== Store.config.uiLang || prevLocale !== resolveUiLocale()) {
                        this.applyLanguageChange(false);
                    } else {
                        this.refreshAllUi();
                        if (this.inspectorOpen) this.renderInspectorBody();
                    }
                });
                GM_addValueChangeListener(KEYS.PROFILES, (_name, _oldVal, newVal, remote) => {
                    if (!remote || !newVal) return;
                    Store.profiles = newVal;
                    this.core.applyVisualSettings();
                    this.core.recomputeSpreads(this.core.activeGlobalIdx);
                    if (this.core.isPagedMode()) this.core.renderCurrentSpread();
                    this.refreshAllUi();
                });
                GM_addValueChangeListener(KEYS.BOOKMARKS, (_name, _oldVal, newVal, remote) => {
                    if (!remote || !Array.isArray(newVal)) return;
                    Store.bookmarks = newVal;
                    this.refreshAllUi();
                    if (this.libraryOpen) this.renderLibraryBody();
                });
            } catch (_) { /* ignore */ }
        }

        _registerMenuCommands() {
            if (!hasGMMenu) return;
            if (hasGMUnregisterMenu && this.menuCommandIds.length > 0) {
                for (const id of this.menuCommandIds) {
                    try { GM_unregisterMenuCommand(id); } catch (_) { /* ignore */ }
                }
                this.menuCommandIds = [];
            } else if (!hasGMUnregisterMenu && this.menuCommandIds.length > 0) {
                return;
            }
            try {
                const items = [
                    [t('menuOpenStudio'), () => {
                        if (!Store.config.enabled) this.togglePureMode(true);
                        this.setInspectorOpen(true);
                    }],
                    [t('menuOpenLibrary'), () => {
                        if (!Store.config.enabled) this.togglePureMode(true);
                        this.setLibraryOpen(true);
                    }],
                    [t('menuOpenCatalog'), () => {
                        if (!Store.config.enabled) this.togglePureMode(true);
                        this.setCatalogOpen(true);
                    }],
                    [t('menuOpenPalette'), () => {
                        if (!Store.config.enabled) this.togglePureMode(true);
                        this.setPaletteOpen(true);
                    }],
                    [t('menuTogglePure'), () => {
                        this.togglePureMode(!Store.config.enabled);
                    }],
                    [t('menuCheckUpdates'), () => {
                        this._checkForUpdates();
                    }]
                ];
                for (const [label, handler] of items) {
                    const id = GM_registerMenuCommand(label, handler);
                    this.menuCommandIds.push(id !== undefined ? id : label);
                }
            } catch (_) { /* ignore */ }
        }

        _openUpdateUrl(url) {
            try {
                if (typeof GM_openInTab === 'function') {
                    GM_openInTab(url, { active: true, insert: true, setParent: true });
                    return;
                }
            } catch (_) { /* ignore */ }
            try { window.open(url, '_blank', 'noopener,noreferrer'); } catch (_) { /* ignore */ }
        }

        _checkForUpdates() {
            const compareSemver = (a, b) => {
                const pa = String(a || '').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
                const pb = String(b || '').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
                const len = Math.max(pa.length, pb.length, 3);
                for (let i = 0; i < len; i++) {
                    const va = pa[i] || 0;
                    const vb = pb[i] || 0;
                    if (va !== vb) return va > vb ? 1 : -1;
                }
                return 0;
            };
            const parseRemoteVersion = (src) => {
                if (typeof src !== 'string' || !src) return null;
                const m = src.slice(0, 4096).match(/^\s*\/\/\s*@version\s+v?(\d+(?:\.\d+){1,3})\b/mi);
                return m ? m[1] : null;
            };
            const notify = (msg, actionText = null, actionFn = null, duration = 3000) => {
                if (Store.config.enabled && this.toastEl) {
                    this.showToast(msg, actionText, actionFn, duration);
                } else if (actionFn) {
                    if (window.confirm(msg)) actionFn();
                } else {
                    window.alert(msg);
                }
            };

            if (this._updateCheckInFlight) {
                if (Store.config.enabled && this.toastEl) this.showToast(t('updateChecking'), null, null, 1800);
                return;
            }
            if (typeof GM_xmlhttpRequest !== 'function') {
                if (window.confirm(t('updateUnsupportedConfirm'))) {
                    this._openUpdateUrl(UPDATE_HOMEPAGE_URL);
                }
                return;
            }

            this._updateCheckInFlight = true;
            if (Store.config.enabled && this.toastEl) this.showToast(t('updateChecking'), null, null, 2200);
            try {
                GM_xmlhttpRequest({
                    method: 'GET',
                    url: `${UPDATE_SCRIPT_URL}?t=${Date.now()}`,
                    timeout: 10000,
                    headers: { 'Cache-Control': 'no-cache' },
                    onload: (resp) => {
                        this._updateCheckInFlight = false;
                        const remoteVer = (resp && resp.status >= 200 && resp.status < 300)
                            ? parseRemoteVersion(resp.responseText)
                            : null;
                        if (!remoteVer) {
                            notify(t('updateFailed'), t('updateActionGitHub'), () => this._openUpdateUrl(UPDATE_HOMEPAGE_URL), 5000);
                            return;
                        }
                        if (compareSemver(remoteVer, VERSION) > 0) {
                            if (Store.config.enabled && this.toastEl) {
                                this.showToast(
                                    t('updateAvailable', { latest: remoteVer, current: VERSION }),
                                    t('updateActionNow'),
                                    () => this._openUpdateUrl(UPDATE_SCRIPT_URL),
                                    9000
                                );
                            } else if (window.confirm(t('updateConfirmInstall', { latest: remoteVer, current: VERSION }))) {
                                this._openUpdateUrl(UPDATE_SCRIPT_URL);
                            }
                        } else {
                            notify(t('updateUpToDate', { ver: VERSION }), null, null, 2800);
                        }
                    },
                    onerror: () => {
                        this._updateCheckInFlight = false;
                        notify(t('updateFailed'), t('updateActionGitHub'), () => this._openUpdateUrl(UPDATE_HOMEPAGE_URL), 5000);
                    },
                    ontimeout: () => {
                        this._updateCheckInFlight = false;
                        notify(t('updateFailed'), t('updateActionGitHub'), () => this._openUpdateUrl(UPDATE_HOMEPAGE_URL), 5000);
                    }
                });
            } catch (_) {
                this._updateCheckInFlight = false;
                notify(t('updateFailed'), null, null, 3600);
            }
        }
    }

    /* =========================================================================
     * 11. 0ms 容错启动引导器（支持 document-start 实时捕获 + 超时安全回退）
     * ========================================================================= */
    let appBooted = false;
    let bootPollTimer = null;
    let bootFailSafeTimer = null;

    function unbindNativeShortcuts() {
        if (Store.config.enabled && win.jQuery) {
            try { win.jQuery(document).unbind('keydown'); } catch (_) {}
        }
    }

    function tryBootReader() {
        if (appBooted) return true;
        if (!document.body) return false;

        const data = hookedChapterData || extractChapterData(document);
        if (!data || !Array.isArray(data.files) || data.files.length === 0) return false;

        appBooted = true;
        clearInterval(bootPollTimer);
        clearTimeout(bootFailSafeTimer);

        // 解除漫画柜原站 jQuery 快捷键劫持（并在 load 后二次清理延迟绑定的原站脚本）
        unbindNativeShortcuts();
        window.addEventListener('load', unbindNativeShortcuts, { once: true });

        const core = new ReaderCore(data, location.pathname);
        new ReaderUI(core);
        return true;
    }

    function startBootSequence() {
        if (tryBootReader()) return;

        // 高频轻探测（脚本解析完即刻 0ms 瞬启，无需等待图片或广告加载完成）
        bootPollTimer = setInterval(() => {
            tryBootReader();
        }, 55);

        const onDomReady = () => {
            if (tryBootReader()) return;
            // 安全保险丝：若 DOMContentLoaded 后 4.5s 仍无有效章节数据（如 404/版权下架/验证码页），自动解除遮罩恢复原版网页
            clearTimeout(bootFailSafeTimer);
            bootFailSafeTimer = setTimeout(() => {
                if (!appBooted) {
                    clearInterval(bootPollTimer);
                    removePrecloak();
                    console.warn('[漫画柜阅读器] 未检测到有效章节数据，已自动恢复原版页面');
                }
            }, 4500);
        };

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', onDomReady, { once: true });
        } else {
            onDomReady();
        }
    }

    startBootSequence();
})();
