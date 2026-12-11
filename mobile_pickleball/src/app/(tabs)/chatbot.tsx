import { Image } from 'expo-image';
import { router } from 'expo-router';
import { type ElementRef, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChatCheckoutForm, type ChatCheckoutFormValue } from '@/components/chat-checkout-form';
import { Brand, Radius, Shadow } from '@/constants/design';
import { api, getApiError } from '@/lib/api';
import { agentApi, type AgentCheckoutContext, type AgentProduct, type ChatMessage } from '@/lib/agent-api';
import { fetchCart } from '@/store/cart-slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { formatPrice, resolveImageUrl } from '@/utils/commerce';

const WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Xin chào! Mình là trợ lý Pickleball. Mình có thể tư vấn sản phẩm, kiểm tra giỏ hàng, đơn hàng, coupon và phí vận chuyển. Bạn đang cần tìm gì?',
  createdAt: new Date().toISOString(),
};

const suggestions = ['Vợt mới dưới 2 triệu', 'Tìm giày dưới 2 triệu', 'Kiểm tra giỏ hàng', 'Đơn hàng của tôi'];

interface PublicConfig {
  enabled: boolean;
  mode: 'ai' | 'staff' | 'offline';
  offlineMessage?: string;
  staffReplyMessage?: string;
}

