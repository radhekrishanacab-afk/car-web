import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

/**
 * POST /api/enquiry
 *
 * Saves any WhatsApp-bound inquiry to ContactEnquiry so it appears
 * in the admin Enquiries panel alongside form submissions.
 *
 * Fields:
 *   name     – customer name or page-derived fallback (e.g. "Website Visitor")
 *   phone    – customer phone or empty string when unknown
 *   subject  – short one-line summary shown in the admin list
 *   message  – the full WhatsApp message text (shown in admin detail)
 *   source   – which page / button triggered this (stored in message footer)
 */
const EnquirySchema = z.object({
  name:    z.string().min(1).max(200),
  phone:   z.string().max(50).default(''),
  subject: z.string().max(300).default('Website Inquiry'),
  message: z.string().min(1).max(5000),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = EnquirySchema.safeParse(body)

    if (!parsed.success) {
      return Response.json({ error: 'Invalid input' }, { status: 400 })
    }

    const { name, phone, subject, message } = parsed.data

    await prisma.contactEnquiry.create({
      data: {
        name,
        phone: phone || 'Not provided',
        subject,
        message,
        isRead: false,
      },
    })

    return Response.json({ success: true })
  } catch (error) {
    console.error('[/api/enquiry] error:', error)
    // Return 200 even on error — we never want to block the WhatsApp open
    return Response.json({ success: false, error: 'Save failed' })
  }
}
