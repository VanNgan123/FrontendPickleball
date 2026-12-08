import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { authStorage } from './auth-storage';

const configuredUrl = process.env.EXPO_PUBLIC_AGENT_URL?.trim();
const metroHost = Constants.expoConfig?.hostUri?.split(':')[0];
const localFallback = Platform.OS === 'android' ? 'http://10.0.2.2:8001' : 'http://localhost:8001';

export const AGENT_BASE_URL = configuredUrl || (metroHost ? `http://${metroHost}:8001` : localFallback);

export interface AgentProduct {
  product_id: string;
  name: string;
  price: number;
  sale_price?: number | null;
  stock?: number;
  brand?: string;
  image?: string | null;
  description?: string;
}

export interface AgentConfirmation {
  required: boolean;
  tool_name: string;
  title: string;
  message: string;
  args: Record<string, unknown>;
  confirm_label: string;
  cancel_label: string;
  /** Có khi sản phẩm cần chọn size trước khi thêm vào giỏ. */
  size_options?: string[];
}

export interface AgentCheckoutLine {
  product_id: string;
  size?: string;
  quantity: number;
  name?: string;
}

export interface AgentCheckoutContext {
  product_id: string;
  quantity: number;
  size?: string;
  /** Các sản phẩm đã chọn trong cuộc chat; đơn chỉ gồm những món này. */
  items?: AgentCheckoutLine[];
  scope?: 'selected' | 'cart';
}

export interface AgentMetadata {
  order_ids?: string[];
  payment_url?: string;
  total_ms?: number;
  first_token_ms?: number | null;
  tool_calls?: string[];
  /** Agent vừa thay đổi giỏ hàng (thêm/sửa giỏ, tạo đơn) — giao diện nên tải lại giỏ. */
  cart_changed?: boolean;
  checkout_form?: AgentCheckoutContext;
}

export interface AgentCheckoutPreviewPayload {
  session_id: string;
  shipping_address: {
    fullName: string;
    phone: string;
    address: string;
    ward: string;
    district: string;
    city: string;
  };
  payment_method: 'COD' | 'ZaloPay';
  coupon_code?: string;
  product_id?: string;
  quantity?: number;
  size?: string;
}

export interface AgentChatResponse {
  answer: string;
  session_id: string;
  products: AgentProduct[];
  confirmation?: AgentConfirmation | null;
  metadata?: AgentMetadata | null;
}

export interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  products?: AgentProduct[];
  confirmation?: AgentConfirmation | null;
  metadata?: AgentMetadata | null;
  createdAt: string;
}

const SESSION_KEY = 'pickleball.chat.session';
const MESSAGES_KEY = 'pickleball.chat.messages';

const headers = async () => {
  const token = await authStorage.getToken();
  return token ? { Authorization: `Bearer ${token}` } : undefined;
};

export const agentApi = {
  async chat(message: string, sessionId?: string | null) {
    const response = await axios.post<AgentChatResponse>(
      `${AGENT_BASE_URL}/agent/chat`,
      { message, session_id: sessionId || undefined },
      { headers: await headers(), timeout: 180000 },
    );
    return response.data;
  },
  async previewCheckout(payload: AgentCheckoutPreviewPayload) {
    const response = await axios.post<AgentChatResponse>(
      `${AGENT_BASE_URL}/agent/checkout/preview`,
      payload,
      { headers: await headers(), timeout: 120000 },
    );
    return response.data;
  },
  async clear(sessionId: string) {
    await axios.post(`${AGENT_BASE_URL}/agent/clear`, { session_id: sessionId }, { headers: await headers(), timeout: 12000 });
  },
  async restore() {
    const [sessionId, rawMessages] = await Promise.all([
      AsyncStorage.getItem(SESSION_KEY),
      AsyncStorage.getItem(MESSAGES_KEY),
    ]);
    let messages: ChatMessage[] = [];
    try {
      messages = rawMessages ? (JSON.parse(rawMessages) as ChatMessage[]) : [];
    } catch {
      messages = [];
    }
    return { sessionId, messages };
  },
  async persist(sessionId: string | null, messages: ChatMessage[]) {
    const operations = [AsyncStorage.setItem(MESSAGES_KEY, JSON.stringify(messages.slice(-30)))];
    if (sessionId) operations.push(AsyncStorage.setItem(SESSION_KEY, sessionId));
    await Promise.all(operations);
  },
  async clearLocal() {
    await AsyncStorage.multiRemove([SESSION_KEY, MESSAGES_KEY]);
  },
};
