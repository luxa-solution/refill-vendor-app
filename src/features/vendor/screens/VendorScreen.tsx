import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from "../../../theme/colors";
import { vendorService } from "../services/vendorService";

export default function VendorScreen() {
  const [vendor, setVendor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  
  const [isAvailable, setIsAvailable] = useState(true);
  const [editVendorModal, setEditVendorModal] = useState(false);
  const [editGasModal, setEditGasModal] = useState(false);
  const [businessHoursModal, setBusinessHoursModal] = useState(false);
  
  const [editName, setEditName] = useState("");
  const [editAddress, setEditAddress] = useState<any>({});
  const [lpgPrice, setLpgPrice] = useState("");
  const [minOrder, setMinOrder] = useState("");
  const [maxOrder, setMaxOrder] = useState("");
  const [methanePrice, setMethanePrice] = useState("");

  const [businessHours, setBusinessHours] = useState([
    { day: "Sunday", open: true, start: "9:00 AM", end: "6:00 PM" },
    { day: "Monday", open: true, start: "9:00 AM", end: "6:00 PM" },
    { day: "Tuesday", open: true, start: "9:00 AM", end: "6:00 PM" },
    { day: "Wednesday", open: true, start: "9:00 AM", end: "6:00 PM" },
    { day: "Thursday", open: true, start: "9:00 AM", end: "6:00 PM" },
    { day: "Friday", open: true, start: "9:00 AM", end: "6:00 PM" },
    { day: "Saturday", open: true, start: "9:00 AM", end: "6:00 PM" },
  ]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0].uri) {
      setProfileImage(result.assets[0].uri);
      Alert.alert('Success', 'Profile image selected');
    }
  };

  const loadVendorData = useCallback(async () => {
    try {
      const vendorData = await vendorService.getVendor();
      setVendor(vendorData);
      setIsAvailable(vendorData.vendorAvailable);
      
      const lpg = vendorData.gasOffer?.find((g: any) => g.gasType === 'LPG');
      const methane = vendorData.gasOffer?.find((g: any) => g.gasType === 'METHANE');
      if (lpg) setLpgPrice(lpg.pricePerKg.toString());
      if (methane) setMethanePrice(methane.pricePerKg.toString());
    } catch (error) {
      console.error('Failed to load vendor:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadVendorData();
  }, [loadVendorData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadVendorData();
  };

  const toggleAvailability = async (value: boolean) => {
    setIsAvailable(value);
    try {
      await vendorService.updateAvailability(value);
    } catch (error) {
      Alert.alert('Error', 'Failed to update availability');
      setIsAvailable(!value);
    }
  };

  const saveGasPricing = async () => {
    const gasOffer: any[] = [];
    if (lpgPrice) {
      gasOffer.push({ gasType: 'LPG', pricePerKg: parseInt(lpgPrice) });
    }
    if (methanePrice) {
      gasOffer.push({ gasType: 'METHANE', pricePerKg: parseInt(methanePrice) });
    }
    
    try {
      await vendorService.updateGasPricing(gasOffer);
      Alert.alert('Success', 'Gas pricing updated');
      setEditGasModal(false);
      loadVendorData();
    } catch (error) {
      Alert.alert('Error', 'Failed to update gas pricing');
    }
  };

  const saveVendorInfo = async () => {
    try {
      if (editAddress.city && editAddress.street) {
        await vendorService.editAddress(editAddress);
      }
      Alert.alert('Success', 'Vendor information updated');
      setEditVendorModal(false);
      loadVendorData();
    } catch (error) {
      Alert.alert('Error', 'Failed to update vendor information');
    }
  };

  const toggleBusinessDay = (index: number) => {
    const updated = [...businessHours];
    updated[index].open = !updated[index].open;
    setBusinessHours(updated);
  };

  const updateBusinessTime = (index: number, field: string, value: string) => {
    const updated = [...businessHours];
    updated[index][field as keyof typeof updated[0]] = value as any;
    setBusinessHours(updated);
  };

  const saveBusinessHours = () => {
    console.log('Saved hours:', businessHours);
    setBusinessHoursModal(false);
    Alert.alert('Success', 'Business hours updated');
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Text style={styles.title}>My Vendor</Text>

        <TouchableOpacity
          style={styles.card}
          onPress={() => {
            setEditName(vendor?.vendorName || '');
            setEditAddress(vendor?.vendorAddress || {});
            setEditVendorModal(true);
          }}
          activeOpacity={0.7}
        >
          <View style={styles.vendorRow}>
            <View style={styles.avatar} />
            <View style={styles.vendorInfo}>
              <Text style={styles.vendorId}>ID-VEND-{vendor?.id || '9921'}</Text>
              <Text style={styles.vendorName}>{vendor?.vendorName || 'Ibrahim Gas Vendor'}</Text>
              <View style={styles.addressRow}>
                <Ionicons name="location-outline" size={14} color={colors.textGray} />
                <Text style={styles.address}>
                  {vendor?.vendorAddress?.street || '10, Olayemi street'}, {vendor?.vendorAddress?.city || 'Ilorin'}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textGray} />
          </View>
        </TouchableOpacity>

        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Vendor Availability</Text>
            <Switch 
              value={isAvailable} 
              onValueChange={toggleAvailability}
              trackColor={{ false: colors.gray300, true: colors.success }}
              thumbColor={colors.white}
            />
          </View>
          <Text style={styles.subText}>
            Turn off if you're out of gas or unavailable to deliver.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.card}
          onPress={() => setEditGasModal(true)}
          activeOpacity={0.7}
        >
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Gas Pricing & Amount</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textGray} />
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>LPG price (per kg)</Text>
            <Text style={styles.value}>₦{lpgPrice || '1,500'}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Order Limit</Text>
            <Text style={styles.value}>{minOrder || '3'}kg - {maxOrder || '20'}kg</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>METHANE price (per kg)</Text>
            <Text style={styles.value}>₦{methanePrice || '1,500'}</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => setBusinessHoursModal(true)}
          activeOpacity={0.7}
        >
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Business hours</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textGray} />
          </View>

          {businessHours.map((item, index) => (
            <View key={index} style={styles.businessRow}>
              <Text style={styles.dayText}>{item.day}</Text>
              <Text style={styles.hoursText}>{item.open ? `${item.start} - ${item.end}` : "Closed"}</Text>
            </View>
          ))}
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutBtn} activeOpacity={0.7}>
          <View style={styles.logoutRow}>
            <Text style={styles.logoutText}>Log Out</Text>
            <Ionicons name="log-out-outline" size={20} color={colors.textDark} />
          </View>
        </TouchableOpacity>
      </ScrollView>

      {/* Edit Vendor Modal - Full Screen */}
      <Modal 
        visible={editVendorModal} 
        transparent={true}
        animationType="slide"
        presentationStyle="overFullScreen"
        statusBarTranslucent={true}
      >
        <View style={styles.fullScreenOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity 
              style={styles.closeButton} 
              onPress={() => setEditVendorModal(false)}
            >
              <Ionicons name="close" size={24} color={colors.textDark} />
            </TouchableOpacity>
            
            <View style={styles.modalImageSection}>
              <TouchableOpacity onPress={pickImage} activeOpacity={0.8} style={styles.modalAvatarContainer}>
                {profileImage ? (
                  <Image source={{ uri: profileImage }} style={styles.modalAvatar} />
                ) : (
                  <View style={styles.modalAvatarPlaceholder}>
                    <Ionicons name="person-outline" size={40} color={colors.textGray} />
                  </View>
                )}
                <View style={styles.modalPlusIconContainer}>
                  <Ionicons name="add" size={14} color={colors.white} />
                </View>
              </TouchableOpacity>
              <Text style={styles.modalImageText}>Tap to change profile picture</Text>
            </View>

            <Text style={styles.modalTitle}>Vendor Name</Text>
            <TextInput 
              style={styles.input} 
              placeholder="Enter name"
              value={editName}
              onChangeText={setEditName}
            />

            <Text style={styles.modalTitle}>Street Address</Text>
            <TextInput 
              style={styles.input} 
              placeholder="Enter street"
              value={editAddress.street}
              onChangeText={(text) => setEditAddress({ ...editAddress, street: text })}
            />

            <Text style={styles.modalTitle}>City</Text>
            <TextInput 
              style={styles.input} 
              placeholder="Enter city"
              value={editAddress.city}
              onChangeText={(text) => setEditAddress({ ...editAddress, city: text })}
            />

            <TouchableOpacity style={styles.saveBtn} onPress={saveVendorInfo}>
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.saveBtn, { backgroundColor: colors.gray300, marginTop: 8 }]} 
              onPress={() => setEditVendorModal(false)}
            >
              <Text style={[styles.saveText, { color: colors.textDark }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Edit Gas Modal - Full Screen */}
      <Modal 
        visible={editGasModal} 
        transparent={true}
        animationType="slide"
        presentationStyle="overFullScreen"
        statusBarTranslucent={true}
      >
        <View style={styles.fullScreenOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity 
              style={styles.closeButton} 
              onPress={() => setEditGasModal(false)}
            >
              <Ionicons name="close" size={24} color={colors.textDark} />
            </TouchableOpacity>
            
            <Text style={styles.modalTitle}>LPG price (per kg)</Text>
            <TextInput 
              style={styles.input} 
              placeholder="₦"
              value={lpgPrice}
              onChangeText={setLpgPrice}
              keyboardType="numeric"
            />

            <Text style={styles.modalTitle}>Order Limit (Kg)</Text>
            <View style={styles.row}>
              <TextInput
                style={[styles.input, { flex: 1, marginRight: 8 }]}
                placeholder="Min"
                value={minOrder}
                onChangeText={setMinOrder}
                keyboardType="numeric"
              />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Max"
                value={maxOrder}
                onChangeText={setMaxOrder}
                keyboardType="numeric"
              />
            </View>

            <Text style={styles.modalTitle}>METHANE price (per kg)</Text>
            <TextInput 
              style={styles.input} 
              placeholder="₦"
              value={methanePrice}
              onChangeText={setMethanePrice}
              keyboardType="numeric"
            />

            <TouchableOpacity style={styles.saveBtn} onPress={saveGasPricing}>
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.saveBtn, { backgroundColor: colors.gray300, marginTop: 8 }]} 
              onPress={() => setEditGasModal(false)}
            >
              <Text style={[styles.saveText, { color: colors.textDark }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Business Hours Modal - Full Screen */}
      <Modal 
        visible={businessHoursModal} 
        transparent={true}
        animationType="slide"
        presentationStyle="overFullScreen"
        statusBarTranslucent={true}
      >
        <View style={styles.fullScreenOverlay}>
          <View style={styles.businessModalContent}>
            <TouchableOpacity 
              style={styles.closeButton} 
              onPress={() => setBusinessHoursModal(false)}
            >
              <Ionicons name="close" size={24} color={colors.textDark} />
            </TouchableOpacity>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.businessModalTitle}>Business Hours</Text>
              {businessHours.map((item, index) => (
                <View key={index} style={styles.businessDayContainer}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.businessDayText}>{item.day}</Text>
                    <Switch
                      value={item.open}
                      onValueChange={() => toggleBusinessDay(index)}
                      trackColor={{ false: colors.gray300, true: colors.success }}
                      thumbColor={colors.white}
                    />
                  </View>

                  {item.open ? (
                    <View style={styles.businessTimeRow}>
                      <TextInput
                        value={item.start}
                        onChangeText={(val) => updateBusinessTime(index, "start", val)}
                        style={styles.businessTimeInput}
                        placeholder="9:00 AM"
                      />
                      <Text style={styles.businessDash}>-</Text>
                      <TextInput
                        value={item.end}
                        onChangeText={(val) => updateBusinessTime(index, "end", val)}
                        style={styles.businessTimeInput}
                        placeholder="6:00 PM"
                      />
                    </View>
                  ) : (
                    <Text style={styles.businessClosedText}>Closed</Text>
                  )}
                </View>
              ))}

              <TouchableOpacity style={styles.saveBtn} onPress={saveBusinessHours}>
                <Text style={styles.saveText}>Save Hours</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.saveBtn, { backgroundColor: colors.gray300, marginTop: 8 }]} 
                onPress={() => setBusinessHoursModal(false)}
              >
                <Text style={[styles.saveText, { color: colors.textDark }]}>Cancel</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.muted,
    paddingHorizontal: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.muted,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 20,
    color: colors.textDark,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  vendorRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: colors.gray300,
    marginRight: 12,
  },
  vendorInfo: {
    flex: 1,
  },
  vendorId: {
    fontSize: 12,
    color: colors.textGray,
    marginBottom: 2,
  },
  vendorName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textDark,
    marginBottom: 4,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  address: {
    fontSize: 12,
    color: colors.textGray,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textDark,
  },
  subText: {
    fontSize: 13,
    color: colors.textGray,
    marginTop: 8,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  label: {
    color: colors.textGray,
    fontSize: 14,
  },
  value: {
    fontWeight: "600",
    color: colors.textDark,
  },
  businessRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  dayText: {
    color: colors.textGray,
    fontSize: 14,
  },
  hoursText: {
    fontWeight: "500",
    color: colors.textDark,
  },
  logoutBtn: {
    borderWidth: 1,
    borderColor: colors.primary,
    padding: 16,
    borderRadius: 12,
    marginBottom: 40,
  },
  logoutRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logoutText: {
    fontWeight: "500",
    color: colors.textDark,
  },
  fullScreenOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 20,
    maxHeight: "90%",
  },
  closeButton: {
    alignSelf: 'flex-end',
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 6,
    color: colors.textDark,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  saveBtn: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
  },
  saveText: {
    color: colors.white,
    fontWeight: "600",
    fontSize: 16,
  },
  modalImageSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  modalAvatarContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  modalAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.gray300,
  },
  modalAvatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.gray200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalPlusIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.primary,
    borderRadius: 18,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  modalImageText: {
    fontSize: 12,
    color: colors.textGray,
    marginTop: 4,
  },
  businessModalContent: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 20,
    maxHeight: "90%",
  },
  businessModalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.textDark,
    marginBottom: 20,
    textAlign: "center",
  },
  businessDayContainer: {
    marginBottom: 20,
  },
  businessDayText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textDark,
  },
  businessTimeRow: {
    flexDirection: "row",
    marginTop: 12,
    alignItems: "center",
    gap: 8,
  },
  businessTimeInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    backgroundColor: colors.muted,
  },
  businessDash: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textGray,
  },
  businessClosedText: {
    marginTop: 10,
    color: colors.textGray,
    fontSize: 14,
  },
});
