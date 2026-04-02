import { useColorScheme } from '@/hooks/use-color-scheme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import axios from 'axios';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';

interface CryptoData {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap: number;
  image: string;
}

interface HistoricalData {
  price: number;
  timestamp: number;
}

type TimeRange = '7d';

const CRYPTO_SYMBOLS: { [key: string]: string } = {
  bitcoin: 'BTCUSDT',
  ethereum: 'ETHUSDT',
  'binancecoin': 'BNBUSDT',
  ripple: 'XRPUSDT',
  solana: 'SOLUSDT',
  cardano: 'ADAUSDT',
  polkadot: 'DOTUSDT',
  dogecoin: 'DOGEUSDT',
  'avalanche-2': 'AVAXUSDT',
  litecoin: 'LTCUSDT',
};

export default function ChartsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const screenWidth = Dimensions.get('window').width;

  const [cryptos, setCryptos] = useState<CryptoData[]>([]);
  const [selectedCrypto, setSelectedCrypto] = useState('bitcoin');
  const [loading, setLoading] = useState(true);
  const [priceHistory, setPriceHistory] = useState<number[]>([]);
  const [wsConnected, setWsConnected] = useState(false);
  const [realtimePrice, setRealtimePrice] = useState<number | null>(null);
  const [liveChangePercent, setLiveChangePercent] = useState<number>(0);
  const [previousPrice, setPreviousPrice] = useState<number | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const updateIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchCryptos();
  }, []);

  useEffect(() => {
    if (selectedCrypto) {
      generateChartData(selectedCrypto);
      connectWebSocket(selectedCrypto);
    }
    
    return () => {
      disconnectWebSocket();
    };
  }, [selectedCrypto]);

  const fetchCryptos = async () => {
    try {
      const response = await axios.get(
        'https://api.coingecko.com/api/v3/coins/markets',
        {
          params: {
            vs_currency: 'usd',
            order: 'market_cap_desc',
            per_page: 10,
          },
        }
      );
      setCryptos(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching cryptos:', error);
      setLoading(false);
    }
  };

  const generateChartData = async (cryptoId: string) => {
    try {
      const response = await axios.get(
        `https://api.coingecko.com/api/v3/coins/${cryptoId}/market_chart`,
        {
          params: {
            vs_currency: 'usd',
            days: 7,
            interval: 'daily',
          },
        }
      );

      const prices = response.data.prices.map((p: [number, number]) => p[1]);
      setPriceHistory(prices.slice(0, 20)); // Limit to 20 points for chart clarity
      if (prices.length > 0) {
        setRealtimePrice(prices[prices.length - 1]);
      }
    } catch (error) {
      console.error('Error fetching chart data:', error);
    }
  };

  const connectWebSocket = (cryptoId: string) => {
    try {
      const symbol = CRYPTO_SYMBOLS[cryptoId];
      if (!symbol) {
        console.log('WebSocket not available for', cryptoId);
        return;
      }

      const wsUrl = `wss://stream.binance.com:9443/ws/${symbol.toLowerCase()}@trade`;
      
      const ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        console.log('WebSocket connected for', cryptoId);
        setWsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const price = parseFloat(data.p); // price from trade data
          
          setRealtimePrice(price);
          
          // Calculate live change percentage
          setPreviousPrice((prev) => {
            if (prev === null) {
              setPreviousPrice(price);
              return price;
            }
            const changePercent = ((price - prev) / prev) * 100;
            setLiveChangePercent(changePercent);
            return prev;
          });
          
          // Add new price point every 10 incoming messages to avoid too many updates
          setPriceHistory((prev) => {
            // Keep last 20 data points
            if (prev.length >= 20) {
              return [...prev.slice(1), price];
            }
            return [...prev, price];
          });
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setWsConnected(false);
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected');
        setWsConnected(false);
      };

      wsRef.current = ws;
    } catch (error) {
      console.error('Error connecting WebSocket:', error);
      setWsConnected(false);
    }
  };

  const disconnectWebSocket = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (updateIntervalRef.current) {
      clearInterval(updateIntervalRef.current);
      updateIntervalRef.current = null;
    }
    setWsConnected(false);
  };

  const currentCrypto = cryptos.find(c => c.id === selectedCrypto);

  const chartData = {
    labels: priceHistory.map((_, i) => `${i * 2}h`),
    datasets: [
      {
        data: priceHistory.length > 0 ? priceHistory : [0],
        color: () => '#0066FF',
        strokeWidth: 2,
      },
    ],
  };

  const renderCryptoItem = ({ item }: { item: CryptoData }) => {
    const isSelected = selectedCrypto === item.id;
    return (
      <TouchableOpacity
        onPress={() => setSelectedCrypto(item.id)}
        style={[
          styles.cryptoTab,
          {
            backgroundColor: isSelected ? '#0066FF' : isDark ? '#1a1a1a' : '#f5f5f5',
            borderColor: isSelected ? '#0066FF' : 'transparent',
          },
        ]}
      >
        <Image source={{ uri: item.image }} style={styles.tabIcon} />
        <View style={styles.tabInfo}>
          <Text
            style={[
              styles.tabName,
              { color: isSelected ? '#fff' : isDark ? '#fff' : '#000' },
            ]}
          >
            {item.name}
          </Text>
          <Text
            style={[
              styles.tabPrice,
              {
                color:
                  item.price_change_percentage_24h >= 0 ? '#00C853' : '#FF3B30',
              },
            ]}
          >
            {item.price_change_percentage_24h >= 0 ? '+' : ''}
            {item.price_change_percentage_24h.toFixed(2)}%
          </Text>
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
    <ScrollView style={[styles.container, { backgroundColor: isDark ? '#0a0a0a' : '#fff' }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' }]}>
        <Text style={[styles.title, { color: isDark ? '#fff' : '#000' }]}>
          Live Charts
        </Text>
        <Text style={[styles.subtitle, { color: isDark ? '#999' : '#666' }]}>
          Real-time price charts and market trends
        </Text>
      </View>

      {/* Crypto Selector */}
      <FlatList
        data={cryptos}
        renderItem={renderCryptoItem}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.cryptoList}
      />

      {/* Current Crypto Info */}
      {currentCrypto && (
        <View style={[styles.infoCard, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' }]}>
          <View style={styles.infoHeader}>
            <Image source={{ uri: currentCrypto.image }} style={styles.largeIcon} />
            <View style={styles.infoText}>
              <View style={styles.nameRow}>
                <View>
                  <Text style={[styles.cryptoName, { color: isDark ? '#fff' : '#000' }]}>
                    {currentCrypto.name}
                  </Text>
                  <Text style={[styles.cryptoSymbol, { color: isDark ? '#999' : '#666' }]}>
                    {currentCrypto.symbol.toUpperCase()}
                  </Text>
                </View>
              </View>
              
              {/* WebSocket Connection Status */}
              <View
                style={[
                  styles.connectionBadge,
                  { backgroundColor: wsConnected ? '#00C85320' : '#99999920' },
                ]}
              >
                <View
                  style={[
                    styles.connectionDot,
                    { backgroundColor: wsConnected ? '#00C853' : '#999' },
                  ]}
                />
                <Text
                  style={[
                    styles.connectionText,
                    { color: wsConnected ? '#00C853' : '#999' },
                  ]}
                >
                  {wsConnected ? 'Live' : 'Offline'}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.priceSection}>
            <Text style={[styles.currentPrice, { color: isDark ? '#fff' : '#000' }]}>
              ${(realtimePrice !== null ? realtimePrice : currentCrypto.current_price).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Text>
            <View
              style={[
                styles.changeBadge,
                {
                  backgroundColor:
                    currentCrypto.price_change_percentage_24h >= 0
                      ? '#00C85320'
                      : '#FF3B3020',
                },
              ]}
            >
              <MaterialCommunityIcons
                name={
                  currentCrypto.price_change_percentage_24h >= 0
                    ? 'trending-up'
                    : 'trending-down'
                }
                size={16}
                color={
                  currentCrypto.price_change_percentage_24h >= 0
                    ? '#00C853'
                    : '#FF3B30'
                }
              />
              <Text
                style={[
                  styles.changeText,
                  {
                    color:
                      currentCrypto.price_change_percentage_24h >= 0
                        ? '#00C853'
                        : '#FF3B30',
                  },
                ]}
              >
                {currentCrypto.price_change_percentage_24h >= 0 ? '+' : ''}
                {currentCrypto.price_change_percentage_24h.toFixed(2)}% (24h)
              </Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: isDark ? '#999' : '#666' }]}>
                Market Cap
              </Text>
              <Text style={[styles.statValue, { color: isDark ? '#fff' : '#000' }]}>
                ${(currentCrypto.market_cap / 1e9).toFixed(2)}B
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
                      currentCrypto.price_change_24h >= 0
                        ? '#00C853'
                        : '#FF3B30',
                  },
                ]}
              >
                ${Math.abs(currentCrypto.price_change_24h).toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Chart */}
      {priceHistory.length > 0 && (
        <View style={[styles.chartContainer, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' }]}>
          <LineChart
            data={chartData}
            width={screenWidth - 32}
            height={250}
            chartConfig={{
              backgroundColor: 'transparent',
              backgroundGradientFrom: 'transparent',
              backgroundGradientTo: 'transparent',
              color: () => '#0066FF',
              strokeWidth: 2,
              useShadowColorFromDataset: false,
              decimalPlaces: 0,
              propsForLabels: {
                fontSize: 10,
                fill: isDark ? '#999' : '#666',
              },
              propsForBackgroundLines: {
                strokeDasharray: '5,5',
                stroke: isDark ? '#333' : '#ccc',
              },
            }}
            bezier
            withDots
            withVerticalLabels={false}
            style={styles.chart}
          />
        </View>
      )}

      {/* Market Statistics */}
      {currentCrypto && (
        <View style={styles.statsSection}>
          <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
            Market Statistics
          </Text>

          <View
            style={[
              styles.statCard,
              { backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5' },
            ]}
          >
            <View style={styles.statRow}>
              <View>
                <Text style={[styles.statCardLabel, { color: isDark ? '#999' : '#666' }]}>
                  Highest Price (24h)
                </Text>
                <Text style={[styles.statCardValue, { color: isDark ? '#fff' : '#000' }]}>
                  ${Math.max(...priceHistory).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </Text>
              </View>
              <MaterialCommunityIcons
                name="trending-up"
                size={32}
                color="#00C853"
              />
            </View>
          </View>

          <View
            style={[
              styles.statCard,
              { backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5' },
            ]}
          >
            <View style={styles.statRow}>
              <View>
                <Text style={[styles.statCardLabel, { color: isDark ? '#999' : '#666' }]}>
                  Lowest Price (24h)
                </Text>
                <Text style={[styles.statCardValue, { color: isDark ? '#fff' : '#000' }]}>
                  ${Math.min(...priceHistory).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </Text>
              </View>
              <MaterialCommunityIcons
                name="trending-down"
                size={32}
                color="#FF3B30"
              />
            </View>
          </View>

          <View
            style={[
              styles.statCard,
              { backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5' },
            ]}
          >
            <View style={styles.statRow}>
              <View>
                <Text style={[styles.statCardLabel, { color: isDark ? '#999' : '#666' }]}>
                  Average Price
                </Text>
                <Text style={[styles.statCardValue, { color: isDark ? '#fff' : '#000' }]}>
                  ${(priceHistory.reduce((a, b) => a + b, 0) / priceHistory.length).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </Text>
              </View>
              <MaterialCommunityIcons
                name="chart-line"
                size={32}
                color="#0066FF"
              />
            </View>
          </View>
        </View>
      )}

      {/* Real-Time Stream Info */}
      <View style={styles.realtimeInfoSection}>
        <View
          style={[
            styles.realtimeCard,
            { backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5' },
          ]}
        >
          <View style={styles.realtimeHeader}>
            <View
              style={[
                styles.wsStatusBadge,
                { backgroundColor: wsConnected ? '#00C85320' : '#99999920' },
              ]}
            >
              <View
                style={[
                  styles.pulseCircle,
                  { backgroundColor: wsConnected ? '#00C853' : '#999' },
                ]}
              />
              <Text
                style={[
                  styles.wsStatusText,
                  { color: wsConnected ? '#00C853' : '#999' },
                ]}
              >
                {wsConnected
                  ? 'Live Data Stream Active'
                  : 'Using Historical Data'}
              </Text>
            </View>
            <MaterialCommunityIcons
              name={wsConnected ? 'wifi' : 'wifi-off'}
              size={20}
              color={wsConnected ? '#00C853' : '#999'}
            />
          </View>
          <Text style={[styles.rtInfo, { color: isDark ? '#999' : '#666' }]}>
            {wsConnected
              ? 'Price updates in real-time via WebSocket'
              : 'Connect to WebSocket for live updates'}
          </Text>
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
  cryptoList: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  cryptoTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
    minWidth: 120,
  },
  tabIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 8,
  },
  tabInfo: {
    flex: 1,
  },
  tabName: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 2,
  },
  tabPrice: {
    fontSize: 11,
    fontWeight: '600',
  },
  infoCard: {
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  largeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  infoText: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  connectionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    gap: 6,
  },
  connectionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  connectionText: {
    fontSize: 11,
    fontWeight: '600',
  },
  cryptoName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  cryptoSymbol: {
    fontSize: 12,
  },
  priceSection: {
    marginBottom: 12,
  },
  currentPrice: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  changeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    gap: 4,
  },
  changeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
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
  liveChangeButton: {
    flexDirection: 'row',
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    gap: 6,
  },
  liveChangeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  chartContainer: {
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 16,
    paddingVertical: 8,
    overflow: 'hidden',
  },
  chart: {
    marginVertical: 8,
  },
  statsSection: {
    paddingHorizontal: 16,
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  statCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#333',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statCardLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 6,
  },
  statCardValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  realtimeInfoSection: {
    paddingHorizontal: 16,
    marginVertical: 12,
  },
  realtimeCard: {
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#333',
  },
  realtimeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  wsStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  pulseCircle: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  wsStatusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  rtInfo: {
    fontSize: 11,
    fontStyle: 'italic',
  },
});
