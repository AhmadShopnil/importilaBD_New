
import { ProductSelectionProvider } from "@/context/ProductSelectionContext"
import Menubar from "@/components/Header/Menubar"
import BottomAppBar from "@/components/Footer/BottomAppBar"
import Footer from "@/components/Footer/Footer"
import { CartProvider } from "@/context/CartContext"
import CartDrawer from "@/components/Cart/CartDrawer"
import { GoogleTagManager } from '@next/third-parties/google'
import { getStoreSettings, getStoreMenus } from "@/lib/dataService"
import PageViewTracker from "@/components/Tracking/PageViewTracker"
import { Suspense } from 'react'


export const dynamic = "force-dynamic"

export async function generateMetadata() {
  const settings = await getStoreSettings()
  const customFavicon = settings?.storeFavicon?.trim()

  return {
    title: settings?.metaTitle || settings?.storeName || "Importila",
    description: settings?.metaDescription || "Shop for quality kids clothing with fun designs",
    generator: "v0.app",
    icons: customFavicon
      ? {
          icon: [{ url: customFavicon }],
          shortcut: [{ url: customFavicon }],
          apple: customFavicon,
        }
      : {
          icon: [
            {
              url: "/icon-light-32x32.png",
              media: "(prefers-color-scheme: light)",
            },
            {
              url: "/icon-dark-32x32.png",
              media: "(prefers-color-scheme: dark)",
            },
            {
              url: "/icon.svg",
              type: "image/svg+xml",
            },
          ],
          apple: "/apple-icon.png",
        },
  }
}

export default async function RootLayout({ children }) {
  const [settings, menus] = await Promise.all([getStoreSettings(), getStoreMenus()])
  const gtmId = (settings?.googleTagManagerId || settings?.gtmId || "").trim()

  return (
    <>
      <CartProvider>
        <ProductSelectionProvider>
          {settings?.enableGTM && gtmId && (
            <GoogleTagManager gtmId={gtmId} />
          )}
          <Suspense fallback={null}>
            <PageViewTracker />
          </Suspense>
          <Menubar menus={menus} settings={settings} />
          {children}
          <BottomAppBar />
          <Footer menus={menus} settings={settings} />
          <CartDrawer freeDeliveryMinItems={settings?.freeDeliveryMinItems !== undefined ? Number(settings.freeDeliveryMinItems) : 3} />
        </ProductSelectionProvider>
      </CartProvider>
    </>
  )
}
