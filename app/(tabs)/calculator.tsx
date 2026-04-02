import { useColorScheme } from '@/hooks/use-color-scheme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

type CalculatorMode = 'profit' | 'margin' | 'liquidation';

export default function CalculatorScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [mode, setMode] = useState<CalculatorMode>('profit');
  
  // Profit/Loss
  const [entryPrice, setEntryPrice] = useState('');
  const [exitPrice, setExitPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  
  // Margin
  const [leverage, setLeverage] = useState('1');
  const [positionSize, setPositionSize] = useState('');
  const [requiredMargin, setRequiredMargin] = useState('');
  
  // Liquidation
  const [liquidationPrice, setLiquidationPrice] = useState('');
  
  const [result, setResult] = useState<number | null>(null);

  const calculateProfit = () => {
    const entry = parseFloat(entryPrice);
    const exit = parseFloat(exitPrice);
    const qty = parseFloat(quantity);

    if (!entry || !exit || !qty) {
      alert('Please fill all fields');
      return;
    }

    const profitLoss = (exit - entry) * qty;
    const profitLossPercent = ((exit - entry) / entry) * 100;
    setResult(profitLoss);
  };

  const calculateMargin = () => {
    const position = parseFloat(positionSize);
    const lev = parseFloat(leverage);

    if (!position || !lev) {
      alert('Please fill all fields');
      return;
    }

    const margin = position / lev;
    setResult(margin);
  };

  const calculateLiquidation = () => {
    const entry = parseFloat(entryPrice);
    const lev = parseFloat(leverage);

    if (!entry || !lev) {
      alert('Please fill all fields');
      return;
    }

    // Simplified liquidation formula
    const liquidation = entry - (entry / lev);
    setResult(liquidation);
  };

  const handleCalculate = () => {
    if (mode === 'profit') calculateProfit();
    if (mode === 'margin') calculateMargin();
    if (mode === 'liquidation') calculateLiquidation();
  };

  const renderProfitMode = () => (
    <View style={styles.modeContainer}>
      <Text style={[styles.modeLabel, { color: isDark ? '#fff' : '#000' }]}>
        Profit/Loss Calculator
      </Text>
      
      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: isDark ? '#999' : '#666' }]}>
          Entry Price ($)
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              color: isDark ? '#fff' : '#000',
              borderColor: '#0066FF',
              backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
            },
          ]}
          placeholder="e.g., 35000"
          placeholderTextColor={isDark ? '#666' : '#999'}
          keyboardType="decimal-pad"
          value={entryPrice}
          onChangeText={setEntryPrice}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: isDark ? '#999' : '#666' }]}>
          Exit Price ($)
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              color: isDark ? '#fff' : '#000',
              borderColor: '#0066FF',
              backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
            },
          ]}
          placeholder="e.g., 40000"
          placeholderTextColor={isDark ? '#666' : '#999'}
          keyboardType="decimal-pad"
          value={exitPrice}
          onChangeText={setExitPrice}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: isDark ? '#999' : '#666' }]}>
          Quantity
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              color: isDark ? '#fff' : '#000',
              borderColor: '#0066FF',
              backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
            },
          ]}
          placeholder="e.g., 0.5"
          placeholderTextColor={isDark ? '#666' : '#999'}
          keyboardType="decimal-pad"
          value={quantity}
          onChangeText={setQuantity}
        />
      </View>

      {result !== null && (
        <View
          style={[
            styles.resultCard,
            {
              backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
              borderColor: result >= 0 ? '#00C853' : '#FF3B30',
            },
          ]}
        >
          <View style={styles.resultHeader}>
            <MaterialCommunityIcons
              name={result >= 0 ? 'trending-up' : 'trending-down'}
              size={24}
              color={result >= 0 ? '#00C853' : '#FF3B30'}
            />
            <Text style={[styles.resultLabel, { color: isDark ? '#999' : '#666' }]}>
              Profit/Loss
            </Text>
          </View>
          <Text
            style={[
              styles.resultValue,
              { color: result >= 0 ? '#00C853' : '#FF3B30' },
            ]}
          >
            ${Math.abs(result).toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Text>
          <Text style={[styles.resultPercent, { color: isDark ? '#999' : '#666' }]}>
            {result >= 0 ? '+' : ''}
            {(((parseFloat(exitPrice) - parseFloat(entryPrice)) / parseFloat(entryPrice)) * 100).toFixed(2)}%
          </Text>
        </View>
      )}
    </View>
  );

  const renderMarginMode = () => (
    <View style={styles.modeContainer}>
      <Text style={[styles.modeLabel, { color: isDark ? '#fff' : '#000' }]}>
        Margin Calculator
      </Text>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: isDark ? '#999' : '#666' }]}>
          Position Size ($)
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              color: isDark ? '#fff' : '#000',
              borderColor: '#0066FF',
              backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
            },
          ]}
          placeholder="e.g., 10000"
          placeholderTextColor={isDark ? '#666' : '#999'}
          keyboardType="decimal-pad"
          value={positionSize}
          onChangeText={setPositionSize}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: isDark ? '#999' : '#666' }]}>
          Leverage (x)
        </Text>
        <View style={styles.leverageContainer}>
          {[1, 2, 5, 10, 20, 50].map((lev) => (
            <TouchableOpacity
              key={lev}
              onPress={() => setLeverage(String(lev))}
              style={[
                styles.leverageButton,
                {
                  backgroundColor:
                    leverage === String(lev)
                      ? '#0066FF'
                      : isDark
                      ? '#1a1a1a'
                      : '#f5f5f5',
                  borderColor: leverage === String(lev) ? '#0066FF' : '#333',
                },
              ]}
            >
              <Text
                style={[
                  styles.leverageButtonText,
                  {
                    color:
                      leverage === String(lev)
                        ? '#fff'
                        : isDark
                        ? '#fff'
                        : '#000',
                  },
                ]}
              >
                {lev}x
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {result !== null && (
        <View
          style={[
            styles.resultCard,
            { backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5' },
          ]}
        >
          <View style={styles.resultHeader}>
            <MaterialCommunityIcons
              name="wallet"
              size={24}
              color="#0066FF"
            />
            <Text style={[styles.resultLabel, { color: isDark ? '#999' : '#666' }]}>
              Required Margin
            </Text>
          </View>
          <Text style={[styles.resultValue, { color: '#0066FF' }]}>
            ${result.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Text>
          <Text style={[styles.resultPercent, { color: isDark ? '#999' : '#666' }]}>
            {((result / parseFloat(positionSize)) * 100).toFixed(2)}% of position size
          </Text>
        </View>
      )}
    </View>
  );

  const renderLiquidationMode = () => (
    <View style={styles.modeContainer}>
      <Text style={[styles.modeLabel, { color: isDark ? '#fff' : '#000' }]}>
        Liquidation Price Calculator
      </Text>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: isDark ? '#999' : '#666' }]}>
          Entry Price ($)
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              color: isDark ? '#fff' : '#000',
              borderColor: '#0066FF',
              backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
            },
          ]}
          placeholder="e.g., 50000"
          placeholderTextColor={isDark ? '#666' : '#999'}
          keyboardType="decimal-pad"
          value={entryPrice}
          onChangeText={setEntryPrice}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: isDark ? '#999' : '#666' }]}>
          Leverage (x)
        </Text>
        <View style={styles.leverageContainer}>
          {[1, 2, 5, 10, 20, 50].map((lev) => (
            <TouchableOpacity
              key={lev}
              onPress={() => setLeverage(String(lev))}
              style={[
                styles.leverageButton,
                {
                  backgroundColor:
                    leverage === String(lev)
                      ? '#0066FF'
                      : isDark
                      ? '#1a1a1a'
                      : '#f5f5f5',
                  borderColor: leverage === String(lev) ? '#0066FF' : '#333',
                },
              ]}
            >
              <Text
                style={[
                  styles.leverageButtonText,
                  {
                    color:
                      leverage === String(lev)
                        ? '#fff'
                        : isDark
                        ? '#fff'
                        : '#000',
                  },
                ]}
              >
                {lev}x
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {result !== null && (
        <View
          style={[
            styles.resultCard,
            {
              backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5',
              borderColor: '#FF3B30',
            },
          ]}
        >
          <View style={styles.resultHeader}>
            <MaterialCommunityIcons
              name="alert-circle"
              size={24}
              color="#FF3B30"
            />
            <Text style={[styles.resultLabel, { color: isDark ? '#999' : '#666' }]}>
              Liquidation Price
            </Text>
          </View>
          <Text style={[styles.resultValue, { color: '#FF3B30' }]}>
            ${result.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Text>
          <Text style={[styles.resultPercent, { color: isDark ? '#999' : '#666' }]}>
            {(((parseFloat(entryPrice) - result) / parseFloat(entryPrice)) * 100).toFixed(2)}% below entry
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDark ? '#0a0a0a' : '#fff' }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9' }]}>
        <Text style={[styles.title, { color: isDark ? '#fff' : '#000' }]}>
          Crypto Calculator
        </Text>
        <Text style={[styles.subtitle, { color: isDark ? '#999' : '#666' }]}>
          Calculate profits, margins, and liquidation prices
        </Text>
      </View>

      {/* Mode Selector */}
      <View style={styles.modeSelector}>
        {(['profit', 'margin', 'liquidation'] as CalculatorMode[]).map((m) => (
          <TouchableOpacity
            key={m}
            onPress={() => {
              setMode(m);
              setResult(null);
            }}
            style={[
              styles.modeButton,
              {
                backgroundColor: mode === m ? '#0066FF' : isDark ? '#1a1a1a' : '#f5f5f5',
                borderColor: mode === m ? '#0066FF' : '#333',
              },
            ]}
          >
            <Text
              style={[
                styles.modeButtonText,
                { color: mode === m ? '#fff' : isDark ? '#fff' : '#000' },
              ]}
            >
              {m === 'profit' && 'P/L'}
              {m === 'margin' && 'Margin'}
              {m === 'liquidation' && 'Liquidation'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Mode Content */}
      <View style={styles.content}>
        {mode === 'profit' && renderProfitMode()}
        {mode === 'margin' && renderMarginMode()}
        {mode === 'liquidation' && renderLiquidationMode()}

        {/* Calculate Button */}
        <TouchableOpacity
          onPress={handleCalculate}
          style={[styles.calculateButton, { marginTop: 20 }]}
        >
          <MaterialCommunityIcons name="calculator" size={18} color="#fff" />
          <Text style={styles.calculateButtonText}>Calculate</Text>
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
  modeSelector: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  modeButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  modeContainer: {
    marginBottom: 20,
  },
  modeLabel: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  leverageContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  leverageButton: {
    flex: 1,
    minWidth: '30%',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  leverageButtonText: {
    fontWeight: '600',
    fontSize: 12,
  },
  resultCard: {
    marginTop: 20,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderWidth: 2,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  resultLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  resultValue: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  resultPercent: {
    fontSize: 12,
  },
  calculateButton: {
    flexDirection: 'row',
    backgroundColor: '#0066FF',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  calculateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
