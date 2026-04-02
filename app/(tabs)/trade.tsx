import { useColorScheme } from '@/hooks/use-color-scheme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface Crypto {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  image: string;
}

export default function TradeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [selectedCrypto, setSelectedCrypto] = useState<Crypto | null>(null);
  const [cryptos, setCryptos] = useState<Crypto[]>([]);
  const [amount, setAmount] = useState('');
  const [quantity, setQuantity] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCryptoList, setShowCryptoList] = useState(false);
  const [orderType, setOrderType] = useState<'market' | 'limit'>('market');
  const [limitPrice, setLimitPrice] = useState('');

  useEffect(() => {
    fetchCryptos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
            page: 1,
          },
        }
      );
      setCryptos(response.data);
      if (!selectedCrypto && response.data.length > 0) {
        setSelectedCrypto(response.data[0]);
      }
    } catch (error) {
      console.error('Error fetching cryptos:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateQuantity = () => {
    if (!amount || !selectedCrypto) return;
    const qty = parseFloat(amount) / selectedCrypto.current_price;
    setQuantity(qty.toFixed(8));
  };

  const calculateAmount = () => {
    if (!quantity || !selectedCrypto) return;
    const amt = parseFloat(quantity) * selectedCrypto.current_price;
    setAmount(amt.toFixed(2));
  };

  const handleTrade = () => {
    if (!selectedCrypto || !amount || !quantity) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (orderType === 'limit' && !limitPrice) {
      Alert.alert('Error', 'Please enter limit price');
      return;
    }

    Alert.alert(
      'Confirm Order',
      `${tradeType === 'buy' ? 'Buy' : 'Sell'} ${quantity} ${selectedCrypto.symbol.toUpperCase()} for $${amount}?`,
      [
        { text: 'Cancel', onPress: () => {} },
        {
          text: 'Confirm',
          onPress: () => {
            Alert.alert('Success', `Order placed successfully!`);
            setAmount('');
            setQuantity('');
            setLimitPrice('');
          },
        },
      ]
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
        <Text style={[styles.headerTitle, { color: isDark ? '#fff' : '#000' }]}>
          Trade
        </Text>
      </View>

      {/* Buy/Sell Toggle */}
      <View style={styles.toggleContainer}>
        <TouchableOpacity
          onPress={() => setTradeType('buy')}
          style={[
            styles.toggleButton,
            {
              backgroundColor: tradeType === 'buy' ? '#00C853' : isDark ? '#1a1a1a' : '#f0f0f0',
            },
          ]}
        >
          <MaterialCommunityIcons
            name="arrow-bottom-left"
            size={20}
            color={tradeType === 'buy' ? '#fff' : isDark ? '#999' : '#666'}
          />
          <Text
            style={[
              styles.toggleText,
              {
                color: tradeType === 'buy' ? '#fff' : isDark ? '#999' : '#666',
              },
            ]}
          >
            Buy
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setTradeType('sell')}
          style={[
            styles.toggleButton,
            {
              backgroundColor: tradeType === 'sell' ? '#FF3B30' : isDark ? '#1a1a1a' : '#f0f0f0',
            },
          ]}
        >
          <MaterialCommunityIcons
            name="arrow-top-right"
            size={20}
            color={tradeType === 'sell' ? '#fff' : isDark ? '#999' : '#666'}
          />
          <Text
            style={[
              styles.toggleText,
              {
                color: tradeType === 'sell' ? '#fff' : isDark ? '#999' : '#666',
              },
            ]}
          >
            Sell
          </Text>
        </TouchableOpacity>
      </View>

      {/* Select Crypto */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
          Select Cryptocurrency
        </Text>
        <TouchableOpacity
          onPress={() => setShowCryptoList(!showCryptoList)}
          style={[
            styles.cryptoSelector,
            {
              backgroundColor: isDark ? '#1a1a1a' : '#f0f0f0',
              borderColor: isDark ? '#333' : '#ddd',
            },
          ]}
        >
          {selectedCrypto ? (
            <View style={styles.selectedCrypto}>
              <Text style={[styles.cryptoName, { color: isDark ? '#fff' : '#000' }]}>
                {selectedCrypto.name}
              </Text>
              <Text style={[styles.cryptoSymbol, { color: isDark ? '#999' : '#666' }]}>
                {selectedCrypto.symbol.toUpperCase()} • ${selectedCrypto.current_price}
              </Text>
            </View>
          ) : (
            <Text style={{ color: isDark ? '#999' : '#666' }}>Select a cryptocurrency</Text>
          )}
          <MaterialCommunityIcons
            name={showCryptoList ? 'chevron-up' : 'chevron-down'}
            size={24}
            color={isDark ? '#999' : '#666'}
          />
        </TouchableOpacity>

        {showCryptoList && (
          <View style={[styles.cryptoList, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' }]}>
            {cryptos.map((crypto) => (
              <TouchableOpacity
                key={crypto.id}
                onPress={() => {
                  setSelectedCrypto(crypto);
                  setShowCryptoList(false);
                }}
                style={[
                  styles.cryptoListItem,
                  {
                    backgroundColor: isDark ? '#0a0a0a' : '#fff',
                    borderBottomColor: isDark ? '#333' : '#eee',
                  },
                ]}
              >
                <View>
                  <Text style={[styles.cryptoName, { color: isDark ? '#fff' : '#000' }]}>
                    {crypto.name}
                  </Text>
                  <Text style={[styles.cryptoSymbol, { color: isDark ? '#999' : '#666' }]}>
                    {crypto.symbol.toUpperCase()}
                  </Text>
                </View>
                <Text style={[styles.cryptoPrice, { color: isDark ? '#fff' : '#000' }]}>
                  ${crypto.current_price}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Order Type */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
          Order Type
        </Text>
        <View style={styles.orderTypeContainer}>
          <TouchableOpacity
            onPress={() => setOrderType('market')}
            style={[
              styles.orderTypeButton,
              {
                backgroundColor: orderType === 'market' ? '#0066FF' : isDark ? '#1a1a1a' : '#f0f0f0',
              },
            ]}
          >
            <Text
              style={[
                styles.orderTypeText,
                {
                  color: orderType === 'market' ? '#fff' : isDark ? '#999' : '#666',
                },
              ]}
            >
              Market
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setOrderType('limit')}
            style={[
              styles.orderTypeButton,
              {
                backgroundColor: orderType === 'limit' ? '#0066FF' : isDark ? '#1a1a1a' : '#f0f0f0',
              },
            ]}
          >
            <Text
              style={[
                styles.orderTypeText,
                {
                  color: orderType === 'limit' ? '#fff' : isDark ? '#999' : '#666',
                },
              ]}
            >
              Limit
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Amount Input */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
          Amount (USD)
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: isDark ? '#1a1a1a' : '#f0f0f0',
              color: isDark ? '#fff' : '#000',
              borderColor: isDark ? '#333' : '#ddd',
            },
          ]}
          placeholder="Enter amount in USD"
          placeholderTextColor={isDark ? '#666' : '#999'}
          keyboardType="decimal-pad"
          value={amount}
          onChangeText={(text) => {
            setAmount(text);
            if (text) {
              setTimeout(() => calculateQuantity(), 100);
            }
          }}
        />
      </View>

      {/* Quantity Display */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
          Quantity ({selectedCrypto?.symbol.toUpperCase()})
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: isDark ? '#1a1a1a' : '#f0f0f0',
              color: isDark ? '#fff' : '#000',
              borderColor: isDark ? '#333' : '#ddd',
            },
          ]}
          placeholder="Quantity will be calculated"
          placeholderTextColor={isDark ? '#666' : '#999'}
          keyboardType="decimal-pad"
          value={quantity}
          onChangeText={(text) => {
            setQuantity(text);
            if (text) {
              setTimeout(() => calculateAmount(), 100);
            }
          }}
        />
      </View>

      {/* Limit Price (if limit order) */}
      {orderType === 'limit' && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
            Limit Price (USD)
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: isDark ? '#1a1a1a' : '#f0f0f0',
                color: isDark ? '#fff' : '#000',
                borderColor: isDark ? '#333' : '#ddd',
              },
            ]}
            placeholder="Enter limit price"
            placeholderTextColor={isDark ? '#666' : '#999'}
            keyboardType="decimal-pad"
            value={limitPrice}
            onChangeText={setLimitPrice}
          />
        </View>
      )}

      {/* Trade Button */}
      <TouchableOpacity
        onPress={handleTrade}
        style={[
          styles.tradeButton,
          {
            backgroundColor: tradeType === 'buy' ? '#00C853' : '#FF3B30',
          },
        ]}
      >
        <Text style={styles.tradeButtonText}>
          {tradeType === 'buy' ? 'Buy' : 'Sell'} {selectedCrypto?.symbol.toUpperCase()}
        </Text>
      </TouchableOpacity>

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
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
  },
  toggleContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  toggleText: {
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  cryptoSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  selectedCrypto: {
    flex: 1,
  },
  cryptoName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  cryptoSymbol: {
    fontSize: 12,
  },
  cryptoList: {
    borderRadius: 12,
    marginTop: 8,
    overflow: 'hidden',
  },
  cryptoListItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  cryptoPrice: {
    fontSize: 14,
    fontWeight: '600',
  },
  orderTypeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  orderTypeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  orderTypeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 16,
  },
  tradeButton: {
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  tradeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
