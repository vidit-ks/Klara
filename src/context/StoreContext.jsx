import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS } from '../data/products';

const StoreContext = createContext(null);

const COUPONS = {
  KLARA10: { code: 'KLARA10', rate: 0.1, label: '10% Atelier Welcome' },
  ATELIER15: { code: 'ATELIER15', rate: 0.15, label: '15% Private Preview' },
};

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('klara_cart') || '[]');
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('klara_wishlist') || '["solis-01","aether-03"]');
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('klara_coupon') || 'null');
    } catch {
      return null;
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [quickViewState, setQuickViewState] = useState({ product: null, variantName: null });
  const quickViewProduct = quickViewState.product;
  const quickViewVariant = quickViewState.variantName;
  const setQuickViewProduct = (product, variantName = null) =>
    setQuickViewState({ product, variantName });
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    localStorage.setItem('klara_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('klara_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('klara_coupon', JSON.stringify(appliedCoupon));
  }, [appliedCoupon]);

  const notify = (message, detail = '') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, detail }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const addToCart = (product, variantName = null, qty = 1, openDrawer = true) => {
    const chosenVariant =
      product.variants.find((v) => v.name === variantName) || product.variants[0];

    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.variantName === chosenVariant.name
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + qty };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          subtitle: product.subtitle,
          category: product.category,
          price: product.price,
          variantName: chosenVariant.name,
          swatch: chosenVariant.swatch,
          image: chosenVariant.image || product.images[0],
          quantity: qty,
        },
      ];
    });

    notify(`${product.name} added to bag`, chosenVariant.name);
    if (openDrawer) setIsCartOpen(true);
  };

  const removeFromCart = (productId, variantName) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantName === variantName))
    );
  };

  const updateCartQuantity = (productId, variantName, nextQty) => {
    if (nextQty <= 0) {
      removeFromCart(productId, variantName);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.variantName === variantName
          ? { ...item, quantity: nextQty }
          : item
      )
    );
  };

  const changeCartVariant = (productId, oldVariantName, newVariantName) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;
    const newVar = product.variants.find((v) => v.name === newVariantName);
    if (!newVar || oldVariantName === newVariantName) return;

    setCart((prev) => {
      const existingNew = prev.find(
        (i) => i.productId === productId && i.variantName === newVariantName
      );
      const currentItem = prev.find(
        (i) => i.productId === productId && i.variantName === oldVariantName
      );
      if (!currentItem) return prev;

      if (existingNew) {
        return prev
          .filter((i) => !(i.productId === productId && i.variantName === oldVariantName))
          .map((i) =>
            i.productId === productId && i.variantName === newVariantName
              ? { ...i, quantity: i.quantity + currentItem.quantity }
              : i
          );
      }

      return prev.map((i) =>
        i.productId === productId && i.variantName === oldVariantName
          ? {
              ...i,
              variantName: newVar.name,
              swatch: newVar.swatch,
              image: newVar.image || product.images[0],
            }
          : i
      );
    });
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const toggleWishlist = (product) => {
    const exists = wishlist.includes(product.id);
    setWishlist((prev) =>
      exists ? prev.filter((id) => id !== product.id) : [...prev, product.id]
    );
    notify(
      exists ? `${product.name} removed from saved` : `${product.name} saved to wishlist`
    );
  };

  const applyCouponCode = (rawCode) => {
    const code = rawCode.trim().toUpperCase();
    const match = COUPONS[code];
    if (!match) {
      return { ok: false, message: 'Invalid code. Try KLARA10 or ATELIER15.' };
    }
    setAppliedCoupon(match);
    notify(`Code ${match.code} applied`, match.label);
    return { ok: true, coupon: match };
  };

  const removeCouponCode = () => {
    setAppliedCoupon(null);
  };

  const totals = useMemo(() => {
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discount = appliedCoupon ? Math.round(subtotal * appliedCoupon.rate) : 0;
    const shipping = subtotal === 0 || subtotal >= 10000 ? 0 : 450;
    const total = Math.max(0, subtotal - discount + shipping);
    return { itemCount, subtotal, discount, shipping, total };
  }, [cart, appliedCoupon]);

  const wishlistProducts = useMemo(
    () => PRODUCTS.filter((p) => wishlist.includes(p.id)),
    [wishlist]
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        wishlistProducts,
        appliedCoupon,
        isCartOpen,
        setIsCartOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        quickViewProduct,
        quickViewVariant,
        setQuickViewProduct,
        toasts,
        totals,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        changeCartVariant,
        clearCart,
        toggleWishlist,
        applyCouponCode,
        removeCouponCode,
        notify,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
