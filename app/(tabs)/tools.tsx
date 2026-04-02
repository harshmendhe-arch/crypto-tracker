import { useColorScheme } from '@/hooks/use-color-scheme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const TOOLS = [
  {
    id: 'compare',
    name: 'Crypto Compare',
    description: 'Compare prices, market caps, and performance across top cryptos',
    icon: 'scale-balance',
    route: '/compare',
    color: '#0066FF',
  },
  {
    id: 'prediction',
    name: 'Crypto Price Prediction',
    description: 'Analyze future price possibilities with smart sentiment-based forecasting',
    icon: 'crystal-ball',
    route: '/prediction',
    color: '#9C27B0',
  },
  {
    id: 'calculator',
    name: 'Crypto Calculator',
    description: 'Instantly calculate profits, losses, margins, and liquidation levels',
    icon: 'calculator',
    route: '/calculator',
    color: '#FF9800',
  },
  {
    id: 'converter',
    name: 'Crypto Currency Converter',
    description: 'Instantly check live exchange rates across currencies',
    icon: 'currency-usd',
    route: '/converter',
    color: '#4CAF50',
  },
  {
    id: 'charts',
    name: 'Crypto Live Charts',
    description: 'Track real-time crypto prices and market trends instantly',
    icon: 'chart-line',
    route: '/charts',
    color: '#F44336',
  },
];

export default function ToolsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const handleNavigate = (route: string) => {
    router.push(route as any);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDark ? '#0a0a0a' : '#fff' }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' }]}>
        <Text style={[styles.title, { color: isDark ? '#fff' : '#000' }]}>
          Tools & Utilities
        </Text>
        <Text style={[styles.subtitle, { color: isDark ? '#999' : '#666' }]}>
          Powerful tools for crypto analysis and trading
        </Text>
      </View>

      {/* Tools Grid */}
      <View style={styles.toolsContainer}>
        {TOOLS.map((tool) => (
          <TouchableOpacity
            key={tool.id}
            onPress={() => handleNavigate(tool.route)}
            style={[styles.toolCard, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' }]}
          >
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: `${tool.color}20` },
              ]}
            >
              <MaterialCommunityIcons
                name={tool.icon as any}
                size={32}
                color={tool.color}
              />
            </View>

            <Text style={[styles.toolName, { color: isDark ? '#fff' : '#000' }]}>
              {tool.name}
            </Text>
            <Text
              style={[styles.toolDescription, { color: isDark ? '#999' : '#666' }]}
              numberOfLines={2}
            >
              {tool.description}
            </Text>

            <View style={styles.toolFooter}>
              <Text style={[styles.openText, { color: tool.color }]}>
                Open Tool
              </Text>
              <MaterialCommunityIcons
                name="arrow-right"
                size={18}
                color={tool.color}
              />
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Features Section */}
      <View style={styles.featuresSection}>
        <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
          Why Use Our Tools?
        </Text>

        <View
          style={[
            styles.featureItem,
            { borderBottomColor: isDark ? '#333' : '#eee' },
          ]}
        >
          <MaterialCommunityIcons name="lightning-bolt" size={24} color="#0066FF" />
          <View style={styles.featureContent}>
            <Text style={[styles.featureName, { color: isDark ? '#fff' : '#000' }]}>
              Real-Time Data
            </Text>
            <Text style={[styles.featureDesc, { color: isDark ? '#999' : '#666' }]}>
              Get instant, accurate market data powered by CoinGecko API
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.featureItem,
            { borderBottomColor: isDark ? '#333' : '#eee' },
          ]}
        >
          <MaterialCommunityIcons name="security" size={24} color="#00C853" />
          <View style={styles.featureContent}>
            <Text style={[styles.featureName, { color: isDark ? '#fff' : '#000' }]}>
              Secure & Private
            </Text>
            <Text style={[styles.featureDesc, { color: isDark ? '#999' : '#666' }]}>
              All calculations and conversions happen locally on your device
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.featureItem,
            { borderBottomColor: isDark ? '#333' : '#eee' },
          ]}
        >
          <MaterialCommunityIcons name="palette" size={24} color="#FF9800" />
          <View style={styles.featureContent}>
            <Text style={[styles.featureName, { color: isDark ? '#fff' : '#000' }]}>
              Beautiful UI
            </Text>
            <Text style={[styles.featureDesc, { color: isDark ? '#999' : '#666' }]}>
              Intuitive design with dark mode support and smooth interactions
            </Text>
          </View>
        </View>

        <View style={styles.featureItem}>
          <MaterialCommunityIcons name="phone" size={24} color="#9C27B0" />
          <View style={styles.featureContent}>
            <Text style={[styles.featureName, { color: isDark ? '#fff' : '#000' }]}>
              Cross-Platform
            </Text>
            <Text style={[styles.featureDesc, { color: isDark ? '#999' : '#666' }]}>
              Works seamlessly on iOS, Android, and Web platforms
            </Text>
          </View>
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
  },
  toolsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  toolCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  toolName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  toolDescription: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },
  toolFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  openText: {
    fontSize: 13,
    fontWeight: '600',
  },
  featuresSection: {
    paddingHorizontal: 16,
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  featureItem: {
    flexDirection: 'row',
    paddingVertical: 16,
    borderBottomWidth: 1,
    gap: 12,
  },
  featureContent: {
    flex: 1,
  },
  featureName: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  featureDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
});
