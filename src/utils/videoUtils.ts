/**
 * Helper utility to parse, normalize and detect various video links (YouTube, Vimeo, MP4, WebM, etc.)
 */

export interface ParsedVideo {
  type: 'youtube' | 'vimeo' | 'facebook' | 'mp4' | 'direct';
  embedUrl: string;
  directUrl: string;
  videoId?: string;
  autoThumbnail?: string;
}

export function parseVideoUrl(url: string): ParsedVideo {
  if (!url || typeof url !== 'string') {
    return {
      type: 'mp4',
      embedUrl: '',
      directUrl: '',
    };
  }

  const cleanUrl = url.trim();

  // YouTube detection (Standard watch, short url youtu.be, embed, shorts)
  const youtubeMatch = cleanUrl.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/i
  );

  if (youtubeMatch && youtubeMatch[1]) {
    const videoId = youtubeMatch[1];
    return {
      type: 'youtube',
      videoId,
      embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1&origin=${typeof window !== 'undefined' ? window.location.origin : ''}`,
      directUrl: cleanUrl,
      autoThumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    };
  }

  // Facebook video & reels detection
  if (
    cleanUrl.includes('facebook.com') ||
    cleanUrl.includes('fb.watch') ||
    cleanUrl.includes('fb.gg')
  ) {
    return {
      type: 'facebook',
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
        cleanUrl
      )}&show_text=0&autoplay=1`,
      directUrl: cleanUrl,
      autoThumbnail:
        'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&auto=format&fit=crop&q=80',
    };
  }

  // Vimeo detection
  const vimeoMatch = cleanUrl.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^\/]*)\/videos\/|album\/(?:\d+)\/video\/|video\/|)(\d+)(?:$|\/|\?)/i);
  if (vimeoMatch && vimeoMatch[1]) {
    const videoId = vimeoMatch[1];
    return {
      type: 'vimeo',
      videoId,
      embedUrl: `https://player.vimeo.com/video/${videoId}?autoplay=1&muted=0`,
      directUrl: cleanUrl,
      autoThumbnail: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=600&auto=format&fit=crop&q=80',
    };
  }

  // Direct MP4 / WebM / CDN video
  return {
    type: 'mp4',
    embedUrl: cleanUrl,
    directUrl: cleanUrl,
    autoThumbnail: cleanUrl.endsWith('.mp4')
      ? 'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=600&auto=format&fit=crop&q=80'
      : undefined,
  };
}

export const SAMPLE_PROMO_VIDEOS = [
  {
    title: 'YouTube Showcase: Tech & App Launch 2026',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
    category: 'YouTube' as const,
    duration: 15,
    tag: 'YouTube Promo',
  },
  {
    title: 'Facebook Page & Video Campaign 2026',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=600&auto=format&fit=crop&q=80',
    category: 'Facebook' as const,
    duration: 15,
    tag: 'Facebook Ad',
  },
  {
    title: 'TikTok Viral Short & Reels Trend',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1611605698335-8b1569810432?w=600&auto=format&fit=crop&q=80',
    category: 'TikTok' as const,
    duration: 12,
    tag: 'TikTok Viral',
  },
  {
    title: 'Instagram Reels & Influencer Promo',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1611262588024-d12430b98920?w=600&auto=format&fit=crop&q=80',
    category: 'Instagram' as const,
    duration: 15,
    tag: 'Instagram Reel',
  },
  {
    title: 'LinkedIn Corporate & B2B Brand Video',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1616469829941-c7200edec809?w=600&auto=format&fit=crop&q=80',
    category: 'LinkedIn' as const,
    duration: 20,
    tag: 'LinkedIn B2B',
  },
];
