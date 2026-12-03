/* ==========================================================================
   PUSHPA — The Design Studio | Catalog Dataset & SVG Placeholder Generator
   Zero reference site images are used. Every media slot renders a clean,
   aspect-ratio-locked SVG placeholder matching the layout geometry.
   ========================================================================== */

(function (global) {
  'use strict';

  function escapeXml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  /**
   * Builds a crisp data-URI SVG placeholder matching exact slot aspect ratios.
   */
  function createPlaceholderSvg(opts) {
    var width = opts.width || 800;
    var height = opts.height || 1200;
    var title = opts.title || 'PUSHPA — The Design Studio';
    var subtitle = opts.subtitle || 'Placeholder Image';
    var ratioLabel = opts.ratioLabel || (width + ' x ' + height);
    var bgA = opts.bgA || '#EDE4F8';
    var bgB = opts.bgB || '#FAF8FC';
    var ink = opts.ink || '#2B194E';
    var gold = opts.gold || '#B88B58';
    var variant = opts.variant || 'card'; // 'hero' | 'card' | 'hover' | 'square' | 'interior'

    var cx = width / 2;
    var cy = height / 2;
    var motifScale = variant === 'hero' ? Math.min(width, height) / 480 : Math.min(width, height) / 560;
    var titleSize = variant === 'hero'
      ? Math.round(height * 0.088)
      : variant === 'interior'
        ? Math.round(height * 0.068)
        : Math.round(width * 0.048);
    var subSize = variant === 'hero'
      ? Math.round(height * 0.035)
      : variant === 'interior'
        ? Math.round(height * 0.031)
        : Math.round(width * 0.026);
    var badgeSize = variant === 'hero'
      ? Math.round(height * 0.027)
      : variant === 'interior'
        ? Math.round(height * 0.026)
        : Math.round(width * 0.022);
    var pillW = Math.min(width - 80, Math.max(260, Math.round(ratioLabel.length * badgeSize * 0.65 + 52)));
    var pillH = Math.max(30, Math.round(badgeSize * 1.9));
    var pillY = cy + (variant === 'hero' ? 82 : 84);
    var badgeRect = '<rect x="' + (cx - pillW / 2) + '" y="' + pillY + '" width="' + pillW + '" height="' + pillH + '" rx="' + Math.round(pillH / 2) + '" fill="' + gold + '" fill-opacity="0.16" stroke="' + gold + '" stroke-width="1"/>';
    var badgeTextY = Math.round(pillY + pillH * 0.52);

    var svg = [
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '">',
      '<defs>',
      '  <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">',
      '    <stop offset="0%" stop-color="' + bgA + '"/>',
      '    <stop offset="100%" stop-color="' + bgB + '"/>',
      '  </linearGradient>',
      '  <pattern id="weave" width="28" height="28" patternUnits="userSpaceOnUse">',
      '    <path d="M 28 0 L 0 0 0 28" fill="none" stroke="' + ink + '" stroke-opacity="0.045" stroke-width="1"/>',
      '  </pattern>',
      '</defs>',
      '<rect width="' + width + '" height="' + height + '" fill="url(#g)"/>',
      '<rect width="' + width + '" height="' + height + '" fill="url(#weave)"/>',
      '<rect x="14" y="14" width="' + (width - 28) + '" height="' + (height - 28) + '" fill="none" stroke="' + gold + '" stroke-width="1.4" stroke-opacity="0.65"/>',
      '<rect x="22" y="22" width="' + (width - 44) + '" height="' + (height - 44) + '" fill="none" stroke="' + ink + '" stroke-width="0.8" stroke-opacity="0.18"/>',
      // Subtle center mannequin/botanical watermark
      '<g transform="translate(' + cx + ',' + (cy - (variant === 'hero' ? 40 : 48)) + ') scale(' + motifScale.toFixed(3) + ')" fill="none" stroke="' + ink + '" stroke-opacity="0.18" stroke-width="3">',
      '  <circle cx="0" cy="-76" r="30" stroke="' + gold + '" stroke-opacity="0.4" stroke-dasharray="5 5"/>',
      '  <path d="M -8,-95 C -20,-91 -25,-83 -21,-70 C -17,-58 -14,-51 -18,-40 C -22,-26 -26,-10 -24,3 C -12,8 12,8 24,3 C 26,-10 22,-26 18,-40 C 14,-51 17,-58 21,-70 C 25,-83 20,-91 8,-95 Z" fill="' + ink + '" fill-opacity="0.04"/>',
      '  <line x1="0" y1="6" x2="0" y2="34"/>',
      '  <line x1="-18" y1="34" x2="18" y2="34"/>',
      '</g>',
      '<text x="' + cx + '" y="' + (cy + (variant === 'hero' ? 18 : 34)) + '" text-anchor="middle" fill="' + ink + '" font-family="Georgia, serif" font-weight="700" font-size="' + titleSize + '" letter-spacing="1.2">' + escapeXml(title) + '</text>',
      '<text x="' + cx + '" y="' + (cy + (variant === 'hero' ? 58 : 66)) + '" text-anchor="middle" fill="' + ink + '" fill-opacity="0.72" font-family="sans-serif" font-weight="600" font-size="' + subSize + '" letter-spacing="2">' + escapeXml(subtitle.toUpperCase()) + '</text>',
      badgeRect,
      '<text x="' + cx + '" y="' + badgeTextY + '" dominant-baseline="middle" text-anchor="middle" fill="' + ink + '" font-family="monospace" font-size="' + badgeSize + '">' + escapeXml(ratioLabel) + '</text>',
      '</svg>'
    ].join('');

    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function formatINR(amount) {
    return 'Rs. ' + Number(amount).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  var HERO_SLIDES = [
    {
      id: 'slide-1',
      title: 'PUSHPA — The Design Studio',
      subtitle: 'Clothing That Speaks You · Signature Couture 2026',
      ratioLabel: 'HERO BANNER 1 (2.78:1 · 1920x690)',
      href: 'collection.html?category=best-seller',
      bgA: '#D8C8EC',
      bgB: '#FAF8FC'
    },
    {
      id: 'slide-2',
      title: 'Festive & Bridal Trousseau',
      subtitle: 'Handcrafted Ethnic Suits & Zari Work',
      ratioLabel: 'HERO BANNER 2 (2.78:1 · 1920x690)',
      href: 'collection.html?category=ethnic-suits',
      bgA: '#E7DCF5',
      bgB: '#F6EEF9'
    },
    {
      id: 'slide-3',
      title: 'The Lavender & Mulmul Edit',
      subtitle: 'Breathable Long Kurtas for Every Season',
      ratioLabel: 'HERO BANNER 3 (2.78:1 · 1920x690)',
      href: 'collection.html?category=long-kurtis',
      bgA: '#DDD1EE',
      bgB: '#FAF8FC'
    },
    {
      id: 'slide-4',
      title: 'Bespoke Kaftans & Resort Drapes',
      subtitle: 'Effortless Silhouettes · Electronic City Atelier',
      ratioLabel: 'HERO BANNER 4 (2.78:1 · 1920x690)',
      href: 'collection.html?category=kaftans',
      bgA: '#EAE1F6',
      bgB: '#F4EEF8'
    },
    {
      id: 'slide-5',
      title: 'Visit Our Bangalore Design Studio',
      subtitle: 'Custom Tailoring · Electronic City Phase 1',
      ratioLabel: 'HERO BANNER 5 (2.78:1 · 1920x690)',
      href: 'contact.html',
      bgA: '#D8C8EC',
      bgB: '#EFE8F8'
    }
  ];

  var COLLECTIONS = [
    {
      slug: 'ethnic-suits',
      title: 'Ethnic Suits',
      description: 'Three-piece heirloom ensembles crafted in breathable chanderi, silk-cotton, and delicate hand embroidery.',
      ratioLabel: 'COLLECTION 4:5 (1500x1875)',
      bgA: '#EDE4F8',
      bgB: '#FAF8FC'
    },
    {
      slug: 'long-kurtis',
      title: 'Long Kurtas',
      description: 'Timeless floor-skimming and calf-length kurtas tailored for effortless grace from morning to soirée.',
      ratioLabel: 'COLLECTION 4:5 (1500x1875)',
      bgA: '#E5DAF4',
      bgB: '#FAF8FC'
    },
    {
      slug: 'short-kurtis',
      title: 'Short Kurtis',
      description: 'Crisp everyday silhouettes with artisanal block prints, pintucks, and contemporary necklines.',
      ratioLabel: 'COLLECTION 4:5 (1500x1875)',
      bgA: '#ECE5F7',
      bgB: '#FAF8FC'
    },
    {
      slug: 'kaftans',
      title: 'Kaftans',
      description: 'Fluid draped kaftans in pure modal, muslin, and handloom cotton finished with subtle zari edging.',
      ratioLabel: 'COLLECTION 4:5 (1500x1875)',
      bgA: '#E2D4F3',
      bgB: '#FAF8FC'
    },
    {
      slug: 'dresses',
      title: 'Dresses',
      description: 'Indo-western flared dresses blending heritage Indian weaves with modern tailored structure.',
      ratioLabel: 'COLLECTION 4:5 (1500x1875)',
      bgA: '#EFE9F9',
      bgB: '#FAF8FC'
    },
    {
      slug: 'shop-all',
      title: 'SHOP ALL',
      description: 'Explore every handcrafted capsule designed at PUSHPA — The Design Studio, Bangalore.',
      ratioLabel: 'COLLECTION 4:5 (1500x1875)',
      bgA: '#D8C8EC',
      bgB: '#FAF8FC'
    }
  ];

  var PRODUCTS = [
    {
      id: 'pds-01',
      handle: 'lavanya-chanderi-suit',
      title: 'Lavanya Chanderi Silk Suit',
      category: 'ethnic-suits',
      tags: ['best-seller', 'ethnic-suits'],
      price: 4495,
      compareAtPrice: 5200,
      available: true,
      badge: 'Bestseller',
      fabric: 'Pure Chanderi Silk-Cotton with Organza Dupatta',
      care: 'Dry clean only. Steam press on low heat.',
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Bespoke'],
      color: 'Soft Lavender & Antique Gold',
      description: 'Signature pastel lavender kurta paired with scalloped organza dupatta and tailored cigarette pants, finished with delicate zardozi neckline detailing.',
      primaryPlaceholder: { title: 'Lavanya Chanderi Suit', subtitle: 'Front Lookbook · 2:3 Portrait', ratioLabel: 'PRODUCT 2:3 (1080x1620)', bgA: '#D8C8EC', bgB: '#FAF8FC' },
      secondaryPlaceholder: { title: 'Lavanya Chanderi Suit', subtitle: 'Dupatta Detail View · 2:3', ratioLabel: 'HOVER DETAIL 2:3', bgA: '#C7B2E4', bgB: '#F3ECF9' }
    },
    {
      id: 'pds-02',
      handle: 'noor-plum-anarkali-set',
      title: 'Noor Deep Plum Anarkali Set',
      category: 'ethnic-suits',
      tags: ['best-seller', 'ethnic-suits'],
      price: 4995,
      compareAtPrice: null,
      available: true,
      badge: null,
      fabric: 'Mulmul-lined Modal Silk',
      care: 'Gentle hand wash cold or dry clean.',
      sizes: ['S', 'M', 'L', 'XL', 'Bespoke'],
      color: 'Deep Plum Indigo',
      description: 'Sixteen-kali flared Anarkali set crafted in rich plum indigo with muted gold gotta-patti border and sheer embroidered stole.',
      primaryPlaceholder: { title: 'Noor Plum Anarkali Set', subtitle: 'Front Studio View · 2:3', ratioLabel: 'PRODUCT 2:3 (1080x1620)', bgA: '#E5DAF4', bgB: '#FAF8FC' },
      secondaryPlaceholder: { title: 'Noor Plum Anarkali Set', subtitle: 'Back Flare View · 2:3', ratioLabel: 'HOVER DETAIL 2:3', bgA: '#D1BCEB', bgB: '#F6F1FC' }
    },
    {
      id: 'pds-03',
      handle: 'meera-zari-heirloom-suit',
      title: 'Meera Zari Heirloom Suit',
      category: 'ethnic-suits',
      tags: ['best-seller', 'ethnic-suits'],
      price: 5450,
      compareAtPrice: null,
      available: false,
      badge: 'Sold out',
      fabric: 'Handwoven Tissue Chanderi',
      care: 'Dry clean strictly.',
      sizes: ['S', 'M', 'L'],
      color: 'Champagne Gold & Ivory',
      description: 'Limited-edition atelier ethnic suit woven with antique gold zari motifs. Available for made-to-measure studio re-orders.',
      primaryPlaceholder: { title: 'Meera Zari Heirloom Suit', subtitle: 'Atelier Edition · 2:3', ratioLabel: 'PRODUCT 2:3 (1080x1620)', bgA: '#EFE6DA', bgB: '#FAF8FC' },
      secondaryPlaceholder: { title: 'Meera Zari Heirloom Suit', subtitle: 'Weave Close-Up · 2:3', ratioLabel: 'HOVER DETAIL 2:3', bgA: '#E4D4BE', bgB: '#FAF8FC' }
    },
    {
      id: 'pds-04',
      handle: 'kavya-muslin-long-kurta',
      title: 'Kavya Muslin Long Kurta',
      category: 'long-kurtis',
      tags: ['trending', 'long-kurtis'],
      price: 2295,
      compareAtPrice: null,
      available: true,
      badge: null,
      fabric: '100% Handspun Cotton Muslin',
      care: 'Gentle cold wash inside out.',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      color: 'Wineberry & Lavender',
      description: 'Fluid straight-cut long kurta with tonal pintucks, mother-of-pearl buttons, and breathable summer drape.',
      primaryPlaceholder: { title: 'Kavya Muslin Long Kurta', subtitle: 'Trending Edit · 2:3', ratioLabel: 'PRODUCT 2:3 (1080x1620)', bgA: '#E8DCF6', bgB: '#FAF8FC' },
      secondaryPlaceholder: { title: 'Kavya Muslin Long Kurta', subtitle: 'Side Drape · 2:3', ratioLabel: 'HOVER DETAIL 2:3', bgA: '#D8C8EC', bgB: '#FAF8FC' }
    },
    {
      id: 'pds-05',
      handle: 'aarna-embroidered-kaftan',
      title: 'Aarna Embroidered Kaftan',
      category: 'kaftans',
      tags: ['trending', 'kaftans'],
      price: 2150,
      compareAtPrice: 2450,
      available: true,
      badge: null,
      fabric: 'Soft Viscose Crepe & Resham Threadwork',
      care: 'Gentle hand wash.',
      sizes: ['Free Size (S–XL)', 'Petite', 'Bespoke'],
      color: 'Iris Lavender',
      description: 'Relaxed drawstring kaftan highlighted by botanical lavender threadwork along the V-neckline and kimono sleeves.',
      primaryPlaceholder: { title: 'Aarna Embroidered Kaftan', subtitle: 'Trending Edit · 2:3', ratioLabel: 'PRODUCT 2:3 (1080x1620)', bgA: '#DFD0F2', bgB: '#FAF8FC' },
      secondaryPlaceholder: { title: 'Aarna Embroidered Kaftan', subtitle: 'Neckline Embroidery · 2:3', ratioLabel: 'HOVER DETAIL 2:3', bgA: '#CCB7E8', bgB: '#FAF8FC' }
    },
    {
      id: 'pds-06',
      handle: 'tarini-cotton-resort-kaftan',
      title: 'Tarini Cotton Resort Kaftan',
      category: 'kaftans',
      tags: ['trending', 'kaftans'],
      price: 1895,
      compareAtPrice: null,
      available: true,
      badge: null,
      fabric: 'Jaipur Block-Printed Cambric Cotton',
      care: 'Cold machine wash delicate.',
      sizes: ['Free Size (S–XL)', 'Bespoke'],
      color: 'Sage & Gold Print',
      description: 'Breezy hand-block printed kaftan with adjustable waist tie and contrasting gold piping.',
      primaryPlaceholder: { title: 'Tarini Cotton Kaftan', subtitle: 'Trending Edit · 2:3', ratioLabel: 'PRODUCT 2:3 (1080x1620)', bgA: '#E9E2F5', bgB: '#FAF8FC' },
      secondaryPlaceholder: { title: 'Tarini Cotton Kaftan', subtitle: 'Print Detail · 2:3', ratioLabel: 'HOVER DETAIL 2:3', bgA: '#D5C7EC', bgB: '#FAF8FC' }
    },
    {
      id: 'pds-07',
      handle: 'vedika-botanical-long-kurta',
      title: 'Vedika Botanical Long Kurta',
      category: 'long-kurtis',
      tags: ['trending', 'long-kurtis'],
      price: 2695,
      compareAtPrice: null,
      available: true,
      badge: null,
      fabric: 'Linen-Cotton Blend',
      care: 'Cold hand wash.',
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'Bespoke'],
      color: 'Lilac Mist',
      description: 'Architectural A-line kurta with botanical sleeve embroidery and concealed side pockets.',
      primaryPlaceholder: { title: 'Vedika Botanical Kurta', subtitle: 'Trending Edit · 2:3', ratioLabel: 'PRODUCT 2:3 (1080x1620)', bgA: '#EAE0F7', bgB: '#FAF8FC' },
      secondaryPlaceholder: { title: 'Vedika Botanical Kurta', subtitle: 'Sleeve Motif · 2:3', ratioLabel: 'HOVER DETAIL 2:3', bgA: '#D8C8EC', bgB: '#FAF8FC' }
    },
    {
      id: 'pds-08',
      handle: 'ira-flared-midi-dress',
      title: 'Ira Flared Handloom Dress',
      category: 'dresses',
      tags: ['dresses'],
      price: 3195,
      compareAtPrice: null,
      available: true,
      badge: 'New',
      fabric: 'Mangalgiri Handloom Cotton',
      care: 'Gentle cold wash.',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      color: 'Ivory & Gold Border',
      description: 'Tiered midi dress featuring a tailored bodice, deep pockets, and subtle temple-border hem.',
      primaryPlaceholder: { title: 'Ira Handloom Dress', subtitle: 'Dresses Capsule · 2:3', ratioLabel: 'PRODUCT 2:3 (1080x1620)', bgA: '#EFE8F8', bgB: '#FAF8FC' },
      secondaryPlaceholder: { title: 'Ira Handloom Dress', subtitle: 'Movement Shot · 2:3', ratioLabel: 'HOVER DETAIL 2:3', bgA: '#DED0F0', bgB: '#FAF8FC' }
    },
    {
      id: 'pds-09',
      handle: 'sana-pleated-studio-dress',
      title: 'Sana Pleated Studio Dress',
      category: 'dresses',
      tags: ['dresses'],
      price: 3450,
      compareAtPrice: null,
      available: true,
      badge: null,
      fabric: 'Pure Mulberry Crepe',
      care: 'Dry clean recommended.',
      sizes: ['XS', 'S', 'M', 'L', 'Bespoke'],
      color: 'Deep Indigo Plum',
      description: 'Knife-pleated Indo-western silhouette tailored for evening gatherings and gallery openings.',
      primaryPlaceholder: { title: 'Sana Pleated Dress', subtitle: 'Dresses Capsule · 2:3', ratioLabel: 'PRODUCT 2:3 (1080x1620)', bgA: '#DDD1EF', bgB: '#FAF8FC' },
      secondaryPlaceholder: { title: 'Sana Pleated Dress', subtitle: 'Pleat Detail · 2:3', ratioLabel: 'HOVER DETAIL 2:3', bgA: '#CBB8E6', bgB: '#FAF8FC' }
    },
    {
      id: 'pds-10',
      handle: 'diya-pintuck-short-kurti',
      title: 'Diya Pintuck Short Kurti',
      category: 'short-kurtis',
      tags: ['short-kurtis'],
      price: 1595,
      compareAtPrice: null,
      available: true,
      badge: null,
      fabric: '60s Cambric Cotton',
      care: 'Machine wash cold gentle.',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      color: 'Crisp Off-White & Plum',
      description: 'Everyday short kurti with vertical pintucks, rolled cuffs, and contrast plum loop buttons.',
      primaryPlaceholder: { title: 'Diya Pintuck Short Kurti', subtitle: 'Short Kurtis · 2:3', ratioLabel: 'PRODUCT 2:3 (1080x1620)', bgA: '#EDE5F8', bgB: '#FAF8FC' },
      secondaryPlaceholder: { title: 'Diya Pintuck Short Kurti', subtitle: 'Cuff & Button Detail · 2:3', ratioLabel: 'HOVER DETAIL 2:3', bgA: '#D8C8EC', bgB: '#FAF8FC' }
    },
    {
      id: 'pds-11',
      handle: 'anya-mirrorwork-short-kurti',
      title: 'Anya Mirrorwork Short Kurti',
      category: 'short-kurtis',
      tags: ['short-kurtis'],
      price: 1795,
      compareAtPrice: null,
      available: true,
      badge: null,
      fabric: 'Slub Cotton with Kutchi Mirror Accent',
      care: 'Hand wash separately.',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      color: 'Dusty Lilac',
      description: 'Pair effortlessly with denims or palazzos—elevated by hand-tacked mirrorwork along the placket.',
      primaryPlaceholder: { title: 'Anya Mirrorwork Kurti', subtitle: 'Short Kurtis · 2:3', ratioLabel: 'PRODUCT 2:3 (1080x1620)', bgA: '#E3D6F4', bgB: '#FAF8FC' },
      secondaryPlaceholder: { title: 'Anya Mirrorwork Kurti', subtitle: 'Yoke Embroidery · 2:3', ratioLabel: 'HOVER DETAIL 2:3', bgA: '#D3BEEB', bgB: '#FAF8FC' }
    },
    {
      id: 'pds-12',
      handle: 'charvi-silk-blend-kurta',
      title: 'Charvi Silk-Blend Long Kurta',
      category: 'long-kurtis',
      tags: ['long-kurtis'],
      price: 2950,
      compareAtPrice: null,
      available: true,
      badge: null,
      fabric: 'Chanderi Viscose Blend',
      care: 'Dry clean only.',
      sizes: ['S', 'M', 'L', 'XL', 'Bespoke'],
      color: 'Muted Gold & Lavender',
      description: 'Lustrous long kurta accented with fine zari tissue cuffs and breathable cotton mulmul lining.',
      primaryPlaceholder: { title: 'Charvi Silk-Blend Kurta', subtitle: 'Long Kurtas · 2:3', ratioLabel: 'PRODUCT 2:3 (1080x1620)', bgA: '#ECE4F7', bgB: '#FAF8FC' },
      secondaryPlaceholder: { title: 'Charvi Silk-Blend Kurta', subtitle: 'Fabric Drape · 2:3', ratioLabel: 'HOVER DETAIL 2:3', bgA: '#DCCCEE', bgB: '#FAF8FC' }
    }
  ];

  var REVIEWS = [
    {
      quote: '"PUSHPA — The Design Studio is my go-to destination in Bangalore for bespoke ethnic wear. The fabric quality and finishing are extraordinary."',
      author: 'Ananya Deshmukh'
    },
    {
      quote: '"Every kurta I ordered feels truly personal — clothing that speaks you in the truest sense, with breathable fabrics that last."',
      author: 'Meenakshi Iyer'
    },
    {
      quote: '"Visited their Electronic City Phase 1 studio for custom suit alterations and the team was remarkably attentive and precise."',
      author: 'Radhika Menon'
    },
    {
      quote: '"I gifted two Chanderi ethnic suits and a lavender kaftan for my sister\'s anniversary — the drape and embroidery stole the show."',
      author: 'Zoya Merchant'
    },
    {
      quote: '"Picked up a short kurti and handloom dress for my wife. Elegant, understated, and wonderfully comfortable for all-day wear."',
      author: 'Karthik Rao'
    }
  ];

  var TRUST_BADGES = [
    {
      id: 'tailoring',
      label: 'Tailored Fit Guarantee',
      iconSvg: '<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="38" stroke="#B88B58" stroke-width="1.6" stroke-dasharray="4 4"/><path d="M44 21c-7 2-10 7-8 14 2 6 4 10 2 16-2 7-4 14-3 20 6 3 20 3 26 0 1-6-1-13-3-20-2-6 0-10 2-16 2-7-1-12-8-14z"/><line x1="48" y1="73" x2="48" y2="82"/><line x1="38" y1="82" x2="58" y2="82"/></svg>'
    },
    {
      id: 'stylist',
      label: 'Dedicated Stylist Support',
      iconSvg: '<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="38" stroke="#B88B58" stroke-width="1.6" stroke-dasharray="4 4"/><path d="M28 50v-6a20 20 0 0 1 40 0v6"/><rect x="23" y="48" width="9" height="16" rx="4"/><rect x="64" y="48" width="9" height="16" rx="4"/><path d="M68 64c0 8-7 13-16 13h-6"/></svg>'
    },
    {
      id: 'payment',
      label: 'Safe & Secure Payments',
      iconSvg: '<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="38" stroke="#B88B58" stroke-width="1.6" stroke-dasharray="4 4"/><rect x="27" y="41" width="42" height="30" rx="5"/><path d="M35 41v-7a13 13 0 0 1 26 0v7"/><circle cx="48" cy="55" r="3.5" fill="#B88B58" stroke="none"/><line x1="48" y1="58" x2="48" y2="64"/></svg>'
    },
    {
      id: 'delivery',
      label: 'Pan-India & Global Delivery',
      iconSvg: '<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="38" stroke="#B88B58" stroke-width="1.6" stroke-dasharray="4 4"/><circle cx="48" cy="48" r="22"/><ellipse cx="48" cy="48" rx="10" ry="22"/><line x1="26" y1="48" x2="70" y2="48"/><path d="M30 37h36M30 59h36"/></svg>'
    }
  ];

  var STUDIO_INFO = {
    brandName: 'PUSHPA — The Design Studio',
    shortName: 'PUSHPA',
    subtitle: 'The Design Studio',
    tagline: 'CLOTHING THAT SPEAKS YOU',
    address: '#263, 3rd Cross Road, Celebrity Paradise Layout, Doddathoguru, Electronic City Phase 1, Bangalore - 560100',
    phone: '+91 80 4123 5601',
    phoneHref: 'tel:+918041235601',
    email: 'studio@pushpadesignstudio.com',
    instagram: '@pushpathedesignstudio',
    facebook: '@PushpaTheDesignStudio',
    hours: 'Tuesday – Sunday: 10:30 AM – 8:00 PM (Mondays by Appointment)'
  };

  function getProductImageUrl(product, type) {
    var cfg = type === 'secondary' ? product.secondaryPlaceholder : product.primaryPlaceholder;
    return createPlaceholderSvg({
      width: 720,
      height: 1080,
      title: cfg.title,
      subtitle: cfg.subtitle,
      ratioLabel: cfg.ratioLabel,
      bgA: cfg.bgA,
      bgB: cfg.bgB,
      variant: type === 'secondary' ? 'hover' : 'card'
    });
  }

  function getCollectionImageUrl(col) {
    return createPlaceholderSvg({
      width: 750,
      height: 938,
      title: col.title,
      subtitle: 'PUSHPA COLLECTION',
      ratioLabel: col.ratioLabel,
      bgA: col.bgA,
      bgB: col.bgB,
      variant: 'card'
    });
  }

  function getHeroImageUrl(slide) {
    return createPlaceholderSvg({
      width: 1920,
      height: 690,
      title: slide.title,
      subtitle: slide.subtitle,
      ratioLabel: slide.ratioLabel,
      bgA: slide.bgA,
      bgB: slide.bgB,
      variant: 'hero'
    });
  }

  global.PUSHPA_CATALOG = {
    studio: STUDIO_INFO,
    heroSlides: HERO_SLIDES,
    collections: COLLECTIONS,
    products: PRODUCTS,
    reviews: REVIEWS,
    trustBadges: TRUST_BADGES,
    createPlaceholderSvg: createPlaceholderSvg,
    getProductImageUrl: getProductImageUrl,
    getCollectionImageUrl: getCollectionImageUrl,
    getHeroImageUrl: getHeroImageUrl,
    formatINR: formatINR,
    findProduct: function (handle) {
      return PRODUCTS.find(function (p) { return p.handle === handle; }) || PRODUCTS[0];
    },
    filterProducts: function (category, query, sort, onlyAvailable, facets) {
      var list = PRODUCTS.slice();
      if (category && category !== 'shop-all' && category !== 'all') {
        list = list.filter(function (p) {
          return p.category === category || (p.tags && p.tags.indexOf(category) !== -1);
        });
      }
      if (onlyAvailable) {
        list = list.filter(function (p) { return p.available; });
      }
      if (facets) {
        if (typeof facets.minPrice === 'number' && !isNaN(facets.minPrice)) {
          list = list.filter(function (p) { return p.price >= facets.minPrice; });
        }
        if (typeof facets.maxPrice === 'number' && !isNaN(facets.maxPrice)) {
          list = list.filter(function (p) { return p.price <= facets.maxPrice; });
        }
        if (Array.isArray(facets.sizes) && facets.sizes.length) {
          list = list.filter(function (p) {
            return (p.sizes || []).some(function (s) { return facets.sizes.indexOf(s) !== -1; });
          });
        }
        if (Array.isArray(facets.colors) && facets.colors.length) {
          list = list.filter(function (p) {
            return facets.colors.indexOf(p.color) !== -1;
          });
        }
      }
      if (query) {
        var q = query.trim().toLowerCase();
        list = list.filter(function (p) {
          return (
            p.title.toLowerCase().indexOf(q) !== -1 ||
            p.category.toLowerCase().indexOf(q) !== -1 ||
            p.color.toLowerCase().indexOf(q) !== -1 ||
            p.fabric.toLowerCase().indexOf(q) !== -1 ||
            p.description.toLowerCase().indexOf(q) !== -1
          );
        });
      }
      if (sort === 'price-asc') {
        list.sort(function (a, b) { return a.price - b.price; });
      } else if (sort === 'price-desc') {
        list.sort(function (a, b) { return b.price - a.price; });
      } else if (sort === 'title-asc') {
        list.sort(function (a, b) { return a.title.localeCompare(b.title); });
      } else if (sort === 'title-desc') {
        list.sort(function (a, b) { return b.title.localeCompare(a.title); });
      }
      return list;
    }
  };
})(window);
