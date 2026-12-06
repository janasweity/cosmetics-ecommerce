"use client";

import React from 'react';
import ProductCard from './ProductCard';

interface ProductSliderProps {
  products: any[];
}

export default function ProductSlider({ products }: ProductSliderProps) {
  if (!products || products.length === 0) return null;

  return (
    <div className="relative group py-8">
      {/* Infinite Scroll Container */}
      <div className="flex overflow-hidden">
        <div className="flex w-max animate-infinite-scroll hover:pause-scroll">
          {/* Repeat array to ensure seamless continuous movement */}
          {[...products, ...products].map((product, index) => (
            <div key={`${product.id}-${index}`} className="w-[280px] px-3 flex-shrink-0 transition-transform duration-500 hover:scale-105">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes infinite-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .animate-infinite-scroll {
          display: flex;
          animation: infinite-scroll 40s linear infinite;
        }
        .hover-pause-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
}