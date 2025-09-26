# ESP32 Static IP Setup Guide

## Problem: IP Address Changes on Restart

ESP32 devices use DHCP (Dynamic Host Configuration Protocol) by default, which means they get a new IP address every time they restart. This causes connection issues with your website.

## Solution: Configure Static IP

### Step 1: Find Your Network Information

1. **Find your computer's IP address:**
   - Windows: Open Command Prompt and type `ipconfig`
   - Look for "IPv4 Address" (e.g., 192.168.29.100)
   - Note the "Default Gateway" (e.g., 192.168.29.1)

2. **Find your subnet mask:**
   - Usually 255.255.255.0 for home networks

### Step 2: Update ESP32 Code

In `esp32_code.ino`, update these lines:

```cpp
// Static IP Configuration (to prevent IP changes on restart)
IPAddress local_IP(192, 168, 29, 115);  // Set your desired static IP
IPAddress gateway(192, 168, 29, 1);     // Your router's IP (usually .1)
IPAddress subnet(255, 255, 255, 0);     // Subnet mask
IPAddress primaryDNS(8, 8, 8, 8);       // Primary DNS
IPAddress secondaryDNS(8, 8, 4, 4);     // Secondary DNS
```

**Important:** 
- Change `192.168.29.115` to an IP that's not used by other devices
- Change `192.168.29.1` to match your router's gateway IP
- Make sure the first 3 numbers match your network (192.168.29.x)

### Step 3: Choose a Static IP Address

**Rules for choosing a static IP:**
1. Must be in the same range as your network (192.168.29.x)
2. Must NOT be used by other devices
3. Should be outside the DHCP range (usually .100-.200)

**Recommended IPs:**
- 192.168.29.115 (ESP32-CAM)
- 192.168.29.116 (ESP32-Sensor)
- 192.168.29.117 (Additional ESP32)

### Step 4: Update Website Configuration

After setting static IPs, update these files:

1. **script.js** - Update default IP addresses
2. **config.js** - Update ESP32_CAM IP_ADDRESS
3. **simple_monitor.html** - Update ESP_IP constant

### Step 5: Router Configuration (Optional but Recommended)

To prevent IP conflicts, configure your router:

1. **Access router admin panel** (usually 192.168.1.1 or 192.168.29.1)
2. **Find DHCP settings**
3. **Set DHCP range** to exclude your static IPs
   - Example: DHCP range 192.168.29.100-192.168.29.200
   - Static IPs: 192.168.29.115-192.168.29.120

### Step 6: Test the Setup

1. **Upload the updated ESP32 code**
2. **Check Serial Monitor** for connection status
3. **Use the website's "Find ESP32" button** to discover devices
4. **Test connection** using the settings panel

## Alternative: Use Device Discovery

If you can't set static IPs, use the automatic discovery feature:

1. **Open website settings** (gear icon)
2. **Click "Find ESP32"** button
3. **Wait for network scan** to complete
4. **Select found device** from the list
5. **Save settings**

## Troubleshooting

### Common Issues:

1. **"Failed to configure static IP"**
   - Check if the IP is already in use
   - Verify gateway IP is correct
   - Try a different IP address

2. **"No ESP32 devices found"**
   - Check if ESP32 is connected to WiFi
   - Verify network range in discovery function
   - Check firewall settings

3. **Connection still fails**
   - Restart ESP32 after code upload
   - Check Serial Monitor for error messages
   - Verify WiFi credentials

### Network Range Examples:

- **192.168.1.x** networks: Use 192.168.1.115
- **192.168.0.x** networks: Use 192.168.0.115
- **10.0.0.x** networks: Use 10.0.0.115

## Benefits of Static IP:

✅ **Consistent connection** - No more IP changes
✅ **Reliable monitoring** - Website always connects
✅ **Easy configuration** - Set once, works forever
✅ **Better performance** - No discovery delays

## Quick Setup Checklist:

- [ ] Find your network gateway IP
- [ ] Choose unused static IP addresses
- [ ] Update ESP32 code with static IP
- [ ] Upload code to ESP32
- [ ] Update website configuration
- [ ] Test connection
- [ ] Configure router DHCP range (optional)

## Support:

If you need help:
1. Check Serial Monitor output
2. Use the "Find ESP32" feature
3. Verify network settings
4. Test with different IP addresses
