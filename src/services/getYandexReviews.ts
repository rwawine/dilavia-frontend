"use server";

export interface ReviewItem {
  id: string;
  username: string;
  comment: string;
  rating: number;
  timestamp?: { seconds: number; nanoseconds: number };
  source?: string;
  dateString?: string;
}

export async function getYandexReviews(): Promise<ReviewItem[]> {
  try {
    const res = await fetch("https://yandex.by/maps-reviews-widget/224622524576?comments", {
      next: { revalidate: 3600 },
    });
    const html = await res.text();
    
    const reviews: ReviewItem[] = [];
    const commentRegex = /<div class="comment">.*?<p class="comment__name">(.*?)<\/p><p class="comment__date">(.*?)<\/p>.*?<ul class="stars-list">(.*?)<\/ul>.*?<p class="comment__text">(.*?)<\/p>/g;
    
    let match;
    let idCounter = 1;
    while ((match = commentRegex.exec(html)) !== null) {
      const username = match[1];
      const dateStr = match[2];
      const starsHtml = match[3];
      const commentText = match[4].replace(/<[^>]+>/g, '').trim();
      
      const totalLi = (starsHtml.match(/<li/g) || []).length;
      const emptyLi = (starsHtml.match(/_empty/g) || []).length;
      const halfLi = (starsHtml.match(/_half/g) || []).length;
      const ratingNum = totalLi - emptyLi - (halfLi ? 0.5 : 0);
      
      reviews.push({
        id: `yandex-${idCounter++}`,
        username,
        comment: commentText,
        rating: Math.floor(ratingNum),
        source: 'Yandex',
        dateString: dateStr,
      });
    }
    
    return reviews;
  } catch (error) {
    console.error("Failed to fetch Yandex reviews", error);
    return [];
  }
}
