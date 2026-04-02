import { useColorScheme } from '@/hooks/use-color-scheme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface CryptoData {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  market_cap: number;
  price_change_percentage_24h: number;
  image: string;
}

export default function CompareScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [cryptos, setCryptos] = useState<CryptoData[]>([]);
  const [selectedCryptos, setSelectedCryptos] = useState<CryptoData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCryptos();
  }, []);

  const fetchCryptos = async () => {
    try {
      const response = await axios.get(
        'https://api.coingecko.com/api/v3/coins/markets',
        {
          params: {
            vs_currency: 'usd',
            order: 'market_cap_desc',
            per_page: 20,
          },
        }
      );
      setCryptos(response.data);
    } catch (error) {
      console.error('Error fetching cryptos:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleCrypto = (crypto: CryptoData) => {
    const isSelected = selectedCryptos.some(c => c.id === crypto.id);
    if (isSelected) {
      setSelectedCryptos(selectedCryptos.filter(c => c.id !== crypto.id));
    } else {
      if (selectedCryptos.length < 3) {
        setSelectedCryptos([...selectedCryptos, crypto]);
      }
    }
  };

  const renderCryptoItem = ({ item }: { item: CryptoData }) => {
    const isSelected = selectedCryptos.some(c => c.id === item.id);

    return (
      <TouchableOpacity
        onPress={() => toggleCrypto(item)}
        style={[
          styles.cryptoItem,
          {
            backgroundColor: isSelected ? '#0066FF20' : isDark ? '#1a1a1a' : '#f5f5f5',
            borderColor: isSelected ? '#0066FF' : isDark ? '#333' : '#eee',
            borderWidth: 2,
          },
        ]}
      >
        <Image source={{ uri: item.image }} style={styles.icon} />
        <View style={styles.itemInfo}>
          <Text style={[styles.itemName, { color: isDark ? '#fff' : '#000' }]}>
            {item.name}
          </Text>
          <Text style={[styles.itemPrice, { color: isDark ? '#999' : '#666' }]}>
            ${item.current_price.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Text>
        </View>
        {isSelected && (
          <MaterialCommunityIcons name="check-circle" size={24} color="#0066FF" />
        )}
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: isDark ? '#0a0a0a' : '#fff' }]}>
        <ActivityIndicator size="large" color="#0066FF" />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDark ? '#0a0a0a' : '#fff' }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' }]}>
        <Text style={[styles.title, { color: isDark ? '#fff' : '#000' }]}>
          Compare Cryptos
        </Text>
        <Text style={[styles.subtitle, { color: isDark ? '#999' : '#666' }]}>
          Select up to 3 cryptocurrencies to compare
        </Text>
      </View>

      {/* Selected Cryptos Comparison */}
      {selectedCryptos.length > 0 && (
        <View style={styles.comparisonContainer}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
            Comparison
          </Text>
          
          {selectedCryptos.map((crypto) => (
            <View
              key={crypto.id}
              style={[
                styles.comparisonCard,
                { backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5' },
              ]}
            >
              <View style={styles.comparisonHeader}>
                <Image source={{ uri: crypto.image }} style={styles.largeIcon} />
                <View style={styles.comparisonInfo}>
                  <Text style={[styles.cryptoName, { color: isDark ? '#fff' : '#000' }]}>
                    {crypto.name}
                  </Text>
                  <Text style={[styles.cryptoSymbol, { color: isDark ? '#999' : '#666' }]}>
                    {crypto.symbol.toUpperCase()}
                  </Text>
                </View>
              </View>

              <View style={styles.statsGrid}>
                <View style={styles.statItem}>
                  <Text style={[styles.statLabel, { color: isDark ? '#999' : '#666' }]}>
                    Price
                  </Text>
                  <Text style={[styles.statValue, { color: isDark ? '#fff' : '#000' }]}>
                    ${crypto.current_price.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </Text>
                </View>

                <View style={styles.statItem}>
                  <Text style={[styles.statLabel, { color: isDark ? '#999' : '#666' }]}>
                    Market Cap
                  </Text>
                  <Text style={[styles.statValue, { color: isDark ? '#fff' : '#000' }]}>
                    ${(crypto.market_cap / 1e9).toFixed(2)}B
                  </Text>
                </View>

                <View style={styles.statItem}>
                  <Text style={[styles.statLabel, { color: isDark ? '#999' : '#666' }]}>
                    24h Change
                  </Text>
                  <Text
                    style={[
                      styles.statValue,
                      {
                        color:
                          crypto.price_change_percentage_24h >= 0 ? '#00C853' : '#FF3B30',
                      },
                    ]}
                  >
                    {crypto.price_change_percentage_24h >= 0 ? '+' : ''}
                    {crypto.price_change_percentage_24h.toFixed(2)}%
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Crypto List */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
          Select Cryptos
        </Text>
        <FlatList
          data={cryptos}
          renderItem={renderCryptoItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          contentContainerStyle={styles.list}
        />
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
  comparisonContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  comparisonCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  comparisonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  largeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  comparisonInfo: {
    flex: 1,
  },
  cryptoName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  cryptoSymbol: {
    fontSize: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  list: {
    gap: 8,
  },
  cryptoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
  },
  icon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 2,
  },
  itemPrice: {
    fontSize: 11,
  },
});
