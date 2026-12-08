import React from 'react';
import { BrandMark } from './BrandLogo.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

// "The story" on a product page: how the piece was designed, where the idea
// came from. Editorial layout: an image (the story photo — a sketch, swatch or
// inspiration shot — or else the product photo) beside a serif title and the
// story itself. Paragraphs are separated by blank lines in the admin.
export default function ProductStory({ product }) {
  const { theme } = useTheme();
  const text = String(product.story || '').trim();
  if (!text) return null;
  const paragraphs = text.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);
  const image = product.storyImage || product.gallery?.[0] || product.image;
  const title = product.storyTitle?.trim() || `The story of ${product.name}`;

  return (
    <section id="story" aria-labelledby="story-title" className="mt-32 scroll-mt-28">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        {image && (
          <figure className="relative mx-auto w-full max-w-md lg:max-w-none">
            {/* The image sits in the brand's arch, like the logo's doorway. */}
            <div className="overflow-hidden rounded-t-[999px] border border-current/10 shadow-xl">
              <img src={image} alt={product.storyImageAlt || `${product.name}: the inspiration`} loading="lazy" className="aspect-[4/5] w-full object-cover" />
            </div>
            {product.storyImage && product.storyCaption && <figcaption className="mt-3 text-center text-xs italic opacity-60">{product.storyCaption}</figcaption>}
          </figure>
        )}
        <div className="max-w-xl">
          <p className="text-xs font-bold uppercase tracking-[0.35em]" style={{ color: theme.accentColor }}>The story</p>
          <h2 id="story-title" className="brand-serif mt-4 text-4xl font-light italic leading-[1.1] tracking-tight md:text-5xl">{title}</h2>
          <div className="mt-8 space-y-5 text-[17px] leading-[1.75] opacity-80">
            {paragraphs.map((paragraph, index) => (
              <p key={index} className={index === 0 ? 'first-letter:brand-serif first-letter:float-left first-letter:mr-2 first-letter:text-6xl first-letter:leading-[0.85] first-letter:italic' : ''}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-10 flex items-center gap-3 opacity-70">
            <BrandMark className="h-8 w-auto" accent={theme.accentColor} />
            <p className="brand-serif text-lg italic">{product.storyAuthor?.trim() || 'From the Barani’s Couture atelier'}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
