/**
 * GLADIATORS BARBERSHOP & STUDIO — ADMIN SYSTEM ENGINE
 */

const GAS_URL = 'https://script.google.com/macros/s/AKfycbCi_MFYjtZuJ3z2zY_FOFNY_xMDtI34XniYSkAP9J57o53hnvZc7VifAeoIA7LfQAG/exec';

let adminPasscode = '';
let allBookingsRaw = [];
let filteredBookings = [];
let activeRangeDays = 90;

let revenueChartInstance = null;
let staffChartInstance = null;

document.addEventListener('DOMContentLoaded', () => {
  initAdminPortal();
});

function initAdminPortal() {
  const cachedPass = sessionStorage.getItem('barberAdminPasscode');
  if (cachedPass) {
    adminPasscode = cachedPass;
    document.getElementById('admin-pin-field').value = cachedPass;
    unlockDashboardPortal(true);
  } else {
    document.getElementById('auth-overlay').style.display = 'flex';
  }
}

// ==========================================================================
// 1. PIN GATE SECURITY
// ==========================================================================
async function handleAuthSubmit(event) {
  if (event) event.preventDefault();

  const pinField = document.getElementById('admin-pin-field');
  const errorLabel = document.getElementById('auth-error-label');
  const authCard = document.querySelector('.auth-card');

  if (!pinField) return;
  const enteredPin = pinField.value.trim();

  errorLabel.style.display = 'none';
  pinField.disabled = true;

  try {
    const res = await fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({
        action: 'getAdminData',
        passcode: enteredPin
      })
    });

    const result = await res.json();
    pinField.disabled = false;

    if (result.success) {
      adminPasscode = enteredPin;
      sessionStorage.setItem('barberAdminPasscode', enteredPin);
      allBookingsRaw = result.bookings || [];
      unlockDashboardPortal(false);
    } else {
      triggerAuthFailure(authCard, errorLabel, pinField);
    }
  } catch (err) {
    console.error("Auth Pipeline Error: ", err);
    pinField.disabled = false;
    triggerAuthFailure(authCard, errorLabel, pinField);
  }
}

function triggerAuthFailure(card, label, field) {
  label.style.display = 'block';
  field.value = '';
  field.focus();
  
  // Shake animation
  card.style.transform = 'translateX(-10px)';
  setTimeout(() => card.style.transform = 'translateX(10px)', 100);
  setTimeout(() => card.style.transform = 'translateX(-10px)', 200);
  setTimeout(() => card.style.transform = 'translateX(0)', 300);
}

function unlockDashboardPortal(immediate = false) {
  const overlay = document.getElementById('auth-overlay');
  const dashboard = document.getElementById('admin-dashboard-container');

  if (immediate) {
    overlay.style.display = 'none';
    dashboard.style.display = 'block';
    fetchLiveBookingRecords();
  } else {
    overlay.style.opacity = 0;
    setTimeout(() => {
      overlay.style.display = 'none';
      dashboard.style.display = 'block';
      processRawBookingsAndRender();
    }, 400);
  }
}

function handlePortalLogout() {
  sessionStorage.removeItem('barberAdminPasscode');
  adminPasscode = '';
  allBookingsRaw = [];
  filteredBookings = [];

  document.getElementById('auth-overlay').style.display = 'flex';
  document.getElementById('auth-overlay').style.opacity = 1;
  document.getElementById('admin-dashboard-container').style.display = 'none';
  document.getElementById('admin-pin-field').value = '';
  document.getElementById('auth-error-label').style.display = 'none';
}

// ==========================================================================
// 2. DATA ACQUISITION PIPELINE
// ==========================================================================
async function fetchLiveBookingRecords() {
  const tableBody = document.getElementById('bookings-table-body');
  
  tableBody.innerHTML = `
    <tr>
      <td colspan="8" style="text-align: center; padding: 64px 0;">
        <div class="admin-table-spinner">
          <svg class="spinning-loader" width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2.5" stroke-dasharray="31" stroke-dashoffset="10"/>
          </svg>
          <p style="margin-top: 16px; font-family: 'Space Mono', monospace; font-size: 11px; color: var(--text-muted); text-transform: uppercase;">Streaming live bookings database...</p>
        </div>
      </td>
    </tr>
  `;

  try {
    const res = await fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({
        action: 'getAdminData',
        passcode: adminPasscode
      })
    });

    const result = await res.json();
    if (result.success) {
      allBookingsRaw = result.bookings || [];
      processRawBookingsAndRender();
    } else {
      showStreamError(result.error);
    }
  } catch (err) {
    console.error("Acquisition Error: ", err);
    showStreamError(err.message);
  }
}

