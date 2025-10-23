import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, MapPin, Phone, Clock } from 'lucide-react-native';
import React, { useEffect, useState, useRef } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Linking,
  Platform,
  Alert,
} from 'react-native';
import * as Location from 'expo-location';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useSocket } from '../lib/useSocket';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Colors from '@/constants/colors';
import { API_URL } from '@/constants/api';
import { Order as BaseOrder } from '@/constants/mockData';

interface Order extends BaseOrder {
  lat: number;
  lng: number;
}

type OrderStatus = 'pending' | 'picked_up' | 'on_the_way' | 'delivered';

export default function TrackingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { code } = useLocalSearchParams();
  console.log('TrackingScreen mount, code param:', code);
  const [order, setOrder] = useState<ExtendedOrder | null>(null);
  const pulseAnim = useState(new Animated.Value(1))[0];
  const socket = useSocket();
  const mapRef = useRef<MapView | null>(null);
  const markerRef = useRef<any>(null);
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number} | null>(null);
  const [userLocation, setUserLocation] = useState<{latitude: number, longitude: number} | null>(null);
  
  // Handle location permissions and updates
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Location permission is required to show your position on the map.',
          [{ text: 'OK' }]
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      // Watch position updates
      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000,
          distanceInterval: 10,
        },
        (location) => {
          setUserLocation({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          });
        }
      );

      return () => {
        subscription.remove();
      };
    })();
  }, []);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        console.log('Fetching order with code:', code);
        console.log('API URL:', API_URL);
        const res = await fetch(`${API_URL}/api/orders/code/${code}`);
        console.log('API Response status:', res.status);
        if (!res.ok) {
          const text = await res.text();
          console.error('API Error:', text);
          return;
        }
        const data = await res.json();
        console.log('API Response data:', data);
        setOrder(data.order);
        if (data.order.lat && data.order.lng) {
          setCurrentLocation({ lat: data.order.lat, lng: data.order.lng });
        }
      } catch (err) {
        console.error('API Call failed:', err);
      }
    };
    if (code) {
      fetchOrder();
    } else {
      console.warn('TrackingScreen: no code param provided');
    }
  }, [code]);

  // Handle real-time location updates
  useEffect(() => {
    if (!socket || !code) return;

    const handleLocationUpdate = (data: { lat: number; lng: number; status: OrderStatus }) => {
      setCurrentLocation({ lat: data.lat, lng: data.lng });
      
      // Animate to new location
      if (mapRef.current && data.lat && data.lng) {
        mapRef.current.animateToRegion({
          latitude: data.lat,
          longitude: data.lng,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }, 1000);
      }
      
      // Update order status if changed
      setOrder(prev => prev ? { ...prev, status: data.status } : null);
    };

    const handleOrderUpdate = (data: { code: string; status: OrderStatus; lat?: number; lng?: number }) => {
      if (data.code !== code) return;
      
      setOrder(prev => {
        if (!prev) return null;
        const updates: Partial<ExtendedOrder> = { status: data.status };
        if (data.lat && data.lng) {
          updates.lat = data.lat;
          updates.lng = data.lng;
          setCurrentLocation({ lat: data.lat, lng: data.lng });
        }
        return { ...prev, ...updates };
      });
    };

    // Join the order's room
    socket.emit('joinOrder', code);

    // Listen for updates
    socket.on('locationUpdate', handleLocationUpdate);
    socket.on('orderUpdate', handleOrderUpdate);

    // Polling fallback for unreliable connections
    const pollInterval = setInterval(async () => {
      try {
        const res = await fetch(`${API_URL}/api/orders/code/${code}`);
        if (!res.ok) return;
        const data = await res.json();
        setOrder(prev => {
          if (!prev || data.order.status !== prev.status) {
            return data.order;
          }
          return prev;
        });
      } catch (err) {
        console.error('Error polling order:', err);
      }
    }, 10000); // Poll every 10 seconds

    return () => {
      socket.emit('leaveOrder', code);
      socket.off('locationUpdate', handleLocationUpdate);
      socket.off('orderUpdate', handleOrderUpdate);
      clearInterval(pollInterval);
    };
  }, [socket, code, API_URL]);

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return Colors.success;
      case 'on_the_way':
      case 'picked_up':
        return Colors.primary;
      default:
        return Colors.textSecondary;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'picked_up':
        return 'Picked Up';
      case 'on_the_way':
        return 'On the Way';
      case 'delivered':
        return 'Delivered';
      default:
        return status;
    }
  };

  const handleCall = () => {
    if (order?.deliveryBoyPhone) {
      Linking.openURL(`tel:${order.deliveryBoyPhone}`);
    }
  };

  if (!order) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Order not found</Text>
          <Pressable
            style={styles.backToHomeButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backToHomeButtonText}>Go Back</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={PROVIDER_GOOGLE}
          initialRegion={currentLocation ? {
            latitude: currentLocation.lat,
            longitude: currentLocation.lng,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          } : undefined}
        >
          {order && (
            <>
              {/* Pickup location marker */}
              <Marker
                coordinate={{
                  latitude: 17.6800, // Replace with actual pickup coordinates
                  longitude: 83.1900,
                }}
                pinColor={Colors.primary}
                title="Pickup Location"
                description={order.pickupAddress}
              />

              {/* Current location marker */}
              {currentLocation && (
                <Marker
                  ref={markerRef}
                  coordinate={{
                    latitude: currentLocation.lat,
                    longitude: currentLocation.lng,
                  }}
                  title="Delivery Partner"
                  description={order.deliveryBoyName || ''}
                >
                  <Animated.View
                    style={[
                      styles.deliveryMarker,
                      { transform: [{ scale: pulseAnim }] },
                    ]}
                  >
                    <View style={styles.markerDot} />
                  </Animated.View>
                </Marker>
              )}

              {/* Delivery location marker */}
              <Marker
                coordinate={{
                  latitude: order.lat,
                  longitude: order.lng,
                }}
                pinColor={Colors.success}
                title="Delivery Location"
                description={order.deliveryAddress}
              />
            </>
          )}
        </MapView>          <Pressable
            style={[styles.backButtonFloating, { top: insets.top + 20 }]}
            onPress={() => router.back()}
          >
            <ArrowLeft size={24} color={Colors.text} />
          </Pressable>
        </View>

        <View style={styles.detailsCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.orderNumber}>Order #{order.code}</Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(order.status) + '20' },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  { color: getStatusColor(order.status) },
                ]}
              >
                {getStatusText(order.status)}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Clock size={20} color={Colors.primary} />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>ETA</Text>
                <Text style={styles.infoValue}>{order.eta}</Text>
              </View>
            </View>
          </View>

          {order.deliveryBoyName && (
            <View style={styles.deliveryBoyCard}>
              <View style={styles.deliveryBoyInfo}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {order.deliveryBoyName.charAt(0)}
                  </Text>
                </View>
                <View style={styles.deliveryBoyDetails}>
                  <Text style={styles.deliveryBoyLabel}>Delivery Partner</Text>
                  <Text style={styles.deliveryBoyName}>
                    {order.deliveryBoyName}
                  </Text>
                </View>
              </View>
              <Pressable style={styles.callButton} onPress={handleCall}>
                <Phone size={20} color={Colors.white} />
              </Pressable>
            </View>
          )}

          <View style={styles.addressSection}>
            <View style={styles.addressItem}>
              <View style={styles.addressDot} />
              <View style={styles.addressTextContainer}>
                <Text style={styles.addressLabel}>Pickup</Text>
                <Text style={styles.addressText}>{order.pickupAddress}</Text>
              </View>
            </View>

            <View style={styles.addressConnector} />

            <View style={styles.addressItem}>
              <View style={[styles.addressDot, styles.addressDotDestination]} />
              <View style={styles.addressTextContainer}>
                <Text style={styles.addressLabel}>Delivery</Text>
                <Text style={styles.addressText}>{order.deliveryAddress}</Text>
              </View>
            </View>
          </View>

          <Pressable
            style={styles.viewDetailsButton}
            onPress={() => router.push({
              pathname: '/user/status',
              params: { code: order.code }
            })}
          >
            <Text style={styles.viewDetailsButtonText}>View Status Timeline</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

