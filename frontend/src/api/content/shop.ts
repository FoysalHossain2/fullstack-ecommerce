import productRibbedTank from '../../assets/product-ribbed-tank.png';
import productRibbedTankBlack from '../../assets/product-ribbed-tank-black.png';
import productRibbedTankIvory from '../../assets/product-ribbed-tank-ivory.png';
import productRibbedTop from '../../assets/product-ribbed-top.png';
import productVneckTshirt from '../../assets/product-vneck-tshirt.png';
import productContrastTrimTop from '../../assets/product-contrast-trim-top.png';
import productCropSkinnyPants from '../../assets/product-crop-skinny-pants.png';
import productLeatherTrousers from '../../assets/product-leather-trousers.png';
import productWrapDress from '../../assets/product-wrap-dress.png';
import productTrenchCoat from '../../assets/product-trench-coat.png';
import productRamieShirt from '../../assets/product-ramie-shirt.png';
import productSunglasses from '../../assets/product-sunglasses.png';
import catWomen from '../../assets/cat-women.png';
import catMen from '../../assets/cat-men.png';
import catDresses from '../../assets/cat-dresses.png';
import shopBannerWomen from '../../assets/shop-banner-women.png';
import type { ShopBanner, ShopContent } from './types';

const committedNote =
  'The garments labelled as Committed are products that have been produced using sustainable fibres or processes, reducing their environmental impact.';

/**
 * In-memory shop catalogue served through `contentApi`. Every product carries
 * colour variants; each variant points at its own photo, so picking a swatch
 * swaps the card (and quick view) image.
 */
