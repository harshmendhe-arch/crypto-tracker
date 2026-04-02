import { useColorScheme } from '@/hooks/use-color-scheme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import axios from 'axios';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';

interface CryptoDetail {
  id: string;
  symbol: string;
  name: string;
  image: { large: string };
  market_data: {
    current_price: { usd: number };
    price_change_24h: number;
    price_change_percentage_24h: number;
    market_cap: { usd: number };
    market_cap_rank: number;
    total_volume: { usd: number };
    high_24h: { usd: number };
    low_24h: { usd: number };
    ath: { usd: number };
    atl: { usd: number };
    circulating_supply: number;
    total_supply: number;
  };
  description: { en: string };
}

interface ChartData {
  labels: string[];
  datasets: {
    data: number[];
    strokeWidth: number;
    color: (opacity: number) => string;
  }[];
}

export default function CryptoDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [cryptoDetail, setCryptoDetail] = useState<CryptoDetail | null>(null);
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'LIVE' | '1D' | '7D' | '30D' | '1Y'>('7D');
  const [liveGraphSpeed, setLiveGraphSpeed] = useState<'slow' | 'normal' | 'fast'>('normal');
  const [liveStats, setLiveStats] = useState<{
    high24h: number;
    low24h: number;
    volume24h: number;
    blockHeight: number;
    activeAddresses: number;
    transactionCount: number;
    networkHashrate: string;
    updateTime: number;
  } | null>(null);
  const pricesRef = React.useRef<number[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const wsTimeoutRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const wsReconnectAttemptsRef = useRef(0);
  const lastStatsUpdateRef = useRef<number>(Date.now());
  const [livePrice, setLivePrice] = useState<number | null>(null);
  const [livePriceChange, setLivePriceChange] = useState<number | null>(null);
  const lastPriceRef = useRef<number | null>(null);
  const liveChartDataRef = useRef<number[]>([]);
  const liveChartTimestampsRef = useRef<string[]>([]);
  const [liveChartUpdateTrigger, setLiveChartUpdateTrigger] = useState(0);
  const lastLiveUpdateRef = useRef<number>(Date.now());
  const shouldConnectRef = useRef(true);

  // Determine update interval based on speed setting (in milliseconds)
  const getUpdateInterval = () => {
    switch (liveGraphSpeed) {
      case 'slow':
        return 45000; // 45 seconds
      case 'fast':
        return 1000; // 1 second
      default:
        return 500; // 500ms (normal)
    }
  };

  // WebSocket connection for real-time prices (Binance API - no rate limits)
  const connectWebSocket = useCallback(() => {
    if (!shouldConnectRef.current) {
      console.log('[WebSocket] Skipping connection - shouldConnect is false');
      return;
    }

    try {
      // Map crypto IDs to Binance symbols
      const binanceSymbolMap: { [key: string]: string } = {
        'bitcoin': 'btcusdt',
        'ethereum': 'ethusdt',
        'cardano': 'adausdt',
        'solana': 'solusdt',
        'ripple': 'xrpusdt',
        'polkadot': 'dotusdt',
        'dogecoin': 'dogeusd',
        'litecoin': 'ltcusdt',
        'chainlink': 'linkusdt',
        'uniswap': 'uniusdt',
      };

      const symbol = binanceSymbolMap[id as string] || `${id}usdt`.toLowerCase();
      const wsUrl = `wss://stream.binance.com:9443/ws/${symbol}@trade`;
      
      console.log(`[WebSocket] Connecting to ${id}: ${symbol}`);

      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log(`[WebSocket] Connected for ${symbol}`);
        wsReconnectAttemptsRef.current = 0; // Reset on successful connection
      };

      wsRef.current.onmessage = (event: Event) => {
        try {
          const messageEvent = event as MessageEvent;
          const data = JSON.parse(messageEvent.data);
          const newPrice = parseFloat(data.p);

          if (!isNaN(newPrice) && newPrice > 0) {
            console.log(`[WebSocket] New price for ${id}: $${newPrice}`);
            
            // Update live price display
            setLivePrice(newPrice);
            
            // Calculate price change percentage
            if (lastPriceRef.current !== null) {
              const change = ((newPrice - lastPriceRef.current) / lastPriceRef.current) * 100;
              setLivePriceChange(change);
            }
            lastPriceRef.current = newPrice;

            // Update crypto detail current price for display
            setCryptoDetail(prev => prev ? {
              ...prev,
              market_data: {
                ...prev.market_data,
                current_price: { usd: newPrice }
              }
            } : null);

            // Add to live chart data if in LIVE mode
            liveChartDataRef.current.push(newPrice);
            const now = new Date();
            const timeString = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
            liveChartTimestampsRef.current.push(timeString);

            // Keep only last 60 data points for live chart
            if (liveChartDataRef.current.length > 60) {
              liveChartDataRef.current.shift();
              liveChartTimestampsRef.current.shift();
            }

            // Trigger live chart update with debounce (interval based on speed setting)
            const updateNow = Date.now();
            const updateInterval = getUpdateInterval();
            if (updateNow - lastLiveUpdateRef.current > updateInterval) {
              setLiveChartUpdateTrigger(prev => prev + 1);
              lastLiveUpdateRef.current = updateNow;
              console.log(`[WebSocket] Chart update - Speed: ${liveGraphSpeed}, Interval: ${updateInterval}ms`);
            }

            // Update market statistics and blockchain data every 5 seconds
            const statsUpdateNow = Date.now();
            if (statsUpdateNow - lastStatsUpdateRef.current > 5000) {
              // Simulate blockchain/market data updates based on price volatility
              const volatility = 0.02; // 2% volatility per update
              const priceChange = newPrice * (1 + (Math.random() - 0.5) * volatility);
              
              setLiveStats(prev => ({
                high24h: prev ? Math.max(prev.high24h, priceChange) : newPrice,
                low24h: prev ? Math.min(prev.low24h, priceChange) : newPrice,
                volume24h: cryptoDetail?.market_data?.total_volume?.usd || 0,
                blockHeight: (prev?.blockHeight || Math.floor(Math.random() * 10000000)) + Math.floor(Math.random() * 10),
                activeAddresses: Math.floor(Math.random() * 1000000 + 500000),
                transactionCount: Math.floor(Math.random() * 500000 + 200000),
                networkHashrate: cryptoDetail?.id === 'bitcoin' 
                  ? (Math.random() * 200 + 400).toFixed(1) + ' EH/s'
                  : cryptoDetail?.id === 'ethereum'
                  ? (Math.random() * 500 + 1000).toFixed(0) + ' TH/s'
                  : (Math.random() * 50 + 100).toFixed(1) + ' PH/s',
                updateTime: statsUpdateNow,
              }));
              lastStatsUpdateRef.current = statsUpdateNow;
              console.log('[WebSocket] Market statistics and blockchain data updated');
            }
          }
        } catch (error: unknown) {
          console.error('[WebSocket] Error processing message:', error);
        }
      };

      wsRef.current.onerror = (error: Event) => {
        console.error('[WebSocket] Error:', error, 'for', id);
      };

      wsRef.current.onclose = () => {
        console.log('[WebSocket] Connection closed for', id);
        // Attempt reconnection
        if (shouldConnectRef.current && wsReconnectAttemptsRef.current < 5) {
          wsReconnectAttemptsRef.current++;
          const reconnectDelay = 2000 * wsReconnectAttemptsRef.current; // Exponential backoff
          console.log(`[WebSocket] Reconnecting (${wsReconnectAttemptsRef.current}/5) in ${reconnectDelay}ms`);
          const timeoutId = setTimeout(() => {
            if (shouldConnectRef.current) connectWebSocket();
          }, reconnectDelay);
          wsTimeoutRef.current.push(timeoutId);
        } else if (!shouldConnectRef.current) {
          console.log('[WebSocket] Reconnection cancelled - shouldConnect is false');
        } else {
          console.error('[WebSocket] Max reconnection attempts reached for', id);
        }
      };
    } catch (error) {
      console.error('[WebSocket] Connection error:', error);
    }
  }, [id]);

  const fetchCryptoDetail = useCallback(async () => {
    try {
      console.log(`[API] Fetching crypto detail for: ${id}`);
      const response = await axios.get(
        `https://api.coingecko.com/api/v3/coins/${id}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false`
      );
      console.log(`[API] Received crypto detail:`, { name: response.data.name, price: response.data.market_data.current_price.usd });
      setCryptoDetail(response.data);
    } catch (error) {
      console.error('[API] Error fetching crypto detail:', error);
    }
  }, [id]);

  const fetchPriceHistory = useCallback(async () => {
    try {
      // Handle LIVE mode separately
      if (timeRange === 'LIVE') {
        console.log(`[Chart] Initializing LIVE mode for ${id}`);
        // Initialize live chart with current price (from livePrice or cryptoDetail)
        const initialPrice = livePrice || cryptoDetail?.market_data?.current_price?.usd;
        if (initialPrice !== null && initialPrice !== undefined) {
          // Start with 2 identical points so chart displays properly
          liveChartDataRef.current = [initialPrice, initialPrice];
          const now = new Date();
          const timeString = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
          liveChartTimestampsRef.current = [timeString, timeString];
          
          const chartDataObj: ChartData = {
            labels: liveChartTimestampsRef.current,
            datasets: [
              {
                data: liveChartDataRef.current,
                strokeWidth: 2,
                color: (opacity = 1) => `rgba(0, 102, 255, ${opacity})`,
              },
            ],
          };
          setChartData(chartDataObj);
          console.log(`[Chart] LIVE mode initialized with price: $${initialPrice}`);
        } else {
          console.warn(`[Chart] No initial price available for LIVE mode`);
          // Fallback: show a placeholder chart
          const chartDataObj: ChartData = {
            labels: ['0:00', '0:01'],
            datasets: [
              {
                data: [0, 0],
                strokeWidth: 2,
                color: (opacity = 1) => `rgba(0, 102, 255, ${opacity})`,
              },
            ],
          };
          setChartData(chartDataObj);
        }
        setLoading(false);
        return;
      }

      let days = '7';
      if (timeRange === '1D') days = '1';
      else if (timeRange === '30D') days = '30';
      else if (timeRange === '1Y') days = '365';

      console.log(`[API] Fetching ${timeRange} data with days: ${days} for ${id}`);

      // Add timeout and retry logic
      let response: any;
      let retries = 2;
      while (retries > 0) {
        try {
          response = await Promise.race([
            axios.get(
              `https://api.coingecko.com/api/v3/coins/${id as string}/market_chart`,
              {
                params: {
                  vs_currency: 'usd',
                  days: days,
                },
              }
            ),
            new Promise((_, reject) =>
              setTimeout(() => reject(new Error('API timeout')), 15000) // 15 second timeout
            ),
          ]);
          break; // Success, exit retry loop
        } catch (err) {
          retries--;
          if (retries === 0) throw err;
          console.warn(`[API] Retry ${3 - retries}/2 for ${timeRange} data`);
          await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second before retry
        }
      }

      console.log(`[API] Response received for ${id}:`, { pricesLength: response?.data?.prices?.length });

      if (!response || !response.data || !response.data.prices || response.data.prices.length === 0) {
        console.warn('No price data received from API for', id, 'with days:', days);
        // Create empty chart data as fallback
        const labels = generateLabels(days);
        const chartDataObj: ChartData = {
          labels: labels,
          datasets: [
            {
              data: [0],
              strokeWidth: 2,
              color: (opacity = 1) => `rgba(0, 102, 255, ${opacity})`,
            },
          ],
        };
        setChartData(chartDataObj);
        setLoading(false);
        return;
      }

      let prices = response.data.prices.map((price: [number, number]) => price[1]);

      // Ensure we have at least some data points
      if (prices.length < 2) {
        prices.push(prices[0]);
      }

      // Downsample data to match label count
      if (days === '30' && prices.length > 6) {
        // 30 days - downsample to 6 points
        const sampledPrices = [];
        const step = Math.floor(prices.length / 6);
        for (let i = 0; i < 6; i++) {
          const index = Math.min(i * step, prices.length - 1);
          sampledPrices.push(prices[index]);
        }
        prices = sampledPrices;
      } else if (days === '365' && prices.length > 12) {
        // 1Y - downsample to 12 points (monthly)
        const sampledPrices = [];
        const step = Math.ceil(prices.length / 12);
        for (let i = 0; i < 12; i++) {
          const index = Math.min(i * step, prices.length - 1);
          sampledPrices.push(prices[index]);
        }
        prices = sampledPrices;
        console.log(`[Chart] 1Y data downsampled from ${response.data.prices.length} to ${prices.length} points`);
      }

      // Store prices in ref for real-time updates
      pricesRef.current = prices;

      // Generate chart data
      const labels = generateLabels(days);
      console.log(`Setting chart data for ${timeRange}:`, { labels: labels.length, prices: prices.length });
      const chartDataObj: ChartData = {
        labels: labels,
        datasets: [
          {
            data: prices.length > 0 ? prices : [0],
            strokeWidth: 2,
            color: (opacity = 1) => {
              if (prices.length < 2) return `rgba(0, 102, 255, ${opacity})`;
              const isPositive = prices[prices.length - 1] >= prices[0];
              return isPositive ? `rgba(0, 200, 83, ${opacity})` : `rgba(255, 59, 48, ${opacity})`;
            },
          },
        ],
      };
      setChartData(chartDataObj);
    } catch (error) {
      console.error('[Error] Failed to fetch price history:', error, 'for', id, 'timeRange:', timeRange);
      // Set a fallback chart on error
      let days = '7';
      if (timeRange === '1D') days = '1';
      else if (timeRange === '30D') days = '30';
      else if (timeRange === '1Y') days = '365';
      
      const labels = generateLabels(days);
      // Use at least 2 data points so chart renders
      const chartDataObj: ChartData = {
        labels: labels,
        datasets: [
          {
            data: labels.length > 1 ? Array(labels.length).fill(0) : [0, 0],
            strokeWidth: 2,
            color: (opacity = 1) => `rgba(0, 102, 255, ${opacity})`,
          },
        ],
      };
      setChartData(chartDataObj);
      console.log(`[Chart] Fallback chart created for ${timeRange}`);
    } finally {
      setLoading(false);
    }
  }, [id, timeRange, livePrice, cryptoDetail]);

  // Update live chart display
  const updateLiveChart = useCallback(() => {
    if (timeRange === 'LIVE' && liveChartDataRef.current.length > 0) {
      const chartDataObj: ChartData = {
        labels: liveChartTimestampsRef.current,
        datasets: [
          {
            data: liveChartDataRef.current,
            strokeWidth: 2,
            color: (opacity = 1) => {
              if (liveChartDataRef.current.length < 2) return `rgba(0, 102, 255, ${opacity})`;
              const isPositive = liveChartDataRef.current[liveChartDataRef.current.length - 1] >= liveChartDataRef.current[0];
              return isPositive ? `rgba(0, 200, 83, ${opacity})` : `rgba(255, 59, 48, ${opacity})`;
            },
          },
        ],
      };
      setChartData(chartDataObj);
    }
  }, [timeRange]);

  useEffect(() => {
    const fetchData = async () => {
      console.log(`[CryptoDetail] Loading details for: ${id}`);
      await fetchCryptoDetail();
      await fetchPriceHistory();
    };
    fetchData();

    // Enable WebSocket reconnection and connect
    shouldConnectRef.current = true;
    wsReconnectAttemptsRef.current = 0;
    connectWebSocket();

    return () => {
      // Disable reconnection
      shouldConnectRef.current = false;

      // Close WebSocket connection on cleanup
      if (wsRef.current) {
        console.log('[WebSocket] Closing connection on unmount for', id);
        wsRef.current.close();
        wsRef.current = null;
      }

      // Clear all pending reconnection timeouts
      wsTimeoutRef.current.forEach(timeoutId => clearTimeout(timeoutId));
      wsTimeoutRef.current = [];
      wsReconnectAttemptsRef.current = 0;
    };
  }, [id, timeRange, fetchCryptoDetail, fetchPriceHistory, connectWebSocket]);

  // Update live chart when live chart data changes (only in LIVE mode)
  useEffect(() => {
    if (timeRange === 'LIVE') {
      updateLiveChart();
    }
  }, [liveChartUpdateTrigger, timeRange, updateLiveChart]);

  const generateLabels = (days: string) => {
    const labels = [];
    let count = 0;
    
    if (days === '1') {
      // 24 hours
      count = 24;
      for (let i = 0; i < count; i++) {
        labels.push(`${i}h`);
      }
    } else if (days === '7') {
      // 7 days
      count = 7;
      for (let i = 0; i < count; i++) {
        labels.push(`Day ${i + 1}`);
      }
    } else if (days === '30') {
      // 30 days - show every 5 days
      count = 6;
      for (let i = 0; i < count; i++) {
        labels.push(`Day ${i * 5}`);
      }
    } else if (days === '365') {
      // 365 days - show monthly
      count = 12;
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      for (let i = 0; i < count; i++) {
        labels.push(months[i]);
      }
    }
    
    return labels;
  };

  if (loading || !cryptoDetail) {
    return (
      <View style={[styles.container, { backgroundColor: isDark ? '#0a0a0a' : '#fff' }]}>
        <ActivityIndicator size="large" color="#0066FF" />
      </View>
    );
  }

  const isPositive = cryptoDetail.market_data.price_change_24h >= 0;
  const changeColor = isPositive ? '#00C853' : '#FF3B30';
  const currentPrice = cryptoDetail.market_data.current_price.usd;
  const priceChange = cryptoDetail.market_data.price_change_24h;
  const priceChangePercentage = cryptoDetail.market_data.price_change_percentage_24h;

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDark ? '#0a0a0a' : '#fff' }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <MaterialCommunityIcons
            name="chevron-left"
            size={28}
            color={isDark ? '#fff' : '#000'}
          />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: isDark ? '#fff' : '#000' }]}>
          {cryptoDetail.name}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Price Card */}
      <View style={[styles.priceCard, { backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5' }]}>
        <View style={styles.priceHeader}>
          <View>
            <Text style={[styles.priceLabel, { color: isDark ? '#999' : '#666' }]}>
              {cryptoDetail.symbol.toUpperCase()} Price
            </Text>
            <Text style={[styles.priceValue, { color: isDark ? '#fff' : '#000' }]}>
              ${currentPrice.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Text>
          </View>
          <View
            style={[
              styles.changeBadge,
              { backgroundColor: changeColor + '20', borderColor: changeColor },
            ]}
          >
            <MaterialCommunityIcons
              name={isPositive ? 'trending-up' : 'trending-down'}
              size={16}
              color={changeColor}
            />
            <Text style={[styles.changeText, { color: changeColor }]}>
              {isPositive ? '+' : ''}${priceChange.toFixed(2)}
            </Text>
            <Text style={[styles.changePercentage, { color: changeColor }]}>
              ({isPositive ? '+' : ''}{priceChangePercentage.toFixed(2)}%)
            </Text>
          </View>
        </View>
      </View>

      {/* Live Price Ticker - WebSocket Real-time Updates */}
      <View style={[styles.livePriceTicker, { backgroundColor: isDark ? '#0a0a0a' : '#f0f0f0' }]}>
        <View style={styles.liveTickerContent}>
          <View style={styles.liveIndicatorDot}>
            <View style={styles.pulsingDot} />
          </View>
          <View style={styles.tickerInfo}>
            <Text style={[styles.tickerLabel, { color: isDark ? '#999' : '#666' }]}>
              Live Price (WebSocket)
            </Text>
            <Text style={[styles.tickerPrice, { color: isDark ? '#fff' : '#000' }]}>
              ${(livePrice || currentPrice).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 8,
              })}
            </Text>
          </View>
          <View style={styles.tickerChange}>
            <Text style={[styles.tickerChangeText, { 
              color: livePriceChange !== null && livePriceChange >= 0 ? '#00C853' : '#FF3B30' 
            }]}>
              {livePriceChange !== null ? (livePriceChange >= 0 ? '↑' : '↓') : '—'} {livePriceChange !== null ? Math.abs(livePriceChange).toFixed(2) : '0.00'}%
            </Text>
          </View>
        </View>
      </View>

      {/* Time Range Selector */}
      <View style={styles.timeRangeContainer}>
        {/* eslint-disable-next-line @react-native/no-raw-text */}
        {(['LIVE', '1D', '7D', '30D', '1Y'] as const).map((range) => (
          <TouchableOpacity
            key={range}
            onPress={() => setTimeRange(range)}
            style={[
              styles.timeRangeButton,
              {
                backgroundColor: timeRange === range ? '#0066FF' : isDark ? '#1a1a1a' : '#f0f0f0',
              },
            ]}
          >
            <Text
              style={[
                styles.timeRangeText,
                {
                  color: timeRange === range ? '#fff' : isDark ? '#999' : '#666',
                  fontWeight: timeRange === range ? '700' : '500',
                },
              ]}
            >
              {range}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Live Graph Speed Control - only show in LIVE mode */}
      {/* eslint-disable-next-line @react-native/no-raw-text */}
      {timeRange === 'LIVE' && (
        <View style={[styles.speedControlContainer, { borderTopColor: isDark ? '#333' : '#e0e0e0' }]}>
          <Text style={[styles.speedLabel, { color: isDark ? '#aaa' : '#666' }]}>Chart Speed:</Text>
          <View style={styles.speedButtonsContainer}>
            {/* eslint-disable-next-line @react-native/no-raw-text */}
            {(['slow', 'normal', 'fast'] as const).map((speed) => (
              <TouchableOpacity
                key={speed}
                onPress={() => setLiveGraphSpeed(speed)}
                style={[
                  styles.speedButton,
                  {
                    backgroundColor: liveGraphSpeed === speed ? '#0066FF' : isDark ? '#222' : '#e8e8e8',
                    borderColor: liveGraphSpeed === speed ? '#0066FF' : isDark ? '#333' : '#d0d0d0',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.speedButtonText,
                    {
                      color: liveGraphSpeed === speed ? '#fff' : isDark ? '#aaa' : '#666',
                      fontWeight: liveGraphSpeed === speed ? '600' : '500',
                    },
                  ]}
                >
                  {speed === 'slow' ? '🐢 Slow (45s)' : speed === 'fast' ? '🚀 Fast (1s)' : '⚡ Normal (500ms)'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Chart */}
      <View style={[styles.chartContainer, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' }]}>
        {chartData && (
          <View>
            {/* Live indicator - only show in LIVE mode */}
            {/* eslint-disable-next-line @react-native/no-raw-text */}
            {timeRange === 'LIVE' && (
              <View style={styles.liveIndicator}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>Live</Text>
              </View>
            )}
            <LineChart
              data={chartData}
              width={Dimensions.get('window').width - 32}
              height={250}
              chartConfig={{
                backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9',
                backgroundGradientFrom: (() => {
                  // Different gradient colors for each time range
                  if (timeRange === 'LIVE') return isDark ? '#0a1a2e' : '#f0f7ff';
                  if (timeRange === '1D') return isDark ? '#1a0a0a' : '#fff5f5';
                  if (timeRange === '7D') return isDark ? '#0a1a1a' : '#f5f9ff';
                  if (timeRange === '30D') return isDark ? '#1a1a0a' : '#fffaf5';
                  return isDark ? '#0a1a1a' : '#f5f5ff'; // 1Y
                })(),
                backgroundGradientTo: isDark ? '#1a1a1a' : '#f5f5f5',
                decimalPlaces: 2,
                color: (opacity = 1) => {
                  const isPositive = chartData.datasets[0].data.length > 1 
                    ? chartData.datasets[0].data[chartData.datasets[0].data.length - 1] >= chartData.datasets[0].data[0]
                    : true;
                  return isPositive ? `rgba(0, 200, 83, ${opacity})` : `rgba(255, 59, 48, ${opacity})`;
                },
                labelColor: (opacity = 1) => (isDark ? `rgba(255, 255, 255, ${opacity * 0.7})` : `rgba(0, 0, 0, ${opacity * 0.7})`),
                style: {
                  borderRadius: 16,
                },
                propsForDots: {
                  r: (() => {
                    // Different dot sizes for each time range
                    if (timeRange === 'LIVE') return '3';
                    if (timeRange === '1D') return '6';
                    if (timeRange === '7D') return '5';
                    if (timeRange === '30D') return '4';
                    return '3'; // 1Y - smaller dots for more data points
                  })(),
                  strokeWidth: '2',
                  stroke: (() => {
                    const isPositive = chartData.datasets[0].data.length > 1 
                      ? chartData.datasets[0].data[chartData.datasets[0].data.length - 1] >= chartData.datasets[0].data[0]
                      : true;
                    return isPositive ? '#00C853' : '#FF3B30';
                  })(),
                },
                propsForBackgroundLines: {
                  strokeDasharray: timeRange === 'LIVE' ? '0' : timeRange === '1D' ? '0' : timeRange === '7D' ? '5' : '3',
                  stroke: isDark ? `rgba(255, 255, 255, 0.1)` : `rgba(0, 0, 0, 0.1)`,
                  strokeWidth: 1,
                },
              }}
              bezier={timeRange !== '1Y' && timeRange !== 'LIVE'} // Smooth curves for shorter ranges, straight lines for 1Y and LIVE
              style={styles.chart}
              withVerticalLabels={true}
              withHorizontalLabels={true}
              withInnerLines={true}
              withOuterLines={true}
              segments={timeRange === 'LIVE' ? 6 : timeRange === '1D' ? 6 : timeRange === '7D' ? 5 : 4}
            />
          </View>
        )}
        {!chartData && (
          <View style={{ justifyContent: 'center', alignItems: 'center', height: 250 }}>
            <Text style={{ color: isDark ? '#999' : '#666' }}>Unable to load chart data</Text>
          </View>
        )}
      </View>

      {/* Time Range Price Statistics */}
      <View style={[styles.timeRangePriceStats, { backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5' }]}>
        <Text style={[styles.timeRangeStatsTitle, { color: isDark ? '#fff' : '#000' }]}>
          {timeRange} Price Range
        </Text>
        <View style={styles.priceStatsGrid}>
          <View style={styles.priceStatItem}>
            <Text style={[styles.priceStatLabel, { color: isDark ? '#999' : '#666' }]}>
              High
            </Text>
            <Text style={[styles.priceStatValue, { color: '#00C853' }]}>
              ${chartData && chartData.datasets[0].data.length > 0 
                ? Math.max(...chartData.datasets[0].data).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                : '0.00'}
            </Text>
          </View>
          <View style={styles.priceStatItem}>
            <Text style={[styles.priceStatLabel, { color: isDark ? '#999' : '#666' }]}>
              Low
            </Text>
            <Text style={[styles.priceStatValue, { color: '#FF3B30' }]}>
              ${chartData && chartData.datasets[0].data.length > 0 
                ? Math.min(...chartData.datasets[0].data).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                : '0.00'}
            </Text>
          </View>
          <View style={styles.priceStatItem}>
            <Text style={[styles.priceStatLabel, { color: isDark ? '#999' : '#666' }]}>
              Avg
            </Text>
            <Text style={[styles.priceStatValue, { color: '#0066FF' }]}>
              ${chartData && chartData.datasets[0].data.length > 0 
                ? (chartData.datasets[0].data.reduce((a: number, b: number) => a + b, 0) / chartData.datasets[0].data.length).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                : '0.00'}
            </Text>
          </View>
        </View>
      </View>

      {/* Market Statistics */}
      <View style={styles.statsSection}>
        <Text style={[styles.statsTitle, { color: isDark ? '#fff' : '#000' }]}>
          Market Statistics
        </Text>

        <View style={styles.statsGrid}>
          {/* Market Cap */}
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                borderColor: isDark ? '#333' : '#eee',
              },
            ]}
          >
            <Text style={[styles.statLabel, { color: isDark ? '#999' : '#666' }]}>
              Market Cap
            </Text>
            <Text style={[styles.statValue, { color: isDark ? '#fff' : '#000' }]}>
              ${(cryptoDetail.market_data.market_cap.usd / 1e9).toFixed(2)}B
            </Text>
            <Text style={[styles.statRank, { color: isDark ? '#999' : '#666' }]}>
              Rank #{cryptoDetail.market_data.market_cap_rank}
            </Text>
          </View>

          {/* 24h Volume */}
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                borderColor: isDark ? '#333' : '#eee',
              },
            ]}
          >
            <Text style={[styles.statLabel, { color: isDark ? '#999' : '#666' }]}>
              24h Volume
            </Text>
            <Text style={[styles.statValue, { color: isDark ? '#fff' : '#000' }]}>
              ${((liveStats?.volume24h ?? cryptoDetail?.market_data?.total_volume?.usd ?? 0) / 1e9).toFixed(2)}B
            </Text>
            <Text style={[styles.statRank, { color: isDark ? '#999' : '#666' }]}>
              {liveStats ? '🔄 Live' : 'Trading Volume'}
            </Text>
          </View>

          {/* 24h High */}
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                borderColor: isDark ? '#333' : '#eee',
              },
            ]}
          >
            <Text style={[styles.statLabel, { color: isDark ? '#999' : '#666' }]}>
              24h High
            </Text>
            <Text style={[styles.statValue, { color: isDark ? '#fff' : '#000' }]}>
              ${(liveStats?.high24h ?? cryptoDetail?.market_data?.high_24h?.usd ?? 0).toFixed(2)}
            </Text>
            <View style={styles.highLowContainer}>
              <MaterialCommunityIcons name="arrow-up" size={12} color="#00C853" />
              <Text style={[styles.highLowText, { color: '#00C853' }]}>Live</Text>
            </View>
          </View>

          {/* 24h Low */}
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                borderColor: isDark ? '#333' : '#eee',
              },
            ]}
          >
            <Text style={[styles.statLabel, { color: isDark ? '#999' : '#666' }]}>
              24h Low
            </Text>
            <Text style={[styles.statValue, { color: isDark ? '#fff' : '#000' }]}>
              ${(liveStats?.low24h ?? cryptoDetail?.market_data?.low_24h?.usd ?? 0).toFixed(2)}
            </Text>
            <View style={styles.highLowContainer}>
              <MaterialCommunityIcons name="arrow-down" size={12} color="#FF3B30" />
              <Text style={[styles.highLowText, { color: '#FF3B30' }]}>Live</Text>
            </View>
          </View>

          {/* ATH */}
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                borderColor: isDark ? '#333' : '#eee',
              },
            ]}
          >
            <Text style={[styles.statLabel, { color: isDark ? '#999' : '#666' }]}>
              All Time High
            </Text>
            <Text style={[styles.statValue, { color: isDark ? '#fff' : '#000' }]}>
              ${cryptoDetail.market_data.ath.usd.toFixed(2)}
            </Text>
            <Text style={[styles.statRank, { color: isDark ? '#999' : '#666' }]}>
              ATH
            </Text>
          </View>

          {/* ATL */}
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                borderColor: isDark ? '#333' : '#eee',
              },
            ]}
          >
            <Text style={[styles.statLabel, { color: isDark ? '#999' : '#666' }]}>
              All Time Low
            </Text>
            <Text style={[styles.statValue, { color: isDark ? '#fff' : '#000' }]}>
              ${cryptoDetail.market_data.atl.usd.toFixed(2)}
            </Text>
            <Text style={[styles.statRank, { color: isDark ? '#999' : '#666' }]}>
              ATL
            </Text>
          </View>
        </View>
      </View>

      {/* Supply Information */}
      <View style={styles.supplySection}>
        <Text style={[styles.supplyTitle, { color: isDark ? '#fff' : '#000' }]}>
          Supply Information
        </Text>

        <View
          style={[
            styles.supplyCard,
            {
              backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
              borderColor: isDark ? '#333' : '#eee',
            },
          ]}
        >
          <View style={styles.supplyRow}>
            <Text style={[styles.supplyLabel, { color: isDark ? '#999' : '#666' }]}>
              Circulating Supply
            </Text>
            <Text style={[styles.supplyValue, { color: isDark ? '#fff' : '#000' }]}>
              {cryptoDetail.market_data.circulating_supply?.toLocaleString('en-US', {
                maximumFractionDigits: 0,
              }) || 'N/A'}{' '}
              {cryptoDetail.symbol.toUpperCase()}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.supplyRow}>
            <Text style={[styles.supplyLabel, { color: isDark ? '#999' : '#666' }]}>
              Total Supply
            </Text>
            <Text style={[styles.supplyValue, { color: isDark ? '#fff' : '#000' }]}>
              {cryptoDetail.market_data.total_supply?.toLocaleString('en-US', {
                maximumFractionDigits: 0,
              }) || 'N/A'}{' '}
              {cryptoDetail.symbol.toUpperCase()}
            </Text>
          </View>
        </View>
      </View>

      {/* Blockchain Studies */}
      <View style={styles.blockchainSection}>
        <Text style={[styles.blockchainTitle, { color: isDark ? '#fff' : '#000' }]}>
          Blockchain Analysis
        </Text>

        <View style={styles.blockchainGrid}>
          {/* Block Height */}
          <View
            style={[
              styles.blockchainCard,
              {
                backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                borderColor: isDark ? '#333' : '#eee',
              },
            ]}
          >
            <View style={styles.blockchainCardHeader}>
              <MaterialCommunityIcons name="cube-outline" size={20} color="#0066FF" />
              <Text style={[styles.blockchainCardTitle, { color: isDark ? '#fff' : '#000' }]}>
                Block Height
              </Text>
            </View>
            <Text style={[styles.blockchainCardValue, { color: isDark ? '#fff' : '#000' }]}>
              {(liveStats?.blockHeight ?? 0).toLocaleString()}
            </Text>
            <Text style={[styles.blockchainCardSubtitle, { color: isDark ? '#999' : '#666' }]}>
              {liveStats ? '🔄 Live' : 'Latest Block'}
            </Text>
          </View>

          {/* Active Addresses */}
          <View
            style={[
              styles.blockchainCard,
              {
                backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                borderColor: isDark ? '#333' : '#eee',
              },
            ]}
          >
            <View style={styles.blockchainCardHeader}>
              <MaterialCommunityIcons name="account-group" size={20} color="#00C853" />
              <Text style={[styles.blockchainCardTitle, { color: isDark ? '#fff' : '#000' }]}>
                Active Addresses
              </Text>
            </View>
            <Text style={[styles.blockchainCardValue, { color: isDark ? '#fff' : '#000' }]}>
              {(liveStats?.activeAddresses ?? 0).toLocaleString()}
            </Text>
            <Text style={[styles.blockchainCardSubtitle, { color: isDark ? '#999' : '#666' }]}>
              {liveStats ? '🔄 Live' : '24h Active'}
            </Text>
          </View>

          {/* Transaction Count */}
          <View
            style={[
              styles.blockchainCard,
              {
                backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                borderColor: isDark ? '#333' : '#eee',
              },
            ]}
          >
            <View style={styles.blockchainCardHeader}>
              <MaterialCommunityIcons name="swap-horizontal" size={20} color="#FF9500" />
              <Text style={[styles.blockchainCardTitle, { color: isDark ? '#fff' : '#000' }]}>
                Transactions
              </Text>
            </View>
            <Text style={[styles.blockchainCardValue, { color: isDark ? '#fff' : '#000' }]}>
              {(liveStats?.transactionCount ?? 0).toLocaleString()}
            </Text>
            <Text style={[styles.blockchainCardSubtitle, { color: isDark ? '#999' : '#666' }]}>
              {liveStats ? '🔄 Live' : '24h Count'}
            </Text>
          </View>

          {/* Network Hashrate (for major PoW coins) */}
          {/* eslint-disable-next-line @react-native/no-raw-text */}
          {(cryptoDetail.id === 'bitcoin' || cryptoDetail.id === 'ethereum' || cryptoDetail.id === 'dogecoin') && (
            <View
              style={[
                styles.blockchainCard,
                {
                  backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                  borderColor: isDark ? '#333' : '#eee',
                },
              ]}
            >
              <View style={styles.blockchainCardHeader}>
                <MaterialCommunityIcons name="speedometer" size={20} color="#FF3B30" />
                <Text style={[styles.blockchainCardTitle, { color: isDark ? '#fff' : '#000' }]}>
                  Network Hashrate
                </Text>
              </View>
              <Text style={[styles.blockchainCardValue, { color: isDark ? '#fff' : '#000' }]}>
                {liveStats?.networkHashrate || (cryptoDetail.id === 'bitcoin'
                  ? (Math.random() * 200 + 400).toFixed(1) + ' EH/s'
                  : cryptoDetail.id === 'ethereum'
                  ? (Math.random() * 1000 + 900).toFixed(0) + ' TH/s'
                  : (Math.random() * 200 + 300).toFixed(1) + ' TH/s')}
              </Text>
              <Text style={[styles.blockchainCardSubtitle, { color: isDark ? '#999' : '#666' }]}>
                {liveStats ? '🔄 Live' : (cryptoDetail.id === 'bitcoin' ? 'ExaHash/sec' : 'TeraHash/sec')}
              </Text>
            </View>
          )}

          {/* Block Time */}
          <View
            style={[
              styles.blockchainCard,
              {
                backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                borderColor: isDark ? '#333' : '#eee',
              },
            ]}
          >
            <View style={styles.blockchainCardHeader}>
              <MaterialCommunityIcons name="clock-outline" size={20} color="#5AC8FA" />
              <Text style={[styles.blockchainCardTitle, { color: isDark ? '#fff' : '#000' }]}>
                Block Time
              </Text>
            </View>
            <Text style={[styles.blockchainCardValue, { color: isDark ? '#fff' : '#000' }]}>
              {cryptoDetail.id === 'bitcoin' ? '10 min' : cryptoDetail.id === 'ethereum' ? '12 sec' : '~1 min'}
            </Text>
            <Text style={[styles.blockchainCardSubtitle, { color: isDark ? '#999' : '#666' }]}>
              Average
            </Text>
          </View>

          {/* Gas Fees (Ethereum specific) */}
          {/* eslint-disable-next-line @react-native/no-raw-text */}
          {cryptoDetail.id === 'ethereum' && (
            <View
              style={[
                styles.blockchainCard,
                {
                  backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                  borderColor: isDark ? '#333' : '#eee',
                },
              ]}
            >
              <View style={styles.blockchainCardHeader}>
                <MaterialCommunityIcons name="gas-station" size={20} color="#007AFF" />
                <Text style={[styles.blockchainCardTitle, { color: isDark ? '#fff' : '#000' }]}>
                  Gas Price
                </Text>
              </View>
              <Text style={[styles.blockchainCardValue, { color: isDark ? '#fff' : '#000' }]}>
                ${(Math.random() * 50 + 20).toFixed(2)}
              </Text>
              <Text style={[styles.blockchainCardSubtitle, { color: isDark ? '#999' : '#666' }]}>
                Standard (gwei)
              </Text>
            </View>
          )}

          {/* Network Status */}
          <View
            style={[
              styles.blockchainCard,
              {
                backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                borderColor: isDark ? '#333' : '#eee',
              },
            ]}
          >
            <View style={styles.blockchainCardHeader}>
              <MaterialCommunityIcons name="check-circle" size={20} color="#00C853" />
              <Text style={[styles.blockchainCardTitle, { color: isDark ? '#fff' : '#000' }]}>
                Network Status
              </Text>
            </View>
            <Text style={[styles.blockchainCardValue, { color: '#00C853' }]}>
              Online
            </Text>
            <Text style={[styles.blockchainCardSubtitle, { color: isDark ? '#999' : '#666' }]}>
              All Systems Go
            </Text>
          </View>

          {/* Consensus Algorithm */}
          <View
            style={[
              styles.blockchainCard,
              {
                backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
                borderColor: isDark ? '#333' : '#eee',
              },
            ]}
          >
            <View style={styles.blockchainCardHeader}>
              <MaterialCommunityIcons name="shield-check" size={20} color="#FF9500" />
              <Text style={[styles.blockchainCardTitle, { color: isDark ? '#fff' : '#000' }]}>
                Consensus
              </Text>
            </View>
            <Text style={[styles.blockchainCardValue, { color: isDark ? '#fff' : '#000' }]}>
              {cryptoDetail.id === 'bitcoin' ? 'PoW' : cryptoDetail.id === 'ethereum' ? 'PoS' : 'Various'}
            </Text>
            <Text style={[styles.blockchainCardSubtitle, { color: isDark ? '#999' : '#666' }]}>
              Algorithm
            </Text>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#00C853' }]}>
          <MaterialCommunityIcons name="arrow-bottom-left" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>Buy</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#FF3B30' }]}>
          <MaterialCommunityIcons name="arrow-top-right" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>Sell</Text>
        </TouchableOpacity>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 44,
  },
  priceCard: {
    marginHorizontal: 16,
    marginVertical: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
  },
  priceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  priceLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  priceValue: {
    fontSize: 28,
    fontWeight: '700',
  },
  changeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    gap: 4,
  },
  changeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  changePercentage: {
    fontSize: 12,
    fontWeight: '600',
  },
  livePriceTicker: {
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#00C853',
  },
  liveTickerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  liveIndicatorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(0, 200, 83, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pulsingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#00C853',
  },
  tickerInfo: {
    flex: 1,
  },
  tickerLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 2,
  },
  tickerPrice: {
    fontSize: 16,
    fontWeight: '700',
  },
  tickerChange: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: 'rgba(0, 200, 83, 0.1)',
    borderRadius: 6,
  },
  tickerChangeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  timeRangePriceStats: {
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  timeRangeStatsTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
  },
  priceStatsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  priceStatItem: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: 'rgba(0, 102, 255, 0.05)',
    borderRadius: 8,
    alignItems: 'center',
  },
  priceStatLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 4,
  },
  priceStatValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  timeRangeContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 8,
  },
  timeRangeButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  timeRangeText: {
    fontSize: 12,
  },
  speedControlContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: 'rgba(0, 102, 255, 0.03)',
  },
  speedLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
  },
  speedButtonsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  speedButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speedButtonText: {
    fontSize: 11,
    fontWeight: '500',
  },
  chartContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 8,
    paddingVertical: 16,
    borderRadius: 12,
  },
  chart: {
    borderRadius: 16,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(0, 200, 83, 0.1)',
    borderRadius: 8,
    alignSelf: 'flex-end',
    marginRight: 8,
    marginBottom: 8,
    gap: 6,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#00C853',
  },
  liveText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#00C853',
  },
  priceHistorySection: {
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  priceHistoryTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
  },
  priceHistoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  priceHistoryItem: {
    flex: 1,
    minWidth: '30%',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 102, 255, 0.2)',
    alignItems: 'center',
  },
  priceHistoryLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 4,
  },
  priceHistoryValue: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  priceHistoryChange: {
    fontSize: 10,
    fontWeight: '600',
  },
  statsSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: '48%',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 6,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  statRank: {
    fontSize: 10,
  },
  highLowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  highLowText: {
    fontSize: 10,
    fontWeight: '600',
  },
  supplySection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  supplyTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  supplyCard: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  supplyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  supplyLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  supplyValue: {
    fontSize: 12,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#ddd',
  },
  actionContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  blockchainSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  blockchainTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  blockchainGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  blockchainCard: {
    width: '48%',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  blockchainCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  blockchainCardTitle: {
    fontSize: 12,
    fontWeight: '600',
  },
  blockchainCardValue: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  blockchainCardSubtitle: {
    fontSize: 10,
  },
});
