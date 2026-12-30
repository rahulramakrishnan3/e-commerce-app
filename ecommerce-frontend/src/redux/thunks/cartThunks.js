import { createAsyncThunk } from '@reduxjs/toolkit'
import axiosInstance from '../../api/axiosInstance.js'
import { getApiError } from './apiError.js'

export const fetchUserCart = createAsyncThunk(
  'cart/fetchUserCart',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get('/profile/me/cart')
      const serverItems = data.items.map((item) => {
        const product = item.product
        const productId = String(product._id || product.id)
        return {
          lineId: `${productId}:${item.size || ''}:${item.color || ''}`,
          productId,
          product,
          quantity: item.quantity,
          size: item.size || '',
          color: item.color || '',
        }
      })
      const merged = new Map(serverItems.map((item) => [item.lineId, item]))
      for (const guestItem of getState().cart.items) {
        const existing = merged.get(guestItem.lineId)
        const combinedQuantity = (existing?.quantity || 0) + guestItem.quantity
        const stock = guestItem.product.stock
        const quantity = Number.isFinite(stock)
          ? Math.min(combinedQuantity, Math.max(0, stock))
          : combinedQuantity
        if (quantity > 0) {
          merged.set(guestItem.lineId, { ...guestItem, ...existing, quantity })
        }
      }
      return [...merged.values()]
    } catch (error) {
      return rejectWithValue(getApiError(error))
    }
  },
)

export const saveUserCart = createAsyncThunk(
  'cart/saveUserCart',
  async (items, { rejectWithValue }) => {
    try {
      await axiosInstance.put('/profile/me/cart', {
        items: items.map(({ productId, quantity, size, color }) => ({
          productId,
          quantity,
          size,
          color,
        })),
      })
    } catch (error) {
      return rejectWithValue(getApiError(error))
    }
  },
)
