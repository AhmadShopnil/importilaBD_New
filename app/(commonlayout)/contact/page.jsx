import Container from "@/components/Container"
import ContactFormClient from "@/components/Contact/ContactFormClient"
import { getStoreSettings } from "@/lib/dataService"
import { Phone, Mail, MapPin, MessageCircle, Clock, ExternalLink } from "lucide-react"

export const revalidate = 300

export async function generateMetadata() {
  const settings = await getStoreSettings()
  const storeName = settings?.storeName || "Importila"
  return {
    title: `Contact Us | ${storeName}`,
    description: `Get in touch with ${storeName} via phone, WhatsApp, email, or send us a direct message.`,
  }
}

export default async function ContactPage() {
  const settings = await getStoreSettings()
  const storeName = settings?.storeName || "Importila"
  const phone = (settings?.storePhone || "").trim()
  const email = (settings?.storeEmail || "").trim()
  const whatsapp = (settings?.whatsappNumber || "").trim()
  const address = [settings?.storeAddress, settings?.storeCity]
    .filter(Boolean)
    .join(", ")
  const facebookUrl = (settings?.facebookUrl || "").trim()

  const waDigits = whatsapp.replace(/\D/g, "")
  const waPhone =
    waDigits.length === 11 && waDigits.startsWith("01")
      ? `88${waDigits}`
      : waDigits

  return (
    <div className="min-h-screen bg-gray-50/60 py-8 md:py-14">
      <Container>
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 md:mb-12">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#1C546D]/10 text-[#1C546D] text-xs font-bold uppercase tracking-wider mb-3">
            Contact Us
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
            We&apos;d Love to Hear From You
          </h1>
          <p className="text-sm md:text-base text-gray-600 mt-3">
            Have a question about an order, product sizing, or anything else? Reach out to {storeName} directly using the form or contact channels below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Information Cards */}
          <div className="lg:col-span-5 space-y-4">
            {whatsapp && (
              <a
                href={`https://wa.me/${waPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-gray-200/80 shadow-xs hover:border-emerald-400 hover:shadow-sm transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-gray-900">WhatsApp</h2>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                      Chat Now <ExternalLink className="w-3 h-3" />
                    </span>
                  </div>
                  <p className="text-sm font-medium text-gray-700 mt-1">{whatsapp}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Fastest response for orders &amp; product questions
                  </p>
                </div>
              </a>
            )}

            {phone && (
              <a
                href={`tel:${phone}`}
                className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-gray-200/80 shadow-xs hover:border-[#1C546D]/50 hover:shadow-sm transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-[#1C546D]/10 text-[#1C546D] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Phone className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold text-gray-900">Phone</h2>
                  <p className="text-sm font-medium text-gray-700 mt-1">{phone}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Call us directly during business hours
                  </p>
                </div>
              </a>
            )}

            {email && (
              <a
                href={`mailto:${email}`}
                className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-gray-200/80 shadow-xs hover:border-[#1C546D]/50 hover:shadow-sm transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Mail className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold text-gray-900">Email</h2>
                  <p className="text-sm font-medium text-gray-700 mt-1 break-all">{email}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Send us an email anytime
                  </p>
                </div>
              </a>
            )}

            {address && (
              <div className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-gray-200/80 shadow-xs">
                <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <MapPin className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold text-gray-900">Address</h2>
                  <p className="text-sm text-gray-700 mt-1">{address}</p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-gray-200/80 shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-gray-100 text-gray-700 flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold text-gray-900">Support Hours</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Saturday – Thursday: 10:00 AM – 10:00 PM
                </p>
                {facebookUrl && (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C546D] hover:underline mt-2"
                  >
                    Visit our Facebook Page <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Direct Message Form */}
          <div className="lg:col-span-7 bg-white border border-gray-200/80 rounded-2xl shadow-xs p-6 md:p-8">
            <div className="mb-6">
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                Send Us a Direct Message
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Fill out the form below and our team will respond as soon as possible.
              </p>
            </div>
            <ContactFormClient />
          </div>
        </div>
      </Container>
    </div>
  )
}
