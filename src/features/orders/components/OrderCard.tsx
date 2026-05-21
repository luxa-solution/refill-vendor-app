import { FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../../../theme/colors';
import { Order } from '../types/order.types';

interface OrderCardProps {
  order: Order;
  onAccept?: (orderId: string) => void;
  onComplete?: (orderId: string) => void;
}

const OrderCard = ({ order, onAccept, onComplete }: OrderCardProps) => {
  const formatAmount = (amount?: number) => {
    if (amount) return `₦${amount.toLocaleString()}`;
    if ('price' in order) return order.price;
    return '₦0';
  };

  const getDistance = () => {
    if ('distance' in order) return order.distance;
    return '1.3km';
  };

  const getTime = () => {
    if ('time' in order) return order.time;
    if (order.createdAt) {
      return '5 min ago';
    }
    return 'Just now';
  };

  const getWeight = () => {
    if ('weight' in order) return order.weight;
    if (order.items && order.items.length > 0) {
      return `${order.items[0].quantity * 12}kg`;
    }
    return '12kg';
  };

  const isNew = order.status === 'pending';
  const isDelivering = order.status === 'in_transit';
  const isAccepted = order.status === 'confirmed' || order.status === 'assigned';
  const isCompleted = order.status === 'delivered';

  return (
    <View style={styles.card}>
      {/* Amount and View Details */}
      <View style={styles.row}>
        <Text style={styles.amount}>{formatAmount(order.totalAmount)}</Text>
        <TouchableOpacity style={styles.details}>
          <Text style={styles.detailsText}>View Details</Text>
          <Ionicons name="chevron-down" size={18} color={colors.blue} />
        </TouchableOpacity>
      </View>

      {/* Meta: distance, time, weight */}
      <View style={styles.meta}>
        <View style={styles.metaItem}>
          <MaterialCommunityIcons name="motorbike" size={16} color={colors.blue} />
          <Text style={styles.metaText}>{getDistance()}</Text>
        </View>
        
        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={16} color={colors.blue} />
          <Text style={styles.metaText}>{getTime()}</Text>
        </View>
        
        <View style={styles.metaItem}>
          <MaterialCommunityIcons name="gas-cylinder" size={16} color={colors.blue} />
          <Text style={styles.metaText}>{getWeight()}</Text>
        </View>
      </View>

      {/* Accept Button for New Orders */}
      {isNew && onAccept && (
        <TouchableOpacity 
          style={styles.acceptButton} 
          onPress={() => onAccept(order.id)}
        >
          <Text style={styles.acceptButtonText}>Accept Order</Text>
        </TouchableOpacity>
      )}

      {/* Delivering Card Specific Content */}
      {isDelivering && (
        <>
          <View style={styles.divider} />
          
          {/* Phone and User row */}
          <View style={styles.contactRow}>
            <View style={styles.contactItem}>
              <FontAwesome5 name="phone-alt" size={14} color={colors.blue} />
              <Text style={styles.contactText}>{order.customerPhone || '08012345678'}</Text>
            </View>
            <Text style={styles.dot}>•</Text>
            <View style={styles.contactItem}>
              <FontAwesome5 name="user" size={14} color={colors.blue} />
              <Text style={styles.contactText}>{order.customerName || 'Bolaji'}</Text>
            </View>
          </View>

          {/* Location row */}
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={14} color={colors.blue} />
            <Text style={styles.locationText}>{order.customerAddress || 'Tanke, Tipper garage, Ilorin.'}</Text>
          </View>

          {/* Mark as completed button */}
          {onComplete && (
            <TouchableOpacity 
              style={styles.completeButton} 
              onPress={() => onComplete(order.id)}
            >
              <Text style={styles.completeButtonText}>Mark as completed</Text>
            </TouchableOpacity>
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.primaryLight,
    borderRadius: 18,
    marginBottom: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amount: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.textDark,
  },
  details: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailsText: {
    color: colors.blue,
    fontWeight: '600',
    fontSize: 14,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    color: colors.textGray,
    fontSize: 14,
    fontWeight: '500',
  },
  acceptButton: {
    backgroundColor: colors.success,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  acceptButtonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 16,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  contactText: {
    fontSize: 14,
    color: colors.textDark,
    fontWeight: '500',
  },
  dot: {
    fontSize: 14,
    color: colors.textGray,
    marginHorizontal: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  locationText: {
    fontSize: 14,
    color: colors.textGray,
    flex: 1,
  },
  completeButton: {
    backgroundColor: colors.success,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  completeButtonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 16,
  },
});

export default OrderCard;