function showStreamError(msg) {
  document.getElementById('bookings-table-body').innerHTML = `
    <tr>
      <td colspan="8" style="text-align: center; padding: 48px 0; color: var(--neon-pink);">
        <i class="fa-solid fa-circle-exclamation" style="font-size: 2rem; margin-bottom: 12px;"></i>
        <p style="font-weight: 700; text-transform: uppercase;">Connection Pipeline Interrupted</p>
        <span style="font-size: 11px; opacity: 0.7;">Details: ${msg || 'Network timed out'}</span>
      </td>
    </tr>
  `;
}

// ==========================================================================
// 3. STATISTICAL METRIC CALCULATORS
// ==========================================================================
function processRawBookingsAndRender() {
  const query = document.getElementById('bookings-search-input').value.toLowerCase().trim();
  const today = new Date();
  
  const cutoffDate = new Date();
  cutoffDate.setDate(today.getDate() - activeRangeDays);

  filteredBookings = allBookingsRaw.filter(b => {
    // 1. Date cut-off check
    const aptDate = new Date(b.appointmentDate);
    const inRange = aptDate >= cutoffDate;
    if (!inRange) return false;

    // 2. Multi-column query filter
    if (query !== '') {
      const matchId = String(b.bookingId).toLowerCase().includes(query);
      const matchName = String(b.customerName).toLowerCase().includes(query);
      const matchBarber = String(b.barberPreference).toLowerCase().includes(query);
      const matchServices = String(b.servicesSelected).toLowerCase().includes(query);
      return matchId || matchName || matchBarber || matchServices;
    }

    return true;
  });

  calculateMetrics();
  renderRevenueAreaChart();
  renderStaffDoughnutChart();
  renderTableRows();
}

function calculateMetrics() {
  const totalBookings = filteredBookings.length;
  
  const verifiedBookings = filteredBookings.filter(b => b.booking_status === 'Verified' || b.booking_status === 'Confirmed');
  const revenueSum = verifiedBookings.reduce((acc, curr) => acc + (Number(curr.finalPrice) || 0), 0);
  
  const avgTicket = totalBookings > 0 ? (revenueSum / totalBookings) : 0;
  
  const uniqueEmails = [...new Set(filteredBookings.map(b => String(b.customerPhone).trim()))].length;

  // Render text nodes cleanly
  animateMetricCounter('kpi-sales-revenue', revenueSum, true);
  animateMetricCounter('kpi-bookings-count', totalBookings, false);
  animateMetricCounter('kpi-average-spend', avgTicket, true);
  animateMetricCounter('kpi-active-guests', uniqueEmails, false);
}

function animateMetricCounter(elementId, targetValue, isCurrency) {
  const el = document.getElementById(elementId);
  if (!el) return;

  if (isCurrency) {
    el.textContent = `RM ${targetValue.toFixed(2)}`;
  } else {
    el.textContent = targetValue;
  }
}