interface ExtendedOrder extends Order {
  lat: number;
  lng: number;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  map: {
    flex: 1,
    minHeight: 400,
  },
  mapContainer: {
    height: 400,
    backgroundColor: Colors.secondary,
    position: 'relative',
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: Colors.secondary,
    position: 'relative',
  },
  routeLine: {
    position: 'absolute',
    top: '25%',
    left: '20%',
    width: '60%',
    height: 2,
    backgroundColor: Colors.primary,
    transform: [{ rotate: '45deg' }],
  },
  pickupMarker: {
    position: 'absolute',
    top: '20%',
    left: '15%',
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  deliveryMarker: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -12,
    marginTop: -12,
  },
  markerDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    borderWidth: 4,
    borderColor: Colors.white,
  },
  destinationMarker: {
    position: 'absolute',
    top: '70%',
    right: '15%',
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  backButtonFloating: {
    position: 'absolute',
    left: 24,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  detailsCard: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -24,
    padding: 24,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  orderNumber: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600' as const,
  },
  infoRow: {
    marginBottom: 24,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  deliveryBoyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.secondary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  deliveryBoyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  deliveryBoyDetails: {
    flex: 1,
  },
  deliveryBoyLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  deliveryBoyName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressSection: {
    marginBottom: 24,
  },
  addressItem: {
    flexDirection: 'row',
    gap: 12,
  },
  addressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary,
    marginTop: 4,
  },
  addressDotDestination: {
    backgroundColor: Colors.success,
  },
  addressConnector: {
    width: 2,
    height: 24,
    backgroundColor: Colors.border,
    marginLeft: 5,
    marginVertical: 4,
  },
  addressTextContainer: {
    flex: 1,
  },
  addressLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  addressText: {
    fontSize: 16,
    color: Colors.text,
    fontWeight: '500' as const,
  },
  viewDetailsButton: {
    backgroundColor: Colors.secondary,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  viewDetailsButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorText: {
    fontSize: 18,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  backToHomeButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backToHomeButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.white,
  },
});
