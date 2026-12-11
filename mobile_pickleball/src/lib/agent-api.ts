import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Constants from 'expo-constants';
import { fetch as expoFetch } from 'expo/fetch';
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

export interface AgentStreamHandlers {
  onStatus?: (message: string) => void;
  onToken?: (text: string) => void;
}

const AGENT_TIMEOUT_MS = 180000;

// fetch mac dinh cua React Native khong doc duoc body dang luong; expo/fetch thi co.
// Kiem tra truoc khi gui de khong bao gio gui mot tin nhan hai lan.
const canStream = () => typeof TextDecoder !== 'undefined' && typeof expoFetch === 'function';

type AgentStreamEvent = {
  type: string;
  message?: string;
  text?: string;
  payload?: AgentChatResponse;
};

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
  /**
   * Giong chat() nhung nhan chu theo luong (SSE) de hien thi som.
   * Ket qua tra ve cung cau truc voi chat(). Thiet bi khong ho tro doc luong
   * thi dung chat() ngay tu dau, khong thu lai sau khi da gui.
   */
  async chatStream(message: string, sessionId: string | null | undefined, handlers: AgentStreamHandlers = {}) {
    if (!canStream()) return agentApi.chat(message, sessionId);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), AGENT_TIMEOUT_MS);
    try {
      let response: Awaited<ReturnType<typeof expoFetch>>;
      try {
        response = await expoFetch(`${AGENT_BASE_URL}/agent/chat/stream`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
            ...((await headers()) ?? {}),
          },
          body: JSON.stringify({ message, session_id: sessionId || undefined }),
          signal: controller.signal,
        });
      } catch {
        throw new Error(
          controller.signal.aborted
            ? 'Trợ lý đang xử lý chậm hơn dự kiến. Vui lòng thử lại.'
            : `Không thể kết nối trợ lý tại ${AGENT_BASE_URL}`,
        );
      }

      if (!response.ok || !response.body) {
        let detail = 'Không thể kết nối với trợ lý.';
        try {
          const body = (await response.json()) as { detail?: string };
          if (typeof body.detail === 'string' && body.detail.trim()) detail = body.detail;
        } catch {
          // Giu thong bao mac dinh.
        }
        throw new Error(detail);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let finalResult: AgentChatResponse | null = null;

      const processBlock = (block: string) => {
        const data = block
          .split('\n')
          .filter((line) => line.startsWith('data:'))
          .map((line) => line.slice(5).trimStart())
          .join('\n');
        if (!data) return; // dong keep-alive
        const event = JSON.parse(data) as AgentStreamEvent;
        if (event.type === 'status' && event.message) handlers.onStatus?.(event.message);
        if (event.type === 'token' && event.text) handlers.onToken?.(event.text);
        if (event.type === 'result' && event.payload) finalResult = event.payload;
        if (event.type === 'error') throw new Error(event.message || 'Trợ lý không thể xử lý yêu cầu.');
      };

      try {
        while (true) {
          const { done, value } = await reader.read();
          buffer += decoder.decode(value, { stream: !done });
          const blocks = buffer.replace(/\r\n/g, '\n').split('\n\n');
          buffer = blocks.pop() ?? '';
          blocks.forEach(processBlock);
          if (done) break;
        }
      } catch (error) {
        if (controller.signal.aborted) throw new Error('Trợ lý đang xử lý chậm hơn dự kiến. Vui lòng thử lại.');
        throw error;
      }
      if (buffer.trim()) processBlock(buffer);
      if (!finalResult) throw new Error('Kết nối với trợ lý bị ngắt trước khi có câu trả lời. Vui lòng thử lại.');
      return finalResult as AgentChatResponse;
    } finally {
      clearTimeout(timer);
    }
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
