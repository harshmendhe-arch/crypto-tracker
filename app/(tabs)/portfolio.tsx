import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import axios from 'axios';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface PortfolioItem {
  id: string;
  symbol: string;
  name: string;
  quantity: number;
  buyPrice: number;
  currentPrice: number;
  image: string;
}

interface Transaction {
  id: string;
  type: 'buy' | 'sell' | 'deposit' | 'withdraw';
  amount: number;
  crypto?: string;
  date: string;
  status: 'completed' | 'pending';
}

export default function PortfolioScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'holdings' | 'transactions'>('holdings');

  useEffect(() => {
    fetchPortfolioData();
  }, []);

  const fetchPortfolioData = async () => {
    try {
      // Fetch sample portfolio data
      const response = await axios.get(
        'https://api.coingecko.com/api/v3/coins/markets',
        {
          params: {
            vs_currency: 'usd',
            order: 'market_cap_desc',
            per_page: 5,
            page: 1,
          },
        }
      );

      // Mock portfolio with sample holdings
      const mockPortfolio: PortfolioItem[] = response.data.map((crypto: any, index: number) => ({
        id: crypto.id,
        symbol: crypto.symbol,
        name: crypto.name,
        quantity: Math.random() * 10 + 0.1,
        buyPrice: crypto.current_price * (0.8 + Math.random() * 0.4),
        currentPrice: crypto.current_price,
        image: crypto.image,
      }));

      setPortfolio(mockPortfolio);

      // Mock transactions
      const mockTransactions: Transaction[] = [
        {
          id: '1',
          type: 'buy',
          amount: 500,
          crypto: 'BTC',
          date: '2024-11-06',
          status: 'completed',
        },
        {
          id: '2',
          type: 'deposit',
          amount: 1000,
          date: '2024-11-05',
          status: 'completed',
        },
        {
          id: '3',
          type: 'buy',
          amount: 250,
          crypto: 'ETH',
          date: '2024-11-04',
          status: 'completed',
        },
        {
          id: '4',
          type: 'sell',
          amount: 150,
          crypto: 'ADA',
          date: '2024-11-03',
          status: 'completed',
        },
        {
          id: '5',
          type: 'withdraw',
          amount: 200,
          date: '2024-11-02',
          status: 'pending',
        },
      ];

      setTransactions(mockTransactions);
    } catch (error) {
      console.error('Error fetching portfolio:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalValue = () => {
    return portfolio.reduce((sum, item) => sum + item.quantity * item.currentPrice, 0);
  };

  const calculateTotalInvested = () => {
    return portfolio.reduce((sum, item) => sum + item.quantity * item.buyPrice, 0);
  };

  const calculatePnL = () => {
    return calculateTotalValue() - calculateTotalInvested();
  };

  const calculatePnLPercentage = () => {
    const invested = calculateTotalInvested();
    if (invested === 0) return 0;
    return ((calculatePnL() / invested) * 100).toFixed(2);
  };

  const renderHolding = ({ item }: { item: PortfolioItem }) => {
    const currentValue = item.quantity * item.currentPrice;
    const investedValue = item.quantity * item.buyPrice;
    const pnl = currentValue - investedValue;
    const pnlPercentage = ((pnl / investedValue) * 100).toFixed(2);
    const isPositive = pnl >= 0;

    return (
      <TouchableOpacity
        style={[
          styles.holdingCard,
          {
            backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
            borderColor: isDark ? '#333' : '#eee',
          },
        ]}
      >
        <View style={styles.holdingLeft}>
          <Image source={{ uri: item.image }} style={styles.holdingIcon} />
          <View style={styles.holdingInfo}>
            <Text style={[styles.holdingName, { color: isDark ? '#fff' : '#000' }]}>
              {item.name}
            </Text>
            <Text style={[styles.holdingQuantity, { color: isDark ? '#999' : '#666' }]}>
              {item.quantity.toFixed(8)} {item.symbol.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.holdingRight}>
          <Text style={[styles.holdingValue, { color: isDark ? '#fff' : '#000' }]}>
            ${currentValue.toFixed(2)}
          </Text>
          <View
            style={[
              styles.pnlBadge,
              { backgroundColor: isPositive ? '#00C85320' : '#FF3B3020' },
            ]}
          >
            <MaterialCommunityIcons
              name={isPositive ? 'trending-up' : 'trending-down'}
              size={12}
              color={isPositive ? '#00C853' : '#FF3B30'}
            />
            <Text style={[styles.pnlText, { color: isPositive ? '#00C853' : '#FF3B30' }]}>
              {isPositive ? '+' : ''}{pnlPercentage}%
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderTransaction = ({ item }: { item: Transaction }) => {
    const getIcon = () => {
      switch (item.type) {
        case 'buy':
          return 'arrow-bottom-left';
        case 'sell':
          return 'arrow-top-right';
        case 'deposit':
          return 'arrow-down';
        case 'withdraw':
          return 'arrow-up';
        default:
          return 'swap-horizontal';
      }
    };

    const getColor = () => {
      switch (item.type) {
        case 'buy':
          return '#0066FF';
        case 'sell':
          return '#FF3B30';
        case 'deposit':
          return '#00C853';
        case 'withdraw':
          return '#FF9500';
        default:
          return '#666';
      }
    };

    return (
      <View
        style={[
          styles.transactionItem,
          {
            backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
            borderColor: isDark ? '#333' : '#eee',
          },
        ]}
      >
        <View style={[styles.transactionIcon, { backgroundColor: getColor() + '20' }]}>
          <MaterialCommunityIcons name={getIcon()} size={20} color={getColor()} />
        </View>

        <View style={styles.transactionInfo}>
          <Text style={[styles.transactionType, { color: isDark ? '#fff' : '#000' }]}>
            {item.type.charAt(0).toUpperCase() + item.type.slice(1)} {item.crypto ? item.crypto : ''}
          </Text>
          <Text style={[styles.transactionDate, { color: isDark ? '#999' : '#666' }]}>
            {item.date}
          </Text>
        </View>

        <View style={styles.transactionRight}>
          <Text style={[styles.transactionAmount, { color: isDark ? '#fff' : '#000' }]}>
            ${item.amount.toFixed(2)}
          </Text>
          <Text
            style={[
              styles.transactionStatus,
              {
                color: item.status === 'completed' ? '#00C853' : '#FF9500',
              },
            ]}
          >
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: isDark ? '#0a0a0a' : '#fff' }]}>
        <ActivityIndicator size="large" color="#0066FF" />
      </View>
    );
  }

  const totalValue = calculateTotalValue();
  const pnl = calculatePnL();
  const pnlPercentage = calculatePnLPercentage();
  const isPositive = pnl >= 0;

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDark ? '#0a0a0a' : '#fff' }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' }]}>
        <Text style={[styles.headerTitle, { color: isDark ? '#fff' : '#000' }]}>
          Portfolio
        </Text>
      </View>

      {/* Portfolio Summary Card */}
      <View style={[styles.summaryCard, { backgroundColor: isDark ? '#1a1a1a' : '#f0f0f0' }]}>
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: isDark ? '#999' : '#666' }]}>
            Total Balance
          </Text>
          <Text style={[styles.summaryValue, { color: isDark ? '#fff' : '#000' }]}>
            ${totalValue.toFixed(2)}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: isDark ? '#999' : '#666' }]}>
            Total Invested
          </Text>
          <Text style={[styles.summaryValue, { color: isDark ? '#fff' : '#000' }]}>
            ${calculateTotalInvested().toFixed(2)}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: isDark ? '#999' : '#666' }]}>
            Profit/Loss
          </Text>
          <View style={styles.pnlContainer}>
            <MaterialCommunityIcons
              name={isPositive ? 'trending-up' : 'trending-down'}
              size={16}
              color={isPositive ? '#00C853' : '#FF3B30'}
            />
            <Text style={[styles.summaryValue, { color: isPositive ? '#00C853' : '#FF3B30' }]}>
              {isPositive ? '+' : ''}${pnl.toFixed(2)} ({pnlPercentage}%)
            </Text>
          </View>
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          onPress={() => setActiveTab('holdings')}
          style={[
            styles.tab,
            {
              borderBottomColor: activeTab === 'holdings' ? '#0066FF' : 'transparent',
            },
          ]}
        >
          <Text
            style={[
              styles.tabText,
              {
                color: activeTab === 'holdings' ? '#0066FF' : isDark ? '#999' : '#666',
                fontWeight: activeTab === 'holdings' ? '700' : '500',
              },
            ]}
          >
            Holdings
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('transactions')}
          style={[
            styles.tab,
            {
              borderBottomColor: activeTab === 'transactions' ? '#0066FF' : 'transparent',
            },
          ]}
        >
          <Text
            style={[
              styles.tabText,
              {
                color: activeTab === 'transactions' ? '#0066FF' : isDark ? '#999' : '#666',
                fontWeight: activeTab === 'transactions' ? '700' : '500',
              },
            ]}
          >
            Transactions
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {activeTab === 'holdings' ? (
        <View style={styles.content}>
          {portfolio.length > 0 ? (
            <FlatList
              data={portfolio}
              renderItem={renderHolding}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              contentContainerStyle={styles.listContent}
            />
          ) : (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="wallet-outline" size={48} color="#999" />
              <Text style={[styles.emptyText, { color: isDark ? '#999' : '#666' }]}>
                No holdings yet
              </Text>
            </View>
          )}
        </View>
      ) : (
        <View style={styles.content}>
          {transactions.length > 0 ? (
            <FlatList
              data={transactions}
              renderItem={renderTransaction}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              contentContainerStyle={styles.listContent}
            />
          ) : (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="history" size={48} color="#999" />
              <Text style={[styles.emptyText, { color: isDark ? '#999' : '#666' }]}>
                No transactions yet
              </Text>
            </View>
          )}
        </View>
      )}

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
  summaryCard: {
    marginHorizontal: 16,
    marginVertical: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 8,
  },
  pnlContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginHorizontal: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    borderBottomWidth: 2,
  },
  tabText: {
    fontSize: 14,
    textAlign: 'center',
  },
  content: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  listContent: {
    gap: 12,
  },
  holdingCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  holdingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  holdingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  holdingInfo: {
    flex: 1,
  },
  holdingName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  holdingQuantity: {
    fontSize: 12,
  },
  holdingRight: {
    alignItems: 'flex-end',
  },
  holdingValue: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  pnlBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  pnlText: {
    fontSize: 12,
    fontWeight: '600',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionType: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 12,
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  transactionStatus: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    marginTop: 12,
  },
});