export default function ChatbotScreen() {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ElementRef<typeof ScrollView>>(null);
  const authUser = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  // Chu dang chay tu Agent (SSE). Chi de hien thi tam; tin nhan that van them sau khi co ket qua cuoi.
  const [streamText, setStreamText] = useState('');
  const [streamStatus, setStreamStatus] = useState('');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);
  const [config, setConfig] = useState<PublicConfig>({ enabled: true, mode: 'ai' });

  useEffect(() => {
    Promise.all([
      agentApi.restore(),
      api.get<{ data: PublicConfig }>('/api/chatbot/public-config').catch(() => null),
    ]).then(([stored, configResponse]) => {
      if (stored.sessionId) setSessionId(stored.sessionId);
      if (stored.messages.length) setMessages(stored.messages);
      if (configResponse?.data?.data) setConfig(configResponse.data.data);
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (ready) agentApi.persist(sessionId, messages).catch(() => undefined);
  }, [messages, ready, sessionId]);

  const appendMessage = (message: ChatMessage) => {
    setMessages((current) => [...current, message]);
    // Agent vua them/sua gio hoac tao don: tai lai gio hang de badge va man Gio hang khop
    if (message.metadata?.cart_changed && authUser) {
      void dispatch(fetchCart());
    }
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  };

  const submitToAgent = async (agentMessage: string, visibleMessage = agentMessage) => {
    if (!agentMessage.trim() || sending) return;
    appendMessage({ id: `user-${messages.length}`, role: 'user', text: visibleMessage, createdAt: new Date().toISOString() });

    if (!config.enabled || config.mode === 'offline') {
      appendMessage({
        id: `offline-${messages.length}`,
        role: 'assistant',
        text: config.offlineMessage || 'Trợ lý đang tạm ngưng. Vui lòng thử lại sau.',
        createdAt: new Date().toISOString(),
      });
      return;
    }
    if (config.mode === 'staff') {
      appendMessage({
        id: `staff-${messages.length}`,
        role: 'assistant',
        text: config.staffReplyMessage || 'Vui lòng mở Trung tâm hỗ trợ để liên hệ với cửa hàng.',
        createdAt: new Date().toISOString(),
      });
      return;
    }

    setSending(true);
    setStreamText('');
    setStreamStatus('');
    try {
      const response = await agentApi.chatStream(agentMessage, sessionId, {
        onStatus: setStreamStatus,
        onToken: (text) => setStreamText((current) => current + text),
      });
      setSessionId(response.session_id);
      appendMessage({
        id: `assistant-${messages.length}`,
        role: 'assistant',
        text: response.answer,
        products: response.products,
        confirmation: response.confirmation,
        metadata: response.metadata,
        createdAt: new Date().toISOString(),
      });
    } catch (error) {
      appendMessage({
        id: `error-${messages.length}`,
        role: 'assistant',
        text: getApiError(error, 'Trợ lý đang bận. Vui lòng thử lại sau ít phút.'),
        createdAt: new Date().toISOString(),
      });
    } finally {
      setSending(false);
      setStreamText('');
      setStreamStatus('');
    }
  };

  const send = async (preset?: string) => {
    const text = (preset ?? input).trim();
    if (!text || sending) return;
    setInput('');
    await submitToAgent(text);
  };

  const handleAddToCart = async (product: AgentProduct) => {
    await submitToAgent(
      `__ACTION__:add_to_cart product_id=${product.product_id} quantity=1`,
      `Thêm ${product.name} vào giỏ hàng`,
    );
  };

  const handleConfirmationChoice = async (confirmed: boolean, size?: string) => {
    if (confirmed && size) {
      await submitToAgent(`xác nhận size ${size}`, `Xác nhận · size ${size}`);
      return;
    }
    await submitToAgent(confirmed ? 'xác nhận' : 'hủy', confirmed ? 'Xác nhận' : 'Hủy');
  };

  const handleCheckoutPreview = async (value: ChatCheckoutFormValue, context: AgentCheckoutContext) => {
    if (sending) return;
    if (!sessionId) {
      Alert.alert('Phiên trò chuyện chưa sẵn sàng', 'Vui lòng gửi lại yêu cầu để trợ lý tạo phiên mới.');
      return;
    }

    setSending(true);
    try {
      const response = await agentApi.previewCheckout({
        session_id: sessionId,
        shipping_address: {
          fullName: value.fullName,
          phone: value.phone,
          address: value.address,
          ward: value.ward,
          district: value.district,
          city: value.city,
        },
        payment_method: value.paymentMethod,
        coupon_code: value.couponCode || undefined,
        product_id: context.product_id || undefined,
        quantity: value.quantity,
        size: context.size || undefined,
      });
      setSessionId(response.session_id || sessionId);
      appendMessage({
        id: `user-checkout-${messages.length}`,
        role: 'user',
        text: 'Đã gửi thông tin giao hàng để xem trước đơn hàng',
        createdAt: new Date().toISOString(),
      });
      appendMessage({
        id: `assistant-checkout-${messages.length}`,
        role: 'assistant',
        text: response.answer,
        products: response.products,
        confirmation: response.confirmation,
        metadata: response.metadata,
        createdAt: new Date().toISOString(),
      });
    } catch (error) {
      appendMessage({
        id: `error-checkout-${messages.length}`,
        role: 'assistant',
        text: getApiError(error, 'Không thể tạo bản xem trước đơn hàng. Vui lòng thử lại.'),
        createdAt: new Date().toISOString(),
      });
    } finally {
      setSending(false);
    }
  };

  const openPaymentUrl = async (paymentUrl: string) => {
    if (!/^https?:\/\//i.test(paymentUrl)) {
      Alert.alert('Link thanh toán không hợp lệ', 'Vui lòng yêu cầu trợ lý tạo lại link ZaloPay.');
      return;
    }
    try {
      await Linking.openURL(paymentUrl);
    } catch {
      Alert.alert('Không thể mở ZaloPay', 'Vui lòng kiểm tra kết nối và thử lại.');
    }
  };

  const clearConversation = () => {
    Alert.alert('Bắt đầu cuộc trò chuyện mới?', 'Lịch sử trò chuyện hiện tại sẽ được xóa.', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          if (sessionId) await agentApi.clear(sessionId).catch(() => undefined);
          await agentApi.clearLocal();
          setSessionId(null);
          setMessages([WELCOME]);
          setSelectedSizes({});
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={0}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <View style={styles.botIcon}><Text style={styles.botIconText}>✦</Text></View>
        <View style={styles.headerCopy}>
          <Text style={styles.headerTitle}>Trợ lý Bạch Đằng</Text>
          <View style={styles.statusRow}><View style={styles.statusDot} /><Text style={styles.headerSub}>Tư vấn mua sắm 24/7</Text></View>
        </View>
        <Pressable onPress={() => router.push('/support')} style={styles.headerButton}><Text style={styles.headerButtonText}>?</Text></Pressable>
        <Pressable onPress={clearConversation} style={styles.headerButton}><Text style={styles.headerButtonText}>↻</Text></Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.messages}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}>
        {messages.map((message) => (
          <View key={message.id} style={[styles.messageRow, message.role === 'user' && styles.messageRowUser]}>
            {message.role === 'assistant' && <View style={styles.smallBot}><Text style={styles.smallBotText}>✦</Text></View>}
            <View style={styles.messageContent}>
              <View style={[styles.bubble, message.role === 'user' ? styles.userBubble : styles.assistantBubble]}>
                <FormattedMessage text={message.text} user={message.role === 'user'} />
              </View>
              {!!message.confirmation && (
                <View style={styles.confirmationCard}>
                  <Text style={styles.confirmationTitle}>{message.confirmation.title}</Text>
                  {/* Bong bong chat da hien dung cau nay; chi lap lai khi noi dung khac */}
                  {message.confirmation.message.trim() !== message.text.trim() && (
                    <Text style={styles.confirmationMessage}>{message.confirmation.message}</Text>
                  )}
                  {!!message.confirmation.size_options?.length && (
                    <View style={styles.sizeWrap}>
                      {message.confirmation.size_options.map((size) => {
                        const active = selectedSizes[message.id] === size;
                        const locked = sending || messages[messages.length - 1]?.id !== message.id;
                        return (
                          <Pressable
                            key={size}
                            disabled={locked}
                            onPress={() => setSelectedSizes((current) => ({ ...current, [message.id]: size }))}
                            style={[styles.sizeChip, active && styles.sizeChipActive, locked && styles.actionDisabled]}>
                            <Text style={[styles.sizeChipText, active && styles.sizeChipTextActive]}>{size}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  )}
                  <View style={styles.confirmationActions}>
                    <Pressable
                      disabled={
                        sending ||
                        messages[messages.length - 1]?.id !== message.id ||
                        (!!message.confirmation.size_options?.length && !selectedSizes[message.id])
                      }
                      onPress={() => handleConfirmationChoice(true, selectedSizes[message.id])}
                      style={[
                        styles.confirmButton,
                        (sending ||
                          messages[messages.length - 1]?.id !== message.id ||
                          (!!message.confirmation.size_options?.length && !selectedSizes[message.id])) &&
                          styles.actionDisabled,
                      ]}>
                      <Text style={styles.confirmButtonText}>{message.confirmation.confirm_label || 'Xác nhận'}</Text>
                    </Pressable>
                    <Pressable
                      disabled={sending || messages[messages.length - 1]?.id !== message.id}
                      onPress={() => handleConfirmationChoice(false)}
                      style={[styles.cancelButton, (sending || messages[messages.length - 1]?.id !== message.id) && styles.actionDisabled]}>
                      <Text style={styles.cancelButtonText}>{message.confirmation.cancel_label || 'Hủy'}</Text>
                    </Pressable>
                  </View>
                </View>
              )}
              {!!message.products?.length && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.productList}>
                  {message.products.slice(0, 6).map((product) => (
                    <AgentProductCard
                      key={product.product_id}
                      product={product}
                      disabled={sending}
                      onAddToCart={handleAddToCart}
                    />
                  ))}
                </ScrollView>
              )}
              {!!message.metadata?.payment_url && (
                <Pressable disabled={sending} onPress={() => openPaymentUrl(message.metadata!.payment_url!)} style={[styles.paymentButton, sending && styles.actionDisabled]}>
                  <Text style={styles.paymentButtonText}>Mở ZaloPay để tự thanh toán</Text>
                </Pressable>
              )}
              {!!message.metadata?.checkout_form && messages[messages.length - 1]?.id === message.id && (
                <ChatCheckoutForm
                  initialQuantity={message.metadata.checkout_form.quantity}
                  items={message.metadata.checkout_form.items}
                  defaultName={authUser?.name}
                  defaultPhone={authUser?.phone}
                  defaultAddress={authUser?.address?.[0]}
                  disabled={sending}
                  onSubmit={(value) => handleCheckoutPreview(value, message.metadata!.checkout_form!)}
                />
              )}
            </View>
          </View>
        ))}
        {sending && (
          <View style={styles.typingRow}>
            <View style={styles.smallBot}><Text style={styles.smallBotText}>✦</Text></View>
            {streamText ? (
              <View style={styles.messageContent}>
                <View style={[styles.bubble, styles.assistantBubble]}>
                  <FormattedMessage text={streamText} user={false} />
                </View>
              </View>
            ) : (
              <View style={styles.typing}><ActivityIndicator size="small" color={Brand.teal} /><Text style={styles.typingText}>{streamStatus || 'Đang tìm thông tin phù hợp...'}</Text></View>
            )}
          </View>
        )}
        {messages.length <= 1 && (
          <View style={styles.suggestions}>
            <Text style={styles.suggestionTitle}>Gợi ý nhanh</Text>
            <View style={styles.suggestionWrap}>{suggestions.map((item) => <Pressable key={item} onPress={() => send(item)} style={styles.suggestion}><Text style={styles.suggestionText}>{item}</Text></Pressable>)}</View>
          </View>
        )}
      </ScrollView>

      <View style={[styles.composer, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <TextInput
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => send()}
          editable={!sending}
          placeholder="Nhập câu hỏi của bạn..."
          placeholderTextColor="#8A98A8"
          returnKeyType="send"
          multiline
          maxLength={2000}
          style={styles.input}
        />
        <Pressable disabled={!input.trim() || sending} onPress={() => send()} style={[styles.sendButton, (!input.trim() || sending) && styles.sendDisabled]}>
          <Text style={styles.sendText}>➤</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function AgentProductCard({
  product,
  disabled,
  onAddToCart,
}: {
  product: AgentProduct;
  disabled: boolean;
  onAddToCart: (product: AgentProduct) => Promise<void>;
}) {
  const price = product.sale_price && product.sale_price > 0 ? product.sale_price : product.price;
  const inStock = Number(product.stock) > 0;
  return (
    <View style={styles.productCard}>
      <Pressable onPress={() => product.product_id && router.push({ pathname: '/product/[id]', params: { id: product.product_id } })}>
      {product.image ? <Image source={{ uri: resolveImageUrl(product.image) }} style={styles.productImage} contentFit="contain" /> : <View style={styles.productPlaceholder}><Text style={styles.productPlaceholderText}>P</Text></View>}
      <View style={styles.productCopy}>
        {!!product.brand && <Text style={styles.productBrand}>{product.brand}</Text>}
        <Text numberOfLines={2} style={styles.productName}>{product.name}</Text>
        <Text style={styles.productPrice}>{formatPrice(price)}</Text>
        <Text style={[styles.productStock, !inStock && styles.productOutOfStock]}>{inStock ? `Còn ${product.stock} sản phẩm` : 'Hết hàng'}</Text>
      </View>
      </Pressable>
      <View style={styles.productActions}>
        <Pressable onPress={() => product.product_id && router.push({ pathname: '/product/[id]', params: { id: product.product_id } })} style={styles.detailButton}>
          <Text style={styles.detailButtonText}>Chi tiết</Text>
        </Pressable>
        <Pressable disabled={disabled || !inStock} onPress={() => onAddToCart(product)} style={[styles.addButton, (disabled || !inStock) && styles.actionDisabled]}>
          <Text style={styles.addButtonText}>Thêm giỏ</Text>
        </Pressable>
      </View>
    </View>
  );
}

function FormattedMessage({ text, user = false }: { text: string; user?: boolean }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <Text style={[styles.bubbleText, user && styles.userText]}>
      {parts.map((part, index) => part.startsWith('**') && part.endsWith('**')
        ? <Text key={`${index}-${part}`} style={styles.boldText}>{part.slice(2, -2)}</Text>
        : part)}
    </Text>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F3F6F8' },
  header: { minHeight: 82, paddingHorizontal: 16, paddingBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: Brand.teal },
  botIcon: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  botIconText: { color: Brand.teal, fontSize: 25, fontWeight: '900' }, headerCopy: { flex: 1 },
  headerTitle: { color: '#FFF', fontSize: 18, fontWeight: '900' }, statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Brand.lime }, headerSub: { color: '#DDF7F1', fontSize: 11.5, fontWeight: '700' },
  headerButton: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.14)' },
  headerButtonText: { color: '#FFF', fontSize: 22, fontWeight: '700' },
  messages: { flexGrow: 1, padding: 16, paddingBottom: 22 }, messageRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 14 },
  messageRowUser: { justifyContent: 'flex-end' }, smallBot: { width: 28, height: 28, borderRadius: 10, backgroundColor: Brand.teal, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  smallBotText: { color: '#FFF', fontWeight: '900' }, messageContent: { maxWidth: '88%', flexShrink: 1 }, bubble: { paddingHorizontal: 15, paddingVertical: 11, borderRadius: 18 },
  assistantBubble: { backgroundColor: '#FFF', borderBottomLeftRadius: 5, borderWidth: 1, borderColor: Brand.line }, userBubble: { alignSelf: 'flex-end', backgroundColor: Brand.teal, borderBottomRightRadius: 5 },
  bubbleText: { color: Brand.ink, fontSize: 14.5, lineHeight: 21 }, userText: { color: '#FFF' },
  boldText: { fontWeight: '900' },
  confirmationCard: { marginTop: 9, padding: 13, borderRadius: Radius.medium, borderWidth: 1, borderColor: '#F5CF70', backgroundColor: '#FFFBEB' },
  confirmationTitle: { color: Brand.ink, fontSize: 13.5, fontWeight: '900' },
  confirmationMessage: { color: Brand.ink, fontSize: 12, lineHeight: 18, marginTop: 5 },
  confirmationActions: { flexDirection: 'row', gap: 8, marginTop: 11 },
  confirmButton: { flex: 1, minHeight: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: Brand.teal },
  confirmButtonText: { color: '#FFF', fontSize: 11.5, fontWeight: '900' },
  cancelButton: { flex: 1, minHeight: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Brand.line, backgroundColor: '#FFF' },
  cancelButtonText: { color: Brand.ink, fontSize: 11.5, fontWeight: '900' },
  actionDisabled: { opacity: 0.42 },
  sizeWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 10 },
  sizeChip: { minWidth: 44, paddingHorizontal: 11, paddingVertical: 8, borderRadius: Radius.pill, borderWidth: 1, borderColor: '#B9DCD6', backgroundColor: '#FFF', alignItems: 'center' },
  sizeChipActive: { backgroundColor: Brand.teal, borderColor: Brand.teal },
  sizeChipText: { color: Brand.teal, fontSize: 12.5, fontWeight: '800' },
  sizeChipTextActive: { color: '#FFF' },
  typingRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 14 }, typing: { flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: '#FFF', borderRadius: 18, borderBottomLeftRadius: 5, paddingHorizontal: 15, paddingVertical: 13 }, typingText: { color: Brand.muted, fontSize: 12 },
  suggestions: { marginTop: 8, marginLeft: 36 }, suggestionTitle: { color: Brand.muted, fontSize: 12, fontWeight: '800', marginBottom: 10 }, suggestionWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  suggestion: { borderWidth: 1, borderColor: '#B9DCD6', backgroundColor: '#F7FFFD', borderRadius: Radius.pill, paddingHorizontal: 12, paddingVertical: 9 }, suggestionText: { color: Brand.teal, fontSize: 12, fontWeight: '700' },
  productList: { gap: 10, paddingTop: 9, paddingBottom: 2 }, productCard: { width: 154, borderRadius: Radius.medium, overflow: 'hidden', backgroundColor: '#FFF', borderWidth: 1, borderColor: Brand.line, ...Shadow.card },
  productImage: { width: '100%', height: 105, backgroundColor: '#FAFBFC' }, productPlaceholder: { width: '100%', height: 105, alignItems: 'center', justifyContent: 'center', backgroundColor: Brand.tealLight }, productPlaceholderText: { color: Brand.teal, fontSize: 30, fontWeight: '900' },
  productCopy: { padding: 10 }, productBrand: { color: Brand.muted, fontSize: 9, fontWeight: '800', textTransform: 'uppercase' }, productName: { color: Brand.ink, fontSize: 12, lineHeight: 16, fontWeight: '700', minHeight: 32, marginTop: 3 }, productPrice: { color: Brand.red, fontSize: 13, fontWeight: '900', marginTop: 7 },
  productStock: { color: Brand.success, fontSize: 9.5, fontWeight: '800', marginTop: 5 },
  productOutOfStock: { color: Brand.red },
  productActions: { flexDirection: 'row', gap: 6, paddingHorizontal: 8, paddingBottom: 9 },
  detailButton: { flex: 1, minHeight: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 9, borderWidth: 1, borderColor: Brand.line, backgroundColor: '#FFF' },
  detailButtonText: { color: Brand.ink, fontSize: 10, fontWeight: '900' },
  addButton: { flex: 1, minHeight: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 9, backgroundColor: Brand.teal },
  addButtonText: { color: '#FFF', fontSize: 10, fontWeight: '900' },
  paymentButton: { minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: Brand.success, marginTop: 10 },
  paymentButtonText: { color: '#FFF', fontSize: 12, fontWeight: '900' },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, paddingHorizontal: 14, paddingTop: 11, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: Brand.line },
  input: { flex: 1, maxHeight: 104, minHeight: 48, color: Brand.ink, backgroundColor: Brand.canvas, borderWidth: 1, borderColor: Brand.line, borderRadius: 17, paddingHorizontal: 15, paddingTop: 13, paddingBottom: 12, fontSize: 14 },
  sendButton: { width: 48, height: 48, borderRadius: 17, backgroundColor: Brand.teal, alignItems: 'center', justifyContent: 'center' }, sendDisabled: { opacity: 0.38 }, sendText: { color: '#FFF', fontSize: 20, marginLeft: 2 },
});
