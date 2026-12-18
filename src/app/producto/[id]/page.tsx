import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { ProductDetail } from "@/components/ProductDetail";
import { seedProducts } from "@/data/products";

export function generateStaticParams() {
  return seedProducts.map((p) => ({ id: p.id }));
}

export default function ProductPage() {
  return (
    <>
      <Suspense fallback={<main className="min-h-[60dvh] p-6 text-muted">Cargando producto…</main>}>
        <ProductDetail />
      </Suspense>
      {/* Mismo pie que el inicio, separado del contenido. */}
      {/* El pie usa hooks de cliente (ruta y sesión): necesita su propio Suspense en una ruta dinámica. */}
      <Suspense>
        <div className="mt-16 md:mt-24">
          <Footer />
        </div>
      </Suspense>
    </>
  );
}
