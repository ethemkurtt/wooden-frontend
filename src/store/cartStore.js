import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      // Sepete ekle
      addToCart: (product, quantity = 1) => {
        set((state) => {
          const existingItem = state.items.find(item => item._id === product._id);
          
          if (existingItem) {
            return {
              items: state.items.map(item =>
                item._id === product._id
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              )
            };
          }
          
          return {
            items: [...state.items, { ...product, quantity }]
          };
        });
      },

      // Sepetten çıkar
      removeFromCart: (productId) => {
        set((state) => ({
          items: state.items.filter(item => item._id !== productId)
        }));
      },

      // Miktar güncelle
      updateQuantity: (productId, quantity) => {
        if (quantity < 1) {
          get().removeFromCart(productId);
          return;
        }
        
        set((state) => ({
          items: state.items.map(item =>
            item._id === productId
              ? { ...item, quantity }
              : item
          )
        }));
      },

      // Sepeti temizle
      clearCart: () => {
        set({ items: [] });
      },

      // Sepeti aç/kapa
      toggleCart: () => {
        set((state) => ({ isOpen: !state.isOpen }));
      },

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false })
    }),
    {
      name: 'cart-storage'
    }
  )
);

// Selector hooks for computed values
export const useCartItems = () => useCartStore((state) => state.items);
export const useCartActions = () => useCartStore((state) => ({
  addToCart: state.addToCart,
  removeFromCart: state.removeFromCart,
  updateQuantity: state.updateQuantity,
  clearCart: state.clearCart
}));

// Custom hook with computed values
export const useCart = () => {
  const items = useCartStore((state) => state.items);
  const addToCart = useCartStore((state) => state.addToCart);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const clearCart = useCartStore((state) => state.clearCart);

  const totalItems = items.reduce((total, item) => total + item.quantity, 0);
  const totalPrice = items.reduce((total, item) => {
    const price = item.salePrice || item.price;
    return total + (price * item.quantity);
  }, 0);

  return {
    items,
    totalItems,
    totalPrice,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart
  };
};

export { useCartStore };
export default useCartStore;
