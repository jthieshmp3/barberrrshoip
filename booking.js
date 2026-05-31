/**
 * GLADIATORS BARBERSHOP & STUDIO — BOOKING WIZARD SYSTEM
 */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================================================
  // STATE MANAGEMENT
  // ==========================================================================
  const appState = {
    selectedServices: new Set(),
    selectedBarber: null,
    bookingDate: '',
    bookingTime: '',
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    specialRequests: '',
    GAS_URL: 'https://script.google.com/macros/s/AKfycbCi_MFYjtZuJ3z2zY_FOFNY_xMDtI34XniYSkAP9J57o53hnvZc7VifAeoIA7LfQAG/exec'
  };

  // ==========================================================================
  // DATA DEFINITION (BARBER SHOP CATALOG)
  // ==========================================================================
  const SERVICES_DATA = [
    {
      id: 'cut-fade',
      title: 'Gladiators Fade & Wash',
      category: 'haircuts',
      price: 35.00,
      desc: 'Our signature taper, low, mid, or burst fade. Includes a free refreshing hair wash and hot towel treatment.',
      duration: '45 mins'
    },
    {
      id: 'cut-mullet',
      title: 'Modern Mullet / Texture Cut',
      category: 'haircuts',
      price: 40.00,
      desc: 'Precision texturizing, framing, and dynamic mullet shaping for the ultimate modern street statement.',
      duration: '50 mins'
    },
    {
      id: 'cut-trim',
      title: 'Long Trim & Styling',
      category: 'haircuts',
      price: 30.00,
      desc: 'Scissor-only classic refinement, reshaping, and professional texturizing for longer styles.',
      duration: '40 mins'
    },
    {
      id: 'cut-tattoo',
      title: 'Hair Tattoo / Edge Lineart',
      category: 'haircuts',
      price: 25.00,
      desc: 'Custom geometric patterns, razored slashes, or bold alignment detailing from our edge specialists.',
      duration: '30 mins'
    },
    {
      id: 'chem-kperm',
      title: 'Korean Texture Down-Perm',
      category: 'chemical',
      price: 150.00,
      desc: 'Achieve the perfect Korean wavy flow with volume styling and side-hair flattening down-perm technique.',
      duration: '120 mins'
    },
    {
      id: 'chem-keratin',
      title: 'Brazilian Keratin Repair',
      category: 'chemical',
      price: 200.00,
      desc: 'High-value deep restructuring treatment for bleach-damaged or frizzy hair. Restores intense shine and texture.',
      duration: '150 mins'
    },
    {
      id: 'chem-colour',
      title: 'Aura Bleach & Custom Colour',
      category: 'chemical',
      price: 180.00,
      desc: 'Full hair bleaching followed by high-definition fashion toning. Ash gray, platinum blonde, or neon hues.',
      duration: '180 mins'
    },
    {
      id: 'chem-relaxing',
      title: 'Sleek Rebonding & Relaxing',
      category: 'chemical',
      price: 160.00,
      desc: 'Smoothes curly, unruly, or stubborn structures into a straight, high-sheen, manageable fall.',
      duration: '120 mins'
    },
    {
      id: 'treat-wash',
      title: 'Deep Detox Charcoal Wash',
      category: 'treatments',
      price: 15.00,
      desc: 'Detoxifying charcoal shampoo rub, scalp cooling massage, and double hot towel conditioning relaxer.',
      duration: '20 mins'
    },
    {
      id: 'treat-repair',
      title: 'Anti-Hairloss Scalp Therapy',
      category: 'treatments',
      price: 60.00,
      desc: 'Deep follicles clearing, tonic activation therapy, and red-light stimulation to combat dry or thinning hair.',
      duration: '40 mins'
    },
    {
      id: 'pkg-glow',
      title: 'Gladiators Hype Package',
      category: 'packages',
      price: 55.00,
      desc: 'Our best-seller: Gladiators Cut & Fade + Deep Detox Wash + Gold Clay Styling + Cold Beard Trim.',
      duration: '75 mins'
    },
    {
      id: 'pkg-permcut',
      title: 'The Transformation Combo',
      category: 'packages',
      price: 170.00,
      desc: 'Premium Korean Perm/Brazilian Keratin + Signature Fade + Deep wash & Repair Treatment.',
      duration: '150 mins'
    }
  ];

  const BARBERS_DATA = [
    { id: 'any', name: 'Any Available Barber', title: 'Highly Recommended', status: 'Available Today', tag: 'Fastest Slot' },
    { id: 'iman', name: 'Iman', title: 'The Fade Master', status: 'Available Today', tag: 'Fades & Mullets' },
    { id: 'syuk', name: 'Syuk', title: 'Chemistry Wizard', status: 'Available Today', tag: 'Perm & Keratin' },
    { id: 'izz', name: 'Izz', title: 'Ink & Edge Artist', status: 'Available Today', tag: 'Hair Slits' },
    { id: 'iwan', name: 'Iwan', title: 'Transformation Guru', status: 'Available Today', tag: 'Color Expert' }
  ];

  const BASE_TIME_SLOTS = [
    "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM", "01:00 PM", "01:30 PM",
    "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM",
    "05:00 PM", "05:30 PM", "06:00 PM", "06:30 PM", "07:00 PM", "07:30 PM",
    "08:00 PM", "08:30 PM"
  ];

  // ==========================================================================
  // ELEMENT REFERENCES
  // ==========================================================================
  const elements = {
    bookingServicesGrid: document.getElementById('bookingServicesGrid'),
    bookingBarberGrid: document.getElementById('bookingBarberGrid'),
    bookingTimeGrid: document.getElementById('bookingTimeGrid'),
    inputDate: document.getElementById('inputDate'),
    receiptSummaryList: document.getElementById('receiptSummaryList'),
    receiptPromoAlert: document.getElementById('receiptPromoAlert'),
    receiptTotalVal: document.getElementById('receiptTotalVal'),
    
    summaryBarber: document.getElementById('summaryBarber'),
    summaryDate: document.getElementById('summaryDate'),
    summaryTime: document.getElementById('summaryTime'),
    
    btnSubmitBooking: document.getElementById('btnSubmitBooking'),
    btnWhatsAppBackup: document.getElementById('btnWhatsAppBackup'),
    
    // Form elements
    customerName: document.getElementById('customerName'),
    customerPhone: document.getElementById('customerPhone'),
    customerEmail: document.getElementById('customerEmail'),
    specialRequests: document.getElementById('specialRequests'),

    // Success Overlay
    successOverlay: document.getElementById('successOverlay'),
    successBookingId: document.getElementById('successBookingId'),
    successClient: document.getElementById('successClient'),
    successServices: document.getElementById('successServices'),
    successDateTime: document.getElementById('successDateTime'),
    successTotal: document.getElementById('successTotal'),
    btnSuccessWhatsApp: document.getElementById('btnSuccessWhatsApp'),
    
    // Live Hour pill
    liveStatusText: document.getElementById('liveStatusText'),
    liveStatusPill: document.getElementById('liveStatusPill')
  };

  // Configure date limits (today -> +30 days)
  if (elements.inputDate) {
    const today = new Date();
    const minStr = today.toISOString().split('T')[0];
    elements.inputDate.setAttribute('min', minStr);
    
    const futureLimit = new Date();
    futureLimit.setDate(today.getDate() + 30);
    const maxStr = futureLimit.toISOString().split('T')[0];
    elements.inputDate.setAttribute('max', maxStr);
  }

  // ==========================================================================
  // FLOATING BG ANIMATIONS
  // ==========================================================================
  function generateBarberBubbles() {
    const container = document.getElementById('barberBubblesContainer');
    if (!container) return;

    const paths = {
      scissors: '<path d="M6 18c1.66 0 3-1.34 3-3 0-.61-.18-1.18-.49-1.67L12 9.66l3.49 3.67c-.31.49-.49 1.06-.49 1.67 0 1.66 1.34 3 3 3s3-1.34 3-3c0-1.56-1.19-2.84-2.71-2.98L15.35 8.7 18 6c.92-.92.92-2.4 0-3.32-.92-.92-2.4-.92-3.32 0l-2.68 2.68-2.68-2.68c-.92-.92-2.4-.92-3.32 0-.92.92-.92 2.4 0 3.32l2.65 2.65-2.94 3.32C6.19 12.16 5 13.44 5 15c0 1.66 1.34 3 3 3zM18 16c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-10 0c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/>',
      comb: '<path d="M3 5v14h2V5H3zm4 0v6h2V5H7zm4 0v14h2V5h-2zm4 0v6h2V5h-2zm4 0v14h2V5h-2z"/>',
      razor: '<path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10H7v-2h10v2z"/>'
    };

    const keys = Object.keys(paths);

    for (let i = 0; i < 15; i++) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const randomKey = keys[Math.floor(Math.random() * keys.length)];
      
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('class', 'floating-barber-icon');
      svg.innerHTML = paths[randomKey];

      const size = Math.floor(Math.random() * 28) + 24;
      svg.style.width = `${size}px`;
      svg.style.height = `${size}px`;
      
      svg.style.left = `${Math.random() * 100}%`;
      svg.style.animationDuration = `${Math.floor(Math.random() * 10) + 12}s`;
      svg.style.animationDelay = `${Math.random() * 6}s`;

      container.appendChild(svg);
    }
  }

  generateBarberBubbles();

  // ==========================================================================
  // RENDERING COMPONENTS
  // ==========================================================================
  function renderServicesGrid() {
    if (!elements.bookingServicesGrid) return;
    elements.bookingServicesGrid.innerHTML = '';

    SERVICES_DATA.forEach(service => {
      const card = document.createElement('div');
      const isSelected = appState.selectedServices.has(service.id);
      
      card.className = `calc-item ${isSelected ? 'active' : ''}`;
      card.innerHTML = `
        <div class="calc-item-check"><i class="fas fa-check"></i></div>
        <span class="calc-item-title">${service.title}</span>
        <span class="calc-item-price">RM${service.price.toFixed(0)}</span>
      `;
      
      card.addEventListener('click', () => {
        if (appState.selectedServices.has(service.id)) {
          appState.selectedServices.delete(service.id);
          card.classList.remove('active');
        } else {
          appState.selectedServices.add(service.id);
          card.classList.add('active');
        }
        
        // Stagger transitions
        const stepCard1 = document.getElementById('stepCard1');
        if (stepCard1) stepCard1.classList.add('active');

        updateTotals();
      });

      elements.bookingServicesGrid.appendChild(card);
    });
  }

  function renderBarberGrid() {
    if (!elements.bookingBarberGrid) return;
    elements.bookingBarberGrid.innerHTML = '';

    BARBERS_DATA.forEach(barber => {
      const card = document.createElement('div');
      const isSelected = appState.selectedBarber === barber.id;
      
      card.className = `barber-card-option ${isSelected ? 'selected' : ''}`;
      card.innerHTML = `
        <div class="barber-header">
          <h4 style="font-weight: 700; font-size: 0.95rem;">${barber.name}</h4>
          <span class="barber-status-pill">${barber.status}</span>
        </div>
        <p style="font-size: 0.75rem; color: var(--text-muted);">${barber.title} &bull; ${barber.tag}</p>
      `;

      card.addEventListener('click', () => {
        appState.selectedBarber = barber.id;
        
        // Sync card highlights
        document.querySelectorAll('.barber-card-option').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        
        const card2 = document.getElementById('stepCard2');
        const card3 = document.getElementById('stepCard3');
        if (card2) card2.classList.remove('active');
        if (card3) card3.classList.add('active');

        updateTotals();
      });

      elements.bookingBarberGrid.appendChild(card);
    });
  }

  function renderTimeGrid() {
    if (!elements.bookingTimeGrid) return;
    elements.bookingTimeGrid.innerHTML = '';

    BASE_TIME_SLOTS.forEach(time => {
      const card = document.createElement('div');
      const isSelected = appState.bookingTime === time;

      card.className = `time-slot-option ${isSelected ? 'selected' : ''}`;
      card.textContent = time;

      card.addEventListener('click', () => {
        appState.bookingTime = time;

        document.querySelectorAll('.time-slot-option').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');

        const card3 = document.getElementById('stepCard3');
        const card4 = document.getElementById('stepCard4');
        if (card3) card3.classList.remove('active');
        if (card4) card4.classList.add('active');

        updateTotals();
      });

      elements.bookingTimeGrid.appendChild(card);
    });
  }

  // Hook date change limits
  if (elements.inputDate) {
    elements.inputDate.addEventListener('input', () => {
      appState.bookingDate = elements.inputDate.value;
      updateTotals();
    });
  }

  // Hook client form inputs for validation trigger
  const formInputs = [elements.customerName, elements.customerPhone, elements.customerEmail, elements.specialRequests];
  formInputs.forEach(input => {
    if (input) {
      input.addEventListener('input', () => {
        appState.customerName = elements.customerName.value;
        appState.customerPhone = elements.customerPhone.value;
        appState.customerEmail = elements.customerEmail.value;
        appState.specialRequests = elements.specialRequests.value;
        validateConfirmButtonState();
      });
    }
  });

  // ==========================================================================
  // CALCULATION & VALIDATION ENGINES
  // ==========================================================================
  let globalFinalPrice = 0;
  let globalSubtotal = 0;
  let globalDiscount = 0;

  function updateTotals() {
    if (!elements.receiptSummaryList) return;
    elements.receiptSummaryList.innerHTML = '';

    if (appState.selectedServices.size === 0) {
      elements.receiptSummaryList.innerHTML = `<div class="receipt-placeholder">Select your grooming treatments on the left to begin...</div>`;
      elements.receiptTotalVal.textContent = 'RM0';
      elements.receiptPromoAlert.style.display = 'none';
      
      elements.summaryBarber.textContent = 'Select a barber';
      elements.summaryDate.textContent = 'Select a date';
      elements.summaryTime.textContent = 'Select a slot';
      
      elements.btnSubmitBooking.disabled = true;
      return;
    }

    const selectedList = [];
    let subtotal = 0;

    appState.selectedServices.forEach(id => {
      const item = SERVICES_DATA.find(s => s.id === id);
      if (item) {
        selectedList.push({ ...item });
        subtotal += item.price;
      }
    });

    // --- APPLY SPECIAL MALAYSIAN BUNDLE PROMOTIONS ---
    // If a customer selects a chemical treatment, their haircut is 100% FREE!
    let discount = 0;
    let promoText = '';
    const hasChemical = selectedList.some(s => s.category === 'chemical');
    const hasHaircut = selectedList.some(s => s.category === 'haircuts');

    if (hasChemical && hasHaircut) {
      const cuts = selectedList.filter(s => s.category === 'haircuts');
      cuts.sort((a, b) => a.price - b.price); // sort ascending to grab the cheapest
      const freeCutItem = cuts[0];
      discount = freeCutItem.price;

      promoText = `🎁 <strong>PROMO ACTIVATED:</strong> Free Haircut worth RM${discount.toFixed(0)} automatically deducted!`;
    } else if (hasChemical && !hasHaircut) {
      promoText = `⚡ <strong>REVENUE BOOSTER:</strong> Add any signature haircut, and it will be 100% FREE!`;
    } else if (hasHaircut) {
      promoText = `🟢 <strong>INCLUDED DEAL:</strong> Refreshing hair wash & hot towel treatment included free!`;
    }

    // Render summary rows
    selectedList.forEach(item => {
      const li = document.createElement('li');
      li.className = 'receipt-item';
      li.innerHTML = `
        <span class="receipt-item-title">${item.title}</span>
        <span class="receipt-item-price">RM${item.price.toFixed(0)}</span>
      `;
      elements.receiptSummaryList.appendChild(li);
    });

    // Render discount row if applicable
    if (discount > 0) {
      const li = document.createElement('li');
      li.className = 'receipt-item';
      li.style.color = 'var(--neon-green)';
      li.innerHTML = `
        <span class="receipt-item-title">Promo: Free Haircut</span>
        <span class="receipt-item-price">-RM${discount.toFixed(0)}</span>
      `;
      elements.receiptSummaryList.appendChild(li);
    }

    const finalBill = subtotal - discount;
    globalFinalPrice = finalBill;
    globalSubtotal = subtotal;
    globalDiscount = discount;

    elements.receiptTotalVal.textContent = `RM${finalBill.toFixed(0)}`;

    if (promoText) {
      elements.receiptPromoAlert.innerHTML = `<div style="display:flex; align-items:center; gap:8px;"><i class="fa-solid fa-gift"></i> <span>${promoText}</span></div>`;
      elements.receiptPromoAlert.style.display = 'flex';
    } else {
      elements.receiptPromoAlert.style.display = 'none';
    }

    // Update receipt meta info
    const barberObj = BARBERS_DATA.find(b => b.id === appState.selectedBarber);
    elements.summaryBarber.innerHTML = barberObj ? `Barber: <strong>${barberObj.name}</strong>` : 'Select a barber';
    elements.summaryDate.innerHTML = appState.bookingDate ? `Date: <strong>${appState.bookingDate}</strong>` : 'Select a date';
    elements.summaryTime.innerHTML = appState.bookingTime ? `Slot: <strong>${appState.bookingTime}</strong>` : 'Select a slot';

    validateConfirmButtonState();
  }

  function validateConfirmButtonState() {
    const isServiceSelected = appState.selectedServices.size > 0;
    const isBarberSelected = appState.selectedBarber !== null;
    const isDateSelected = appState.bookingDate !== '';
    const isTimeSelected = appState.bookingTime !== '';
    
    const isNameInput = elements.customerName.value.trim().length >= 2;
    const isPhoneInput = elements.customerPhone.value.trim().length >= 8;
    const isEmailInput = elements.customerEmail.value.trim().includes('@');

    const formValid = isNameInput && isPhoneInput && isEmailInput;
    const bookingDetailsValid = isServiceSelected && isBarberSelected && isDateSelected && isTimeSelected;

    elements.btnSubmitBooking.disabled = !(formValid && bookingDetailsValid);
  }

  // ==========================================================================
  // SUBMISSION INTEGRATIONS (GOOGLE SHEETS WEB APP & WHATSAPP REDIRECTS)
  // ==========================================================================
  async function handleBookingSubmission() {
    elements.btnSubmitBooking.disabled = true;
    
    // Setup spinning loader icons on button
    const origHTML = elements.btnSubmitBooking.innerHTML;
    elements.btnSubmitBooking.innerHTML = `
      <i class="fa-solid fa-circle-notch fa-spin"></i> Processing slot...
    `;

    const selectedServiceNames = [];
    appState.selectedServices.forEach(id => {
      const item = SERVICES_DATA.find(s => s.id === id);
      if (item) selectedServiceNames.push(item.title);
    });

    const barberObj = BARBERS_DATA.find(b => b.id === appState.selectedBarber);
    const barberName = barberObj ? barberObj.name : 'Any Available';

    const payload = {
      customerName: appState.customerName,
      customerEmail: appState.customerEmail,
      customerPhone: appState.customerPhone,
      barberPreference: barberName,
      servicesSelected: selectedServiceNames.join(', '),
      totalPrice: globalSubtotal,
      discountAmount: globalDiscount,
      finalPrice: globalFinalPrice,
      appointmentDate: appState.bookingDate,
      appointmentTime: appState.bookingTime,
      specialRequests: appState.specialRequests
    };

    try {
      const res = await fetch(appState.GAS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload)
      });

      const result = await res.json();
      elements.btnSubmitBooking.innerHTML = origHTML;

      if (result.success) {
        // Trigger success effects
        if (typeof confetti === 'function') {
          confetti({
            particleCount: 100,
            spread: 80,
            origin: { y: 0.6 },
            colors: ['#39FF14', '#00F5FF', '#FAFAFC']
          });
        }

        // Fill in success overlay details
        elements.successBookingId.textContent = result.bookingId;
        elements.successClient.textContent = payload.customerName;
        elements.successServices.textContent = payload.servicesSelected;
        elements.successDateTime.textContent = `${payload.appointmentDate} at ${payload.appointmentTime}`;
        elements.successTotal.textContent = `RM ${payload.finalPrice}`;

        // Hook Success WhatsApp confirmation button
        elements.btnSuccessWhatsApp.onclick = () => {
          triggerWhatsAppRedirect(result.bookingId, payload);
        };

        // Open Overlay takeover
        elements.successOverlay.style.display = 'flex';
      } else {
        alert(`Apps Script Connection Failed: ${result.error || 'Network error occurred.'}`);
        elements.btnSubmitBooking.disabled = false;
      }
    } catch (err) {
      console.error(err);
      alert(`Database link timed out. Click WhatsApp Backup button to submit directly.`);
      elements.btnSubmitBooking.innerHTML = origHTML;
      elements.btnSubmitBooking.disabled = false;
      
      // Reveal fallback backups
      elements.btnWhatsAppBackup.style.display = 'block';
      elements.btnWhatsAppBackup.onclick = () => {
        triggerWhatsAppRedirect('GL-BACKUP', payload);
      };
    }
  }

  function triggerWhatsAppRedirect(bookingId, data) {
    let msg = `🔥 *GLADIATORS BARBERSHOP PENANG* 🔥\n`;
    msg += `--------------------------------------\n`;
    msg += `👋 *Hi Gladiators!* I have submitted a slot request:\n\n`;
    msg += `🆔 *BOOKING ID:* ${bookingId}\n`;
    msg += `👤 *CLIENT:* ${data.customerName}\n`;
    msg += `📞 *PHONE:* ${data.customerPhone}\n`;
    msg += `💈 *BARBER PREFERENCE:* ${data.barberPreference}\n`;
    msg += `📅 *DATE:* ${data.appointmentDate}\n`;
    msg += `⏰ *TIME:* ${data.appointmentTime}\n\n`;
    msg += `💇‍♂️ *SERVICES SELECTED:*\n`;
    msg += `  ${data.servicesSelected}\n\n`;
    
    if (data.discountAmount > 0) {
      msg += `🎁 *PROMO APPLIED:* Free Haircut Promo (-RM${data.discountAmount})\n`;
    }

    msg += `--------------------------------------\n`;
    msg += `💰 *TOTAL ESTIMATE:* RM${data.finalPrice}\n`;
    msg += `📍 *LOCATION:* Jalan Burma, George Town, Penang\n\n`;
    msg += `Please verify this slot. Thank you!`;

    const encoded = encodeURIComponent(msg);
    const waUrl = `https://wa.me/60164483954?text=${encoded}`;
    window.open(waUrl, '_blank');
  }

  if (elements.btnSubmitBooking) {
    elements.btnSubmitBooking.addEventListener('click', handleBookingSubmission);
  }

  // ==========================================================================
  // MALAYSIA TIMEZONE BUSINESS STATUS PILL
  // ==========================================================================
  function updateOperatingHoursStatus() {
    if (!elements.liveStatusText || !elements.liveStatusPill) return;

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
      isOpen = (decimalTime >= 11.0 && decimalTime < 19.0);
      closeTimeStr = '7:00 PM';
    } else {
      isOpen = (decimalTime >= 11.0 && decimalTime < 21.0);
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

  // ==========================================================================
  // INITIALIZERS
  // ==========================================================================
  renderServicesGrid();
  renderBarberGrid();
  renderTimeGrid();
  updateTotals();
  updateOperatingHoursStatus();
  setInterval(updateOperatingHoursStatus, 60000);
});
