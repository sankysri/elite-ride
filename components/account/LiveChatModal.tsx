import React, { useState, useRef } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity,
  Modal, ScrollView, TextInput, KeyboardAvoidingView, Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, FontWeight, Spacing, BorderRadius, Shadow } from '../../constants/theme';

interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  time: string;
}

interface LiveChatModalProps {
  visible: boolean;
  onClose: () => void;
}

const QUICK_CHIPS = [
  'Where is my driver?',
  'Issue with trip fare',
  'Left item in vehicle',
  'Cancel my ride',
];

const INITIAL_MESSAGES: Message[] = [
  {
    id: '1',
    sender: 'bot',
    text: 'Hello Saurabh! 👋 Welcome to EliteRide Concierge Support. How can we assist you today?',
    time: 'Just now',
  },
];

export default function LiveChatModal({ visible, onClose }: LiveChatModalProps) {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState('');
  const scrollViewRef = useRef<ScrollView>(null);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');

    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);

    // Simulate Bot response
    setTimeout(() => {
      let botReply = "Thank you for reaching out! A dedicated VIP support agent is reviewing your query and will connect shortly.";
      const lower = text.toLowerCase();
      if (lower.includes('driver') || lower.includes('where')) {
        botReply = "You can track your driver's real-time GPS position directly on the active Ride screen, or tap 'Call Driver' to contact them.";
      } else if (lower.includes('fare') || lower.includes('issue') || lower.includes('bill')) {
        botReply = "Our billing team automatically reviews any route variance. If you believe your ride was overcharged, we have credited ₹50 preview coupon to your account.";
      } else if (lower.includes('left') || lower.includes('item') || lower.includes('lost')) {
        botReply = "Don't worry! We will lock the vehicle location and notify driver Rajesh Kumar. Please stay tuned on this chat.";
      }

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: botReply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMsg]);
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }, 1000);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.statusDot} />
              <View>
                <Text style={styles.headerTitle}>Live Chat Support</Text>
                <Text style={styles.headerSub}>EliteRide Concierge • Online</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Chat Messages Scroll */}
          <ScrollView
            ref={scrollViewRef}
            contentContainerStyle={styles.chatContent}
            showsVerticalScrollIndicator={false}
          >
            {messages.map((m) => (
              <View
                key={m.id}
                style={[
                  styles.msgWrapper,
                  m.sender === 'user' ? styles.userMsgWrapper : styles.botMsgWrapper,
                ]}
              >
                <View
                  style={[
                    styles.msgBubble,
                    m.sender === 'user' ? styles.userBubble : styles.botBubble,
                  ]}
                >
                  <Text
                    style={[
                      styles.msgText,
                      m.sender === 'user' ? styles.userMsgText : styles.botMsgText,
                    ]}
                  >
                    {m.text}
                  </Text>
                  <Text
                    style={[
                      styles.msgTime,
                      m.sender === 'user' ? styles.userMsgTime : styles.botMsgTime,
                    ]}
                  >
                    {m.time}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>

          {/* Quick Suggestions */}
          <View style={styles.chipsContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.sm, paddingHorizontal: Spacing.lg }}>
              {QUICK_CHIPS.map((chip) => (
                <TouchableOpacity
                  key={chip}
                  style={styles.chip}
                  onPress={() => sendMessage(chip)}
                >
                  <Text style={styles.chipText}>{chip}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Input Box */}
          <View style={styles.inputArea}>
            <TextInput
              style={styles.textInput}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Type your message..."
              placeholderTextColor={Colors.outline}
            />
            <TouchableOpacity
              style={styles.sendBtn}
              onPress={() => sendMessage(inputText)}
              activeOpacity={0.8}
            >
              <Text style={styles.sendBtnIcon}>➔</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.outlineVariant + '40',
    backgroundColor: Colors.surfaceContainerLowest,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  statusDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.success },
  headerTitle: {
    fontFamily: 'Inter_500Medium', fontSize: FontSize.titleMd,
    fontWeight: FontWeight.bold, color: Colors.onSurface,
  },
  headerSub: {
    fontFamily: 'Inter_400Regular', fontSize: FontSize.labelMd,
    color: Colors.onSurfaceVariant,
  },
  closeBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center', justifyContent: 'center',
  },
  closeBtnText: { fontSize: 16, color: Colors.onSurfaceVariant, fontWeight: FontWeight.bold },
  chatContent: { padding: Spacing.lg },
  msgWrapper: { marginBottom: Spacing.md, flexDirection: 'row' },
  botMsgWrapper: { justifyContent: 'flex-start' },
  userMsgWrapper: { justifyContent: 'flex-end' },
  msgBubble: {
    maxWidth: '80%', padding: Spacing.md, borderRadius: BorderRadius.md,
    ...Shadow.sm,
  },
  botBubble: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1, borderColor: Colors.outlineVariant + '40',
    borderTopLeftRadius: 0,
  },
  userBubble: {
    backgroundColor: Colors.primary,
    borderTopRightRadius: 0,
  },
  msgText: { fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, lineHeight: 20 },
  botMsgText: { color: Colors.onSurface },
  userMsgText: { color: Colors.onPrimary },
  msgTime: {
    fontFamily: 'Inter_400Regular', fontSize: 10,
    marginTop: 4, textAlign: 'right',
  },
  botMsgTime: { color: Colors.outline },
  userMsgTime: { color: Colors.primaryFixedDim },
  chipsContainer: { paddingVertical: Spacing.sm, backgroundColor: Colors.surfaceContainerLowest },
  chip: {
    paddingHorizontal: Spacing.md, paddingVertical: 8,
    borderRadius: BorderRadius.full, borderWidth: 1,
    borderColor: Colors.outlineVariant, backgroundColor: Colors.background,
  },
  chipText: { fontFamily: 'Inter_500Medium', fontSize: FontSize.labelMd, color: Colors.onSurface },
  inputArea: {
    flexDirection: 'row', alignItems: 'center', padding: Spacing.md,
    backgroundColor: Colors.surfaceContainerLowest, borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant + '40', gap: Spacing.sm,
  },
  textInput: {
    flex: 1, backgroundColor: Colors.background, borderWidth: 1,
    borderColor: Colors.outlineVariant, borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.lg, paddingVertical: 10,
    fontFamily: 'Inter_400Regular', fontSize: FontSize.bodyMd, color: Colors.onSurface,
  },
  sendBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  sendBtnIcon: { fontSize: 18, color: Colors.onPrimary },
});
