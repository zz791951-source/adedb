# VPN Setup Guide

Configure VPN on your VPS for secure proxy connections.

## WireGuard Setup

WireGuard is a modern, fast, and secure VPN protocol.

### Installation

Run the automated setup script:

```bash
sudo ./scripts/setup-wireguard.sh
```

This will:
1. Install WireGuard
2. Generate server keys
3. Configure the VPN interface
4. Enable IP forwarding
5. Start the WireGuard service

### Add Clients

```bash
sudo ./scripts/add-wireguard-client.sh client1
```

This generates a QR code you can scan with the WireGuard mobile app.

### Manual Client Configuration

1. Install WireGuard on client device
2. Create configuration file:

```ini
[Interface]
PrivateKey = <CLIENT_PRIVATE_KEY>
Address = 10.0.0.2/24
DNS = 1.1.1.1, 8.8.8.8

[Peer]
PublicKey = <SERVER_PUBLIC_KEY>
Endpoint = your-vps-ip:51820
AllowedIPs = 0.0.0.0/0
PersistentKeepalive = 25
```

3. Start connection:
```bash
wg-quick up wg0
```

### Verify Connection

```bash
sudo wg show
```

## OpenVPN Setup (Alternative)

### Installation

```bash
wget https://git.io/vpn -O openvpn-install.sh
chmod +x openvpn-install.sh
sudo ./openvpn-install.sh
```

Follow the interactive prompts to configure OpenVPN.

### Add Client

```bash
sudo ./openvpn-install.sh
# Select option to add new client
```

### Client Connection

```bash
sudo openvpn --config client.ovpn
```

## V2Ray Setup (Advanced)

For bypassing censorship in restrictive networks.

### Installation

```bash
bash <(curl -L https://raw.githubusercontent.com/v2fly/fhs-install-v2ray/master/install-release.sh)
```

### Configuration

Create `/usr/local/etc/v2ray/config.json`:

```json
{
  "inbounds": [{
    "port": 10086,
    "protocol": "vmess",
    "settings": {
      "clients": [{
        "id": "your-uuid-here",
        "alterId": 0
      }]
    },
    "streamSettings": {
      "network": "tcp"
    }
  }],
  "outbounds": [{
    "protocol": "freedom",
    "settings": {}
  }]
}
```

### Start V2Ray

```bash
systemctl enable v2ray
systemctl start v2ray
```

## Using VPN with AI Proxy

### Configure Proxy in Environment

Edit `.env`:

```env
PROXY_ENABLED=true
PROXY_HOST=127.0.0.1
PROXY_PORT=1080
PROXY_USERNAME=
PROXY_PASSWORD=
```

### SOCKS5 Proxy Setup

Using SSH tunnel:

```bash
ssh -D 1080 -N -f user@vpn-server
```

### HTTP Proxy Setup

Using Squid:

```bash
apt-get install -y squid
```

Edit `/etc/squid/squid.conf`:

```
http_port 3128
acl allowed_ips src 10.0.0.0/24
http_access allow allowed_ips
```

Restart:
```bash
systemctl restart squid
```

## Firewall Rules

### Allow VPN Traffic

```bash
# WireGuard
ufw allow 51820/udp

# OpenVPN
ufw allow 1194/udp

# V2Ray
ufw allow 10086/tcp
```

### NAT Configuration

```bash
iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE
iptables -A FORWARD -i wg0 -j ACCEPT
iptables-save > /etc/iptables/rules.v4
```

## Testing VPN Connection

### Check IP Address

```bash
curl https://api.ipify.org
```

Should return your VPS IP when connected through VPN.

### Speed Test

```bash
curl -s https://raw.githubusercontent.com/sivel/speedtest-cli/master/speedtest.py | python3 -
```

### DNS Leak Test

```bash
nslookup google.com
```

Should use VPN DNS servers (1.1.1.1 or 8.8.8.8).

## Troubleshooting

### WireGuard Not Starting

```bash
sudo systemctl status wg-quick@wg0
sudo journalctl -u wg-quick@wg0
```

### Connection Drops

Check MTU settings:
```bash
ip link set dev wg0 mtu 1420
```

### Slow Speeds

1. Check server load
2. Reduce encryption overhead
3. Use faster VPN protocol (WireGuard > OpenVPN)

### Can't Access Internet Through VPN

Verify IP forwarding:
```bash
sysctl net.ipv4.ip_forward
# Should return: net.ipv4.ip_forward = 1
```

Enable if disabled:
```bash
echo "net.ipv4.ip_forward=1" >> /etc/sysctl.conf
sysctl -p
```

## Security Best Practices

1. **Change Default Ports**: Use non-standard ports for VPN
2. **Strong Keys**: Use 4096-bit RSA keys for OpenVPN
3. **Firewall**: Only allow necessary ports
4. **Logging**: Monitor VPN access logs
5. **Updates**: Keep VPN software updated

## Multi-Protocol Setup

Run multiple VPN protocols simultaneously:

```bash
# WireGuard on 51820
# OpenVPN on 1194
# V2Ray on 10086
```

This provides flexibility and redundancy.

## Client Software

### Desktop
- **WireGuard**: Official WireGuard client
- **OpenVPN**: OpenVPN GUI
- **V2Ray**: V2RayN (Windows), V2RayX (macOS)

### Mobile
- **WireGuard**: WireGuard app (iOS/Android)
- **OpenVPN**: OpenVPN Connect (iOS/Android)
- **V2Ray**: V2RayNG (Android), Shadowrocket (iOS)

## Advanced: Split Tunneling

Route only AI API traffic through VPN:

```bash
# Add specific routes
ip route add 104.18.0.0/16 via 10.0.0.1 dev wg0
ip route add 104.19.0.0/16 via 10.0.0.1 dev wg0
```

## Monitoring VPN Usage

```bash
# WireGuard statistics
sudo wg show all transfer

# Connection logs
sudo journalctl -u wg-quick@wg0 -f
```