function switchDateRangeFilter(days) {
  activeRangeDays = days;
  
  document.querySelectorAll('.tab-filter-btn').forEach(btn => {
    if (btn.innerText.includes(days)) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  processRawBookingsAndRender();
}

function handleSearchFilterInput() {
  processRawBookingsAndRender();
}

// ==========================================================================
// 4. CHART JS METRIC GRAPHICS
// ==========================================================================
function renderRevenueAreaChart() {
  const canvas = document.getElementById('revenue-area-chart');
  if (!canvas) return;

  if (revenueChartInstance) {
    revenueChartInstance.destroy();
  }

  const salesByDate = {};
  const verifiedOnes = filteredBookings.filter(b => b.booking_status === 'Verified' || b.booking_status === 'Confirmed');
  
  verifiedOnes.forEach(b => {
    const dStr = b.appointmentDate;
    salesByDate[dStr] = (salesByDate[dStr] || 0) + (Number(b.finalPrice) || 0);
  });

  const sortedDates = Object.keys(salesByDate).sort();
  const labels = sortedDates.map(d => {
    const options = { month: 'short', day: 'numeric' };
    return new Date(d).toLocaleDateString('en-US', options);
  });
  const data = sortedDates.map(d => salesByDate[d]);

  if (sortedDates.length === 0) {
    labels.push("No Sales Data");
    data.push(0);
  }

  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 240);
  gradient.addColorStop(0, 'rgba(57, 255, 20, 0.25)');
  gradient.addColorStop(1, 'rgba(57, 255, 20, 0.00)');

  revenueChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Daily Sales (RM)',
        data: data,
        borderColor: '#39FF14',
        borderWidth: 2,
        backgroundColor: gradient,
        fill: true,
        tension: 0.3,
        pointBackgroundColor: '#39FF14',
        pointBorderColor: '#FAFAFC',
        pointRadius: 4,
        pointHoverRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { font: { family: 'Outfit', size: 10 }, color: '#62626F' } },
        y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { font: { family: 'Outfit', size: 10 }, color: '#62626F' } }
      }
    }
  });
}

function renderStaffDoughnutChart() {
  const canvas = document.getElementById('staff-doughnut-chart');
  if (!canvas) return;

  if (staffChartInstance) {
    staffChartInstance.destroy();
  }

  const counts = {};
  filteredBookings.forEach(b => {
    const barber = b.barberPreference || 'Any Available';
    counts[barber] = (counts[barber] || 0) + 1;
  });

  const labels = Object.keys(counts);
  const data = Object.values(counts);

  if (labels.length === 0) {
    labels.push("No Allocations");
    data.push(1);
  }

  const ctx = canvas.getContext('2d');
  staffChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: ['#39FF14', '#00F5FF', '#D4C5A4', '#FF007F', '#62626F'],
        borderWidth: 1.5,
        borderColor: '#050507'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            font: { family: 'Outfit', size: 10 },
            color: '#B2B2BC',
            boxWidth: 8,
            padding: 10
          }
        }
      },
      cutout: '65%'
    }
  });
}

