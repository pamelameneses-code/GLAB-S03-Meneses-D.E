import { createContext, useContext, useEffect, useState } from 'react'

const Store = createContext(null)
const CART_KEY = 'market.lab14.cart'
const SESSION_KEY = 'market.lab14.session'

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // In-memory state remains usable when browser storage is unavailable.
  }
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => {
    const saved = read(CART_KEY, [])
    return Array.isArray(saved) ? saved : []
  })
  const [session, setSession] = useState(() => {
    const saved = read(SESSION_KEY, null)
    return saved?.token && saved?.user?.username ? saved : null
  })

  useEffect(() => write(CART_KEY, cart), [cart])
  useEffect(() => write(SESSION_KEY, session), [session])

  function add(product) {
    setCart((current) => {
      const line = current.find((item) => item.product.id === product.id)
      if (line) {
        return current.map((item) => item === line ? { product, quantity: line.quantity + 1 } : item)
      }
      return [...current, { product, quantity: 1 }]
    })
  }

  function change(id, quantity) {
    if (Number.isSafeInteger(quantity) && quantity > 0 && quantity <= 2147483647) {
      setCart((current) => current.map((line) => line.product.id === id ? { ...line, quantity } : line))
    }
  }

  const count = cart.reduce((sum, line) => sum + line.quantity, 0)
  return <Store.Provider value={{
    cart, count, session, add, change, signIn: setSession,
    signOut: () => setSession(null),
    remove: (id) => setCart((current) => current.filter((line) => line.product.id !== id)),
    clear: () => setCart([]),
  }}>{children}</Store.Provider>
}

export function useStore() {
  return useContext(Store)
}
