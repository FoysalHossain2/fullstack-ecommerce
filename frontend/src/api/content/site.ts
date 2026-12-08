import heroWomenLeft from '../../assets/hero-women-left.png';
import heroWomenRight from '../../assets/hero-women-right.png';
import heroMenLeft from '../../assets/hero-men-left.png';
import heroMenRight from '../../assets/hero-men-right.png';
import catWomen from '../../assets/cat-women.png';
import catMen from '../../assets/cat-men.png';
import catDresses from '../../assets/cat-dresses.png';
import catAccessories from '../../assets/cat-accessories.png';
import productRibbedTop from '../../assets/product-ribbed-top.png';
import productLeatherTrousers from '../../assets/product-leather-trousers.png';
import productWrapDress from '../../assets/product-wrap-dress.png';
import productTrenchCoat from '../../assets/product-trench-coat.png';
import productVneckTshirt from '../../assets/product-vneck-tshirt.png';
import productSunglasses from '../../assets/product-sunglasses.png';
import productRamieShirt from '../../assets/product-ramie-shirt.png';
import productRibbedTank from '../../assets/product-ribbed-tank.png';
import lookbookModel from '../../assets/lookbook-model.png';
import productContrastTrimTop from '../../assets/product-contrast-trim-top.png';
import productCropSkinnyPants from '../../assets/product-crop-skinny-pants.png';
import type { SiteContent } from './types';

/**
 * In-memory site content. Served through `contentApi` today; swap this module
 * for a CMS or HTTP source later without touching any component.
 */