// ==========================================================================
// 5. DATABASE ROW DRAWERS
// ==========================================================================
function renderTableRows() {
  const tableBody = document.getElementById('bookings-table-body');
  if (!tableBody) return;

  tableBody.innerHTML = '';

  if (filteredBookings.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; padding: 48px 0;">
          <div class="table-empty-state">
            <i class="fa-solid fa-scissors"></i>
            <p>No bookings match current filters</p>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  filteredBookings.forEach(b => {
    const tr = document.createElement('tr');
    tr.id = `row-${b.bookingId}`;

    const guestCell = `
      <span class="td-guest-name">${b.customerName}</span>
      <span class="td-guest-contact">${b.customerPhone} &bull; ${b.customerEmail}</span>
    `;

    const servicesCell = `<span class="td-services-tag" title="${b.servicesSelected}">${b.servicesSelected}</span>`;

    const apptDateObj = new Date(b.appointmentDate);
    const dateFormatted = apptDateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const datetimeCell = `
      <span class="td-datetime-main">${dateFormatted}</span>
      <span class="td-datetime-sub"><i class="far fa-clock"></i> ${b.appointmentTime}</span>
    `;

    const priceText = `RM ${Number(b.finalPrice).toFixed(0)}`;
    
    let statusClass = String(b.booking_status).toLowerCase() || 'pending';
    if (statusClass === 'confirmed') statusClass = 'verified';
    const statusBadge = `<span class="status-badge-soft ${statusClass}">${b.booking_status || 'Pending'}</span>`;

    const isProcessed = statusClass === 'verified' || statusClass === 'rejected';
    const disabledAttr = isProcessed ? 'disabled' : '';

    // WhatsApp quick chat link
    const textMsg = `Hello ${b.customerName}! This is Gladiators Barbershop Penang regarding your slot request [${b.bookingId}] on ${dateFormatted} at ${b.appointmentTime}.`;
    const cleanPhone = String(b.customerPhone).replace(/[^0-9]/g, '');
    const waLink = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(textMsg)}`;

    const actionCell = `
      <div class="td-action-group">
        <button type="button" class="btn-table-action approve" ${disabledAttr} onclick="handleStatusAction('${b.bookingId}', 'Verified', this)" title="Approve Booking">
          <i class="fa-solid fa-check"></i>
        </button>
        <button type="button" class="btn-table-action reject" ${disabledAttr} onclick="handleStatusAction('${b.bookingId}', 'Rejected', this)" title="Decline Booking">
          <i class="fa-solid fa-xmark"></i>
        </button>
        <a href="${waLink}" target="_blank" class="btn-table-action whatsapp" title="Chat on WhatsApp">
          <i class="fab fa-whatsapp"></i>
        </a>
      </div>
    `;

    tr.innerHTML = `
      <td style="font-weight:bold; font-family:monospace; color:var(--neon-cyan);">${b.bookingId}</td>
      <td>${guestCell}</td>
      <td>${servicesCell}</td>
      <td>${datetimeCell}</td>
      <td style="font-weight: 500;">${b.barberPreference}</td>
      <td style="font-weight:bold; color:var(--neon-green);">${priceText}</td>
      <td>${statusBadge}</td>
      <td>${actionCell}</td>
    `;

    tableBody.appendChild(tr);
  });
}

async function handleStatusAction(bookingId, status, button) {
  const rowNode = document.getElementById(`row-${bookingId}`);
  if (!rowNode) return;

  const buttons = rowNode.querySelectorAll('.btn-table-action');
  buttons.forEach(btn => {
    if (!btn.classList.contains('whatsapp')) btn.disabled = true;
  });

  const originalHTML = button.innerHTML;
  button.innerHTML = `
    <svg class="spinning-loader" width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3.5" stroke-dasharray="31" stroke-dashoffset="10"/>
    </svg>
  `;

  try {
    const res = await fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({
        action: 'updateBookingStatus',
        bookingId: bookingId,
        status: status,
        passcode: adminPasscode
      })
    });

    const result = await res.json();
    button.innerHTML = originalHTML;

    if (result.success) {
      // Update local array
      const matched = allBookingsRaw.find(b => b.bookingId === bookingId);
      if (matched) {
        matched.booking_status = status;
      }

      processRawBookingsAndRender();

      // Confetti splash on verified approve!
      if (status === 'Verified') {
        if (typeof confetti === 'function') {
          confetti({
            particleCount: 50,
            spread: 50,
            origin: { y: 0.8 },
            colors: ['#39FF14', '#00F5FF', '#D4C5A4']
          });
        }
      }
    } else {
      alert(`Status update failed: ${result.error}`);
      buttons.forEach(btn => btn.disabled = false);
    }
  } catch (err) {
    console.error("Pipeline Failed: ", err);
    alert(`Connection pipeline interrupted: ${err.message}`);
    button.innerHTML = originalHTML;
    buttons.forEach(btn => btn.disabled = false);
  }
}

// ==========================================================================
// 6. EXPORT UTILITIES
// ==========================================================================
function exportBookingsToCSV() {
  if (filteredBookings.length === 0) {
    alert("No bookings matches filters to export!");
    return;
  }

  const headers = ["Booking ID", "Date Created", "Client Name", "Email", "Phone", "Barber Preferred", "Services Selected", "Total Bill", "Discount", "Final bill", "Appt Date", "Appt Time", "Status", "Special Requests"];
  const rows = [headers.join(",")];

  filteredBookings.forEach(b => {
    const row = [
      b.bookingId,
      b.timestamp,
      `"${String(b.customerName).replace(/"/g, '""')}"`,
      b.customerEmail,
      `"${b.customerPhone}"`,
      b.barberPreference,
      `"${String(b.servicesSelected).replace(/"/g, '""')}"`,
      b.totalPrice,
      b.discountAmount,
      b.finalPrice,
      b.appointmentDate,
      b.appointmentTime,
      b.booking_status,
      `"${String(b.specialRequests || '').replace(/"/g, '""')}"`
    ];
    rows.push(row.join(","));
  });

  const csvContent = "data:text/csv;charset=utf-8," + rows.join("\n");
  const encoded = encodeURI(csvContent);

  const anchor = document.createElement("a");
  anchor.setAttribute("href", encoded);
  const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
  const stamp = new Date().toLocaleDateString('en-US', options).replace(/\//g,'');
  
  anchor.setAttribute("download", `Gladiators_Bookings_Report_${stamp}.csv`);
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
