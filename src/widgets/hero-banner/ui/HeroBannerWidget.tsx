import { fetchHeroSlides } from "../api/heroApi";
import SliderHeroBanner from "../SliderHeroBanner";

export async function HeroBannerWidget() {
    const slides = await fetchHeroSlides();

    const validSlides = slides.filter(
        (slide) =>
            slide &&
            slide.image &&
            Array.isArray(slide.image) &&
            slide.image.length > 0 &&
            slide.image[0]?.url,
    );

    if (validSlides.length === 0) return null;

    return <SliderHeroBanner slides={validSlides} />;
}