export const shopContent: ShopContent = {
  page: {
    title: 'Women',
    subtitle: 'New season essentials, curated for every day',
    image: shopBannerWomen,
    alt: 'Close-up of a model in a black knotted top against a warm beige backdrop',
    breadcrumbs: [
      { label: 'Homepage', href: '/' },
      { label: 'Shop', href: '/shop' },
      { label: 'Women' },
    ],
  },

  priceBounds: { min: 0, max: 300 },

  products: [
    {
      id: 'ribbed-blend-top',
      name: 'Ribbed cotton-blend top',
      category: 'tops',
      brand: 'Zara',
      price: 69.99,
      compareAt: 89.99,
      badge: '-25%',
      rating: 4.8,
      reviews: 134,
      sold: 18,
      viewers: 28,
      inStock: true,
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      soldOutSizes: ['XXL'],
      description: committedNote,
      variants: [
        {
          name: 'Beige',
          value: '#cbb69b',
          image: productRibbedTank,
          alt: 'Beige ribbed cotton-blend racerback top worn with cream trousers',
        },
        {
          name: 'Black',
          value: '#1b1b1d',
          image: productRibbedTankBlack,
          alt: 'Black ribbed cotton-blend racerback top worn with cream trousers',
        },
        {
          name: 'White',
          value: '#efece4',
          image: productRibbedTankIvory,
          alt: 'Ivory ribbed cotton-blend racerback top worn with cream trousers',
        },
      ],
    },
    {
      id: 'vneck-tshirt',
      name: 'V-neck cotton T-shirt',
      category: 'tops',
      brand: 'Nike',
      price: 59.99,
      compareAt: 74.99,
      badge: '-20%',
      rating: 4.6,
      reviews: 96,
      sold: 12,
      viewers: 17,
      inStock: true,
      sizes: ['S', 'M', 'L', 'XL'],
      description:
        'A weightless everyday tee in soft combed cotton. The V-neckline is finished with a fine rib trim that keeps its shape wash after wash.',
      variants: [
        {
          name: 'Green',
          value: '#7c8468',
          image: productVneckTshirt,
          alt: 'Olive green v-neck cotton T-shirt with cream jeans',
        },
      ],
    },
    {
      id: 'contrast-trim-top',
      name: 'Contrast trim top',
      category: 'tops',
      brand: 'Zara',
      price: 58,
      compareAt: 72,
      badge: '-25%',
      rating: 4.9,
      reviews: 212,
      sold: 32,
      viewers: 24,
      inStock: true,
      sizes: ['S', 'M', 'L', 'XL'],
      description:
        'A racerback knit with graphic white piping tracing the neckline, armholes and hem. Cut close to the body with a slightly cropped length.',
      variants: [
        {
          name: 'Black',
          value: '#17181c',
          image: productContrastTrimTop,
          alt: 'Black racerback top with white contrast trim',
        },
      ],
    },
    {
      id: 'crop-skinny-pants',
      name: 'Crop skinny pants',
      category: 'women',
      brand: 'Zara',
      price: 68,
      compareAt: 89.99,
      badge: '-25%',
      rating: 4.5,
      reviews: 78,
      sold: 9,
      viewers: 11,
      inStock: true,
      sizes: ['S', 'M', 'L'],
      description:
        'Slim through the leg with a clean cropped hem. Cut from stretch cotton twill that holds its shape and keeps its soft hand-feel.',
      variants: [
        {
          name: 'Beige',
          value: '#efe7db',
          image: productCropSkinnyPants,
          alt: 'Cream cropped skinny trousers neatly folded',
        },
      ],
    },
    {
      id: 'leather-trousers',
      name: 'Faux-leather trousers',
      category: 'women',
      brand: 'Gucci',
      price: 79.99,
      rating: 4.7,
      reviews: 54,
      sold: 6,
      viewers: 9,
      inStock: true,
      sizes: ['S', 'M', 'L', 'XL'],
      description:
        'Straight-leg trousers in supple faux leather with a matte finish. Finished with a concealed hook-and-bar closure and side pockets.',
      variants: [
        {
          name: 'Brown',
          value: '#8a5a3b',
          image: productLeatherTrousers,
          alt: 'Brown faux-leather straight-leg trousers',
        },
      ],
    },
    {
      id: 'wrap-dress',
      name: 'Belt wrap dress',
      category: 'dresses',
      brand: 'Zara',
      price: 129.99,
      compareAt: 159.99,
      badge: '-19%',
      rating: 4.9,
      reviews: 143,
      sold: 21,
      viewers: 34,
      inStock: true,
      sizes: ['S', 'M', 'L'],
      description:
        'A fluid wrap dress that ties at the waist and falls to a soft midi hem. Cut from a breathable lyocell blend with a matte drape.',
      variants: [
        {
          name: 'Green',
          value: '#a9b39a',
          image: productWrapDress,
          alt: 'Sage green belt wrap midi dress',
        },
      ],
    },
    {
      id: 'trench-coat',
      name: 'Double-button trench coat',
      category: 'women',
      brand: 'Hermes',
      price: 219.99,
      compareAt: 279.99,
      badge: '-21%',
      rating: 5,
      reviews: 61,
      sold: 14,
      viewers: 26,
      inStock: true,
      sizes: ['S', 'M', 'L', 'XL'],
      description:
        'A double-breasted trench in a crisp cotton gabardine. Storm flap, wide lapels and a self-tie belt finish the classic silhouette.',
      variants: [
        {
          name: 'Beige',
          value: '#d8c3a5',
          image: productTrenchCoat,
          alt: 'Beige double-button trench coat',
        },
      ],
    },
    {
      id: 'ramie-shirt',
      name: 'Ramie shirt with pockets',
      category: 'tops',
      brand: 'Adidas',
      price: 89.99,
      compareAt: 109.99,
      badge: '-18%',
      rating: 4.4,
      reviews: 47,
      sold: 8,
      viewers: 12,
      inStock: true,
      sizes: ['S', 'M', 'L', 'XL'],
      description:
        'A relaxed shirt spun from breathable ramie with a subtle slub texture. Pair it open over a tank or button it up on its own.',
      variants: [
        {
          name: 'Orange',
          value: '#d5823f',
          image: productRamieShirt,
          alt: 'Orange ramie shirt with chest pockets',
        },
      ],
    },
    {
      id: 'polarized-sunglasses',
      name: 'Polarized sunglasses',
      category: 'accessories',
      brand: 'Gucci',
      price: 79.99,
      compareAt: 98,
      badge: '-18%',
      rating: 4.6,
      reviews: 88,
      sold: 17,
      viewers: 15,
      inStock: true,
      sizes: ['One Size'],
      description:
        'Slim acetate frames with polarized lenses that cut glare without shifting colour. Comes with a soft case and cleaning cloth.',
      variants: [
        {
          name: 'Orange',
          value: '#e9a13b',
          image: productSunglasses,
          alt: 'Amber-tinted polarized sunglasses with gold frames',
        },
      ],
    },
    {
      id: 'black-ribbed-top',
      name: 'Ribbed cotton-blend top',
      category: 'knitwear',
      brand: 'Nike',
      price: 39.99,
      rating: 4.3,
      reviews: 39,
      sold: 5,
      viewers: 7,
      inStock: true,
      sizes: ['S', 'M', 'L', 'XL'],
      description:
        'A fine-gauge rib knit with a high neck and a close fit. The cotton blend keeps it soft against the skin all day.',
      variants: [
        {
          name: 'Black',
          value: '#1d1d1f',
          image: productRibbedTop,
          alt: 'Black ribbed cotton-blend top worn with a grey scarf',
        },
      ],
    },
    {
      id: 'tailored-blazer-dress',
      name: 'Double-button tailored blazer dress',
      category: 'dresses',
      brand: 'Louis Vuitton',
      price: 189.99,
      rating: 4.8,
      reviews: 26,
      sold: 4,
      viewers: 13,
      inStock: true,
      sizes: ['S', 'M', 'L'],
      description:
        'Sharp shoulders, a deep V and covered double buttons — a tailored blazer cut as a dress. Fully lined with a smooth finish.',
      variants: [
        {
          name: 'Black',
          value: '#111113',
          image: catDresses,
          alt: 'Black double-button tailored blazer dress',
        },
      ],
    },
    {
      id: 'wool-overshirt',
      name: 'Wool overshirt with pockets',
      category: 'men',
      brand: 'Hermes',
      price: 98,
      rating: 4.7,
      reviews: 42,
      sold: 3,
      viewers: 8,
      inStock: false,
      sizes: ['M', 'L', 'XL'],
      description:
        'Cut from a brushed wool blend with flap pockets and a straight hem. Wear it as a shirt or layer it as a light jacket.',
      variants: [
        {
          name: 'Brown',
          value: '#8b6a4c',
          image: catMen,
          alt: 'Brown wool overshirt with flap pockets',
        },
      ],
    },
    {
      id: 'trench-suit',
      name: 'Double-button trench suit',
      category: 'women',
      brand: 'Zara',
      price: 249.99,
      compareAt: 299.99,
      badge: '-16%',
      rating: 4.9,
      reviews: 19,
      sold: 2,
      viewers: 6,
      inStock: true,
      sizes: ['S', 'M', 'L'],
      description:
        'A matching trench and trouser set in a fluid cotton blend. The longline jacket is belted at the waist for a clean line.',
      variants: [
        {
          name: 'Beige',
          value: '#e5d5c0',
          image: catWomen,
          alt: 'Cream double-button trench coat suit',
        },
      ],
    },
  ],

  categories: [
    { id: 'tops', label: 'Tops', count: 10 },
    { id: 'knitwear', label: 'Knitwear', count: 31 },
    { id: 'dresses', label: 'Dresses', count: 45 },
    { id: 'women', label: 'Women', count: 65 },
    { id: 'men', label: 'Men', count: 18 },
    { id: 'shoes', label: 'Shoes', count: 52 },
    { id: 'swimwear', label: 'Swimwear', count: 34 },
    { id: 'lingerie', label: 'Lingerie', count: 46 },
    { id: 'accessories', label: 'Accessories', count: 24 },
  ],

  sizes: ['S', 'M', 'L', 'XL', 'XXL', '3XL', 'One Size'],

  colors: [
    { name: 'Pink', value: '#f2c6cf', count: 12 },
    { name: 'Red', value: '#dd2c2c', count: 36 },
    { name: 'Beige', value: '#e6d8c6', count: 45 },
    { name: 'Orange', value: '#e9a13b', count: 21 },
    { name: 'Green', value: '#8b9678', count: 25 },
    { name: 'Black', value: '#17181c', count: 13 },
    { name: 'White', value: '#f4f2ee', count: 22 },
    { name: 'Purple', value: '#8d7bb5', count: 11 },
    { name: 'Grey', value: '#b9bcc2', count: 12 },
    { name: 'Brown', value: '#8a5a3b', count: 17 },
    { name: 'Light Blue', value: '#a8c4dd', count: 10 },
    { name: 'Dark Blue', value: '#2c4a7a', count: 21 },
  ],

  brands: [
    { name: 'Nike', count: 45 },
    { name: 'Louis Vuitton', count: 10 },
    { name: 'Hermes', count: 11 },
    { name: 'Gucci', count: 9 },
    { name: 'Zara', count: 16 },
    { name: 'Adidas', count: 14 },
  ],

  availability: [
    { id: 'in', label: 'In stock', count: 11 },
    { id: 'out', label: 'Out of stock', count: 2 },
  ],

  sortOptions: [
    { id: 'default', label: 'Sort by (Default)' },
    { id: 'price-asc', label: 'Price: low to high' },
    { id: 'price-desc', label: 'Price: high to low' },
    { id: 'name', label: 'Name: A - Z' },
  ],

  categoryLabels: {
    tops: 'Clothing',
    knitwear: 'Knitwear',
    dresses: 'Clothing',
    women: 'Clothing',
    men: 'Menswear',
    accessories: 'Accessories',
  },

  productsPerPage: 8,
};

/**
 * Banners for the audience-scoped routes. The catalogue itself is live data;
 * only the page chrome is static.
 */
export const audienceBanners: Record<'women' | 'men', ShopBanner> = {
  women: {
    title: 'Women',
    subtitle: 'New season essentials, curated for every day',
    image: shopBannerWomen,
    alt: 'Close-up of a model in a black knotted top against a warm beige backdrop',
    breadcrumbs: [
      { label: 'Homepage', href: '/' },
      { label: 'Shop', href: '/shop' },
      { label: 'Women' },
    ],
  },
  men: {
    title: 'Men',
    subtitle: 'Modern tailoring, outerwear and everyday staples',
    image: catMen,
    alt: 'Model in a tailored suit photographed against a neutral backdrop',
    breadcrumbs: [
      { label: 'Homepage', href: '/' },
      { label: 'Shop', href: '/shop' },
      { label: 'Men' },
    ],
  },
};