export const siteContent: SiteContent = {
  primaryNav: [
    { label: 'Home', to: '/' },
    { label: 'Shop', to: '/shop' },
    { label: 'Women', to: '/women' },
    { label: 'Men', to: '/men' },
    { label: 'Pages', to: '/#categories' },
    { label: 'Blog', to: '/#lookbook' },
    { label: 'Contact', to: '/#contact' },
  ],

  topbarLinks: [
    { label: 'About', href: '/shop' },
    { label: 'My Account', href: '/wishlist' },
    { label: 'Wishlist', href: '/wishlist' },
    { label: 'Checkout', href: '/checkout' },
  ],

  languages: ['English', 'Español', 'Français', 'العربية'],

  currencies: ['USD - $', 'EUR - €', 'GBP - £', 'BDT - ৳'],

  searchCategories: [
    'All Categories',
    'Vegetables',
    'Fresh Meat',
    'Fresh Seafood',
    'Fruits',
    'Dairy & Eggs',
    'Bakery',
  ],

  storePhone: {
    label: '+ (258) 2159-2159',
    href: 'tel:+25821592159',
  },

  footerStores: ['New York', 'London SF', 'Los Angeles', 'Chicago', 'Las Vegas'],

  footerCategories: ['New Arrivals', 'Best Selling', 'Vegetables', 'Fresh Meat', 'Fresh Seafood'],

  footerLinks: [
    'Privacy Policy',
    'Terms & Conditions',
    'Contact Us',
    'Latest News',
    'Our Sitemaps',
  ],

  openingHours: [
    { day: 'Monday - Friday:', time: '8:00am - 6:00pm' },
    { day: 'Saturday:', time: '8:00am - 6:00pm' },
    { day: 'Sunday', time: 'Service Close' },
  ],

  supportPhone: { label: '+258 3692 2569', href: 'tel:+25836922569' },

  services: [
    { icon: 'package', title: 'Free Shipping', text: 'Free shipping on orders over $65' },
    { icon: 'truck', title: 'Free Returns', text: '30-days free return polic' },
    { icon: 'key', title: 'Secured Payments', text: 'We accept all major credit card' },
    { icon: 'support', title: 'Customer Service', text: 'Top notch customer service' },
  ],

  /** Hero carousel — each slide is a pair of full-bleed image panels. */
  heroSlides: [
    {
      id: 'women',
      eyebrow: 'Collection Summer 2024',
      title: ['Be The First', 'To Wear'],
      cta: { label: 'Explore Collection', href: '/women' },
      panels: [
        {
          image: heroWomenLeft,
          alt: 'Model wearing amber cat-eye sunglasses against a sunlit cliff',
        },
        {
          image: heroWomenRight,
          alt: 'Model in a cream linen shirt and straw hat under a clear sky',
        },
      ],
    },
    {
      id: 'men',
      eyebrow: 'Collection Summer 2024',
      title: ['Latest Fashion', 'Drops'],
      cta: { label: 'Explore Collection', href: '/men' },
      panels: [
        {
          image: heroMenLeft,
          alt: 'Model in a white linen shirt and gold-rimmed glasses',
        },
        {
          image: heroMenRight,
          alt: 'Model in a tan shirt and black sunglasses in the desert',
        },
      ],
    },
  ],

  /** Circular quick-shop strip under the hero. */
  categoryCircles: [
    { name: 'Women', href: '/women', icon: 'handbag' },
    { name: 'Men', href: '/men', icon: 'jacket' },
    { name: 'Dresses', href: '/shop?category=dresses', icon: 'dress' },
    { name: 'Tops', href: '/shop?category=tops', icon: 'tshirt' },
    { name: 'Shoes', href: '/shop?category=shoes', icon: 'heel' },
    { name: 'Bags', href: '/shop?category=bags', icon: 'tote' },
    { name: 'Accessories', href: '/shop?category=accessories', icon: 'hat' },
    { name: 'Sale', href: '/shop', variant: 'sale' },
  ],

  /** "Fall Collection" spotlight — hovering a name swaps the preview + stage image. */
  spotlightItems: [
    {
      id: 'trench',
      name: 'Double-button trench coat',
      href: '/product/trench-coat',
      image: catWomen,
      alt: 'Model wearing a cream double-button trench coat suit',
      badge: '-25%',
      price: 219.99,
      compareAt: 249.99,
    },
    {
      id: 'overshirt',
      name: 'Wool overshirt with pockets',
      href: '/shop',
      image: catMen,
      alt: 'Model wearing a brown wool overshirt with pockets',
      badge: '-25%',
      price: 98,
      compareAt: 129.99,
    },
    {
      id: 'blazer',
      name: 'Double-button tailored blazer',
      href: '/shop?category=outerwear',
      image: catDresses,
      alt: 'Model wearing a tailored black double-button blazer dress',
      badge: '-25%',
      price: 189.99,
      compareAt: 239.99,
    },
  ],

  /** "Trendsetters' Lookbook" — hovering a pin highlights its product card. */
  lookbook: {
    lede: 'Discover the latest trends and classic styles in our Fashion Forward Lookbook. Elevate your style today!',
    model: {
      image: lookbookModel,
      alt: 'Model seen from behind in a black contrast trim top and cream wide-leg trousers',
    },
    pins: [
      { id: 'look-top', productId: 'contrast-trim-top', x: 56, y: 42 },
      { id: 'look-pants', productId: 'crop-skinny-pants', x: 48, y: 78 },
    ],
    products: [
      {
        id: 'contrast-trim-top',
        name: 'Contrast trim top',
        href: '#contrast-trim-top',
        image: productContrastTrimTop,
        alt: 'Black ribbed racerback top with white contrast trim',
        badge: '-25%',
        price: 58,
        compareAt: 39.99,
        colors: ['#f4f2ee', '#e3c9a8', '#ffffff'],
      },
      {
        id: 'crop-skinny-pants',
        name: 'Crop skinny pants',
        href: '#crop-skinny-pants',
        image: productCropSkinnyPants,
        alt: 'Cream cropped skinny trousers neatly folded',
        badge: '-25%',
        price: 68,
        compareAt: 49.99,
        colors: ['#f1ece3', '#d9c4a8'],
      },
    ],
    bundle: { label: 'Buy At A Discount', price: 69.99, href: '/shop' },
  },

  /** Trending product grid — two rows of four cards under the spotlight. */
  trendingProducts: [
    {
      id: 'ribbed-top',
      name: 'Ribbed cotton-blend top',
      href: '#ribbed-top',
      image: productRibbedTop,
      alt: 'Model wearing a black ribbed cotton-blend top with a grey knit scarf',
      price: 39.99,
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['#e89a3c', '#cf1b56'],
    },
    {
      id: 'leather-trousers',
      name: 'Faux-leather trousers',
      href: '#leather-trousers',
      image: productLeatherTrousers,
      alt: 'Model wearing brown faux-leather straight-leg trousers',
      price: 79.99,
    },
    {
      id: 'wrap-dress',
      name: 'Belt wrap dress',
      href: '#wrap-dress',
      image: productWrapDress,
      alt: 'Model wearing a sage green belt wrap dress',
      price: 129.99,
      compareAt: 98,
      badge: '-25%',
      sizes: ['S', 'M', 'L'],
      colors: ['#b9b09b', '#efe7db', '#ffffff'],
    },
    {
      id: 'trench-coat',
      name: 'Double-button trench coat',
      href: '#trench-coat',
      image: productTrenchCoat,
      alt: 'Model wearing a beige double-button trench coat',
      price: 219.99,
      compareAt: 98,
      badge: '-25%',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['#c9c9c7', '#e5a65c', '#f3ede4'],
    },
    {
      id: 'vneck-tshirt',
      name: 'V-neck cotton T-shirt',
      href: '#vneck-tshirt',
      image: productVneckTshirt,
      alt: 'Model wearing an olive green v-neck cotton T-shirt',
      price: 59.99,
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['#b6bcc3', '#cfd8e2'],
    },
    {
      id: 'sunglasses',
      name: 'Polarized sunglasses',
      href: '#sunglasses',
      image: productSunglasses,
      alt: 'Amber-tinted polarized sunglasses with gold frames',
      price: 79.99,
      compareAt: 98,
      badge: '-25%',
      colors: ['#e9a13b', '#f0c27a'],
    },
    {
      id: 'ramie-shirt',
      name: 'Ramie shirt with pockets',
      href: '#ramie-shirt',
      image: productRamieShirt,
      alt: 'Model wearing an orange ramie shirt with chest pockets',
      price: 89.99,
      compareAt: 98,
      badge: '-25%',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['#e39a4b', '#efe7dc'],
    },
    {
      id: 'ribbed-tank',
      name: 'Ribbed cotton-blend top',
      href: '#ribbed-tank',
      image: productRibbedTank,
      alt: 'Model wearing a taupe ribbed racerback tank top',
      price: 69.99,
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['#9a958c', '#cbb69b', '#6b5b4c'],
    },
  ],

  /** Large category cards for the "Find Your Perfect Style" section. */
  categoryCards: [
    { title: "Women's Collection", href: '/women', image: catWomen },
    { title: "Men's Collection", href: '/men', image: catMen },
    { title: 'Dresses', href: '/shop?category=dresses', image: catDresses },
    { title: 'Accessories', href: '/shop?category=accessories', image: catAccessories },
  ],
};
