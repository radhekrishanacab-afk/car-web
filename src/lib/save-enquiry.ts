/**
 * save-enquiry.ts
 * ---------------
 * Client-side helper that saves a WhatsApp inquiry to the admin panel
 * (via POST /api/enquiry) WITHOUT blocking the WhatsApp open.
 *
 * Usage:
 *   saveEnquiry({ name, phone, subject, message })
 *   // then open wa.me link
 *
 * Always fire-and-forget — errors are swallowed so a network hiccup
 * never prevents the customer from reaching WhatsApp.
 */
export interface EnquirySaveData {
  /** Customer name, or a fallback like "Website Visitor" */
  name: string
  /** Customer phone number, or '' when not available */
  phone?: string
  /** One-line summary shown in admin list (Subject column) */
  subject: string
  /** Full WhatsApp message text — exactly what the customer will send */
  message: string
}

export async function saveEnquiry(data: EnquirySaveData): Promise<void> {
  try {
    await fetch('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name:    data.name    || 'Website Visitor',
        phone:   data.phone   || '',
        subject: data.subject || 'Website Inquiry',
        message: data.message,
      }),
    })
  } catch {
    // Intentionally silent — never block the WhatsApp open
  }
}

/**
 * Opens a WhatsApp URL in a new tab AND saves the inquiry to the admin panel.
 * This is the single function to use at every WhatsApp button click.
 */
export async function openWhatsAppAndSave(
  waUrl: string,
  data: EnquirySaveData,
): Promise<void> {
  // Fire DB save — don't await, so WhatsApp opens immediately
  saveEnquiry(data).catch(() => {})

  // Open WhatsApp
  const a = document.createElement('a')
  a.href = waUrl
  a.target = '_blank'
  a.rel = 'noopener noreferrer'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}
