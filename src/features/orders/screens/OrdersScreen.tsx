import { Ionicons } from "@expo/vector-icons";
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNotifications } from "../../../features/notifications/hooks/useNotifications";
import { colors } from "../../../theme/colors";
import EmptyState from "../components/EmptyState";
import OrderCard from "../components/OrderCard";
import OrderTabs from "../components/OrderTabs";
import { ordersService } from "../services/orders.service";
import { Order } from "../types/order.types";

const OrdersScreen = () => {
  const [available, setAvailable] = useState(true);
  const [activeTab, setActiveTab] = useState("New");
  const [showEarnings, setShowEarnings] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { unreadCount } = useNotifications();

  // Load orders from API - fetch each status separately
  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch orders for each status in parallel
      const [pendingOrders, confirmedOrders, inTransitOrders, deliveredOrders] = await Promise.all([
        ordersService.getOrdersByStatus('pending'),
        ordersService.getOrdersByStatus('confirmed'),
        ordersService.getOrdersByStatus('in_transit'),
        ordersService.getOrdersByStatus('delivered'),
      ]);
      
      // Combine all orders
      const allOrders = [...pendingOrders, ...confirmedOrders, ...inTransitOrders, ...deliveredOrders];
      console.log('📦 Orders loaded:', allOrders.length);
      console.log('  - Pending:', pendingOrders.length);
      console.log('  - Confirmed:', confirmedOrders.length);
      console.log('  - In Transit:', inTransitOrders.length);
      console.log('  - Delivered:', deliveredOrders.length);
      
      setOrders(allOrders);
    } catch (error) {
      console.error('Failed to load orders:', error);
      Alert.alert('Error', 'Failed to load orders. Pull down to refresh.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Pull to refresh
  const onRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  // Accept order (New → Accepted)
  const handleAcceptOrder = async (orderId: string) => {
    try {
      await ordersService.acceptOrder(orderId);
      Alert.alert('Success', 'Order accepted successfully');
      loadOrders(); // Refresh the list
    } catch (error) {
      Alert.alert('Error', 'Failed to accept order');
    }
  };

  // Complete order (Delivering → Completed)
  const handleCompleteOrder = async (orderId: string) => {
    try {
      await ordersService.completeOrder(orderId);
      Alert.alert('Success', 'Order marked as completed');
      loadOrders(); // Refresh the list
    } catch (error) {
      Alert.alert('Error', 'Failed to complete order');
    }
  };

  // Filter orders based on active tab
  const getOrdersForTab = () => {
    switch(activeTab) {
      case "New":
        return orders.filter(o => o.status === "pending");
      case "Accepted":
        return orders.filter(o => o.status === "confirmed" || o.status === "assigned");
      case "Delivering":
        return orders.filter(o => o.status === "in_transit");
      case "Completed":
        return orders.filter(o => o.status === "delivered");
      default:
        return [];
    }
  };

  const filteredOrders = getOrdersForTab();
  const completedOrdersCount = orders.filter(o => o.status === "delivered").length;
  
  // Calculate today's earnings
  const todaysEarnings = orders
    .filter(o => {
      if (o.status !== "delivered") return false;
      const today = new Date().toDateString();
      const orderDate = new Date(o.createdAt).toDateString();
      return orderDate === today;
    })
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  // Determine if we should show accept button for this order (only for New orders)
  const shouldShowAccept = (order: Order) => {
    return order.status === "pending";
  };

  // Determine if we should show complete button for this order (only for Delivering orders)
  const shouldShowComplete = (order: Order) => {
    return order.status === "in_transit";
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerSection}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Orders</Text>
            <Text style={styles.subtitle}>Ibrahim Gas Vendor</Text>
          </View>
          <TouchableOpacity
            style={styles.bell}
            onPress={() => router.push('/(tabs)/notifications')}
            activeOpacity={0.7}
          >
            <Ionicons name="notifications-outline" size={22} color={colors.textDark} />
            {unreadCount > 0 && (
              <View style={styles.dot}>
                {unreadCount > 9 && (
                  <Text style={styles.dotText}>
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </Text>
                )}
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.availability}>
          <Text style={styles.availabilityText}>Vendor Availability</Text>
          <Switch
            value={available}
            onValueChange={setAvailable}
            trackColor={{ false: '#d1d5db', true: '#22c55e' }}
            thumbColor="#ffffff"
          />
        </View>

        <View style={styles.stats}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Orders completed</Text>
            <Text style={styles.statValue}>{completedOrdersCount}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.earningsRow}>
              <Text style={styles.statLabel}>Today's Earnings</Text>
              <TouchableOpacity onPress={() => setShowEarnings(!showEarnings)}>
                <Ionicons
                  name={showEarnings ? "eye-off-outline" : "eye-outline"}
                  size={18}
                  color={colors.textGray}
                />
              </TouchableOpacity>
            </View>
            <Text style={styles.statValue}>
              {showEarnings ? `₦ ${todaysEarnings.toLocaleString()}` : "******"}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.graySection}>
        <OrderTabs 
          active={activeTab} 
          onChange={setActiveTab} 
          newCount={orders.filter(o => o.status === "pending").length}
        />

        <ScrollView 
          style={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContentContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {loading ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={{ marginTop: 10 }}>Loading orders...</Text>
            </View>
          ) : filteredOrders.length === 0 ? (
            <EmptyState tabName={activeTab} />
          ) : (
            filteredOrders.map((order) => (
              <OrderCard 
                key={order.id} 
                order={order}
                onAccept={shouldShowAccept(order) ? handleAcceptOrder : undefined}
                onComplete={shouldShowComplete(order) ? handleCompleteOrder : undefined}
              />
            ))
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.muted,
  },
  headerSection: {
    backgroundColor: colors.white,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    paddingBottom: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 10,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.textDark,
  },
  subtitle: {
    color: colors.textGray,
    marginTop: 4,
    fontSize: 16,
  },
  bell: {
    backgroundColor: colors.white,
    borderRadius: 30,
    padding: 10,
    elevation: 2,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    position: 'relative',
  },
  dot: {
    minWidth: 16,
    height: 16,
    backgroundColor: colors.red,
    borderRadius: 8,
    position: "absolute",
    top: 5,
    right: 5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  dotText: {
    color: colors.white,
    fontSize: 8,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 14,
  },
  availability: {
    marginHorizontal: 20,
    marginTop: 10,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  availabilityText: {
    fontSize: 16,
    color: colors.textGray,
    fontWeight: '500',
  },
  stats: {
    flexDirection: 'row',
    margin: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 16,
    backgroundColor: colors.white,
  },
  statLabel: {
    color: colors.textGray,
    fontSize: 14,
  },
  statValue: {
    fontSize: 26,
    fontWeight: '700',
    marginTop: 10,
    color: colors.textDark,
  },
  earningsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  graySection: {
    flex: 1,
    backgroundColor: colors.muted,
  },
  scrollContent: {
    flex: 1,
  },
  scrollContentContainer: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 30,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
});

export default OrdersScreen;
