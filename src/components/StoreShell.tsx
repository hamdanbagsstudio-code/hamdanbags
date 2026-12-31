import React from "react";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Toast from "@/components/Toast";
import { StoreProvider } from "@/context/StoreContext";
import { getStore } from "@/lib/store";

export default async function StoreShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = await getStore();
  const { name, shippingFee, freeShippingFrom } = store.settings;
  const offer = store.promos.find((p) => p.showBanner);

  return (
    <StoreProvider shipping={{ shippingFee, freeShippingFrom }}>
      <div className="min-h-dvh flex flex-col">
        <Header
          name={name}
          categories={store.categories.map(({ slug, name }) => ({
            slug,
            name,
          }))}
          offer={
            offer && {
              code: offer.code,
              percent: offer.percent,
              minOrder: offer.minOrder,
              endsAt: offer.endsAt,
            }
          }
        />
        <main className="flex-1">{children}</main>
        <Footer store={store} />
        <CartDrawer />
        <Toast />
      </div>
    </StoreProvider>
  );
}
