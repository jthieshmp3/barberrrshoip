/**
 * GLADIATORS BARBERSHOP & HAIR STUDIO PENANG - INTERACTIVE ENGINE
 */

document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================================================
  // DATA DEFINITION (BARBER SHOP CATALOG)
  // ==========================================================================
  const SERVICES_DATA = [
    {
      id: 'cut-fade',
      title: 'Gladiators Fade & Wash',
      category: 'haircuts',
      price: 35.00,
      origPrice: null,
      desc: 'Our signature taper, low, mid, or burst fade. Includes a free refreshing hair wash and hot towel treatment.',
      duration: '45 mins',
      popular: true
    },
    {
      id: 'cut-mullet',
      title: 'Modern Mullet / Texture Cut',
      category: 'haircuts',
      price: 40.00,
      origPrice: null,
      desc: 'Precision texturizing, framing, and dynamic mullet shaping for the ultimate modern street statement.',
      duration: '50 mins',
      popular: true
    },
    {
      id: 'cut-trim',
      title: 'Long Trim & Styling',
      category: 'haircuts',
      price: 30.00,
      origPrice: null,
      desc: 'Scissor-only classic refinement, reshaping, and professional texturizing for longer styles.',
      duration: '40 mins',
      popular: false
    },
    {
      id: 'cut-tattoo',
      title: 'Hair Tattoo / Edge Lineart',
      category: 'haircuts',
      price: 25.00,
      origPrice: null,
      desc: 'Custom geometric patterns, razored slashes, or bold alignment detailing from our edge specialists.',
      duration: '30 mins',
      popular: false
    },
    {
      id: 'chem-kperm',
      title: 'Korean Texture Down-Perm',
      category: 'chemical',
      price: 150.00,
      origPrice: 180.00,
      desc: 'Achieve the perfect Korean wavy flow with volume styling and side-hair flattening down-perm technique.',
      duration: '120 mins',
      popular: true
    },
    {
      id: 'chem-keratin',
      title: 'Brazilian Keratin Repair',
      category: 'chemical',
      price: 200.00,
      origPrice: 250.00,
      desc: 'High-value deep restructuring treatment for bleach-damaged or frizzy hair. Restores intense shine and texture.',
      duration: '150 mins',
      popular: true
    },
    {
      id: 'chem-colour',
      title: 'Aura Bleach & Custom Colour',
      category: 'chemical',
      price: 180.00,
      origPrice: 220.00,
      desc: 'Full hair bleaching followed by high-definition fashion toning. Ash gray, platinum blond, or neon hues.',
      duration: '180 mins',
      popular: false
    },
    {
      id: 'chem-relaxing',
      title: 'Sleek Rebonding & Relaxing',
      category: 'chemical',
      price: 160.00,
      origPrice: null,
      desc: 'Smoothes curly, unruly, or stubborn structures into a straight, high-sheen, manageable fall.',
      duration: '120 mins',
      popular: false
    },
    {
      id: 'treat-wash',
      title: 'Deep Detox Charcoal Wash',
      category: 'treatments',
      price: 15.00,
      origPrice: null,
      desc: 'Detoxifying charcoal shampoo rub, scalp cooling massage, and double hot towel conditioning relaxer.',
      duration: '20 mins',
      popular: false
    },
    {
      id: 'treat-repair',
      title: 'Anti-Hairloss Scalp Therapy',
      category: 'treatments',
      price: 60.00,
      origPrice: 85.00,
      desc: 'Deep follicles clearing, tonic activation therapy, and red-light stimulation to combat dry or thinning hair.',
      duration: '40 mins',
      popular: false
    },
    {
      id: 'pkg-glow',
      title: 'Gladiators Hype Package',
      category: 'packages',
      price: 55.00,
      origPrice: 75.00,
      desc: 'Our best-seller: Gladiators Cut & Fade + Deep Detox Wash + Gold Clay Styling + Cold Beard Trim.',
      duration: '75 mins',
      popular: true
    },
    {
      id: 'pkg-permcut',
      title: 'The Transformation Combo',
      category: 'packages',
      price: 170.00,
      origPrice: 225.00,
      desc: 'Premium Korean Perm/Brazilian Keratin + Signature Fade + Deep wash & Repair Treatment.',
      duration: '150 mins',
      popular: true
    }
  ];

  // ==========================================================================
  // ELEMENT REFERENCES
  // ==========================================================================
  const elements = {
    header: document.querySelector('.header'),
    menuToggle: document.querySelector('.menu-toggle'),
    navMenu: document.querySelector('.nav-links'),
    liveStatusText: document.getElementById('liveStatusText'),
    liveStatusPill: document.getElementById('liveStatusPill'),
    servicesGrid: document.getElementById('servicesGrid'),
    filterBtns: document.querySelectorAll('.filter-btn'),
    sliderVisual: document.getElementById('sliderVisual'),
    sliderBefore: document.getElementById('sliderBefore'),
    sliderHandle: document.getElementById('sliderHandle'),
    faqItems: document.querySelectorAll('.faq-item')
  };

  // ==========================================================================
  // INJECT DYNAMIC BARBER BUBBLE ANIMATIONS
  // ==========================================================================
  function generateBarberBubbles() {
    const container = document.getElementById('barberBubblesContainer');
    if (!container) return;

    // Barber SVG path configurations
    const paths = {
      scissors: '<path d="M6 18c1.66 0 3-1.34 3-3 0-.61-.18-1.18-.49-1.67L12 9.66l3.49 3.67c-.31.49-.49 1.06-.49 1.67 0 1.66 1.34 3 3 3s3-1.34 3-3c0-1.56-1.19-2.84-2.71-2.98L15.35 8.7 18 6c.92-.92.92-2.4 0-3.32-.92-.92-2.4-.92-3.32 0l-2.68 2.68-2.68-2.68c-.92-.92-2.4-.92-3.32 0-.92.92-.92 2.4 0 3.32l2.65 2.65-2.94 3.32C6.19 12.16 5 13.44 5 15c0 1.66 1.34 3 3 3zM18 16c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-10 0c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/>',
      comb: '<path d="M3 5v14h2V5H3zm4 0v6h2V5H7zm4 0v14h2V5h-2zm4 0v6h2V5h-2zm4 0v14h2V5h-2z"/>',
      razor: '<path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10H7v-2h10v2z"/>'
    };

    const keys = Object.keys(paths);

    for (let i = 0; i < 20; i++) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const randomKey = keys[Math.floor(Math.random() * keys.length)];
      
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('class', 'floating-barber-icon');
      svg.innerHTML = paths[randomKey];

      // Stagger random speeds, sizes, and delays
      const size = Math.floor(Math.random() * 32) + 24; // 24px to 56px
      svg.style.width = `${size}px`;
      svg.style.height = `${size}px`;
      
      svg.style.left = `${Math.random() * 100}%`;
      svg.style.animationDuration = `${Math.floor(Math.random() * 10) + 12}s`; // 12s to 22s
      svg.style.animationDelay = `${Math.random() * 8}s`;

      container.appendChild(svg);
    }
  }

  generateBarberBubbles();

  // ==========================================================================
  // MOBILE NAVIGATION & MENU TOGGLE
  // ==========================================================================
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      elements.header.classList.add('scrolled');
    } else {
      elements.header.classList.remove('scrolled');
    }
  });

  if (elements.menuToggle) {
    elements.menuToggle.addEventListener('click', () => {
      elements.menuToggle.classList.toggle('active');
      elements.navMenu.classList.toggle('active');
    });
  }

  // ==========================================================================
  // MALAYSIA TIMEZONE BUSINESS STATUS PILL
  // ==========================================================================
  function updateOperatingHoursStatus() {
    if (!elements.liveStatusText || !elements.liveStatusPill) return;

    // Fetch Malaysia local time (UTC+8)
    const options = { timeZone: 'Asia/Kuala_Lumpur', hour: '2-digit', minute: '2-digit', hour12: false };
    const formatter = new Intl.DateTimeFormat('en-US', options);
    const parts = formatter.formatToParts(new Date());
    
    const hour = parseInt(parts.find(p => p.type === 'hour').value, 10);
    const min = parseInt(parts.find(p => p.type === 'minute').value, 10);
    const decimalTime = hour + (min / 60);

    const dayName = new Date().toLocaleDateString('en-US', { timeZone: 'Asia/Kuala_Lumpur', weekday: 'long' });

    let openTimeStr = '11:00 AM';
    let closeTimeStr = '9:00 PM';
    let isOpen = false;

    if (dayName === 'Sunday') {
      isOpen = (decimalTime >= 11.0 && decimalTime < 19.0); // 11:00 AM - 7:00 PM
      closeTimeStr = '7:00 PM';
    } else {
      isOpen = (decimalTime >= 11.0 && decimalTime < 21.0); // 11:00 AM - 9:00 PM
    }

    if (isOpen) {
      elements.liveStatusPill.classList.remove('closed');
      elements.liveStatusPill.classList.add('open');
      elements.liveStatusText.innerHTML = `OPEN NOW &bull; Closes at ${closeTimeStr}`;
    } else {
      elements.liveStatusPill.classList.remove('open');
      elements.liveStatusPill.classList.add('closed');
      elements.liveStatusText.innerHTML = `CLOSED NOW &bull; Opens at ${openTimeStr}`;
    }
  }

  updateOperatingHoursStatus();
  setInterval(updateOperatingHoursStatus, 60000); // refresh every minute

  // ==========================================================================
  // SERVICES PORTFOLIO RENDER
  // ==========================================================================
  function renderCatalogGrid(categoryFilter = 'all') {
    if (!elements.servicesGrid) return;
    
    elements.servicesGrid.innerHTML = '';
    
    const filtered = categoryFilter === 'all' 
      ? SERVICES_DATA 
      : SERVICES_DATA.filter(s => s.category === categoryFilter);
      
    filtered.forEach(service => {
      const card = document.createElement('div');
      card.className = 'service-card';
      
      const badgeHTML = service.popular 
        ? `<div class="badge" style="position:absolute; top: 16px; right: 16px; font-size: 0.7rem; padding: 4px 10px;">Popular</div>` 
        : '';
        
      const origPriceHTML = service.origPrice 
        ? `<span class="service-price-orig" style="text-decoration: line-through; font-size: 0.85rem; color: var(--text-muted); margin-right: 8px;">RM${service.origPrice.toFixed(0)}</span>`
        : '';

      card.innerHTML = `
        ${badgeHTML}
        <div>
          <div class="service-header">
            <h3 class="service-title">${service.title}</h3>
          </div>
          <div class="service-body">
            <p class="service-desc">${service.desc}</p>
            <div class="service-meta">
              <span><i class="far fa-clock"></i> ${service.duration}</span>
              <span><i class="fas fa-magic"></i> Live Animation</span>
            </div>
          </div>
        </div>
        <div class="service-footer" style="margin-top: 24px; display:flex; justify-content:space-between; align-items:center;">
          <div>
            ${origPriceHTML}
            <span class="service-price">RM${service.price.toFixed(0)}</span>
          </div>
          <a href="booking.html" class="btn btn-outline" style="padding:8px 16px; font-size:0.75rem;">Book Seat</a>
        </div>
      `;
      
      elements.servicesGrid.appendChild(card);
    });
  }

  // Hook filters click
  elements.filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.getAttribute('data-filter');
      
      // Animate transition
      elements.servicesGrid.style.opacity = 0;
      setTimeout(() => {
        renderCatalogGrid(cat);
        elements.servicesGrid.style.opacity = 1;
      }, 200);
    });
  });

  renderCatalogGrid('all');

  // ==========================================================================
  // BEFORE / AFTER IMAGE SLIDER INTERACTIVITY
  // ==========================================================================
  let isDraggingSlider = false;

  function handleSliderMovement(x) {
    if (!elements.sliderVisual || !elements.sliderBefore || !elements.sliderHandle) return;
    
    const rect = elements.sliderVisual.getBoundingClientRect();
    const width = rect.width;
    let percentage = ((x - rect.left) / width) * 100;
    
    if (percentage < 0) percentage = 0;
    if (percentage > 100) percentage = 100;
    
    elements.sliderBefore.style.clipPath = `polygon(0 0, ${percentage}% 0, ${percentage}% 100%, 0 100%)`;
    elements.sliderHandle.style.left = `${percentage}%`;
  }

  if (elements.sliderVisual) {
    elements.sliderHandle.addEventListener('mousedown', (e) => {
      isDraggingSlider = true;
      e.preventDefault();
    });
    
    window.addEventListener('mouseup', () => {
      isDraggingSlider = false;
    });
    
    window.addEventListener('mousemove', (e) => {
      if (!isDraggingSlider) return;
      handleSliderMovement(e.clientX);
    });

    // Mobile touch events
    elements.sliderHandle.addEventListener('touchstart', () => {
      isDraggingSlider = true;
    });
    
    window.addEventListener('touchend', () => {
      isDraggingSlider = false;
    });
    
    window.addEventListener('touchmove', (e) => {
      if (!isDraggingSlider) return;
      handleSliderMovement(e.touches[0].clientX);
    });
    
    elements.sliderVisual.addEventListener('click', (e) => {
      if (e.target === elements.sliderHandle || elements.sliderHandle.contains(e.target)) return;
      handleSliderMovement(e.clientX);
    });
  }

  // ==========================================================================
  // FAQ ACCORDION TRANSITIONS
  // ==========================================================================
  elements.faqItems.forEach(item => {
    const header = item.querySelector('.faq-header');
    header.addEventListener('click', () => {
      const activeState = item.classList.contains('active');
      
      elements.faqItems.forEach(i => i.classList.remove('active'));
      
      if (!activeState) {
        item.classList.add('active');
      }
    });
  });

});
