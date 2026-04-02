import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import axios from 'axios';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface Crypto {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  market_cap_rank: number;
  price_change_percentage_24h: number;
  image: string;
  market_cap: number;
  total_volume: number;
}

export default function MarketsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [cryptos, setCryptos] = useState<Crypto[]>([]);
  const [filteredCryptos, setFilteredCryptos] = useState<Crypto[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'price' | 'change' | 'market_cap'>('market_cap');

  const fetchCryptos = async () => {
    try {
      const response = await axios.get(
        'https://api.coingecko.com/api/v3/coins/markets',
        {
          params: {
            vs_currency: 'usd',
            order: 'market_cap_desc',
            per_page: 100,
            page: 1,
            sparkline: false,
            price_change_percentage: '24h',
          },
        }
      );
      setCryptos(response.data);
      setFilteredCryptos(response.data);
    } catch (error) {
      console.error('Error fetching cryptos:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCryptos();
  }, []);

  useEffect(() => {
    let filtered = cryptos.filter((crypto) =>
      crypto.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      crypto.symbol.toLowerCase().includes(searchQuery.toLowerCase())
    );

    filtered.sort((a, b) => {
      if (sortBy === 'price') return b.current_price - a.current_price;
      if (sortBy === 'change') return (b.price_change_percentage_24h || 0) - (a.price_change_percentage_24h || 0);
      return (b.market_cap || 0) - (a.market_cap || 0);
    });

    setFilteredCryptos(filtered);
  }, [searchQuery, sortBy, cryptos]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchCryptos();
  };

  const renderCryptoItem = ({ item }: { item: Crypto }) => {
    const isPositive = (item.price_change_percentage_24h || 0) >= 0;
    const changeColor = isPositive ? '#00C853' : '#FF3B30';

    return (
      <TouchableOpacity
        onPress={() => router.push(`/crypto-detail?id=${item.id}`)}
        style={[
          styles.cryptoCard,
          {
            backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
            borderColor: isDark ? '#333' : '#eee',
          },
        ]}
      >
        <View style={styles.leftSection}>
          <Image
            source={{ uri: item.image }}
            style={styles.cryptoIcon}
          />
          <View style={styles.cryptoInfo}>
            <Text style={[styles.cryptoName, { color: isDark ? '#fff' : '#000' }]}>
              {item.name}
            </Text>
            <Text style={[styles.cryptoSymbol, { color: isDark ? '#999' : '#666' }]}>
              {item.symbol.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.rightSection}>
          <Text style={[styles.cryptoPrice, { color: isDark ? '#fff' : '#000' }]}>
            ${item.current_price.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Text>
          <View style={[styles.changeContainer, { backgroundColor: changeColor + '20' }]}>
            <MaterialCommunityIcons
              name={isPositive ? 'trending-up' : 'trending-down'}
              size={14}
              color={changeColor}
            />
            <Text style={[styles.changeText, { color: changeColor }]}>
              {isPositive ? '+' : ''}{(item.price_change_percentage_24h || 0).toFixed(2)}%
            </Text>
          </View>
        </View>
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
    <View style={[styles.container, { backgroundColor: isDark ? '#0a0a0a' : '#fff' }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' }]}>
        <Text style={[styles.headerTitle, { color: isDark ? '#fff' : '#000' }]}>
          Markets
        </Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <MaterialCommunityIcons name="magnify" size={20} color="#999" />
        <TextInput
          style={[
            styles.searchInput,
            {
              backgroundColor: isDark ? '#1a1a1a' : '#f0f0f0',
              color: isDark ? '#fff' : '#000',
            },
          ]}
          placeholder="Search coins..."
          placeholderTextColor={isDark ? '#666' : '#999'}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Sort Options */}
      <View style={styles.sortContainer}>
        {(['market_cap', 'price', 'change'] as const).map((option) => (
          <TouchableOpacity
            key={option}
            onPress={() => setSortBy(option)}
            style={[
              styles.sortButton,
              {
                backgroundColor: sortBy === option ? '#0066FF' : isDark ? '#1a1a1a' : '#f0f0f0',
              },
            ]}
          >
            <Text
              style={[
                styles.sortButtonText,
                {
                  color: sortBy === option ? '#fff' : isDark ? '#999' : '#666',
                },
              ]}
            >
              {option === 'market_cap' ? 'Market Cap' : option === 'price' ? 'Price' : '24h Change'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Crypto List */}
      <FlatList
        data={filteredCryptos}
        renderItem={renderCryptoItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    fontSize: 16,
  },
  sortContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 12,
    gap: 8,
  },
  sortButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  sortButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 8,
  },
  cryptoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  cryptoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  cryptoInfo: {
    flex: 1,
  },
  cryptoName: {
    fontSize: 14,
    fontWeight: '600',
  },
  cryptoSymbol: {
    fontSize: 12,
    marginTop: 2,
  },
  rightSection: {
    alignItems: 'flex-end',
  },
  cryptoPrice: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  changeText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
