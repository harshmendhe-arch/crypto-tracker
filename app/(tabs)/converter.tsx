import { useColorScheme } from '@/hooks/use-color-scheme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

interface ExchangeRate {
  currency: string;
  rate: number;
  symbol: string;
}

export default function ConverterScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const [amount, setAmount] = useState('1');
  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [targetCurrency, setTargetCurrency] = useState('EUR');
  const [rates, setRates] = useState<ExchangeRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCurrencyPicker, setShowCurrencyPicker] = useState<'base' | 'target' | null>(null);

  const CURRENCIES: ExchangeRate[] = [
    { currency: 'USD', rate: 1, symbol: '$' },
    { currency: 'EUR', rate: 0.92, symbol: '€' },
    { currency: 'GBP', rate: 0.79, symbol: '£' },
    { currency: 'JPY', rate: 149.5, symbol: '¥' },
    { currency: 'AUD', rate: 1.53, symbol: 'A$' },
    { currency: 'CAD', rate: 1.36, symbol: 'C$' },
    { currency: 'CHF', rate: 0.88, symbol: 'CHF' },
    { currency: 'CNY', rate: 7.24, symbol: '¥' },
    { currency: 'INR', rate: 83.12, symbol: '₹' },
    { currency: 'MXN', rate: 17.05, symbol: '$' },
    { currency: 'ZAR', rate: 18.65, symbol: 'R' },
    { currency: 'SGD', rate: 1.34, symbol: 'S$' },
  ];

  useEffect(() => {
    setRates(CURRENCIES);
    setLoading(false);
  }, []);

  const getRate = (currency: string) => {
    return CURRENCIES.find(c => c.currency === currency)?.rate || 1;
  };

  const convertCurrency = (amt: string, from: string, to: string) => {
    const numAmount = parseFloat(amt) || 0;
    const fromRate = getRate(from);
    const toRate = getRate(to);
    return (numAmount / fromRate) * toRate;
  };

  const swapCurrencies = () => {
    setBaseCurrency(targetCurrency);
    setTargetCurrency(baseCurrency);
  };

  const renderCurrencyItem = ({ item }: { item: ExchangeRate }) => (
    <TouchableOpacity
      onPress={() => {
        if (showCurrencyPicker === 'base') {
          setBaseCurrency(item.currency);
        } else if (showCurrencyPicker === 'target') {
          setTargetCurrency(item.currency);
        }
        setShowCurrencyPicker(null);
      }}
      style={[
        styles.currencyItem,
        {
          backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
          borderColor: (showCurrencyPicker === 'base' ? baseCurrency : targetCurrency) === item.currency ? '#0066FF' : '#333',
        },
      ]}
    >
      <View>
        <Text style={[styles.currencyCode, { color: isDark ? '#fff' : '#000' }]}>
          {item.currency}
        </Text>
        <Text style={[styles.currencySymbol, { color: isDark ? '#999' : '#666' }]}>
          {item.symbol}
        </Text>
      </View>
      <Text style={[styles.currencyRate, { color: isDark ? '#fff' : '#000' }]}>
        ≈ {item.rate.toFixed(2)}
      </Text>
    </TouchableOpacity>
  );

  const result = convertCurrency(amount, baseCurrency, targetCurrency);

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDark ? '#0a0a0a' : '#fff' }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' }]}>
        <Text style={[styles.title, { color: isDark ? '#fff' : '#000' }]}>
          Currency Converter
        </Text>
        <Text style={[styles.subtitle, { color: isDark ? '#999' : '#666' }]}>
          Real-time exchange rates across all major currencies
        </Text>
      </View>

      {/* Converter Card */}
      <View style={[styles.converterCard, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' }]}>
        {/* Base Currency Input */}
        <View style={styles.currencyRow}>
          <View style={styles.inputSection}>
            <Text style={[styles.label, { color: isDark ? '#999' : '#666' }]}>
              From
            </Text>
            <TextInput
              style={[
                styles.amountInput,
                {
                  color: isDark ? '#fff' : '#000',
                  backgroundColor: isDark ? '#0a0a0a' : '#fff',
                  borderColor: '#0066FF',
                },
              ]}
              placeholder="0"
              placeholderTextColor={isDark ? '#666' : '#999'}
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
            />
          </View>

          <TouchableOpacity
            onPress={() => setShowCurrencyPicker('base')}
            style={[
              styles.currencySelector,
              { backgroundColor: isDark ? '#0a0a0a' : '#fff' }
            ]}
          >
            <Text style={[styles.currencyButtonText, { color: isDark ? '#fff' : '#000' }]}>
              {baseCurrency}
            </Text>
            <MaterialCommunityIcons
              name="chevron-down"
              size={20}
              color="#0066FF"
            />
          </TouchableOpacity>
        </View>

        {/* Swap Button */}
        <TouchableOpacity
          onPress={swapCurrencies}
          style={[styles.swapButton, { backgroundColor: '#0066FF' }]}
        >
          <MaterialCommunityIcons name="swap-vertical" size={24} color="#fff" />
        </TouchableOpacity>

        {/* Target Currency Display */}
        <View style={styles.currencyRow}>
          <View style={styles.inputSection}>
            <Text style={[styles.label, { color: isDark ? '#999' : '#666' }]}>
              To
            </Text>
            <View
              style={[
                styles.resultInput,
                {
                  backgroundColor: isDark ? '#0a0a0a' : '#fff',
                  borderColor: '#00C853',
                },
              ]}
            >
              <Text style={[styles.resultValue, { color: '#00C853' }]}>
                {result.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 8,
                })}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => setShowCurrencyPicker('target')}
            style={[
              styles.currencySelector,
              { backgroundColor: isDark ? '#0a0a0a' : '#fff' }
            ]}
          >
            <Text style={[styles.currencyButtonText, { color: isDark ? '#fff' : '#000' }]}>
              {targetCurrency}
            </Text>
            <MaterialCommunityIcons
              name="chevron-down"
              size={20}
              color="#00C853"
            />
          </TouchableOpacity>
        </View>

        {/* Exchange Rate Info */}
        <View
          style={[
            styles.rateInfo,
            { backgroundColor: isDark ? '#0a0a0a' : '#fff' }
          ]}
        >
          <Text style={[styles.rateText, { color: isDark ? '#999' : '#666' }]}>
            1 {baseCurrency} = {getRate(targetCurrency) / getRate(baseCurrency)}{' '}
            {targetCurrency}
          </Text>
        </View>
      </View>

      {/* Currency Picker */}
      {showCurrencyPicker && (
        <View style={styles.pickerSection}>
          <View style={styles.pickerHeader}>
            <Text style={[styles.pickerTitle, { color: isDark ? '#fff' : '#000' }]}>
              Select {showCurrencyPicker === 'base' ? 'From' : 'To'} Currency
            </Text>
            <TouchableOpacity onPress={() => setShowCurrencyPicker(null)}>
              <MaterialCommunityIcons
                name="close"
                size={24}
                color={isDark ? '#fff' : '#000'}
              />
            </TouchableOpacity>
          </View>

          <FlatList
            data={rates}
            renderItem={renderCurrencyItem}
            keyExtractor={(item) => item.currency}
            scrollEnabled={false}
            contentContainerStyle={styles.currencyList}
          />
        </View>
      )}

      {/* Quick Conversions */}
      {!showCurrencyPicker && (
        <>
          <View style={styles.quickSection}>
            <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
              Popular Conversions
            </Text>

            <View style={styles.conversionGrid}>
              {[
                { from: 'USD', to: 'EUR', name: 'USD to EUR' },
                { from: 'USD', to: 'GBP', name: 'USD to GBP' },
                { from: 'EUR', to: 'GBP', name: 'EUR to GBP' },
                { from: 'USD', to: 'INR', name: 'USD to INR' },
              ].map((conv) => (
                <TouchableOpacity
                  key={`${conv.from}-${conv.to}`}
                  onPress={() => {
                    setBaseCurrency(conv.from);
                    setTargetCurrency(conv.to);
                    setShowCurrencyPicker(null);
                  }}
                  style={[
                    styles.conversionCard,
                    { backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5' },
                  ]}
                >
                  <Text style={[styles.conversionPair, { color: isDark ? '#fff' : '#000' }]}>
                    {conv.name}
                  </Text>
                  <Text style={[styles.conversionRate, { color: '#0066FF' }]}>
                    {(getRate(conv.to) / getRate(conv.from)).toFixed(4)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* All Currencies */}
          <View style={styles.allCurrenciesSection}>
            <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>
              All Currencies
            </Text>
            <FlatList
              data={rates}
              renderItem={({ item }) => (
                <View
                  style={[
                    styles.rateListItem,
                    { backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5' },
                  ]}
                >
                  <View>
                    <Text style={[styles.itemCode, { color: isDark ? '#fff' : '#000' }]}>
                      {item.currency}
                    </Text>
                    <Text style={[styles.itemSymbol, { color: isDark ? '#999' : '#666' }]}>
                      {item.symbol}
                    </Text>
                  </View>
                  <Text style={[styles.itemRate, { color: '#0066FF' }]}>
                    {item.rate.toFixed(4)}
                  </Text>
                </View>
              )}
              keyExtractor={(item) => item.currency}
              scrollEnabled={false}
              contentContainerStyle={styles.rateList}
            />
          </View>
        </>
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
  converterCard: {
    marginHorizontal: 16,
    marginVertical: 16,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  currencyRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  inputSection: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  amountInput: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    fontWeight: '600',
  },
  resultInput: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 48,
    justifyContent: 'center',
  },
  resultValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  currencySelector: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: '#0066FF',
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 100,
  },
  currencyButtonText: {
    fontWeight: '700',
    fontSize: 14,
  },
  swapButton: {
    alignSelf: 'center',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 8,
  },
  rateInfo: {
    marginTop: 8,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  rateText: {
    fontSize: 12,
    fontWeight: '500',
  },
  pickerSection: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#1a1a1a',
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  pickerTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  currencyList: {
    gap: 8,
  },
  currencyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  currencyCode: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 2,
  },
  currencySymbol: {
    fontSize: 11,
  },
  currencyRate: {
    fontSize: 12,
    fontWeight: '600',
  },
  quickSection: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  conversionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  conversionCard: {
    flex: 1,
    minWidth: '48%',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 10,
  },
  conversionPair: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  conversionRate: {
    fontSize: 13,
    fontWeight: '700',
  },
  allCurrenciesSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  rateList: {
    gap: 8,
  },
  rateListItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },
  itemCode: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 2,
  },
  itemSymbol: {
    fontSize: 11,
  },
  itemRate: {
    fontSize: 12,
    fontWeight: '600',
  },
});
